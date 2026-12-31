module main

import math

const max_grid_cells = 65536
const max_grid_dim = 256
const two_pi_f32 = f32(6.28318530718)

struct NsFluidSim {
mut:
	w          i32
	h          i32
	cap        i32
	preset     i32
	viz_mode   i32
	step_count i32
	kin_energy f32
	max_speed  f32
	checksum   u32
	u          []f32
	v          []f32
	u0         []f32
	v0         []f32
	p          []f32
	div        []f32
	curl       []f32
	dr         []f32
	dg         []f32
	db         []f32
	dr0        []f32
	dg0        []f32
	db0        []f32
	mask       []f32
	solid      []u8
	fb         []u32
	obs_px     []u32
	aces_lut   []u32
	plasma_lut []u32
	vort_lut   []u32
	schl_lut   []u32
	rsqrt_lut  []f32
}

__global (
	g_ns NsFluidSim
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

// ACES filmic tone mapping (inlined inside render_and_measure hot loops)

// Pure-V polynomial sine approximation (no host math imports).
@[inline]
fn fast_sin(x_ f32) f32 {
	mut x := x_
	for x > f32(3.14159265) {
		x -= two_pi_f32
	}
	for x < f32(-3.14159265) {
		x += two_pi_f32
	}
	x2 := x * x
	return x * (f32(1.0) - x2 * (f32(0.16666667) - x2 * (f32(0.00833333) - x2 * f32(0.00019841))))
}

@[direct_array_access]
fn clear_fields() {
	n := int(g_ns.w * g_ns.h)
	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut u0 := unsafe { &f32(g_ns.u0.data) }
	mut v0 := unsafe { &f32(g_ns.v0.data) }
	mut p := unsafe { &f32(g_ns.p.data) }
	mut div := unsafe { &f32(g_ns.div.data) }
	mut curl := unsafe { &f32(g_ns.curl.data) }
	mut dr := unsafe { &f32(g_ns.dr.data) }
	mut dg := unsafe { &f32(g_ns.dg.data) }
	mut db := unsafe { &f32(g_ns.db.data) }
	mut dr0 := unsafe { &f32(g_ns.dr0.data) }
	mut dg0 := unsafe { &f32(g_ns.dg0.data) }
	mut db0 := unsafe { &f32(g_ns.db0.data) }
	mut mask := unsafe { &f32(g_ns.mask.data) }
	mut solid := unsafe { &u8(g_ns.solid.data) }
	mut fb := unsafe { &u32(g_ns.fb.data) }
	mut i := 0
	unsafe {
		for i < n {
			u[i] = 0.0
			v[i] = 0.0
			u0[i] = 0.0
			v0[i] = 0.0
			p[i] = 0.0
			div[i] = 0.0
			curl[i] = 0.0
			dr[i] = 0.0
			dg[i] = 0.0
			db[i] = 0.0
			dr0[i] = 0.0
			dg0[i] = 0.0
			db0[i] = 0.0
			mask[i] = f32(1.0)
			solid[i] = 0
			fb[i] = u32(0xff120804)
			i++
		}
	}
}

@[direct_array_access]
fn set_solid_cell(idx int, is_solid bool) {
	mut solid := unsafe { &u8(g_ns.solid.data) }
	mut mask := unsafe { &f32(g_ns.mask.data) }
	unsafe {
		if is_solid {
			solid[idx] = 1
			mask[idx] = 0.0
		} else {
			solid[idx] = 0
			mask[idx] = f32(1.0)
		}
	}
}

@[direct_array_access]
fn seed_preset(preset i32) {
	w := g_ns.w
	h := g_ns.h
	clear_fields()
	g_ns.preset = preset
	g_ns.step_count = 0
	g_ns.kin_energy = 0.0
	g_ns.max_speed = 0.0

	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut dr := unsafe { &f32(g_ns.dr.data) }
	mut dg := unsafe { &f32(g_ns.dg.data) }
	mut db := unsafe { &f32(g_ns.db.data) }

	unsafe {
		if preset == 0 {
			// Karman Vortex Street: wind tunnel with smooth cylindrical bluff body
			mut x := i32(0)
			for x < w {
				set_solid_cell(int(x), true)
				set_solid_cell(int((h - 1) * w + x), true)
				x++
			}
			cx := f32(w) * f32(0.24)
			cy := f32(h) * f32(0.50)
			rad := f32(h) * f32(0.095)
			rad2 := rad * rad
			mut y := i32(1)
			for y < h - 1 {
				ny := f32(y) / f32(h)
				x = 1
				for x < w - 1 {
					idx := int(y * w + x)
					dx := f32(x) - cx
					dy := f32(y) - cy
					if dx * dx + dy * dy <= rad2 {
						set_solid_cell(idx, true)
					} else {
						nx := f32(x) / f32(w)
						u[idx] = f32(1.75)
						// Asymmetric wake perturbation triggers crisp alternating von Karman eddies
						wake_env := if nx > f32(0.20) { f32(1.0) } else { f32(0.35) }
						v[idx] = wake_env * (f32(0.22) * fast_sin(nx * f32(16.0)) + f32(0.11) * fast_sin(nx * f32(28.0) + ny * f32(5.5)))
						if nx < f32(0.32) {
							d_top := abs_f32(ny - f32(0.415))
							d_mid := abs_f32(ny - f32(0.50))
							d_bot := abs_f32(ny - f32(0.585))
							if d_top < f32(0.046) {
								fall := f32(1.0) - d_top / f32(0.046)
								f2 := fall * fall
								dr[idx] = f32(0.02) * f2
								dg[idx] = f32(0.92) * fall
								db[idx] = f32(1.42) * fall
							} else if d_bot < f32(0.046) {
								fall := f32(1.0) - d_bot / f32(0.046)
								dr[idx] = f32(1.36) * fall
								dg[idx] = f32(0.14) * fall
								db[idx] = f32(0.56) * fall
							} else if d_mid < f32(0.018) {
								fall := f32(1.0) - d_mid / f32(0.018)
								dr[idx] = f32(1.32) * fall
								dg[idx] = f32(0.76) * fall
								db[idx] = f32(0.14) * fall
							}
						}
					}
					x++
				}
				y++
			}
		} else if preset == 1 {
			// Double Shear Layer: Kelvin-Helmholtz braided cat's-eye vortices
			mut y := i32(0)
			for y < h {
				ny := f32(y) / f32(h)
				mut x := i32(0)
				for x < w {
					nx := f32(x) / f32(w)
					idx := int(y * w + x)
					in_band := ny > f32(0.26) && ny < f32(0.74)
					u[idx] = if in_band { f32(1.55) } else { f32(-1.55) }
					v[idx] = f32(0.58) * fast_sin(nx * two_pi_f32 * f32(3.0)) + f32(0.14) * fast_sin(nx * two_pi_f32 * f32(6.0))
					d_up := abs_f32(ny - f32(0.26))
					d_dn := abs_f32(ny - f32(0.74))
					d_core := abs_f32(ny - f32(0.50))
					if d_up < f32(0.065) {
						f := f32(1.0) - d_up / f32(0.065)
						f2 := f * f
						dr[idx] = f32(0.04) * f2 + f32(0.25) * f2 * f2
						dg[idx] = f32(0.92) * f
						db[idx] = f32(1.45) * f
					}
					if d_dn < f32(0.065) {
						f := f32(1.0) - d_dn / f32(0.065)
						f2 := f * f
						dr[idx] = clamp_f32(dr[idx] + f32(1.42) * f, 0.0, f32(1.8))
						dg[idx] = clamp_f32(dg[idx] + f32(0.16) * f + f32(0.55) * f2 * f2, 0.0, f32(1.8))
						db[idx] = clamp_f32(db[idx] + f32(0.56) * f, 0.0, f32(1.8))
					}
					if d_core < f32(0.040) {
						f := f32(1.0) - d_core / f32(0.040)
						dr[idx] = clamp_f32(dr[idx] + f32(0.45) * f, 0.0, f32(1.8))
						dg[idx] = clamp_f32(dg[idx] + f32(0.32) * f, 0.0, f32(1.8))
						db[idx] = clamp_f32(db[idx] + f32(0.95) * f, 0.0, f32(1.8))
					}
					x++
				}
				y++
			}
		} else if preset == 2 {
			// Four-Jet Vortex Mixer: colliding marbled bioluminescent nebulae
			mut x := i32(0)
			for x < w {
				set_solid_cell(int(x), true)
				set_solid_cell(int((h - 1) * w + x), true)
				x++
			}
			mut y := i32(0)
			for y < h {
				set_solid_cell(int(y * w), true)
				set_solid_cell(int(y * w + w - 1), true)
				y++
			}
			splat_disk(f32(0.18), f32(0.48), f32(3.4), f32(0.42), f32(0.04), f32(1.05), f32(1.45), f32(0.085))
			splat_disk(f32(0.82), f32(0.52), f32(-3.4), f32(-0.42), f32(1.42), f32(0.18), f32(0.58), f32(0.085))
			splat_disk(f32(0.48), f32(0.18), f32(-0.45), f32(3.1), f32(1.38), f32(0.82), f32(0.14), f32(0.085))
			splat_disk(f32(0.52), f32(0.82), f32(0.45), f32(-3.1), f32(0.12), f32(1.22), f32(0.72), f32(0.085))
		} else {
			// Preset 3: Lid-Driven Cavity with luminous silk plumes
			mut x := i32(0)
			for x < w {
				set_solid_cell(int((h - 1) * w + x), true)
				x++
			}
			mut y := i32(0)
			for y < h {
				set_solid_cell(int(y * w), true)
				set_solid_cell(int(y * w + w - 1), true)
				y++
			}
			mut cx := i32(1)
			for cx < w - 1 {
				u[int(w + cx)] = f32(2.6)
				dr[int(w + cx)] = f32(0.05)
				dg[int(w + cx)] = f32(0.95)
				db[int(w + cx)] = f32(1.38)
				cx++
			}
			splat_disk(f32(0.26), f32(0.28), f32(1.8), f32(0.35), f32(1.38), f32(0.20), f32(0.58), f32(0.11))
			splat_disk(f32(0.72), f32(0.42), f32(-0.6), f32(1.6), f32(1.35), f32(0.80), f32(0.18), f32(0.10))
			splat_disk(f32(0.44), f32(0.70), f32(-1.2), f32(-0.5), f32(0.32), f32(0.55), f32(1.42), f32(0.11))
		}
	}

	// Pre-warm physics so Frame 0 immediately showcases rich, swirling gallery-grade flow
	prewarm := if preset == 0 {
		i32(58)
	} else if preset == 1 {
		i32(36)
	} else if preset == 2 {
		i32(42)
	} else {
		i32(46)
	}
	mut s := i32(0)
	for s < prewarm {
		apply_preset_drivers()
		apply_vorticity_confinement(f32(0.016), f32(2.8))
		advect_velocity_and_dye(f32(0.016), f32(0.0001))
		project(10)
		g_ns.step_count++
		s++
	}
	g_ns.step_count = 0
}

@[direct_array_access]
fn splat_disk(nx f32, ny f32, vx f32, vy f32, r f32, g f32, b f32, radius f32) {
	w := g_ns.w
	h := g_ns.h
	if w <= 2 || h <= 2 {
		return
	}
	cx := clamp_f32(nx, 0.0, 1.0) * f32(w - 1)
	cy := clamp_f32(ny, 0.0, 1.0) * f32(h - 1)
	rad_px := clamp_f32(radius, f32(0.01), f32(0.35)) * f32(if w < h { w } else { h })
	rad2 := rad_px * rad_px
	min_x := clamp_i32(i32(cx - rad_px), 1, w - 2)
	max_x := clamp_i32(i32(cx + rad_px), 1, w - 2)
	min_y := clamp_i32(i32(cy - rad_px), 1, h - 2)
	max_y := clamp_i32(i32(cy + rad_px), 1, h - 2)

	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut dr := unsafe { &f32(g_ns.dr.data) }
	mut dg := unsafe { &f32(g_ns.dg.data) }
	mut db := unsafe { &f32(g_ns.db.data) }
	solid := unsafe { &u8(g_ns.solid.data) }

	unsafe {
		mut y := min_y
		for y <= max_y {
			mut x := min_x
			for x <= max_x {
				idx := int(y * w + x)
				if solid[idx] == 0 {
					dx := f32(x) - cx
					dy := f32(y) - cy
					d2 := dx * dx + dy * dy
					if d2 <= rad2 {
						falloff := f32(1.0) - d2 / (rad2 + f32(1e-5))
						w_s := falloff * falloff
						u[idx] = clamp_f32(u[idx] + vx * w_s, f32(-8.0), f32(8.0))
						v[idx] = clamp_f32(v[idx] + vy * w_s, f32(-8.0), f32(8.0))
						dr[idx] = clamp_f32(dr[idx] + r * w_s, 0.0, f32(1.8))
						dg[idx] = clamp_f32(dg[idx] + g * w_s, 0.0, f32(1.8))
						db[idx] = clamp_f32(db[idx] + b * w_s, 0.0, f32(1.8))
					}
				}
				x++
			}
			y++
		}
	}
}

@[direct_array_access]
fn apply_preset_drivers() {
	w := g_ns.w
	h := g_ns.h
	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut dr := unsafe { &f32(g_ns.dr.data) }
	mut dg := unsafe { &f32(g_ns.dg.data) }
	mut db := unsafe { &f32(g_ns.db.data) }
	mask := unsafe { &f32(g_ns.mask.data) }

	unsafe {
		if g_ns.preset == 0 {
			t := f32(g_ns.step_count) * f32(0.095)
			mut y := i32(2)
			for y < h - 2 {
				idx1 := int(y * w + 1)
				idx2 := int(y * w + 2)
				m1 := mask[idx1]
				u[idx1] = f32(1.82) * m1
				v[idx1] = (f32(0.20) * fast_sin(t) + f32(0.08) * fast_sin(t * f32(0.5) + f32(y) * f32(0.14))) * m1
				u[idx2] = f32(1.76) * mask[idx2]
				ny := f32(y) / f32(h)
				d_top := abs_f32(ny - f32(0.415))
				d_mid := abs_f32(ny - f32(0.50))
				d_bot := abs_f32(ny - f32(0.585))
				if d_top < f32(0.044) {
					f := (f32(1.0) - d_top / f32(0.044)) * m1
					dr[idx1] = f32(0.02) * f
					dg[idx1] = f32(0.92) * f
					db[idx1] = f32(1.42) * f
				} else if d_bot < f32(0.044) {
					f := (f32(1.0) - d_bot / f32(0.044)) * m1
					dr[idx1] = f32(1.36) * f
					dg[idx1] = f32(0.14) * f
					db[idx1] = f32(0.56) * f
				} else if d_mid < f32(0.018) {
					f := (f32(1.0) - d_mid / f32(0.018)) * m1
					dr[idx1] = f32(1.32) * f
					dg[idx1] = f32(0.76) * f
					db[idx1] = f32(0.14) * f
				}
				out_idx := int(y * w + (w - 1))
				prev_idx := int(y * w + (w - 2))
				u[out_idx] = u[prev_idx]
				v[out_idx] = v[prev_idx]
				dr[out_idx] = dr[prev_idx] * f32(0.96)
				dg[out_idx] = dg[prev_idx] * f32(0.96)
				db[out_idx] = db[prev_idx] * f32(0.96)
				y++
			}
		} else if g_ns.preset == 2 {
			if (g_ns.step_count & 1) == 0 {
				t := f32(g_ns.step_count) * f32(0.03)
				sway := f32(0.025) * fast_sin(t)
				splat_disk(f32(0.11), f32(0.49) + sway, f32(0.72), f32(0.14), f32(0.02), f32(0.28), f32(0.38), f32(0.05))
				splat_disk(f32(0.89), f32(0.51) - sway, f32(-0.72), f32(-0.14), f32(0.38), f32(0.06), f32(0.16), f32(0.05))
				splat_disk(f32(0.49) - sway, f32(0.11), f32(-0.14), f32(0.68), f32(0.36), f32(0.22), f32(0.04), f32(0.05))
				splat_disk(f32(0.51) + sway, f32(0.89), f32(0.14), f32(-0.68), f32(0.04), f32(0.34), f32(0.20), f32(0.05))
			}
		} else if g_ns.preset == 3 {
			mut x := i32(1)
			for x < w - 1 {
				idx := int(w + x)
				m := mask[idx]
				u[idx] = f32(2.6) * m
				v[idx] = 0.0
				nx := f32(x) / f32(w)
				if nx > f32(0.18) && nx < f32(0.82) && (g_ns.step_count & 3) == 0 {
					w_s := f32(0.12) * m
					if nx < f32(0.45) {
						dr[idx] = clamp_f32(dr[idx] + f32(0.03) * w_s, 0.0, f32(1.6))
						dg[idx] = clamp_f32(dg[idx] + f32(0.95) * w_s, 0.0, f32(1.6))
						db[idx] = clamp_f32(db[idx] + f32(1.40) * w_s, 0.0, f32(1.6))
					} else if nx > f32(0.55) {
						dr[idx] = clamp_f32(dr[idx] + f32(1.38) * w_s, 0.0, f32(1.6))
						dg[idx] = clamp_f32(dg[idx] + f32(0.16) * w_s, 0.0, f32(1.6))
						db[idx] = clamp_f32(db[idx] + f32(0.56) * w_s, 0.0, f32(1.6))
					}
				}
				x++
			}
		}
	}
}

@[direct_array_access]
fn enforce_boundaries() {
	w := g_ns.w
	h := g_ns.h
	n := int(w * h)
	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut p := unsafe { &f32(g_ns.p.data) }
	mask := unsafe { &f32(g_ns.mask.data) }

	unsafe {
		mut i := 0
		for i < n {
			m := mask[i]
			u[i] *= m
			v[i] *= m
			p[i] *= m
			i++
		}
		if g_ns.preset == 1 {
			mut y := i32(0)
			for y < h {
				u[int(y * w)] = u[int(y * w + w - 2)]
				v[int(y * w)] = v[int(y * w + w - 2)]
				u[int(y * w + w - 1)] = u[int(y * w + 1)]
				v[int(y * w + w - 1)] = v[int(y * w + 1)]
				y++
			}
			mut x := i32(0)
			for x < w {
				u[int(x)] = u[int((h - 2) * w + x)]
				v[int(x)] = v[int((h - 2) * w + x)]
				u[int((h - 1) * w + x)] = u[int(w + x)]
				v[int((h - 1) * w + x)] = v[int(w + x)]
				x++
			}
		} else {
			mut x := i32(0)
			for x < w {
				v[int(x)] = 0.0
				v[int((h - 1) * w + x)] = 0.0
				u[int(x)] *= mask[int(x)]
				u[int((h - 1) * w + x)] *= mask[int((h - 1) * w + x)]
				x++
			}
			if g_ns.preset != 0 {
				mut y := i32(0)
				for y < h {
					u[int(y * w)] = 0.0
					u[int(y * w + w - 1)] = 0.0
					y++
				}
			}
		}
	}
}

@[direct_array_access]
fn apply_vorticity_confinement(dt f32, vort_eps f32) {
	w := g_ns.w
	h := g_ns.h
	wi := int(w)
	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut curl := unsafe { &f32(g_ns.curl.data) }
	mask := unsafe { &f32(g_ns.mask.data) }

	unsafe {
		mut y := i32(1)
		for y < h - 1 {
			row := y * w
			mut x := i32(1)
			for x < w - 1 {
				idx := int(row + x)
				curl[idx] = f32(0.5) * ((v[idx + 1] - v[idx - 1]) - (u[idx + wi] - u[idx - wi])) * mask[idx]
				x++
			}
			y++
		}
		if vort_eps <= f32(0.001) {
			return
		}
		scale := vort_eps * dt
		y = 2
		for y < h - 2 {
			row := y * w
			mut x := i32(2)
			for x < w - 2 {
				idx := int(row + x)
				cr := curl[idx + 1]
				cl := curl[idx - 1]
				cu := curl[idx + wi]
				cd := curl[idx - wi]
				acr := math.sqrtf(cr * cr + f32(1e-12))
				acl := math.sqrtf(cl * cl + f32(1e-12))
				acu := math.sqrtf(cu * cu + f32(1e-12))
				acd := math.sqrtf(cd * cd + f32(1e-12))
				dw_dx := f32(0.5) * (acr - acl)
				dw_dy := f32(0.5) * (acu - acd)
				inv_len := f32(1.0) / math.sqrtf(dw_dx * dw_dx + dw_dy * dw_dy + f32(1e-8))
				c := curl[idx] * mask[idx]
				u[idx] += (dw_dy * inv_len) * c * scale
				v[idx] -= (dw_dx * inv_len) * c * scale
				x++
			}
			y++
		}
	}
}

@[direct_array_access]
fn project(iters i32) {
	w := g_ns.w
	h := g_ns.h
	wi := int(w)
	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut p := unsafe { &f32(g_ns.p.data) }
	mut div := unsafe { &f32(g_ns.div.data) }
	mask := unsafe { &f32(g_ns.mask.data) }

	unsafe {
		mut y := i32(1)
		for y < h - 1 {
			row := y * w
			mut x := i32(1)
			for x < w - 1 {
				idx := int(row + x)
				u_r := u[idx + 1] * mask[idx + 1]
				u_l := u[idx - 1] * mask[idx - 1]
				v_u := v[idx + wi] * mask[idx + wi]
				v_d := v[idx - wi] * mask[idx - wi]
				div[idx] = f32(-0.5) * (u_r - u_l + v_u - v_d) * mask[idx]
				p[idx] = 0.0
				x++
			}
			y++
		}

		// Branchless Red-Black Gauss-Seidel relaxation with Neumann wall boundaries via mask
		mut iter := i32(0)
		for iter < iters {
			mut color := i32(0)
			for color < 2 {
				y = 1
				for y < h - 1 {
					row := y * w
					mut x := i32(1 + ((y + color) & 1))
					for x < w - 1 {
						idx := int(row + x)
						pc := p[idx]
						mr := mask[idx + 1]
						ml := mask[idx - 1]
						mu := mask[idx + wi]
						md := mask[idx - wi]
						p_r := p[idx + 1] * mr + pc * (f32(1.0) - mr)
						p_l := p[idx - 1] * ml + pc * (f32(1.0) - ml)
						p_u := p[idx + wi] * mu + pc * (f32(1.0) - mu)
						p_d := p[idx - wi] * md + pc * (f32(1.0) - md)
						p[idx] = f32(0.25) * (div[idx] + p_r + p_l + p_u + p_d) * mask[idx]
						x += 2
					}
					y++
				}
				color++
			}
			iter++
		}

		y = 1
		for y < h - 1 {
			row := y * w
			mut x := i32(1)
			for x < w - 1 {
				idx := int(row + x)
				pc := p[idx]
				mr := mask[idx + 1]
				ml := mask[idx - 1]
				mu := mask[idx + wi]
				md := mask[idx - wi]
				p_r := p[idx + 1] * mr + pc * (f32(1.0) - mr)
				p_l := p[idx - 1] * ml + pc * (f32(1.0) - ml)
				p_u := p[idx + wi] * mu + pc * (f32(1.0) - mu)
				p_d := p[idx - wi] * md + pc * (f32(1.0) - md)
				m := mask[idx]
				u[idx] = (u[idx] - f32(0.5) * (p_r - p_l)) * m
				v[idx] = (v[idx] - f32(0.5) * (p_u - p_d)) * m
				x++
			}
			y++
		}
	}
	enforce_boundaries()
}

@[direct_array_access]
fn advect_velocity_and_dye(dt f32, viscosity f32) {
	w := g_ns.w
	h := g_ns.h
	wi := int(w)
	n := int(w * h)
	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut u0 := unsafe { &f32(g_ns.u0.data) }
	mut v0 := unsafe { &f32(g_ns.v0.data) }
	mut dr := unsafe { &f32(g_ns.dr.data) }
	mut dg := unsafe { &f32(g_ns.dg.data) }
	mut db := unsafe { &f32(g_ns.db.data) }
	mut dr0 := unsafe { &f32(g_ns.dr0.data) }
	mut dg0 := unsafe { &f32(g_ns.dg0.data) }
	mut db0 := unsafe { &f32(g_ns.db0.data) }
	mask := unsafe { &f32(g_ns.mask.data) }

	unsafe {
		mut i := 0
		for i < n {
			u0[i] = u[i]
			v0[i] = v[i]
			dr0[i] = dr[i]
			dg0[i] = dg[i]
			db0[i] = db[i]
			i++
		}

		max_x := f32(w - 1) - f32(0.501)
		max_y := f32(h - 1) - f32(0.501)
		min_xy := f32(0.501)
		step_scale := dt * f32(62.0)
		mut vel_damp := f32(1.0) - viscosity * f32(25.0) * dt
		if !(vel_damp >= f32(0.92)) {
			vel_damp = f32(0.92)
		} else if !(vel_damp <= f32(1.0)) {
			vel_damp = f32(1.0)
		}
		dye_decay := f32(0.9975)

		mut y := i32(1)
		for y < h - 1 {
			row := y * w
			mut x := i32(1)
			for x < w - 1 {
				idx := int(row + x)
				m := mask[idx]
				mut bx := f32(x) - step_scale * u0[idx]
				if !(bx >= min_xy) {
					bx = min_xy
				} else if !(bx <= max_x) {
					bx = max_x
				}
				mut by := f32(y) - step_scale * v0[idx]
				if !(by >= min_xy) {
					by = min_xy
				} else if !(by <= max_y) {
					by = max_y
				}
				x0 := i32(bx)
				y0 := i32(by)
				sx := bx - f32(x0)
				sy := by - f32(y0)
				sx0 := f32(1.0) - sx
				sy0 := f32(1.0) - sy

				i00 := int(y0 * w + x0)
				i10 := i00 + 1
				i01 := i00 + wi
				i11 := i01 + 1

				w00 := sx0 * sy0
				w10 := sx * sy0
				w01 := sx0 * sy
				w11 := sx * sy

				u[idx] = (w00 * u0[i00] + w10 * u0[i10] + w01 * u0[i01] + w11 * u0[i11]) * vel_damp * m
				v[idx] = (w00 * v0[i00] + w10 * v0[i10] + w01 * v0[i01] + w11 * v0[i11]) * vel_damp * m
				dr[idx] = (w00 * dr0[i00] + w10 * dr0[i10] + w01 * dr0[i01] + w11 * dr0[i11]) * dye_decay * m
				dg[idx] = (w00 * dg0[i00] + w10 * dg0[i10] + w01 * dg0[i01] + w11 * dg0[i11]) * dye_decay * m
				db[idx] = (w00 * db0[i00] + w10 * db0[i10] + w01 * db0[i01] + w11 * db0[i11]) * dye_decay * m
				x++
			}
			y++
		}
		if viscosity > f32(0.0002) {
			mut alpha := viscosity * f32(18.0)
			if alpha > f32(0.22) {
				alpha = f32(0.22)
			}
			inv := f32(1.0) / (f32(1.0) + f32(4.0) * alpha)
			y = 1
			for y < h - 1 {
				row := y * w
				mut x := i32(1)
				for x < w - 1 {
					idx := int(row + x)
					m := mask[idx]
					u[idx] = (u[idx] + alpha * (u[idx - 1] + u[idx + 1] + u[idx - wi] + u[idx + wi])) * inv * m
					v[idx] = (v[idx] + alpha * (v[idx - 1] + v[idx + 1] + v[idx - wi] + v[idx + wi])) * inv * m
					x++
				}
				y++
			}
		}
	}
	enforce_boundaries()
}

@[direct_array_access]
fn build_render_luts() {
	mut aces := unsafe { &u32(g_ns.aces_lut.data) }
	mut plasma := unsafe { &u32(g_ns.plasma_lut.data) }
	mut vort := unsafe { &u32(g_ns.vort_lut.data) }
	mut schl := unsafe { &u32(g_ns.schl_lut.data) }
	mut rsqrt := unsafe { &f32(g_ns.rsqrt_lut.data) }
	unsafe {
		// Exact ACES filmic LUT for x in [0, 3.0] mapped to 512 entries
		mut i := 0
		for i < 512 {
			x := f32(i) * (f32(3.0) / f32(511.0))
			a := (x * (f32(2.51) * x + f32(0.03))) / (x * (f32(2.43) * x + f32(0.59)) + f32(0.14))
			ri := clamp_i32(i32(clamp_f32(a, 0.0, 1.0) * f32(255.0)), 0, 255)
			aces[i] = u32(ri)
			i++
		}
		// 256-entry rsqrt(1 + g2) LUT for g2 in [0, 16.0]
		i = 0
		for i < 256 {
			g2 := f32(i) * (f32(16.0) / f32(255.0))
			rsqrt[i] = f32(1.0) / math.sqrtf(f32(1.0) + g2)
			i++
		}
		// 256-entry ACES-mapped Thermal Plasma (Inferno/Plasma) LUT
		i = 0
		for i < 256 {
			t := f32(i) / f32(255.0)
			mut r := f32(0.020)
			mut g := f32(0.034)
			mut b := f32(0.068)
			if t < f32(0.24) {
				k := t / f32(0.24)
				r += (f32(0.14) - r) * k
				g += (f32(0.032) - g) * k
				b += (f32(0.42) - b) * k
			} else if t < f32(0.48) {
				k := (t - f32(0.24)) / f32(0.24)
				r = f32(0.14) + f32(0.62) * k
				g = f32(0.032) + f32(0.053) * k
				b = f32(0.42) + f32(0.20) * k
			} else if t < f32(0.72) {
				k := (t - f32(0.48)) / f32(0.24)
				r = f32(0.76) + f32(0.42) * k
				g = f32(0.085) + f32(0.295) * k
				b = f32(0.62) - f32(0.48) * k
			} else if t < f32(0.90) {
				k := (t - f32(0.72)) / f32(0.18)
				r = f32(1.18) + f32(0.30) * k
				g = f32(0.38) + f32(0.54) * k
				b = f32(0.14) + f32(0.04) * k
			} else {
				k := (t - f32(0.90)) / f32(0.10)
				r = f32(1.48) + f32(0.42) * k
				g = f32(0.92) + f32(0.70) * k
				b = f32(0.18) + f32(0.77) * k
			}
			ar := clamp_i32(i32(clamp_f32((r * (f32(2.51) * r + f32(0.03))) / (r * (f32(2.43) * r + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			ag := clamp_i32(i32(clamp_f32((g * (f32(2.51) * g + f32(0.03))) / (g * (f32(2.43) * g + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			ab := clamp_i32(i32(clamp_f32((b * (f32(2.51) * b + f32(0.03))) / (b * (f32(2.43) * b + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			plasma[i] = u32(0xff000000) | (u32(ab) << 16) | (u32(ag) << 8) | u32(ar)
			i++
		}
		// 512-entry ACES-mapped Vortex Neon LUT (-1..+1 mapped to 0..511) with clean dark noise deadzone
		i = 0
		for i < 512 {
			c := (f32(i) - f32(255.5)) / f32(255.5)
			ac_raw := if c < f32(0.0) { -c } else { c }
			ac := if ac_raw < f32(0.08) {
				f32(0.0)
			} else {
				clamp_f32((ac_raw - f32(0.08)) * f32(1.087), 0.0, f32(1.0))
			}
			glow := ac * math.sqrtf(ac) * f32(1.15)
			core := ac * ac * ac * f32(0.95)
			mut r := f32(0.018)
			mut g := f32(0.030)
			mut b := f32(0.062)
			if c >= f32(0.0) {
				r += glow * f32(0.04) + core * f32(0.72)
				g += glow * f32(0.92) + core * f32(0.92)
				b += glow * f32(1.56) + core * f32(0.88)
			} else {
				r += glow * f32(1.56) + core * f32(0.92)
				g += glow * f32(0.20) + core * f32(0.80)
				b += glow * f32(0.58) + core * f32(0.35)
			}
			ar := clamp_i32(i32(clamp_f32((r * (f32(2.51) * r + f32(0.03))) / (r * (f32(2.43) * r + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			ag := clamp_i32(i32(clamp_f32((g * (f32(2.51) * g + f32(0.03))) / (g * (f32(2.43) * g + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			ab := clamp_i32(i32(clamp_f32((b * (f32(2.51) * b + f32(0.03))) / (b * (f32(2.43) * b + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			vort[i] = u32(0xff000000) | (u32(ab) << 16) | (u32(ag) << 8) | u32(ar)
			i++
		}
		// 512-entry ACES-mapped Optical Schlieren LUT (-1..+1 mapped to 0..511)
		i = 0
		for i < 512 {
			pv := (f32(i) - f32(255.5)) / f32(255.5)
			pos := if pv > f32(0.0) { pv } else { f32(0.0) }
			neg := if pv < f32(0.0) { -pv } else { f32(0.0) }
			r := f32(0.032) + neg * f32(1.48) + pos * f32(0.08)
			g := f32(0.056) + neg * f32(0.84) + pos * f32(0.82)
			b := f32(0.112) + pos * f32(1.52) + neg * f32(0.12)
			ar := clamp_i32(i32(clamp_f32((r * (f32(2.51) * r + f32(0.03))) / (r * (f32(2.43) * r + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			ag := clamp_i32(i32(clamp_f32((g * (f32(2.51) * g + f32(0.03))) / (g * (f32(2.43) * g + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			ab := clamp_i32(i32(clamp_f32((b * (f32(2.51) * b + f32(0.03))) / (b * (f32(2.43) * b + f32(0.59)) + f32(0.14)), 0.0, 1.0) * f32(255.0)), 0, 255)
			schl[i] = u32(0xff000000) | (u32(ab) << 16) | (u32(ag) << 8) | u32(ar)
			i++
		}
	}
}

@[direct_array_access]
fn rebuild_obstacle_overlay() {
	w := g_ns.w
	h := g_ns.h
	wi := int(w)
	solid := unsafe { &u8(g_ns.solid.data) }
	mut obs := unsafe { &u32(g_ns.obs_px.data) }
	unsafe {
		mut y := i32(0)
		for y < h {
			row := y * w
			mut x := i32(0)
			for x < w {
				idx := int(row + x)
				if solid[idx] != 0 {
					tl_fluid := x > 0 && y > 0 && solid[idx - wi - 1] == 0
					t_fluid := y > 0 && solid[idx - wi] == 0
					l_fluid := x > 0 && solid[idx - 1] == 0
					br_fluid := x < w - 1 && y < h - 1 && solid[idx + wi + 1] == 0
					b_fluid := y < h - 1 && solid[idx + wi] == 0
					r_fluid := x < w - 1 && solid[idx + 1] == 0
					if tl_fluid || t_fluid || l_fluid {
						obs[idx] = if tl_fluid && (t_fluid || l_fluid) {
							u32(0xffdfb77e) // smooth anodized sky-titanium specular bevel
						} else {
							u32(0xff8e6b48) // brushed slate-blue bevel
						}
					} else if br_fluid || b_fluid || r_fluid {
						obs[idx] = u32(0xff20120a) // deep steel shadow rim
					} else {
						// Smooth dark anodized titanium core
						sheen := clamp_i32((h - y) / 14, 0, 6)
						obs[idx] = u32(0xff291c14) + u32(sheen) * u32(0x00030202)
					}
				} else {
					obs[idx] = 0
				}
				x++
			}
			y++
		}
	}
}

@[direct_array_access]
fn render_and_measure() {
	w := g_ns.w
	h := g_ns.h
	wi := int(w)
	n := int(w * h)
	mode := g_ns.viz_mode
	mut sum_ke := f32(0.0)
	mut max_spd2 := f32(0.0)
	mut fluid_cells := i32(0)
	mut hash := u32(2166136261) ^ u32(g_ns.step_count)

	u := unsafe { &f32(g_ns.u.data) }
	v := unsafe { &f32(g_ns.v.data) }
	p := unsafe { &f32(g_ns.p.data) }
	curl := unsafe { &f32(g_ns.curl.data) }
	dr := unsafe { &f32(g_ns.dr.data) }
	dg := unsafe { &f32(g_ns.dg.data) }
	db := unsafe { &f32(g_ns.db.data) }
	obs := unsafe { &u32(g_ns.obs_px.data) }
	aces := unsafe { &u32(g_ns.aces_lut.data) }
	plasma := unsafe { &u32(g_ns.plasma_lut.data) }
	vort := unsafe { &u32(g_ns.vort_lut.data) }
	schl := unsafe { &u32(g_ns.schl_lut.data) }
	rsqrt := unsafe { &f32(g_ns.rsqrt_lut.data) }
	mut fb := unsafe { &u32(g_ns.fb.data) }

	unsafe {
		mut i := 0
		if mode == 1 {
			// Thermal Plasma · Velocity via exact precomputed ACES LUT (0 divs, 0 sqrts!)
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				mut ti := i32(spd2 * f32(48.0))
				if ti > 255 {
					ti = 255
				}
				// Fast approximate sqrt curve (blends linear spd2 & square-root-like boost)
				ti = (ti + i32(math.sqrtf(spd2) * f32(112.0))) >> 1
				if ti < 0 { ti = 0 } else if ti > 255 { ti = 255 }
				op := obs[i]
				if op != 0 {
					fb[i] = op
				} else {
					fb[i] = plasma[ti]
					fluid_cells++
				}
				if (i & 31) == 0 {
					hash ^= fb[i] ^ u32(i32(ux * f32(16384.0))) ^ u32(i32(uy * f32(16384.0)))
					hash *= u32(16777619)
				}
				i++
			}
		} else if mode == 2 {
			// Vortex Neon · Curl omega via exact precomputed ACES LUT (0 divs, 0 sqrts!)
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				mut ci := i32(curl[i] * f32(360.0)) + 256
				if ci < 0 { ci = 0 } else if ci > 511 { ci = 511 }
				op := obs[i]
				if op != 0 {
					fb[i] = op
				} else {
					fb[i] = vort[ci]
					fluid_cells++
				}
				if (i & 31) == 0 {
					hash ^= fb[i] ^ u32(i32(ux * f32(16384.0))) ^ u32(i32(uy * f32(16384.0)))
					hash *= u32(16777619)
				}
				i++
			}
		} else if mode == 3 {
			// Optical Schlieren · Pressure via exact precomputed ACES LUT + knife-edge bias
			lim := n - wi - 1
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				mut pc := p[i]
				mut kn := f32(0.0)
				if i < lim {
					p_r := p[i + 1]
					p_d := p[i + wi]
					pc = (pc * f32(2.0) + p_r + p_d) * f32(0.25)
					kn = (p_r - p[i]) + (p_d - p[i])
				}
				mut pi := i32(pc * f32(620.0) + kn * f32(720.0)) + 256
				if pi < 0 { pi = 0 } else if pi > 511 { pi = 511 }
				op := obs[i]
				if op != 0 {
					fb[i] = op
				} else {
					fb[i] = schl[pi]
					fluid_cells++
				}
				if (i & 31) == 0 {
					hash ^= fb[i] ^ u32(i32(ux * f32(16384.0))) ^ u32(i32(uy * f32(16384.0)))
					hash *= u32(16777619)
				}
				i++
			}
		} else {
			// Liquid Silk · Dye + 3D Specular + Rim Catchlight + ACES LUT (0 divs, 0 sqrts!)
			lim := n - wi - 1
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				op := obs[i]
				if op != 0 {
					fb[i] = op
				} else {
					fluid_cells++
					r_v := dr[i]
					g_v := dg[i]
					b_v := db[i]
					lum := r_v * f32(0.28) + g_v * f32(0.52) + b_v * f32(0.20)
					cv := curl[i]
					ac := if cv < f32(0.0) { -cv } else { cv }
					mut vort_s := ac * f32(0.36)
					if vort_s > f32(0.65) {
						vort_s = f32(0.65)
					}

					mut gloss := f32(0.0)
					mut rim := f32(0.0)
					if lum > f32(0.025) && i < lim {
						hc := lum + ac * f32(0.10)
						ir := i + 1
						id := i + wi
						hr := dr[ir] * f32(0.28) + dg[ir] * f32(0.52) + db[ir] * f32(0.20)
						hd := dr[id] * f32(0.28) + dg[id] * f32(0.52) + db[id] * f32(0.20)
						nx := -(hr - hc) * f32(11.0)
						ny := -(hd - hc) * f32(11.0)
						mut gi2 := i32((nx * nx + ny * ny) * f32(15.9375))
						if gi2 > 255 {
							gi2 = 255
						}
						inv_n := rsqrt[gi2]
						nnx := nx * inv_n
						nny := ny * inv_n
						nnz := inv_n

						// Key light L1 = normalize(-0.52, -0.68, 0.52)
						d1 := nnx * f32(-0.521) + nny * f32(-0.681) + nnz * f32(0.521)
						mut spec1 := f32(0.0)
						if d1 > f32(0.0) {
							s2 := d1 * d1
							s4 := s2 * s2
							s8 := s4 * s4
							spec1 = s8 * s8
						}
						// Cool electric rim L2 = normalize(0.65, 0.45, 0.60)
						d2 := nnx * f32(0.656) + nny * f32(0.454) + nnz * f32(0.606)
						mut spec2 := f32(0.0)
						if d2 > f32(0.0) {
							s2 := d2 * d2
							s4 := s2 * s2
							s8 := s4 * s4
							spec2 = s8 * s8
						}
						mut fm := lum * f32(1.85) + vort_s * f32(0.9)
						if fm > f32(1.0) {
							fm = f32(1.0)
						}
						gloss = spec1 * f32(0.95) * fm
						rim = spec2 * f32(0.58) * fm
					}

					mut ri := i32((f32(0.020) + r_v * f32(1.22) + vort_s * f32(0.18) + gloss + rim * f32(0.32)) * f32(170.33))
					mut gi := i32((f32(0.034) + g_v * f32(1.22) + vort_s * f32(0.44) + gloss * f32(0.96) + rim * f32(0.74)) * f32(170.33))
					mut bi := i32((f32(0.068) + b_v * f32(1.26) + vort_s * f32(0.72) + gloss * f32(1.08) + rim * f32(1.12)) * f32(170.33))
					if ri < 0 { ri = 0 } else if ri > 511 { ri = 511 }
					if gi < 0 { gi = 0 } else if gi > 511 { gi = 511 }
					if bi < 0 { bi = 0 } else if bi > 511 { bi = 511 }
					fb[i] = u32(0xff000000) | (aces[bi] << 16) | (aces[gi] << 8) | aces[ri]
				}
				if (i & 31) == 0 {
					hash ^= fb[i] ^ u32(i32(ux * f32(16384.0))) ^ u32(i32(uy * f32(16384.0)))
					hash *= u32(16777619)
				}
				i++
			}
		}

		if fluid_cells > 0 {
			g_ns.kin_energy = sum_ke / f32(fluid_cells)
		} else {
			g_ns.kin_energy = 0.0
		}
		g_ns.max_speed = math.sqrtf(max_spd2)
		if n > 0 {
			hash ^= fb[n / 2]
		}
		g_ns.checksum = if hash == 0 { u32(1) } else { hash }
	}
}

@[export: 'sim_init']
pub fn sim_init(w i32, h i32, preset i32) i32 {
	if w < 16 || h < 16 || w > max_grid_dim || h > max_grid_dim {
		return 0
	}
	if i64(w) * i64(h) > i64(max_grid_cells) {
		return 0
	}
	g_ns.w = w
	g_ns.h = h
	if g_ns.cap == 0 {
		cap_n := max_grid_cells
		g_ns.u = []f32{len: cap_n}
		g_ns.v = []f32{len: cap_n}
		g_ns.u0 = []f32{len: cap_n}
		g_ns.v0 = []f32{len: cap_n}
		g_ns.p = []f32{len: cap_n}
		g_ns.div = []f32{len: cap_n}
		g_ns.curl = []f32{len: cap_n}
		g_ns.dr = []f32{len: cap_n}
		g_ns.dg = []f32{len: cap_n}
		g_ns.db = []f32{len: cap_n}
		g_ns.dr0 = []f32{len: cap_n}
		g_ns.dg0 = []f32{len: cap_n}
		g_ns.db0 = []f32{len: cap_n}
		g_ns.mask = []f32{len: cap_n, init: f32(1.0)}
		g_ns.solid = []u8{len: cap_n}
		g_ns.fb = []u32{len: cap_n}
		g_ns.obs_px = []u32{len: cap_n}
		g_ns.aces_lut = []u32{len: 512}
		g_ns.plasma_lut = []u32{len: 256}
		g_ns.vort_lut = []u32{len: 512}
		g_ns.schl_lut = []u32{len: 512}
		g_ns.rsqrt_lut = []f32{len: 256}
		g_ns.cap = i32(cap_n)
		build_render_luts()
	}
	seed_preset(preset)
	rebuild_obstacle_overlay()
	render_and_measure()
	return 1
}

@[export: 'sim_reset']
pub fn sim_reset(preset i32) {
	if g_ns.w <= 0 || g_ns.h <= 0 {
		return
	}
	seed_preset(preset)
	rebuild_obstacle_overlay()
	render_and_measure()
}

@[export: 'sim_step']
pub fn sim_step(dt f32, viscosity f32, vorticity f32, substeps i32) {
	if g_ns.w <= 2 || g_ns.h <= 2 {
		return
	}
	clamped_dt := clamp_f32(finite_or(dt, f32(0.016)), f32(0.002), f32(0.04))
	clamped_visc := clamp_f32(finite_or(viscosity, f32(0.0001)), 0.0, f32(0.05))
	clamped_vort := clamp_f32(finite_or(vorticity, f32(2.2)), 0.0, f32(8.0))
	subs := clamp_i32(substeps, 1, 6)
	proj_iters := clamp_i32(8 + subs * 4, 10, 28)

	apply_preset_drivers()
	apply_vorticity_confinement(clamped_dt, clamped_vort)
	advect_velocity_and_dye(clamped_dt, clamped_visc)
	project(proj_iters)
	g_ns.step_count++
	render_and_measure()
}

@[export: 'sim_splat']
pub fn sim_splat(nx f32, ny f32, vx f32, vy f32, r f32, g f32, b f32, radius f32) {
	snx := clamp_f32(finite_or(nx, f32(0.5)), 0.0, 1.0)
	sny := clamp_f32(finite_or(ny, f32(0.5)), 0.0, 1.0)
	svx := clamp_f32(finite_or(vx, 0.0), f32(-8.0), f32(8.0))
	svy := clamp_f32(finite_or(vy, 0.0), f32(-8.0), f32(8.0))
	sr := clamp_f32(finite_or(r, 0.0), 0.0, f32(1.8))
	sg := clamp_f32(finite_or(g, 0.0), 0.0, f32(1.8))
	sb := clamp_f32(finite_or(b, 0.0), 0.0, f32(1.8))
	srad := clamp_f32(finite_or(radius, f32(0.05)), f32(0.01), f32(0.35))
	splat_disk(snx, sny, svx, svy, sr, sg, sb, srad)
	render_and_measure()
}

@[export: 'sim_set_obstacle']
@[direct_array_access]
pub fn sim_set_obstacle(nx f32, ny f32, radius f32, solid_val i32) {
	w := g_ns.w
	h := g_ns.h
	if w <= 2 || h <= 2 {
		return
	}
	snx := clamp_f32(finite_or(nx, f32(0.5)), 0.0, 1.0)
	sny := clamp_f32(finite_or(ny, f32(0.5)), 0.0, 1.0)
	srad := clamp_f32(finite_or(radius, f32(0.05)), f32(0.01), f32(0.3))
	cx := snx * f32(w - 1)
	cy := sny * f32(h - 1)
	rad_px := srad * f32(if w < h { w } else { h })
	rad2 := rad_px * rad_px
	min_x := clamp_i32(i32(cx - rad_px), 1, w - 2)
	max_x := clamp_i32(i32(cx + rad_px), 1, w - 2)
	min_y := clamp_i32(i32(cy - rad_px), 1, h - 2)
	max_y := clamp_i32(i32(cy + rad_px), 1, h - 2)
	is_solid := solid_val != 0

	mut u := unsafe { &f32(g_ns.u.data) }
	mut v := unsafe { &f32(g_ns.v.data) }
	mut dr := unsafe { &f32(g_ns.dr.data) }
	mut dg := unsafe { &f32(g_ns.dg.data) }
	mut db := unsafe { &f32(g_ns.db.data) }

	unsafe {
		mut y := min_y
		for y <= max_y {
			mut x := min_x
			for x <= max_x {
				dx := f32(x) - cx
				dy := f32(y) - cy
				if dx * dx + dy * dy <= rad2 {
					idx := int(y * w + x)
					set_solid_cell(idx, is_solid)
					if is_solid {
						u[idx] = 0.0
						v[idx] = 0.0
						dr[idx] = 0.0
						dg[idx] = 0.0
						db[idx] = 0.0
					}
				}
				x++
			}
			y++
		}
	}
	rebuild_obstacle_overlay()
	render_and_measure()
}

@[export: 'sim_set_viz_mode']
pub fn sim_set_viz_mode(mode i32) {
	g_ns.viz_mode = clamp_i32(mode, 0, 3)
	if g_ns.w > 0 && g_ns.h > 0 {
		render_and_measure()
	}
}

@[export: 'sim_fb_ptr']
@[unsafe]
pub fn sim_fb_ptr() &u32 {
	return unsafe { &u32(g_ns.fb.data) }
}

@[export: 'sim_width']
pub fn sim_width() i32 {
	return g_ns.w
}

@[export: 'sim_height']
pub fn sim_height() i32 {
	return g_ns.h
}

@[export: 'sim_step_count']
pub fn sim_step_count() i32 {
	return g_ns.step_count
}

@[export: 'sim_kinetic_energy']
pub fn sim_kinetic_energy() f32 {
	return g_ns.kin_energy
}

@[export: 'sim_max_speed']
pub fn sim_max_speed() f32 {
	return g_ns.max_speed
}

@[export: 'sim_checksum']
pub fn sim_checksum() u32 {
	return g_ns.checksum
}

fn main() {}
