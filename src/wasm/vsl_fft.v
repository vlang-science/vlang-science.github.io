module main

const max_grid_cells = 65536
const max_grid_dim = 256
const fft_n = 256
const fft_half = 128
const fft_log2 = 8
const sample_rate_hz = f32(2048.0)
const pi_f32 = f32(3.14159265359)
const two_pi_f32 = f32(6.28318530718)
const half_pi_f32 = f32(1.57079632679)

struct FftLabSim {
mut:
	w          i32
	h          i32
	cap        i32
	preset     i32
	step_count i32
	peak_hz    f32
	peak_mag   f32
	checksum   u32
	phase_t    f32
	carrier_ph f32
	mod_ph     f32

	// Interactive pointer modulation (nx -> freq, ny -> mod/resonance depth)
	int_x      f32
	int_y      f32
	int_active f32

	// Precomputed FFT & window tables (allocated once)
	bitrev []i32
	tw_cos []f32
	tw_sin []f32
	hann   []f32

	// FFT working buffers (allocated once, zero alloc per step)
	sig       []f32
	fft_re    []f32
	fft_im    []f32
	mag       []f32
	mag_sm    []f32
	peak_hold []f32

	// Waterfall spectrogram magnitude history (h_wf x fft_half)
	wf_rows i32
	wf_data []f32

	// Color LUTs
	spec_lut []u32 // 256-entry Magma/Plasma HDR LUT
	bar_lut  []u32 // 256-entry Cyan->Violet->Amber->White bar LUT
	fb       []u32
}

__global (
	g_fft FftLabSim
)

@[inline]
fn finite_or(x f32, fallback f32) f32 {
	if (x - x) == f32(0.0) {
		return x
	}
	return fallback
}

@[inline]
fn clamp_f32(x f32, lo f32, hi f32) f32 {
	if !(x >= lo) {
		return lo
	}
	if !(x <= hi) {
		return hi
	}
	return x
}

@[inline]
fn clamp_i32(x i32, lo i32, hi i32) i32 {
	if x < lo {
		return lo
	}
	if x > hi {
		return hi
	}
	return x
}

@[inline]
fn abs_f32(x f32) f32 {
	return if x < f32(0.0) { -x } else { x }
}

@[inline]
fn fast_sqrt(x f32) f32 {
	if x <= f32(0.0) {
		return f32(0.0)
	}
	mut y := x
	unsafe {
		mut ip := &u32(&y)
		*ip = u32(0x5f3759df) - (*ip >> 1)
	}
	xh := f32(0.5) * x
	y = y * (f32(1.5) - xh * y * y)
	y = y * (f32(1.5) - xh * y * y)
	return x * y
}

@[inline]
fn fast_sin(x_ f32) f32 {
	mut x := x_
	// Quick modulo for large accumulated phases
	if x > f32(12.56637) || x < f32(-12.56637) {
		q := i32(x * f32(0.15915494))
		x -= f32(q) * two_pi_f32
	}
	for x > pi_f32 {
		x -= two_pi_f32
	}
	for x < -pi_f32 {
		x += two_pi_f32
	}
	if x > half_pi_f32 {
		x = pi_f32 - x
	} else if x < -half_pi_f32 {
		x = -pi_f32 - x
	}
	x2 := x * x
	return x * (f32(1.0) - x2 * (f32(0.16666667) - x2 * (f32(0.00833333) - x2 * f32(0.00019841))))
}

@[inline]
fn fast_cos(x f32) f32 {
	return fast_sin(x + half_pi_f32)
}

// Fast smooth log2 approximation for perceptual dB magnitude mapping
@[inline]
fn fast_log_norm(m f32) f32 {
	if m <= f32(0.0005) {
		return f32(0.0)
	}
	// Perceptual compression: sqrt-compressed log proxy without host math.log
	mut x := m * f32(18.0)
	// Fast log1p-style curve: x / (1 + x) lifted with repeated sqrt
	mut y := f32(0.0)
	if x < f32(1.0) {
		y = fast_sqrt(x) * f32(0.36)
	} else {
		// Repeated halving gives integer part of log2(x)
		mut v := x
		mut oct := f32(0.0)
		mut guard := 0
		for v >= f32(2.0) && guard < 12 {
			v *= f32(0.5)
			oct += f32(1.0)
			guard++
		}
		y = f32(0.36) + (oct + (v - f32(1.0))) * f32(0.138)
	}
	return clamp_f32(y, f32(0.0), f32(1.0))
}

// Pack RGBA8888 little-endian (R, G, B, A bytes in memory)
@[inline]
fn pack_rgba(r f32, g f32, b f32) u32 {
	ur := u32(clamp_f32(r, f32(0.0), f32(1.0)) * f32(255.0))
	ug := u32(clamp_f32(g, f32(0.0), f32(1.0)) * f32(255.0))
	ub := u32(clamp_f32(b, f32(0.0), f32(1.0)) * f32(255.0))
	return u32(0xff000000) | (ub << 16) | (ug << 8) | ur
}

// Interpolate multi-stop color gradient for scientific optical analyzer
fn lerp_stop(t f32, t0 f32, t1 f32, r0 f32, g0 f32, b0 f32, r1 f32, g1 f32, b1 f32) (f32, f32, f32) {
	u := clamp_f32((t - t0) / (t1 - t0), f32(0.0), f32(1.0))
	return r0 + (r1 - r0) * u, g0 + (g1 - g0) * u, b0 + (b1 - b0) * u
}

@[direct_array_access]
fn build_tables() {
	mut br := unsafe { &i32(g_fft.bitrev.data) }
	mut twc := unsafe { &f32(g_fft.tw_cos.data) }
	mut tws := unsafe { &f32(g_fft.tw_sin.data) }
	mut hn := unsafe { &f32(g_fft.hann.data) }
	mut slut := unsafe { &u32(g_fft.spec_lut.data) }
	mut blut := unsafe { &u32(g_fft.bar_lut.data) }

	unsafe {
		// Bit-reversal table for N=256
		mut i := 0
		for i < fft_n {
			mut x := u32(i)
			mut rev := u32(0)
			mut b := 0
			for b < fft_log2 {
				rev = (rev << 1) | (x & u32(1))
				x >>= 1
				b++
			}
			br[i] = i32(rev)
			i++
		}

		// Twiddle factors for forward FFT: exp(-2*pi*i*k/N)
		i = 0
		for i < fft_half {
			ang := -two_pi_f32 * f32(i) / f32(fft_n)
			twc[i] = fast_cos(ang)
			tws[i] = fast_sin(ang)
			i++
		}

		// Hann window
		i = 0
		for i < fft_n {
			hn[i] = f32(0.5) * (f32(1.0) - fast_cos(two_pi_f32 * f32(i) / f32(fft_n - 1)))
			i++
		}

		// Waterfall spectrogram LUT: abyss -> royal indigo -> magenta -> rose -> solar amber -> gold -> white-hot
		i = 0
		for i < 256 {
			t := f32(i) / f32(255.0)
			mut r := f32(0.0)
			mut g := f32(0.0)
			mut b := f32(0.0)
			if t < f32(0.18) {
				r, g, b = lerp_stop(t, 0.0, 0.18, 0.012, 0.020, 0.065, 0.085, 0.045, 0.28)
			} else if t < f32(0.38) {
				r, g, b = lerp_stop(t, 0.18, 0.38, 0.085, 0.045, 0.28, 0.42, 0.08, 0.56)
			} else if t < f32(0.58) {
				r, g, b = lerp_stop(t, 0.38, 0.58, 0.42, 0.08, 0.56, 0.88, 0.18, 0.44)
			} else if t < f32(0.76) {
				r, g, b = lerp_stop(t, 0.58, 0.76, 0.88, 0.18, 0.44, 0.99, 0.52, 0.12)
			} else if t < f32(0.91) {
				r, g, b = lerp_stop(t, 0.76, 0.91, 0.99, 0.52, 0.12, 0.99, 0.88, 0.28)
			} else {
				r, g, b = lerp_stop(t, 0.91, 1.0, 0.99, 0.88, 0.28, 1.0, 1.0, 0.96)
			}
			slut[i] = pack_rgba(r, g, b)

			// Spectrum bar vertical LUT: deep teal -> electric cyan -> sky blue -> violet-magenta -> molten gold
			if t < f32(0.35) {
				r, g, b = lerp_stop(t, 0.0, 0.35, 0.03, 0.24, 0.42, 0.04, 0.78, 0.95)
			} else if t < f32(0.68) {
				r, g, b = lerp_stop(t, 0.35, 0.68, 0.04, 0.78, 0.95, 0.52, 0.42, 1.0)
			} else if t < f32(0.88) {
				r, g, b = lerp_stop(t, 0.68, 0.88, 0.52, 0.42, 1.0, 0.99, 0.46, 0.48)
			} else {
				r, g, b = lerp_stop(t, 0.88, 1.0, 0.99, 0.46, 0.48, 1.0, 0.96, 0.65)
			}
			blut[i] = pack_rgba(r, g, b)
			i++
		}
	}
}

// Pure-V in-place Radix-2 Cooley-Tukey FFT (256-point, zero allocations)
@[direct_array_access]
fn run_radix2_fft() {
	mut re := unsafe { &f32(g_fft.fft_re.data) }
	mut im := unsafe { &f32(g_fft.fft_im.data) }
	sig := unsafe { &f32(g_fft.sig.data) }
	hn := unsafe { &f32(g_fft.hann.data) }
	br := unsafe { &i32(g_fft.bitrev.data) }
	twc := unsafe { &f32(g_fft.tw_cos.data) }
	tws := unsafe { &f32(g_fft.tw_sin.data) }
	mut mag := unsafe { &f32(g_fft.mag.data) }
	mut mag_sm := unsafe { &f32(g_fft.mag_sm.data) }
	mut pk := unsafe { &f32(g_fft.peak_hold.data) }

	unsafe {
		// Load windowed samples in bit-reversed order
		mut i := 0
		for i < fft_n {
			j := int(br[i])
			re[i] = sig[j] * hn[j]
			im[i] = f32(0.0)
			i++
		}

		// Iterative butterfly stages
		mut half_size := 1
		for half_size < fft_n {
			step := half_size * 2
			tw_stride := fft_half / half_size
			mut group := 0
			for group < fft_n {
				mut k := 0
				for k < half_size {
					tw_idx := k * tw_stride
					wr := twc[tw_idx]
					wi := tws[tw_idx]
					u_idx := group + k
					v_idx := u_idx + half_size
					vr := re[v_idx]
					vi := im[v_idx]
					tr := wr * vr - wi * vi
					ti := wr * vi + wi * vr
					ur := re[u_idx]
					ui := im[u_idx]
					re[u_idx] = ur + tr
					im[u_idx] = ui + ti
					re[v_idx] = ur - tr
					im[v_idx] = ui - ti
					k++
				}
				group += step
			}
			half_size = step
		}

		// Compute normalized single-sided magnitude spectrum + find peak bin
		inv_norm := f32(2.0 / f32(fft_n)) * f32(2.0) // Hann coherent gain compensation
		mut best_bin := 1
		mut best_val := f32(0.0)
		i = 0
		for i < fft_half {
			rr := re[i]
			ii := im[i]
			m := fast_sqrt(rr * rr + ii * ii) * inv_norm
			mn := fast_log_norm(m)
			mag[i] = mn
			// Smooth fast attack / medium release for studio bar polish
			prev := mag_sm[i]
			sm := if mn > prev { prev * f32(0.28) + mn * f32(0.72) } else { prev * f32(0.72) + mn * f32(0.28) }
			mag_sm[i] = sm
			// Peak-hold needle
			pkh := pk[i] * f32(0.975)
			pk[i] = if mn > pkh { mn } else { pkh }
			if i >= 2 && m > best_val {
				best_val = m
				best_bin = i
			}
			i++
		}
		g_fft.peak_hz = finite_or(f32(best_bin) * (sample_rate_hz / f32(fft_n)), f32(0.0))
		g_fft.peak_mag = finite_or(clamp_f32(best_val, f32(0.0), f32(10.0)), f32(0.0))
	}
}

@[direct_array_access]
fn synthesize_frame(dt f32, mod_scale f32, drive_scale f32) {
	mut sig := unsafe { &f32(g_fft.sig.data) }
	t := g_fft.phase_t
	p := g_fft.preset

	// Blend interactive pointer sweep directly onto carrier frequency and modulation index
	ia := g_fft.int_active
	inv_sr := two_pi_f32 / sample_rate_hz

	unsafe {
		mut i := 0
		if p == 0 {
			// Preset 0: Harmonic Chirp & Overtone Sweep
			base_f0 := f32(250.0) + f32(175.0) * fast_sin(t * f32(0.85)) + f32(65.0) * fast_sin(t * f32(1.93))
			f0 := base_f0 * (f32(1.0) - ia) + (f32(90.0) + g_fft.int_x * f32(720.0)) * ia
			fm_depth := (f32(52.0) + f32(42.0) * fast_cos(t * f32(0.62))) * mod_scale * (f32(1.0) + ia * g_fft.int_y * f32(2.6))
			fm_rate := f32(11.0) + f32(5.0) * fast_sin(t * f32(0.41))
			f2 := clamp_f32(f0 * f32(1.98) + f32(36.0) * fast_sin(t * f32(1.3)), f32(40.0), f32(960.0))
			f3 := clamp_f32(f0 * f32(2.97) - f32(24.0) * fast_cos(t * f32(0.77)), f32(60.0), f32(980.0))
			for i < fft_n {
				ts := t + f32(i) / sample_rate_hz
				fm := fast_sin(two_pi_f32 * fm_rate * ts) * (fm_depth / f32(fm_rate))
				s0 := f32(0.72) * fast_sin(f0 * inv_sr * f32(i) + g_fft.carrier_ph + fm * f32(0.28))
				s1 := f32(0.42) * fast_sin(f2 * inv_sr * f32(i) + g_fft.carrier_ph * f32(1.7))
				s2 := f32(0.26) * fast_sin(f3 * inv_sr * f32(i) + g_fft.mod_ph)
				sub := f32(0.18) * fast_sin((f0 * f32(0.5)) * inv_sr * f32(i) + g_fft.carrier_ph * f32(0.5))
				sig[i] = (s0 + s1 + s2 + sub) * drive_scale
				i++
			}
			g_fft.carrier_ph += f0 * two_pi_f32 * dt * f32(0.18)
			g_fft.mod_ph += f3 * two_pi_f32 * dt * f32(0.12)
		} else if p == 1 {
			// Preset 1: Dual-Tone Beating & AM/FM Sidebands (braided ribbons!)
			c1_base := f32(290.0) + f32(110.0) * fast_sin(t * f32(0.65))
			c1 := c1_base * (f32(1.0) - ia) + (f32(110.0) + g_fft.int_x * f32(650.0)) * ia
			c2 := clamp_f32(f32(590.0) - f32(130.0) * fast_sin(t * f32(0.65)) + f32(45.0) * fast_cos(t * f32(1.4)), f32(80.0), f32(940.0))
			mod_f := f32(56.0) + f32(34.0) * fast_sin(t * f32(0.9))
			am_d := clamp_f32((f32(0.55) + f32(0.38) * ia * g_fft.int_y) * mod_scale, f32(0.1), f32(1.2))
			for i < fft_n {
				u := f32(i) / sample_rate_hz
				am := f32(1.0) + am_d * fast_sin(two_pi_f32 * mod_f * u + g_fft.mod_ph)
				s1 := f32(0.56) * am * fast_sin(c1 * two_pi_f32 * u + g_fft.carrier_ph)
				s2 := f32(0.48) * fast_sin(c2 * two_pi_f32 * u - g_fft.carrier_ph * f32(0.8))
				s3 := f32(0.24) * fast_sin((c2 + f32(24.0)) * two_pi_f32 * u + g_fft.mod_ph)
				sig[i] = (s1 + s2 + s3) * drive_scale
				i++
			}
			g_fft.carrier_ph += c1 * two_pi_f32 * dt * f32(0.15)
			g_fft.mod_ph += mod_f * two_pi_f32 * dt * f32(0.22)
		} else {
			// Preset 2: Impulse & Resonant Ring-Down
			cycle := f32(t) - f32(i32(t * f32(0.55))) / f32(0.55)
			// Periodic sharp excitation envelope decaying into clean harmonic resonances
			env := f32(1.0) / (f32(1.0) + cycle * cycle * f32(9.5))
			base_f := f32(165.0) + f32(90.0) * fast_sin(t * f32(0.35))
			f_res := base_f * (f32(1.0) - ia) + (f32(85.0) + g_fft.int_x * f32(420.0)) * ia
			imp := if cycle < f32(0.08) { f32(1.0) - cycle * f32(12.5) } else { f32(0.0) }
			for i < fft_n {
				u := f32(i) / sample_rate_hz
				mut val := f32(0.0)
				val += f32(0.75) * env * fast_sin(f_res * two_pi_f32 * u + g_fft.carrier_ph)
				val += f32(0.52) * env * fast_sin(f_res * f32(2.01) * two_pi_f32 * u + g_fft.carrier_ph * f32(1.3))
				val += f32(0.38) * env * fast_sin(f_res * f32(3.15) * two_pi_f32 * u + g_fft.mod_ph)
				val += f32(0.25) * env * fast_sin(f_res * f32(4.42) * two_pi_f32 * u - g_fft.mod_ph)
				// Pseudo-broadband transient click during impulse
				if imp > f32(0.01) {
					n := fast_sin(f32(i * 127) + t * f32(431.0)) * imp * f32(0.95) * mod_scale
					val += n
				}
				sig[i] = val * drive_scale
				i++
			}
			g_fft.carrier_ph += f_res * two_pi_f32 * dt * f32(0.2)
			g_fft.mod_ph += f_res * two_pi_f32 * dt * f32(0.31)
		}
	}
	g_fft.phase_t += dt * f32(2.15)
}

@[direct_array_access]
fn push_waterfall_row() {
	rows := int(g_fft.wf_rows)
	if rows <= 1 {
		return
	}
	mut wf := unsafe { &f32(g_fft.wf_data.data) }
	mag := unsafe { &f32(g_fft.mag.data) }
	unsafe {
		// Scroll rows downward by 1 so newest spectrum enters at row 0 (top of waterfall)
		mut y := rows - 1
		for y > 0 {
			dst := y * fft_half
			src := (y - 1) * fft_half
			mut k := 0
			for k < fft_half {
				wf[dst + k] = wf[src + k]
				k++
			}
			y--
		}
		mut k := 0
		for k < fft_half {
			wf[k] = mag[k]
			k++
		}
	}
}

@[inline]
fn blend_px(dst u32, r u32, g u32, b u32) u32 {
	dr := (dst & u32(0xff)) + r
	dg := ((dst >> 8) & u32(0xff)) + g
	db := ((dst >> 16) & u32(0xff)) + b
	rr := if dr > u32(255) { u32(255) } else { dr }
	rg := if dg > u32(255) { u32(255) } else { dg }
	rb := if db > u32(255) { u32(255) } else { db }
	return u32(0xff000000) | (rb << 16) | (rg << 8) | rr
}

@[direct_array_access]
fn render_analyzer() {
	w := g_fft.w
	h := g_fft.h
	top_h := (h * 52) / 100
	div_y := top_h
	wf_y0 := div_y + 2
	wf_h := h - wf_y0

	mut fb := unsafe { &u32(g_fft.fb.data) }
	mag_sm := unsafe { &f32(g_fft.mag_sm.data) }
	pk := unsafe { &f32(g_fft.peak_hold.data) }
	sig := unsafe { &f32(g_fft.sig.data) }
	wf := unsafe { &f32(g_fft.wf_data.data) }
	slut := unsafe { &u32(g_fft.spec_lut.data) }
	blut := unsafe { &u32(g_fft.bar_lut.data) }

	mut cs := u32(0x811c9dc5)
	unsafe {
		// 1) Top panel backdrop with subtle studio oscilloscope graticule
		mut y := i32(0)
		for y < top_h {
			is_hgrid := (y % 18 == 0) && y > 0
			row := int(y * w)
			mut x := i32(0)
			for x < w {
				is_vgrid := (x % 28 == 0) && x > 0
				if is_hgrid || is_vgrid {
					fb[row + int(x)] = u32(0xff231710) // faint cool slate-blue gridline
				} else {
					fb[row + int(x)] = u32(0xff140904) // deep studio obsidian navy
				}
				x++
			}
			y++
		}

		// 2) Luminous interpolated FFT harmonic spectrum bars + peak-hold needles
		mut x := i32(0)
		inv_w := f32(fft_half - 2) / f32(w - 1)
		max_bar_h := f32(top_h - 8)
		for x < w {
			fb_f := f32(x) * inv_w
			i0 := clamp_i32(i32(fb_f), 0, fft_half - 2)
			frac := fb_f - f32(i0)
			val := mag_sm[i0] * (f32(1.0) - frac) + mag_sm[i0 + 1] * frac
			pk_val := pk[i0] * (f32(1.0) - frac) + pk[i0 + 1] * frac

			bar_h := clamp_i32(i32(val * max_bar_h), 0, top_h - 4)
			y_top := top_h - 1 - bar_h
			// Subtle vertical column gap every 2 px for crisp studio analyzer bars
			is_gap := (x % 3) == 2
			bar_scale := if is_gap { f32(0.28) } else { f32(1.0) }

			mut by := top_h - 1
			for by >= y_top {
				hfrac := f32(top_h - 1 - by) / max_bar_h
				li := clamp_i32(i32(hfrac * f32(255.0)), 0, 255)
				col := blut[li]
				cr := u32(f32(col & u32(0xff)) * bar_scale)
				cg := u32(f32((col >> 8) & u32(0xff)) * bar_scale)
				cb := u32(f32((col >> 16) & u32(0xff)) * bar_scale)
				fb[int(by * w + x)] = u32(0xff000000) | (cb << 16) | (cg << 8) | cr
				by--
			}
			// Soft tip glow just above bar crest
			if y_top >= 2 && !is_gap && bar_h > 2 {
				fb[int(y_top * w + x)] = u32(0xffffffff)
				fb[int((y_top - 1) * w + x)] = blend_px(fb[int((y_top - 1) * w + x)], 90, 140, 180)
			}

			// Floating peak-hold needle
			pk_y := clamp_i32(top_h - 1 - i32(pk_val * max_bar_h), 2, top_h - 2)
			if !is_gap && pk_y < y_top {
				fb[int(pk_y * w + x)] = u32(0xff9cf5fe) // crisp pale gold peak needle
			}
			x++
		}

		// 3) Smooth linearly-interpolated electric-cyan oscilloscope trace cleanly below top HUD chips
		osc_cy := f32(top_h) * f32(0.46)
		osc_amp := f32(top_h) * f32(0.14)
		mut prev_y := osc_cy
		x = 0
		for x < w {
			// Linearly interpolate first 56 samples for silky-smooth sweeping analog phosphor curve
			s_f := f32(x) * f32(55.0) / f32(w - 1)
			i0 := clamp_i32(i32(s_f), 0, fft_n - 2)
			frac := s_f - f32(i0)
			sv := sig[i0] * (f32(1.0) - frac) + sig[i0 + 1] * frac
			sy := clamp_f32(osc_cy - sv * osc_amp, f32(17.0), f32(top_h - 6))
			if x == 0 {
				prev_y = sy
			}
			y_lo := i32(if prev_y < sy { prev_y } else { sy })
			y_hi := i32(if prev_y > sy { prev_y } else { sy })
			mut yy := y_lo
			for yy <= y_hi {
				if yy >= 1 && yy < top_h - 1 {
					idx := int(yy * w + x)
					fb[idx] = u32(0xfffffef4) // crisp white-cyan phosphor core
					fb[idx - int(w)] = blend_px(fb[idx - int(w)], 8, 95, 145)
					fb[idx + int(w)] = blend_px(fb[idx + int(w)], 8, 95, 145)
				}
				yy++
			}
			prev_y = sy
			x++
		}

		// 4) Crisp illuminated glass divider bar separating analyzer & waterfall
		mut dx := i32(0)
		for dx < w {
			if div_y >= 0 && div_y < h {
				fb[int(div_y * w + dx)] = u32(0xfff8bd38) // crisp sky-cyan accent hairline
			}
			if div_y + 1 < h {
				fb[int((div_y + 1) * w + dx)] = u32(0xff1e1008)
			}
			dx++
		}

		// 5) Real-time scrolling waterfall spectrogram (Plasma / Magma / Gold LUT)
		mut ry := i32(0)
		for ry < wf_h {
			py := wf_y0 + ry
			src_row := clamp_i32(ry, 0, g_fft.wf_rows - 1) * fft_half
			dst_row := int(py * w)
			x = 0
			for x < w {
				fb_f := f32(x) * inv_w
				i0 := clamp_i32(i32(fb_f), 0, fft_half - 2)
				frac := fb_f - f32(i0)
				v := wf[int(src_row) + int(i0)] * (f32(1.0) - frac) + wf[int(src_row) + int(i0) + 1] * frac
				li := clamp_i32(i32(v * f32(255.0)), 0, 255)
				px := slut[li]
				fb[dst_row + int(x)] = px
				if (x & 15) == 0 && (ry & 3) == 0 {
					cs = (cs ^ px) * u32(0x01000193)
				}
				x++
			}
			ry++
		}

		// Subtle vertical interactive frequency cursor marker when dragging
		if g_fft.int_active > f32(0.05) {
			cx := clamp_i32(i32(g_fft.int_x * f32(w - 1)), 1, w - 2)
			mut cy := i32(0)
			for cy < h {
				fb[int(cy * w + cx)] = blend_px(fb[int(cy * w + cx)], 110, 145, 175)
				cy++
			}
		}
	}

	g_fft.checksum = cs ^ u32(g_fft.step_count * 2654435761)
}

fn seed_preset(preset i32) {
	p := clamp_i32(preset, 0, 2)
	g_fft.preset = p
	g_fft.step_count = 0
	g_fft.phase_t = f32(0.0)
	g_fft.carrier_ph = f32(0.0)
	g_fft.mod_ph = f32(0.0)
	g_fft.int_active = f32(0.0)

	// Clear history buffers
	mut mag_sm := unsafe { &f32(g_fft.mag_sm.data) }
	mut pk := unsafe { &f32(g_fft.peak_hold.data) }
	mut wf := unsafe { &f32(g_fft.wf_data.data) }
	unsafe {
		mut i := 0
		for i < fft_half {
			mag_sm[i] = f32(0.0)
			pk[i] = f32(0.0)
			i++
		}
		total_wf := int(g_fft.wf_rows * fft_half)
		i = 0
		for i < total_wf {
			wf[i] = f32(0.0)
			i++
		}
	}

	// Pre-warm entire waterfall so Frame 0 is immediately saturated with sweeping harmonics!
	warm := int(g_fft.wf_rows) + 8
	mut k := 0
	for k < warm {
		synthesize_frame(f32(0.018), f32(1.0), f32(1.0))
		run_radix2_fft()
		push_waterfall_row()
		k++
	}
}

// ---------- EXPORTED FREESTANDING ABI ----------

@[export: 'sim_init']
pub fn sim_init(w i32, h i32, preset i32) i32 {
	if w < 16 || h < 16 || w > max_grid_dim || h > max_grid_dim {
		return 0
	}
	if i64(w) * i64(h) > i64(max_grid_cells) {
		return 0
	}
	g_fft.w = w
	g_fft.h = h
	top_h := (h * 52) / 100
	g_fft.wf_rows = clamp_i32(h - (top_h + 2), 8, max_grid_dim)
	if g_fft.cap == 0 {
		cap_n := max_grid_cells
		g_fft.bitrev = []i32{len: fft_n}
		g_fft.tw_cos = []f32{len: fft_half}
		g_fft.tw_sin = []f32{len: fft_half}
		g_fft.hann = []f32{len: fft_n}
		g_fft.sig = []f32{len: fft_n}
		g_fft.fft_re = []f32{len: fft_n}
		g_fft.fft_im = []f32{len: fft_n}
		g_fft.mag = []f32{len: fft_half}
		g_fft.mag_sm = []f32{len: fft_half}
		g_fft.peak_hold = []f32{len: fft_half}
		g_fft.wf_data = []f32{len: max_grid_dim * fft_half}
		g_fft.spec_lut = []u32{len: 256}
		g_fft.bar_lut = []u32{len: 256}
		g_fft.fb = []u32{len: cap_n}
		g_fft.cap = i32(cap_n)
		build_tables()
	}
	seed_preset(preset)
	render_analyzer()
	return 1
}

@[export: 'sim_reset']
pub fn sim_reset(preset i32) {
	if g_fft.w <= 0 || g_fft.h <= 0 {
		return
	}
	seed_preset(preset)
	render_analyzer()
}

@[export: 'sim_step']
pub fn sim_step(dt f32, mod_scale f32, drive_scale f32, substeps i32) {
	if g_fft.w <= 2 || g_fft.h <= 2 {
		return
	}
	cdt := clamp_f32(finite_or(dt, f32(0.016)), f32(0.002), f32(0.04))
	cm := clamp_f32(finite_or(mod_scale, f32(1.0)), f32(0.1), f32(2.5))
	cd := clamp_f32(finite_or(drive_scale, f32(1.0)), f32(0.3), f32(2.0))
	subs := clamp_i32(substeps, 1, 4)

	mut s := i32(0)
	for s < subs {
		synthesize_frame(cdt, cm, cd)
		run_radix2_fft()
		push_waterfall_row()
		s++
	}
	g_fft.int_active *= f32(0.88)
	if g_fft.int_active < f32(0.01) {
		g_fft.int_active = f32(0.0)
	}
	g_fft.step_count++
	render_analyzer()
}

@[export: 'sim_interact']
pub fn sim_interact(nx f32, ny f32, active f32) {
	snx := clamp_f32(finite_or(nx, f32(0.5)), f32(0.0), f32(1.0))
	sny := clamp_f32(finite_or(ny, f32(0.5)), f32(0.0), f32(1.0))
	sa := clamp_f32(finite_or(active, f32(0.0)), f32(0.0), f32(1.0))
	g_fft.int_x = snx
	g_fft.int_y = sny
	g_fft.int_active = sa
}

@[export: 'sim_fb_ptr']
@[unsafe]
pub fn sim_fb_ptr() &u32 {
	return unsafe { &u32(g_fft.fb.data) }
}

@[export: 'sim_width']
pub fn sim_width() i32 {
	return g_fft.w
}

@[export: 'sim_height']
pub fn sim_height() i32 {
	return g_fft.h
}

@[export: 'sim_step_count']
pub fn sim_step_count() i32 {
	return g_fft.step_count
}

@[export: 'sim_peak_hz']
pub fn sim_peak_hz() f32 {
	return g_fft.peak_hz
}

@[export: 'sim_peak_mag']
pub fn sim_peak_mag() f32 {
	return g_fft.peak_mag
}

@[export: 'sim_checksum']
pub fn sim_checksum() u32 {
	return g_fft.checksum
}

fn main() {}
