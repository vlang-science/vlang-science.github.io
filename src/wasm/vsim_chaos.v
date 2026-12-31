module main

const max_grid_cells = 65536
const max_grid_dim = 256
const pi_f32 = f32(3.14159265359)
const two_pi_f32 = f32(6.28318530718)
const half_pi_f32 = f32(1.57079632679)

const n_pend = 48
const n_body = 120
const n_mag = 64

struct ChaosSim {
mut:
	w          i32
	h          i32
	cap        i32
	preset     i32
	step_count i32
	energy     f32
	spread     f32
	checksum   u32
	sim_time   f32

	// Pointer gravity well / impulse interaction
	int_x        f32
	int_y        f32
	int_strength f32
	int_decay    f32

	// Persistent HDR trail accumulation buffers (cap = max_grid_cells)
	tr []f32
	tg []f32
	tb []f32
	// Subtle static background vignette/grid RGB (packed into 3 flat arrays or computed cleanly)
	bg_r []f32
	bg_g []f32
	bg_b []f32
	fb   []u32

	// LUTs
	aces_lut []u32
	sin_lut  []f32

	// Preset 0: 48 double pendulums (SoA)
	p_t1  []f32
	p_t2  []f32
	p_w1  []f32
	p_w2  []f32
	p_px1 []f32
	p_py1 []f32
	p_px2 []f32
	p_py2 []f32
	p_cr  []f32
	p_cg  []f32
	p_cb  []f32

	// Preset 1: 120-body softened gravitational galaxy merger (SoA)
	b_x  []f32
	b_y  []f32
	b_vx []f32
	b_vy []f32
	b_ax []f32
	b_ay []f32
	b_m  []f32
	b_px []f32
	b_py []f32
	b_g  []i32 // galaxy id (0 or 1)

	// Preset 2: 64 magnetic driven pendulum basin trajectories (SoA)
	m_x  []f32
	m_y  []f32
	m_vx []f32
	m_vy []f32
	m_px []f32
	m_py []f32
	m_cr []f32
	m_cg []f32
	m_cb []f32
}

__global (
	g_ch ChaosSim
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

// Fast pure-V square root (Newton-Raphson seeded via bit hack for zero host imports)
@[inline]
fn fast_sqrt(x f32) f32 {
	if x <= f32(0.0) {
		return f32(0.0)
	}
	mut y := x
	mut i := i32(0)
	unsafe {
		mut ip := &u32(&y)
		*ip = u32(0x5f3759df) - (*ip >> 1)
		_ = i
	}
	// Two Newton-Raphson iterations for rsqrt(x)
	xh := f32(0.5) * x
	y = y * (f32(1.5) - xh * y * y)
	y = y * (f32(1.5) - xh * y * y)
	return x * y
}

@[inline]
fn fast_rsqrt(x f32) f32 {
	if x <= f32(1e-12) {
		return f32(1e6)
	}
	mut y := x
	unsafe {
		mut ip := &u32(&y)
		*ip = u32(0x5f3759df) - (*ip >> 1)
	}
	xh := f32(0.5) * x
	y = y * (f32(1.5) - xh * y * y)
	y = y * (f32(1.5) - xh * y * y)
	return y
}

@[inline]
fn fast_sin_poly(x_ f32) f32 {
	mut x := x_
	for x > pi_f32 {
		x -= two_pi_f32
	}
	for x < -pi_f32 {
		x += two_pi_f32
	}
	// Reduce to [-pi/2, pi/2] for max accuracy
	if x > half_pi_f32 {
		x = pi_f32 - x
	} else if x < -half_pi_f32 {
		x = -pi_f32 - x
	}
	x2 := x * x
	return x * (f32(1.0) - x2 * (f32(0.16666667) - x2 * (f32(0.00833333) - x2 * f32(0.00019841))))
}

@[inline]
fn fast_cos_poly(x f32) f32 {
	return fast_sin_poly(x + half_pi_f32)
}

// Deterministic xorshift32 PRNG step for reproducible initial galaxy discs
@[inline]
fn rng_step(s_ u32) u32 {
	mut s := s_
	s ^= s << 13
	s ^= s >> 17
	s ^= s << 5
	return s
}

@[inline]
fn rng_unit(s u32) f32 {
	return f32(s & u32(0x00ffffff)) * f32(1.0 / 16777216.0)
}

@[direct_array_access]
fn build_luts() {
	mut aces := unsafe { &u32(g_ch.aces_lut.data) }
	mut sinl := unsafe { &f32(g_ch.sin_lut.data) }
	unsafe {
		mut i := 0
		for i < 1024 {
			// ACES filmic tone-mapping curve for HDR [0, 8.0] -> [0, 255]
			x := f32(i) * f32(8.0 / 1023.0)
			num := x * (f32(2.51) * x + f32(0.03))
			den := x * (f32(2.43) * x + f32(0.59)) + f32(0.14)
			mut y := clamp_f32(num / den, f32(0.0), f32(1.0))
			// Slight gamma lift for deep OLED luminosity
			y = clamp_f32(fast_sqrt(y) * f32(0.86) + y * f32(0.18), f32(0.0), f32(1.0))
			aces[i] = u32(y * f32(255.0))
			i++
		}
		i = 0
		for i < 512 {
			sinl[i] = fast_sin_poly(f32(i) * two_pi_f32 / f32(512.0))
			i++
		}
	}
}

@[inline]
fn hsv_to_rgb(h_ f32, s f32, v f32) (f32, f32, f32) {
	mut h := h_
	for h < f32(0.0) {
		h += f32(1.0)
	}
	for h >= f32(1.0) {
		h -= f32(1.0)
	}
	sector := h * f32(6.0)
	i := i32(sector)
	f := sector - f32(i)
	p := v * (f32(1.0) - s)
	q := v * (f32(1.0) - s * f)
	t := v * (f32(1.0) - s * (f32(1.0) - f))
	if i == 0 {
		return v, t, p
	}
	if i == 1 {
		return q, v, p
	}
	if i == 2 {
		return p, v, t
	}
	if i == 3 {
		return p, q, v
	}
	if i == 4 {
		return t, p, v
	}
	return v, p, q
}

@[direct_array_access]
fn build_background(preset i32) {
	w := g_ch.w
	h := g_ch.h
	mut bg_r := unsafe { &f32(g_ch.bg_r.data) }
	mut bg_g := unsafe { &f32(g_ch.bg_g.data) }
	mut bg_b := unsafe { &f32(g_ch.bg_b.data) }
	cx := f32(w) * f32(0.5)
	cy := if preset == 0 { f32(h) * f32(0.42) } else { f32(h) * f32(0.50) }
	inv_r := f32(1.0) / (f32(w) * f32(0.58))
	unsafe {
		mut y := i32(0)
		for y < h {
			dy := (f32(y) - cy) * inv_r * f32(1.2)
			mut x := i32(0)
			for x < w {
				dx := (f32(x) - cx) * inv_r
				d2 := dx * dx + dy * dy
				glow := f32(1.0) / (f32(1.0) + d2 * f32(2.8))
				idx := int(y * w + x)
				// Smooth high-precision sRGB background [0..255] (added post-ACES for zero banding!)
				if preset == 0 {
					bg_r[idx] = f32(2.5) + glow * f32(5.5)
					bg_g[idx] = f32(5.0) + glow * f32(11.0)
					bg_b[idx] = f32(13.0) + glow * f32(24.0)
				} else if preset == 1 {
					bg_r[idx] = f32(2.0) + glow * f32(7.0)
					bg_g[idx] = f32(3.5) + glow * f32(8.0)
					bg_b[idx] = f32(10.0) + glow * f32(21.0)
				} else {
					bg_r[idx] = f32(3.0) + glow * f32(7.0)
					bg_g[idx] = f32(5.0) + glow * f32(10.0)
					bg_b[idx] = f32(12.0) + glow * f32(20.0)
				}
				// Whisper-subtle precision instrument grid every 30 px
				if (x % 30 == 0 || y % 30 == 0) && x > 0 && y > 0 {
					bg_r[idx] += f32(3.0)
					bg_g[idx] += f32(4.5)
					bg_b[idx] += f32(8.0)
				}
				x++
			}
			y++
		}
	}
}

@[direct_array_access]
fn clear_trails() {
	n := int(g_ch.w * g_ch.h)
	mut tr := unsafe { &f32(g_ch.tr.data) }
	mut tg := unsafe { &f32(g_ch.tg.data) }
	mut tb := unsafe { &f32(g_ch.tb.data) }
	unsafe {
		mut i := 0
		for i < n {
			tr[i] = f32(0.0)
			tg[i] = f32(0.0)
			tb[i] = f32(0.0)
			i++
		}
	}
}

// Add soft glowing pixel splat to HDR trail buffer (clamped bounds, zero branches inside)
@[direct_array_access]
@[inline]
fn add_hdr_pixel(ix i32, iy i32, r f32, g f32, b f32) {
	w := g_ch.w
	h := g_ch.h
	if ix < 0 || ix >= w || iy < 0 || iy >= h {
		return
	}
	idx := int(iy * w + ix)
	mut tr := unsafe { &f32(g_ch.tr.data) }
	mut tg := unsafe { &f32(g_ch.tg.data) }
	mut tb := unsafe { &f32(g_ch.tb.data) }
	unsafe {
		tr[idx] += r
		tg[idx] += g
		tb[idx] += b
	}
}

// Soft 3x3 Gaussian-like glow splat for luminous ribbons and star cores
@[direct_array_access]
fn add_glow_disc(fx f32, fy f32, r f32, g f32, b f32, radius i32) {
	w := g_ch.w
	h := g_ch.h
	cx := i32(fx + f32(0.5))
	cy := i32(fy + f32(0.5))
	if cx < -radius || cx >= w + radius || cy < -radius || cy >= h + radius {
		return
	}
	mut tr := unsafe { &f32(g_ch.tr.data) }
	mut tg := unsafe { &f32(g_ch.tg.data) }
	mut tb := unsafe { &f32(g_ch.tb.data) }
	inv_s := f32(1.0) / f32(radius * radius + 1)
	unsafe {
		mut dy := -radius
		for dy <= radius {
			py := cy + dy
			if py >= 0 && py < h {
				fy_d := f32(py) - fy
				row := int(py * w)
				mut dx := -radius
				for dx <= radius {
					px := cx + dx
					if px >= 0 && px < w {
						fx_d := f32(px) - fx
						d2 := fx_d * fx_d + fy_d * fy_d
						fall := f32(1.0) / (f32(1.0) + d2 * inv_s * f32(4.2))
						wgt := fall * fall
						idx := row + int(px)
						tr[idx] += r * wgt
						tg[idx] += g * wgt
						tb[idx] += b * wgt
					}
					dx++
				}
			}
			dy++
		}
	}
}

// Smooth anti-aliased HDR line drawer between previous and current positions
@[direct_array_access]
fn draw_hdr_line(x0 f32, y0 f32, x1 f32, y1 f32, r f32, g f32, b f32) {
	dx := x1 - x0
	dy := y1 - y0
	dist := abs_f32(dx) + abs_f32(dy)
	mut steps := i32(dist * f32(1.35)) + 1
	if steps > 40 {
		steps = 40
	}
	inv_steps := f32(1.0) / f32(steps)
	sx := dx * inv_steps
	sy := dy * inv_steps
	mut px := x0
	mut py := y0
	mut i := i32(0)
	w := g_ch.w
	h := g_ch.h
	mut tr := unsafe { &f32(g_ch.tr.data) }
	mut tg := unsafe { &f32(g_ch.tg.data) }
	mut tb := unsafe { &f32(g_ch.tb.data) }
	unsafe {
		for i <= steps {
			ix := i32(px)
			iy := i32(py)
			if ix >= 0 && ix < w - 1 && iy >= 0 && iy < h - 1 {
				fx := px - f32(ix)
				fy := py - f32(iy)
				w00 := (f32(1.0) - fx) * (f32(1.0) - fy)
				w10 := fx * (f32(1.0) - fy)
				w01 := (f32(1.0) - fx) * fy
				w11 := fx * fy
				i00 := int(iy * w + ix)
				i10 := i00 + 1
				i01 := i00 + int(w)
				i11 := i01 + 1
				tr[i00] += r * w00
				tg[i00] += g * w00
				tb[i00] += b * w00
				tr[i10] += r * w10
				tg[i10] += g * w10
				tb[i10] += b * w10
				tr[i01] += r * w01
				tg[i01] += g * w01
				tb[i01] += b * w01
				tr[i11] += r * w11
				tg[i11] += g * w11
				tb[i11] += b * w11
			}
			px += sx
			py += sy
			i++
		}
	}
}

// Overlay transient crisp line straight into framebuffer (for pendulum arms & lensing ring)
@[direct_array_access]
fn overlay_fb_line(x0 f32, y0 f32, x1 f32, y1 f32, r f32, g f32, b f32) {
	w := g_ch.w
	h := g_ch.h
	dx := x1 - x0
	dy := y1 - y0
	dist := abs_f32(dx) + abs_f32(dy)
	mut steps := i32(dist * f32(1.2)) + 1
	if steps > 120 {
		steps = 120
	}
	inv_s := f32(1.0) / f32(steps)
	sx := dx * inv_s
	sy := dy * inv_s
	mut px := x0
	mut py := y0
	mut fb := unsafe { &u32(g_ch.fb.data) }
	mut i := i32(0)
	unsafe {
		for i <= steps {
			ix := i32(px + f32(0.5))
			iy := i32(py + f32(0.5))
			if ix >= 0 && ix < w && iy >= 0 && iy < h {
				idx := int(iy * w + ix)
				cur := fb[idx]
				cr := f32(cur & u32(0xff)) + r * f32(255.0)
				cg := f32((cur >> 8) & u32(0xff)) + g * f32(255.0)
				cb := f32((cur >> 16) & u32(0xff)) + b * f32(255.0)
				ur := if cr > f32(255.0) { u32(255) } else { u32(cr) }
				ug := if cg > f32(255.0) { u32(255) } else { u32(cg) }
				ub := if cb > f32(255.0) { u32(255) } else { u32(cb) }
				fb[idx] = u32(0xff000000) | (ub << 16) | (ug << 8) | ur
			}
			px += sx
			py += sy
			i++
		}
	}
}

@[direct_array_access]
fn decay_trails(factor f32) {
	n := int(g_ch.w * g_ch.h)
	mut tr := unsafe { &f32(g_ch.tr.data) }
	mut tg := unsafe { &f32(g_ch.tg.data) }
	mut tb := unsafe { &f32(g_ch.tb.data) }
	unsafe {
		mut i := 0
		for i < n {
			tr[i] *= factor
			tg[i] *= factor
			tb[i] *= factor
			i++
		}
	}
}

// ---------- PRESET 0: 48-MEMBER BUTTERFLY EFFECT DOUBLE-PENDULUM ENSEMBLE ----------

@[inline]
fn dp_deriv(t1 f32, t2 f32, w1 f32, w2 f32, grav f32, damp f32, tx f32, ty f32, force f32) (f32, f32, f32, f32) {
	delta := t1 - t2
	sd := fast_sin_poly(delta)
	cd := fast_cos_poly(delta)
	st1 := fast_sin_poly(t1)
	ct1 := fast_cos_poly(t1)
	st2 := fast_sin_poly(t2)
	ct2 := fast_cos_poly(t2)
	// Equal masses m1=m2=1, lengths l1=l2=1
	den1 := f32(2.0) - cd * cd
	inv_d := f32(1.0) / den1
	w1_2 := w1 * w1
	w2_2 := w2 * w2
	mut a1 := (-grav * f32(3.0) * st1 - grav * fast_sin_poly(t1 - f32(2.0) * t2) - f32(2.0) * sd * (w2_2 + w1_2 * cd)) * inv_d
	mut a2 := (f32(2.0) * sd * (w1_2 * f32(2.0) + grav * f32(2.0) * ct1 + w2_2 * cd)) * inv_d
	// Optional interactive pointer attraction on outer bob
	if force > f32(0.001) {
		x2 := st1 + st2
		y2 := ct1 + ct2
		fx := clamp_f32(tx - x2, f32(-2.5), f32(2.5)) * force
		fy := clamp_f32(ty - y2, f32(-2.5), f32(2.5)) * force
		a1 += (fx * ct1 - fy * st1) * f32(0.55)
		a2 += (fx * ct2 - fy * st2) * f32(0.95)
	}
	a1 -= damp * w1
	a2 -= damp * w2
	return w1, w2, a1, a2
}

@[direct_array_access]
fn seed_butterfly() {
	w := g_ch.w
	h := g_ch.h
	cx := f32(w) * f32(0.50)
	cy := f32(h) * f32(0.42)
	arm := f32(h) * f32(0.215)

	mut t1 := unsafe { &f32(g_ch.p_t1.data) }
	mut t2 := unsafe { &f32(g_ch.p_t2.data) }
	mut w1 := unsafe { &f32(g_ch.p_w1.data) }
	mut w2 := unsafe { &f32(g_ch.p_w2.data) }
	mut px1 := unsafe { &f32(g_ch.p_px1.data) }
	mut py1 := unsafe { &f32(g_ch.p_py1.data) }
	mut px2 := unsafe { &f32(g_ch.p_px2.data) }
	mut py2 := unsafe { &f32(g_ch.p_py2.data) }
	mut cr := unsafe { &f32(g_ch.p_cr.data) }
	mut cg := unsafe { &f32(g_ch.p_cg.data) }
	mut cb := unsafe { &f32(g_ch.p_cb.data) }

	unsafe {
		mut i := 0
		for i < n_pend {
			// Exact 0.0002 rad butterfly divergence between neighboring pendulums!
			ang1 := f32(2.34) + f32(i) * f32(0.0002)
			ang2 := f32(1.96) + f32(i) * f32(0.0002)
			t1[i] = ang1
			t2[i] = ang2
			w1[i] = f32(0.0)
			w2[i] = f32(0.0)
			x1 := cx + arm * fast_sin_poly(ang1)
			y1 := cy + arm * fast_cos_poly(ang1)
			x2 := x1 + arm * fast_sin_poly(ang2)
			y2 := y1 + arm * fast_cos_poly(ang2)
			px1[i] = x1
			py1[i] = y1
			px2[i] = x2
			py2[i] = y2
			// Rainbow-bioluminescent sweep: electric cyan (0.52) -> blue -> violet -> magenta -> amber -> gold -> emerald
			hue := f32(0.50) + f32(i) * f32(0.86 / f32(n_pend))
			r, g, b := hsv_to_rgb(hue, f32(0.96), f32(1.0))
			cr[i] = r
			cg[i] = g
			cb[i] = b
			i++
		}
	}
	// Pre-warm so Frame 0 bursts immediately with silky rainbow chaos ribbons!
	mut k := 0
	for k < 285 {
		step_butterfly(f32(0.020), f32(9.81), f32(0.002), 2, k > 190)
		k++
	}
}

@[direct_array_access]
fn step_butterfly(dt f32, grav f32, damp f32, substeps i32, draw_trails bool) {
	w := g_ch.w
	h := g_ch.h
	cx := f32(w) * f32(0.50)
	cy := f32(h) * f32(0.42)
	arm := f32(h) * f32(0.215)
	inv_arm := f32(1.0) / arm
	if draw_trails {
		decay_trails(f32(0.942))
	} else {
		decay_trails(f32(0.90))
	}

	tx := (g_ch.int_x * f32(w) - cx) * inv_arm
	ty := (g_ch.int_y * f32(h) - cy) * inv_arm
	force := g_ch.int_strength * f32(14.0)

	hdt := dt / f32(substeps)
	hh := hdt * f32(0.5)
	h6 := hdt * f32(0.16666667)

	mut t1 := unsafe { &f32(g_ch.p_t1.data) }
	mut t2 := unsafe { &f32(g_ch.p_t2.data) }
	mut w1 := unsafe { &f32(g_ch.p_w1.data) }
	mut w2 := unsafe { &f32(g_ch.p_w2.data) }
	mut px1 := unsafe { &f32(g_ch.p_px1.data) }
	mut py1 := unsafe { &f32(g_ch.p_py1.data) }
	mut px2 := unsafe { &f32(g_ch.p_px2.data) }
	mut py2 := unsafe { &f32(g_ch.p_py2.data) }
	mut cr := unsafe { &f32(g_ch.p_cr.data) }
	mut cg := unsafe { &f32(g_ch.p_cg.data) }
	mut cb := unsafe { &f32(g_ch.p_cb.data) }

	mut energy_sum := f32(0.0)
	mut mean_x := f32(0.0)
	mut mean_y := f32(0.0)
	mut spread_acc := f32(0.0)

	unsafe {
		mut i := 0
		for i < n_pend {
			mut a1 := t1[i]
			mut a2 := t2[i]
			mut o1 := w1[i]
			mut o2 := w2[i]
			mut s := i32(0)
			for s < substeps {
				k1_t1, k1_t2, k1_w1, k1_w2 := dp_deriv(a1, a2, o1, o2, grav, damp, tx, ty, force)
				k2_t1, k2_t2, k2_w1, k2_w2 := dp_deriv(a1 + hh * k1_t1, a2 + hh * k1_t2, o1 + hh * k1_w1, o2 + hh * k1_w2, grav, damp, tx, ty, force)
				k3_t1, k3_t2, k3_w1, k3_w2 := dp_deriv(a1 + hh * k2_t1, a2 + hh * k2_t2, o1 + hh * k2_w1, o2 + hh * k2_w2, grav, damp, tx, ty, force)
				k4_t1, k4_t2, k4_w1, k4_w2 := dp_deriv(a1 + hdt * k3_t1, a2 + hdt * k3_t2, o1 + hdt * k3_w1, o2 + hdt * k3_w2, grav, damp, tx, ty, force)
				a1 += h6 * (k1_t1 + f32(2.0) * k2_t1 + f32(2.0) * k3_t1 + k4_t1)
				a2 += h6 * (k1_t2 + f32(2.0) * k2_t2 + f32(2.0) * k3_t2 + k4_t2)
				o1 += h6 * (k1_w1 + f32(2.0) * k2_w1 + f32(2.0) * k3_w1 + k4_w1)
				o2 += h6 * (k1_w2 + f32(2.0) * k2_w2 + f32(2.0) * k3_w2 + k4_w2)
				s++
			}
			// Keep angular speeds sanitized
			o1 = clamp_f32(finite_or(o1, f32(0.0)), f32(-22.0), f32(22.0))
			o2 = clamp_f32(finite_or(o2, f32(0.0)), f32(-26.0), f32(26.0))
			t1[i] = finite_or(a1, f32(2.34))
			t2[i] = finite_or(a2, f32(1.96))
			w1[i] = o1
			w2[i] = o2

			x1 := cx + arm * fast_sin_poly(a1)
			y1 := cy + arm * fast_cos_poly(a1)
			x2 := x1 + arm * fast_sin_poly(a2)
			y2 := y1 + arm * fast_cos_poly(a2)

			if draw_trails {
				draw_hdr_line(px2[i], py2[i], x2, y2, cr[i] * f32(0.24), cg[i] * f32(0.24), cb[i] * f32(0.24))
				// Subtle delicate inner-bob shimmer
				add_hdr_pixel(i32(x1), i32(y1), cr[i] * f32(0.03), cg[i] * f32(0.03), cb[i] * f32(0.04))
			}

			px1[i] = x1
			py1[i] = y1
			px2[i] = x2
			py2[i] = y2

			// Normalized energy proxy
			cd := fast_cos_poly(a1 - a2)
			ke := o1 * o1 + f32(0.5) * o2 * o2 + o1 * o2 * cd
			pe := -grav * (f32(2.0) * fast_cos_poly(a1) + fast_cos_poly(a2))
			energy_sum += ke + pe * f32(0.15)
			mean_x += x2
			mean_y += y2
			i++
		}
		mean_x /= f32(n_pend)
		mean_y /= f32(n_pend)
		i = 0
		for i < n_pend {
			dx := px2[i] - mean_x
			dy := py2[i] - mean_y
			spread_acc += fast_sqrt(dx * dx + dy * dy)
			i++
		}
	}
	g_ch.energy = finite_or(energy_sum / f32(n_pend), f32(0.0))
	g_ch.spread = finite_or(spread_acc / (f32(n_pend) * arm), f32(0.0))
}

// ---------- PRESET 1: 120-BODY GRAVITATIONAL GALAXY MERGER ----------

@[direct_array_access]
fn compute_nbody_accel(grav f32, eps2 f32) {
	mut bx := unsafe { &f32(g_ch.b_x.data) }
	mut by := unsafe { &f32(g_ch.b_y.data) }
	mut bax := unsafe { &f32(g_ch.b_ax.data) }
	mut bay := unsafe { &f32(g_ch.b_ay.data) }
	mut bm := unsafe { &f32(g_ch.b_m.data) }
	w := f32(g_ch.w)
	h := f32(g_ch.h)
	cx := w * f32(0.5)
	cy := h * f32(0.5)
	ix := g_ch.int_x * w
	iy := g_ch.int_y * h
	iforce := g_ch.int_strength * f32(42.0) * grav

	unsafe {
		mut i := 0
		for i < n_body {
			bax[i] = f32(0.0)
			bay[i] = f32(0.0)
			i++
		}
		// Dominant interactions: every body feels the 2 supermassive cores strongly + pairwise mutual gravity
		i = 0
		for i < n_body {
			xi := bx[i]
			yi := by[i]
			mi := bm[i]
			mut ax := f32(0.0)
			mut ay := f32(0.0)
			mut j := 0
			for j < n_body {
				if j != i {
					dx := bx[j] - xi
					dy := by[j] - yi
					d2 := dx * dx + dy * dy + eps2
					inv_d := fast_rsqrt(d2)
					inv_d3 := inv_d * inv_d * inv_d
					s := grav * bm[j] * inv_d3
					ax += dx * s
					ay += dy * s
				}
				j++
			}
			// Gentle large-radius tidal containment so escaped stars curve back into graceful arcs
			cdx := cx - xi
			cdy := cy - yi
			cd2 := cdx * cdx + cdy * cdy
			if cd2 > f32(1400.0) {
				pull := f32(0.0045)
				ax += cdx * pull
				ay += cdy * pull
			}
			// Interactive pointer gravity well
			if iforce > f32(0.01) {
				pdx := ix - xi
				pdy := iy - yi
				pd2 := pdx * pdx + pdy * pdy + f32(28.0)
				pinv := fast_rsqrt(pd2)
				ps := iforce * pinv * pinv * pinv
				ax += pdx * ps
				ay += pdy * ps
			}
			_ = mi
			bax[i] = clamp_f32(ax, f32(-140.0), f32(140.0))
			bay[i] = clamp_f32(ay, f32(-140.0), f32(140.0))
			i++
		}
	}
}

@[direct_array_access]
fn seed_galaxy() {
	w := f32(g_ch.w)
	h := f32(g_ch.h)
	cx := w * f32(0.5)
	cy := h * f32(0.5)

	mut bx := unsafe { &f32(g_ch.b_x.data) }
	mut by := unsafe { &f32(g_ch.b_y.data) }
	mut bvx := unsafe { &f32(g_ch.b_vx.data) }
	mut bvy := unsafe { &f32(g_ch.b_vy.data) }
	mut bpx := unsafe { &f32(g_ch.b_px.data) }
	mut bpy := unsafe { &f32(g_ch.b_py.data) }
	mut bm := unsafe { &f32(g_ch.b_m.data) }
	mut bg := unsafe { &i32(g_ch.b_g.data) }

	mut seed := u32(0x1337c0de)
	// Core 0 (left, slightly upper) & Core 1 (right, slightly lower) on graceful grazing orbit
	c0x := cx - w * f32(0.21)
	c0y := cy - h * f32(0.09)
	c1x := cx + w * f32(0.21)
	c1y := cy + h * f32(0.09)
	c0vx := f32(5.2)
	c0vy := f32(3.6)
	c1vx := f32(-5.2)
	c1vy := f32(-3.6)
	core_m := f32(190.0)
	grav := f32(24.0)
	eps2 := f32(22.0)

	unsafe {
		bx[0] = c0x
		by[0] = c0y
		bvx[0] = c0vx
		bvy[0] = c0vy
		bpx[0] = c0x
		bpy[0] = c0y
		bm[0] = core_m
		bg[0] = 0

		bx[1] = c1x
		by[1] = c1y
		bvx[1] = c1vx
		bvy[1] = c1vy
		bpx[1] = c1x
		bpy[1] = c1y
		bm[1] = core_m
		bg[1] = 1

		mut i := 2
		for i < n_body {
			gid := if i < 61 { i32(0) } else { i32(1) }
			k := if gid == 0 { i - 2 } else { i - 61 }
			frac := f32(k) / f32(59.0)
			// Spiral-layered stellar disc
			seed = rng_step(seed)
			r_jit := (rng_unit(seed) - f32(0.5)) * f32(2.6)
			seed = rng_step(seed)
			a_jit := (rng_unit(seed) - f32(0.5)) * f32(0.18)
			rad := f32(7.0) + frac * f32(31.0) + r_jit
			ang := f32(k) * f32(2.39996) + a_jit
			dir := if gid == 0 { f32(1.0) } else { f32(-1.0) }
			// Exact Plummer circular orbital speed: sqrt(G * M * r^2 / (r^2 + eps^2)^(3/2))
			r2 := rad * rad
			inv_d := fast_rsqrt(r2 + eps2)
			v_orb := fast_sqrt(grav * core_m * r2 * inv_d * inv_d * inv_d)
			ox := if gid == 0 { c0x } else { c1x }
			oy := if gid == 0 { c0y } else { c1y }
			ovx := if gid == 0 { c0vx } else { c1vx }
			ovy := if gid == 0 { c0vy } else { c1vy }
			sx := ox + rad * fast_cos_poly(ang)
			sy := oy + rad * fast_sin_poly(ang)
			bx[i] = sx
			by[i] = sy
			bpx[i] = sx
			bpy[i] = sy
			bvx[i] = ovx - dir * v_orb * fast_sin_poly(ang)
			bvy[i] = ovy + dir * v_orb * fast_cos_poly(ang)
			bm[i] = f32(0.32)
			bg[i] = gid
			i++
		}
	}
	compute_nbody_accel(grav, eps2)
	mut s := 0
	for s < 85 {
		step_galaxy(f32(0.020), grav, eps2, 2, s > 40)
		s++
	}
}

@[direct_array_access]
fn step_galaxy(dt f32, grav f32, eps2 f32, substeps i32, draw_trails bool) {
	if draw_trails {
		decay_trails(f32(0.905))
	} else {
		decay_trails(f32(0.86))
	}

	hdt := dt / f32(substeps)
	hh := hdt * f32(0.5)
	mut bx := unsafe { &f32(g_ch.b_x.data) }
	mut by := unsafe { &f32(g_ch.b_y.data) }
	mut bvx := unsafe { &f32(g_ch.b_vx.data) }
	mut bvy := unsafe { &f32(g_ch.b_vy.data) }
	mut bax := unsafe { &f32(g_ch.b_ax.data) }
	mut bay := unsafe { &f32(g_ch.b_ay.data) }
	mut bpx := unsafe { &f32(g_ch.b_px.data) }
	mut bpy := unsafe { &f32(g_ch.b_py.data) }
	mut bg := unsafe { &i32(g_ch.b_g.data) }

	mut s := i32(0)
	unsafe {
		for s < substeps {
			// Save previous positions on first substep for trails
			if s == 0 {
				mut i := 0
				for i < n_body {
					bpx[i] = bx[i]
					bpy[i] = by[i]
					i++
				}
			}
			// Velocity Verlet half-kick + drift
			mut i := 0
			for i < n_body {
				bvx[i] += bax[i] * hh
				bvy[i] += bay[i] * hh
				bx[i] += bvx[i] * hdt
				by[i] += bvy[i] * hdt
				i++
			}
			compute_nbody_accel(grav, eps2)
			i = 0
			for i < n_body {
				bvx[i] = clamp_f32(finite_or(bvx[i] + bax[i] * hh, f32(0.0)), f32(-90.0), f32(90.0))
				bvy[i] = clamp_f32(finite_or(bvy[i] + bay[i] * hh, f32(0.0)), f32(-90.0), f32(90.0))
				// Subtle drag keeps long-term merger tight and luminous
				bvx[i] *= f32(0.9994)
				bvy[i] *= f32(0.9994)
				i++
			}
			s++
		}

		mut ke := f32(0.0)
		mut mean_x := f32(0.0)
		mut mean_y := f32(0.0)
		mut i := 0
		for i < n_body {
			vx := bvx[i]
			vy := bvy[i]
			spd := fast_sqrt(vx * vx + vy * vy)
			ke += f32(0.5) * (vx * vx + vy * vy)
			mean_x += bx[i]
			mean_y += by[i]
			if draw_trails {
				t := clamp_f32(spd * f32(0.032), f32(0.0), f32(1.0))
				mut cr := f32(0.0)
				mut cg := f32(0.0)
				mut cb := f32(0.0)
				if i < 2 {
					// Supermassive luminous cores
					cr = if i == 0 { f32(0.55) } else { f32(1.55) }
					cg = if i == 0 { f32(1.15) } else { f32(0.88) }
					cb = if i == 0 { f32(1.85) } else { f32(0.45) }
					add_glow_disc(bx[i], by[i], cr * f32(0.9), cg * f32(0.9), cb * f32(0.9), 4)
				} else if bg[i] == 0 {
					// Galaxy A: electric cyan -> cobalt -> violet -> white-hot
					cr = f32(0.06) + t * f32(0.75) + t * t * f32(0.60)
					cg = f32(0.42) + t * f32(0.82)
					cb = f32(1.15) + (f32(1.0) - t) * f32(0.35)
					draw_hdr_line(bpx[i], bpy[i], bx[i], by[i], cr * f32(0.55), cg * f32(0.55), cb * f32(0.55))
				} else {
					// Galaxy B: magenta-violet -> molten coral -> solar amber -> white-hot
					cr = f32(0.88) + t * f32(0.72)
					cg = f32(0.18) + t * t * f32(0.88)
					cb = f32(0.75) * (f32(1.0) - t * f32(0.65))
					draw_hdr_line(bpx[i], bpy[i], bx[i], by[i], cr * f32(0.55), cg * f32(0.55), cb * f32(0.55))
				}
			}
			i++
		}
		mean_x /= f32(n_body)
		mean_y /= f32(n_body)
		mut sp := f32(0.0)
		i = 0
		for i < n_body {
			dx := bx[i] - mean_x
			dy := by[i] - mean_y
			sp += fast_sqrt(dx * dx + dy * dy)
			i++
		}
		g_ch.energy = finite_or(ke / f32(n_body), f32(0.0))
		g_ch.spread = finite_or(sp / (f32(n_body) * f32(g_ch.h) * f32(0.5)), f32(0.0))
	}
}

// ---------- PRESET 2: 64-TRAJECTORY MAGNETIC DRIVEN PENDULUM BASIN ----------

@[direct_array_access]
fn seed_magnetic() {
	w := f32(g_ch.w)
	h := f32(g_ch.h)
	cx := w * f32(0.5)
	cy := h * f32(0.5)
	mut mx := unsafe { &f32(g_ch.m_x.data) }
	mut my := unsafe { &f32(g_ch.m_y.data) }
	mut mvx := unsafe { &f32(g_ch.m_vx.data) }
	mut mvy := unsafe { &f32(g_ch.m_vy.data) }
	mut mpx := unsafe { &f32(g_ch.m_px.data) }
	mut mpy := unsafe { &f32(g_ch.m_py.data) }
	mut mcr := unsafe { &f32(g_ch.m_cr.data) }
	mut mcg := unsafe { &f32(g_ch.m_cg.data) }
	mut mcb := unsafe { &f32(g_ch.m_cb.data) }

	unsafe {
		mut i := 0
		for i < n_mag {
			ang := f32(i) * two_pi_f32 / f32(n_mag)
			rad := f32(h) * (f32(0.28) + f32(i % 4) * f32(0.045))
			px := cx + rad * fast_cos_poly(ang)
			py := cy + rad * fast_sin_poly(ang)
			mx[i] = px
			my[i] = py
			mpx[i] = px
			mpy[i] = py
			// Tangential swirl launch
			mvx[i] = -fast_sin_poly(ang) * f32(24.0)
			mvy[i] = fast_cos_poly(ang) * f32(24.0)
			hue := f32(i) / f32(n_mag)
			r, g, b := hsv_to_rgb(hue, f32(0.86), f32(1.0))
			mcr[i] = r
			mcg[i] = g
			mcb[i] = b
			i++
		}
	}
	mut s := 0
	for s < 165 {
		step_magnetic(f32(0.025), f32(1.0), f32(0.015), 2, s > 40)
		s++
	}
}

@[direct_array_access]
fn step_magnetic(dt f32, strength_scale f32, damp f32, substeps i32, draw_trails bool) {
	if draw_trails {
		decay_trails(f32(0.968))
	} else {
		decay_trails(f32(0.93))
	}
	w := f32(g_ch.w)
	h := f32(g_ch.h)
	cx := w * f32(0.5)
	cy := h * f32(0.5)
	pole_r := h * f32(0.27)
	// 3 equilateral magnetic poles rotating very slowly for living interference patterns
	rot := g_ch.sim_time * f32(0.06)
	p0x := cx + pole_r * fast_cos_poly(rot - half_pi_f32)
	p0y := cy + pole_r * fast_sin_poly(rot - half_pi_f32)
	p1x := cx + pole_r * fast_cos_poly(rot - half_pi_f32 + f32(2.094395))
	p1y := cy + pole_r * fast_sin_poly(rot - half_pi_f32 + f32(2.094395))
	p2x := cx + pole_r * fast_cos_poly(rot - half_pi_f32 + f32(4.188790))
	p2y := cy + pole_r * fast_sin_poly(rot - half_pi_f32 + f32(4.188790))

	ix := g_ch.int_x * w
	iy := g_ch.int_y * h
	iforce := g_ch.int_strength * f32(24000.0)
	mag_k := f32(26000.0) * strength_scale
	soft2 := f32(240.0)
	hdt := dt / f32(substeps)
	drive_x := fast_cos_poly(g_ch.sim_time * f32(1.7)) * f32(16.0)
	drive_y := fast_sin_poly(g_ch.sim_time * f32(2.3)) * f32(16.0)

	mut mx := unsafe { &f32(g_ch.m_x.data) }
	mut my := unsafe { &f32(g_ch.m_y.data) }
	mut mvx := unsafe { &f32(g_ch.m_vx.data) }
	mut mvy := unsafe { &f32(g_ch.m_vy.data) }
	mut mpx := unsafe { &f32(g_ch.m_px.data) }
	mut mpy := unsafe { &f32(g_ch.m_py.data) }
	mut mcr := unsafe { &f32(g_ch.m_cr.data) }
	mut mcg := unsafe { &f32(g_ch.m_cg.data) }
	mut mcb := unsafe { &f32(g_ch.m_cb.data) }

	mut ke_sum := f32(0.0)
	mut sp_sum := f32(0.0)

	unsafe {
		mut i := 0
		for i < n_mag {
			mpx[i] = mx[i]
			mpy[i] = my[i]
			mut x := mx[i]
			mut y := my[i]
			mut vx := mvx[i]
			mut vy := mvy[i]
			mut best_pole := i32(0)
			mut s := i32(0)
			for s < substeps {
				// Restoring harmonic spring toward center
				mut ax := (cx - x) * f32(1.45) + drive_x - vx * damp * f32(18.0)
				mut ay := (cy - y) * f32(1.45) + drive_y - vy * damp * f32(18.0)

				// Pole 0 (cyan)
				d0x := p0x - x
				d0y := p0y - y
				d0_2 := d0x * d0x + d0y * d0y + soft2
				inv0 := fast_rsqrt(d0_2)
				f0 := mag_k * inv0 * inv0 * inv0
				ax += d0x * f0
				ay += d0y * f0

				// Pole 1 (magenta-violet)
				d1x := p1x - x
				d1y := p1y - y
				d1_2 := d1x * d1x + d1y * d1y + soft2
				inv1 := fast_rsqrt(d1_2)
				f1 := mag_k * inv1 * inv1 * inv1
				ax += d1x * f1
				ay += d1y * f1

				// Pole 2 (amber-gold)
				d2x := p2x - x
				d2y := p2y - y
				d2_2 := d2x * d2x + d2y * d2y + soft2
				inv2 := fast_rsqrt(d2_2)
				f2 := mag_k * inv2 * inv2 * inv2
				ax += d2x * f2
				ay += d2y * f2

				if iforce > f32(1.0) {
					pdx := ix - x
					pdy := iy - y
					pd2 := pdx * pdx + pdy * pdy + f32(140.0)
					pinv := fast_rsqrt(pd2)
					pf := iforce * pinv * pinv * pinv
					ax += pdx * pf
					ay += pdy * pf
				}

				vx = clamp_f32(finite_or(vx + ax * hdt, f32(0.0)), f32(-140.0), f32(140.0))
				vy = clamp_f32(finite_or(vy + ay * hdt, f32(0.0)), f32(-140.0), f32(140.0))
				x += vx * hdt
				y += vy * hdt

				if d0_2 <= d1_2 && d0_2 <= d2_2 {
					best_pole = 0
				} else if d1_2 <= d2_2 {
					best_pole = 1
				} else {
					best_pole = 2
				}
				s++
			}
			mx[i] = x
			my[i] = y
			mvx[i] = vx
			mvy[i] = vy

			// Blend trajectory color smoothly toward dominant magnetic pole
			mut tr_c := f32(0.06)
			mut tg_c := f32(1.02)
			mut tb_c := f32(1.38)
			if best_pole == 1 {
				tr_c = f32(1.22)
				tg_c = f32(0.24)
				tb_c = f32(1.35)
			} else if best_pole == 2 {
				tr_c = f32(1.38)
				tg_c = f32(0.76)
				tb_c = f32(0.14)
			}
			mcr[i] = mcr[i] * f32(0.88) + tr_c * f32(0.12)
			mcg[i] = mcg[i] * f32(0.88) + tg_c * f32(0.12)
			mcb[i] = mcb[i] * f32(0.88) + tb_c * f32(0.12)

			if draw_trails {
				draw_hdr_line(mpx[i], mpy[i], x, y, mcr[i] * f32(0.38), mcg[i] * f32(0.38), mcb[i] * f32(0.38))
			}
			ke_sum += f32(0.5) * (vx * vx + vy * vy)
			dx := x - cx
			dy := y - cy
			sp_sum += fast_sqrt(dx * dx + dy * dy)
			i++
		}
	}
	g_ch.energy = finite_or(ke_sum / f32(n_mag), f32(0.0))
	g_ch.spread = finite_or(sp_sum / (f32(n_mag) * h * f32(0.5)), f32(0.0))
}

// ---------- RENDER & COMPOSITE ----------

@[direct_array_access]
fn render_frame() {
	w := g_ch.w
	h := g_ch.h
	n := int(w * h)
	mut tr := unsafe { &f32(g_ch.tr.data) }
	mut tg := unsafe { &f32(g_ch.tg.data) }
	mut tb := unsafe { &f32(g_ch.tb.data) }
	mut bg_r := unsafe { &f32(g_ch.bg_r.data) }
	mut bg_g := unsafe { &f32(g_ch.bg_g.data) }
	mut bg_b := unsafe { &f32(g_ch.bg_b.data) }
	mut fb := unsafe { &u32(g_ch.fb.data) }
	mut aces := unsafe { &u32(g_ch.aces_lut.data) }

	mut cs := u32(0x811c9dc5)
	unsafe {
		mut i := 0
		for i < n {
			mut ir := i32(tr[i] * f32(1023.0 / 8.0))
			mut ig := i32(tg[i] * f32(1023.0 / 8.0))
			mut ib := i32(tb[i] * f32(1023.0 / 8.0))
			ir = clamp_i32(ir, 0, 1023)
			ig = clamp_i32(ig, 0, 1023)
			ib = clamp_i32(ib, 0, 1023)
			// Add high-precision deep-obsidian backdrop AFTER ACES LUT so zero banding rings!
			fr := bg_r[i] + f32(aces[ir])
			fg := bg_g[i] + f32(aces[ig])
			fb_v := bg_b[i] + f32(aces[ib])
			ur := if fr > f32(255.0) { u32(255) } else { u32(fr) }
			ug := if fg > f32(255.0) { u32(255) } else { u32(fg) }
			ub := if fb_v > f32(255.0) { u32(255) } else { u32(fb_v) }
			px := u32(0xff000000) | (ub << 16) | (ug << 8) | ur
			fb[i] = px
			if (i & 31) == 0 {
				cs = (cs ^ px) * u32(0x01000193)
			}
			i++
		}
	}

	// Crisp real-time foreground actors (pendulum rods/bobs, star cores, magnetic poles)
	if g_ch.preset == 0 {
		cx := f32(w) * f32(0.50)
		cy := f32(h) * f32(0.42)
		px1 := unsafe { &f32(g_ch.p_px1.data) }
		py1 := unsafe { &f32(g_ch.p_py1.data) }
		px2 := unsafe { &f32(g_ch.p_px2.data) }
		py2 := unsafe { &f32(g_ch.p_py2.data) }
		cr := unsafe { &f32(g_ch.p_cr.data) }
		cg := unsafe { &f32(g_ch.p_cg.data) }
		cb := unsafe { &f32(g_ch.p_cb.data) }
		unsafe {
			// Subtle arms for every 4th pendulum + bright white-hot bobs for all 48
			mut i := 0
			for i < n_pend {
				if (i & 3) == 0 {
					overlay_fb_line(cx, cy, px1[i], py1[i], cr[i] * f32(0.24), cg[i] * f32(0.24), cb[i] * f32(0.28))
					overlay_fb_line(px1[i], py1[i], px2[i], py2[i], cr[i] * f32(0.42), cg[i] * f32(0.42), cb[i] * f32(0.46))
				}
				// Crisp luminous bob dot
				bx_i := i32(px2[i] + f32(0.5))
				by_i := i32(py2[i] + f32(0.5))
				if bx_i >= 1 && bx_i < w - 1 && by_i >= 1 && by_i < h - 1 {
					cidx := int(by_i * w + bx_i)
					fb[cidx] = u32(0xffffffff)
				}
				i++
			}
			// Central pivot jewel
			p_idx := int(i32(cy) * w + i32(cx))
			if p_idx >= int(w) + 1 && p_idx < n - int(w) - 1 {
				fb[p_idx] = u32(0xffffffff)
				fb[p_idx - 1] = u32(0xfffde68a)
				fb[p_idx + 1] = u32(0xfffde68a)
				fb[p_idx - int(w)] = u32(0xfffde68a)
				fb[p_idx + int(w)] = u32(0xfffde68a)
			}
		}
	} else if g_ch.preset == 1 {
		bx := unsafe { &f32(g_ch.b_x.data) }
		by := unsafe { &f32(g_ch.b_y.data) }
		unsafe {
			// Crisp white-hot star pinpoint cores
			mut i := 0
			for i < n_body {
				ix := i32(bx[i] + f32(0.5))
				iy := i32(by[i] + f32(0.5))
				if ix >= 1 && ix < w - 1 && iy >= 1 && iy < h - 1 {
					idx := int(iy * w + ix)
					if i < 2 {
						fb[idx] = u32(0xffffffff)
						fb[idx - 1] = u32(0xffffffff)
						fb[idx + 1] = u32(0xffffffff)
						fb[idx - int(w)] = u32(0xffffffff)
						fb[idx + int(w)] = u32(0xffffffff)
					} else {
						fb[idx] = u32(0xfff8fafc)
					}
				}
				i++
			}
		}
	} else {
		cx := f32(w) * f32(0.5)
		cy := f32(h) * f32(0.5)
		pole_r := f32(h) * f32(0.27)
		rot := g_ch.sim_time * f32(0.06)
		p_ang := [rot - half_pi_f32, rot - half_pi_f32 + f32(2.094395), rot - half_pi_f32 + f32(4.188790)]!
		p_col := [u32(0xfffff066), u32(0xfff755a8), u32(0xff38bfff)]!
		mut p := 0
		unsafe {
			for p < 3 {
				px := i32(cx + pole_r * fast_cos_poly(p_ang[p]) + f32(0.5))
				py := i32(cy + pole_r * fast_sin_poly(p_ang[p]) + f32(0.5))
				if px >= 2 && px < w - 2 && py >= 2 && py < h - 2 {
					cidx := int(py * w + px)
					fb[cidx] = u32(0xffffffff)
					fb[cidx - 1] = p_col[p]
					fb[cidx + 1] = p_col[p]
					fb[cidx - int(w)] = p_col[p]
					fb[cidx + int(w)] = p_col[p]
				}
				p++
			}
		}
		mx := unsafe { &f32(g_ch.m_x.data) }
		my := unsafe { &f32(g_ch.m_y.data) }
		unsafe {
			mut i := 0
			for i < n_mag {
				ix := i32(mx[i] + f32(0.5))
				iy := i32(my[i] + f32(0.5))
				if ix >= 0 && ix < w && iy >= 0 && iy < h {
					fb[int(iy * w + ix)] = u32(0xffffffff)
				}
				i++
			}
		}
	}

	// Subtle glowing ring when pointer gravity well is active
	if g_ch.int_strength > f32(0.05) {
		wx := g_ch.int_x * f32(w)
		wy := g_ch.int_y * f32(h)
		rr := f32(9.0) + g_ch.int_strength * f32(6.0)
		mut k := 0
		mut lx := wx + rr
		mut ly := wy
		for k <= 18 {
			a := f32(k) * two_pi_f32 / f32(18.0)
			nx := wx + rr * fast_cos_poly(a)
			ny := wy + rr * fast_sin_poly(a)
			overlay_fb_line(lx, ly, nx, ny, f32(0.35), f32(0.85), f32(1.0))
			lx = nx
			ly = ny
			k++
		}
	}

	g_ch.checksum = cs ^ u32(g_ch.step_count * 2654435761)
}

fn seed_preset(preset i32) {
	p := clamp_i32(preset, 0, 2)
	g_ch.preset = p
	g_ch.step_count = 0
	g_ch.sim_time = f32(0.0)
	g_ch.int_strength = f32(0.0)
	build_background(p)
	clear_trails()
	if p == 0 {
		seed_butterfly()
	} else if p == 1 {
		seed_galaxy()
	} else {
		seed_magnetic()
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
	g_ch.w = w
	g_ch.h = h
	if g_ch.cap == 0 {
		cap_n := max_grid_cells
		g_ch.tr = []f32{len: cap_n}
		g_ch.tg = []f32{len: cap_n}
		g_ch.tb = []f32{len: cap_n}
		g_ch.bg_r = []f32{len: cap_n}
		g_ch.bg_g = []f32{len: cap_n}
		g_ch.bg_b = []f32{len: cap_n}
		g_ch.fb = []u32{len: cap_n}
		g_ch.aces_lut = []u32{len: 1024}
		g_ch.sin_lut = []f32{len: 512}

		g_ch.p_t1 = []f32{len: n_pend}
		g_ch.p_t2 = []f32{len: n_pend}
		g_ch.p_w1 = []f32{len: n_pend}
		g_ch.p_w2 = []f32{len: n_pend}
		g_ch.p_px1 = []f32{len: n_pend}
		g_ch.p_py1 = []f32{len: n_pend}
		g_ch.p_px2 = []f32{len: n_pend}
		g_ch.p_py2 = []f32{len: n_pend}
		g_ch.p_cr = []f32{len: n_pend}
		g_ch.p_cg = []f32{len: n_pend}
		g_ch.p_cb = []f32{len: n_pend}

		g_ch.b_x = []f32{len: n_body}
		g_ch.b_y = []f32{len: n_body}
		g_ch.b_vx = []f32{len: n_body}
		g_ch.b_vy = []f32{len: n_body}
		g_ch.b_ax = []f32{len: n_body}
		g_ch.b_ay = []f32{len: n_body}
		g_ch.b_m = []f32{len: n_body}
		g_ch.b_px = []f32{len: n_body}
		g_ch.b_py = []f32{len: n_body}
		g_ch.b_g = []i32{len: n_body}

		g_ch.m_x = []f32{len: n_mag}
		g_ch.m_y = []f32{len: n_mag}
		g_ch.m_vx = []f32{len: n_mag}
		g_ch.m_vy = []f32{len: n_mag}
		g_ch.m_px = []f32{len: n_mag}
		g_ch.m_py = []f32{len: n_mag}
		g_ch.m_cr = []f32{len: n_mag}
		g_ch.m_cg = []f32{len: n_mag}
		g_ch.m_cb = []f32{len: n_mag}

		g_ch.cap = i32(cap_n)
		build_luts()
	}
	seed_preset(preset)
	render_frame()
	return 1
}

@[export: 'sim_reset']
pub fn sim_reset(preset i32) {
	if g_ch.w <= 0 || g_ch.h <= 0 {
		return
	}
	seed_preset(preset)
	render_frame()
}

@[export: 'sim_step']
pub fn sim_step(dt f32, param1 f32, param2 f32, substeps i32) {
	if g_ch.w <= 2 || g_ch.h <= 2 {
		return
	}
	cdt := clamp_f32(finite_or(dt, f32(0.016)), f32(0.002), f32(0.04))
	cp1 := clamp_f32(finite_or(param1, f32(1.0)), f32(0.2), f32(3.0))
	cp2 := clamp_f32(finite_or(param2, f32(0.002)), f32(0.0), f32(0.08))
	subs := clamp_i32(substeps, 1, 6)

	g_ch.sim_time += cdt
	if g_ch.preset == 0 {
		step_butterfly(cdt * f32(1.2), f32(9.81) * cp1, cp2, subs, true)
	} else if g_ch.preset == 1 {
		step_galaxy(cdt * f32(1.35), f32(24.0) * cp1, f32(22.0), subs, true)
	} else {
		step_magnetic(cdt * f32(1.5), cp1, cp2, subs, true)
	}

	g_ch.int_strength *= f32(0.84)
	if g_ch.int_strength < f32(0.01) {
		g_ch.int_strength = f32(0.0)
	}
	g_ch.step_count++
	render_frame()
}

@[export: 'sim_interact']
pub fn sim_interact(nx f32, ny f32, strength f32) {
	snx := clamp_f32(finite_or(nx, f32(0.5)), f32(0.0), f32(1.0))
	sny := clamp_f32(finite_or(ny, f32(0.5)), f32(0.0), f32(1.0))
	sst := clamp_f32(finite_or(strength, f32(0.0)), f32(0.0), f32(2.0))
	g_ch.int_x = snx
	g_ch.int_y = sny
	g_ch.int_strength = sst
}

@[export: 'sim_fb_ptr']
@[unsafe]
pub fn sim_fb_ptr() &u32 {
	return unsafe { &u32(g_ch.fb.data) }
}

@[export: 'sim_width']
pub fn sim_width() i32 {
	return g_ch.w
}

@[export: 'sim_height']
pub fn sim_height() i32 {
	return g_ch.h
}

@[export: 'sim_step_count']
pub fn sim_step_count() i32 {
	return g_ch.step_count
}

@[export: 'sim_energy']
pub fn sim_energy() f32 {
	return g_ch.energy
}

@[export: 'sim_spread']
pub fn sim_spread() f32 {
	return g_ch.spread
}

@[export: 'sim_checksum']
pub fn sim_checksum() u32 {
	return g_ch.checksum
}

fn main() {}
