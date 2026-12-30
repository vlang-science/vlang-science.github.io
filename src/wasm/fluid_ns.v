module main

import math

const max_grid_cells = 65536
const max_grid_dim = 4096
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

// Pure-V polynomial sine approximation (no C-backed math imports) for preset perturbations.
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
			fb[i] = u32(0xff1a1109)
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
			// Karman Vortex Street: wind tunnel with cylindrical bluff body
			mut x := i32(0)
			for x < w {
				set_solid_cell(int(x), true)
				set_solid_cell(int((h - 1) * w + x), true)
				x++
			}
			cx := f32(w) * f32(0.26)
			cy := f32(h) * f32(0.5)
			rad := f32(h) * f32(0.10)
			rad2 := rad * rad
			mut y := i32(1)
			for y < h - 1 {
				x = 1
				for x < w - 1 {
					idx := int(y * w + x)
					dx := f32(x) - cx
					dy := f32(y) - cy
					if dx * dx + dy * dy <= rad2 {
						set_solid_cell(idx, true)
					} else {
						u[idx] = f32(1.50)
						v[idx] = f32(0.09) * fast_sin(f32(x) * f32(0.12) + f32(y) * f32(0.10))
						if x < w / 5 {
							band := (y * 6) / h
							if (band & 1) == 0 {
								dr[idx] = f32(0.15)
								dg[idx] = f32(0.85)
								db[idx] = f32(0.95)
							} else {
								dr[idx] = f32(0.95)
								dg[idx] = f32(0.45)
								db[idx] = f32(0.18)
							}
						}
					}
					x++
				}
				y++
			}
		} else if preset == 1 {
			// Double Shear Layer: Kelvin-Helmholtz rollup
			mut y := i32(0)
			for y < h {
				ny := f32(y) / f32(h)
				mut x := i32(0)
				for x < w {
					nx := f32(x) / f32(w)
					idx := int(y * w + x)
					in_band := ny > f32(0.25) && ny < f32(0.75)
					u[idx] = if in_band { f32(1.40) } else { f32(-1.40) }
					v[idx] = f32(0.45) * fast_sin(nx * two_pi_f32 * f32(2.0))
					if ny > f32(0.22) && ny < f32(0.29) {
						dr[idx] = f32(0.18)
						dg[idx] = f32(0.92)
						db[idx] = f32(0.82)
					} else if ny > f32(0.71) && ny < f32(0.78) {
						dr[idx] = f32(0.94)
						dg[idx] = f32(0.32)
						db[idx] = f32(0.68)
					} else if in_band {
						dr[idx] = f32(0.08)
						dg[idx] = f32(0.22)
						db[idx] = f32(0.45)
					}
					x++
				}
				y++
			}
		} else if preset == 2 {
			// Four-Jet Vortex Mixer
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
			splat_disk(f32(0.22), f32(0.50), f32(2.8), f32(0.28), f32(0.12), f32(0.88), f32(0.95), f32(0.08))
			splat_disk(f32(0.78), f32(0.50), f32(-2.8), f32(-0.28), f32(0.96), f32(0.42), f32(0.18), f32(0.08))
			splat_disk(f32(0.50), f32(0.22), f32(-0.28), f32(2.6), f32(0.55), f32(0.35), f32(0.98), f32(0.08))
			splat_disk(f32(0.50), f32(0.78), f32(0.28), f32(-2.6), f32(0.22), f32(0.94), f32(0.56), f32(0.08))
		} else {
			// Preset 3: Lid-Driven Cavity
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
				u[int(w + cx)] = f32(2.0)
				dr[int(w + cx)] = f32(0.18)
				dg[int(w + cx)] = f32(0.82)
				db[int(w + cx)] = f32(0.95)
				cx++
			}
			splat_disk(f32(0.32), f32(0.35), f32(0.4), f32(0.1), f32(0.95), f32(0.52), f32(0.18), f32(0.10))
			splat_disk(f32(0.68), f32(0.60), f32(-0.3), f32(-0.1), f32(0.48), f32(0.38), f32(0.96), f32(0.10))
		}
	}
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
						dr[idx] = clamp_f32(dr[idx] + r * w_s, 0.0, f32(1.6))
						dg[idx] = clamp_f32(dg[idx] + g * w_s, 0.0, f32(1.6))
						db[idx] = clamp_f32(db[idx] + b * w_s, 0.0, f32(1.6))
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
			t := f32(g_ns.step_count) * f32(0.08)
			mut y := i32(2)
			for y < h - 2 {
				idx1 := int(y * w + 1)
				idx2 := int(y * w + 2)
				m1 := mask[idx1]
				u[idx1] = f32(1.60) * m1
				v[idx1] = f32(0.12) * fast_sin(t + f32(y) * f32(0.15)) * m1
				u[idx2] = f32(1.55) * mask[idx2]
				ny := f32(y) / f32(h)
				if ny > f32(0.32) && ny < f32(0.42) {
					dr[idx1] = f32(0.15) * m1
					dg[idx1] = f32(0.95) * m1
					db[idx1] = f32(1.05) * m1
				} else if ny > f32(0.45) && ny < f32(0.55) {
					dr[idx1] = f32(0.98) * m1
					dg[idx1] = f32(0.82) * m1
					db[idx1] = f32(0.25) * m1
				} else if ny > f32(0.58) && ny < f32(0.68) {
					dr[idx1] = f32(0.96) * m1
					dg[idx1] = f32(0.32) * m1
					db[idx1] = f32(0.48) * m1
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
				splat_disk(f32(0.14), f32(0.50), f32(0.55), f32(0.08), f32(0.04), f32(0.22), f32(0.26), f32(0.055))
				splat_disk(f32(0.86), f32(0.50), f32(-0.55), f32(-0.08), f32(0.26), f32(0.12), f32(0.04), f32(0.055))
				splat_disk(f32(0.50), f32(0.14), f32(-0.08), f32(0.52), f32(0.14), f32(0.10), f32(0.28), f32(0.055))
				splat_disk(f32(0.50), f32(0.86), f32(0.08), f32(-0.52), f32(0.06), f32(0.25), f32(0.15), f32(0.055))
			}
		} else if g_ns.preset == 3 {
			mut x := i32(1)
			for x < w - 1 {
				idx := int(w + x)
				m := mask[idx]
				u[idx] = f32(2.1) * m
				v[idx] = 0.0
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
		step_scale := dt * f32(55.0)
		mut vel_damp := f32(1.0) - viscosity * f32(25.0) * dt
		if !(vel_damp >= f32(0.92)) {
			vel_damp = f32(0.92)
		} else if !(vel_damp <= f32(1.0)) {
			vel_damp = f32(1.0)
		}
		dye_decay := f32(0.996)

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
fn render_and_measure() {
	w := g_ns.w
	h := g_ns.h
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
	solid := unsafe { &u8(g_ns.solid.data) }
	mut fb := unsafe { &u32(g_ns.fb.data) }

	unsafe {
		mut i := 0
		if mode == 1 {
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				spd := math.sqrtf(spd2)
				mut t := spd * f32(0.42)
				if t > f32(1.0) {
					t = f32(1.0)
				}
				mut ri := i32((f32(0.06) + t * f32(1.15) - (t - f32(0.55)) * (t - f32(0.55)) * f32(0.5)) * f32(255.0))
				mut gi := i32((f32(0.10) + t * f32(0.88) * (f32(1.2) - f32(0.35) * t)) * f32(255.0))
				mut bi := i32((f32(0.22) + f32(0.75) * (f32(1.0) - t * f32(0.65))) * f32(255.0))
				if ri < 0 {
					ri = 0
				} else if ri > 255 {
					ri = 255
				}
				if gi < 0 {
					gi = 0
				} else if gi > 255 {
					gi = 255
				}
				if bi < 0 {
					bi = 0
				} else if bi > 255 {
					bi = 255
				}
				fb[i] = u32(0xff000000) | (u32(bi) << 16) | (u32(gi) << 8) | u32(ri)
				i++
			}
		} else if mode == 2 {
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				mut c := curl[i] * f32(1.35)
				if c < f32(-1.0) {
					c = f32(-1.0)
				} else if c > f32(1.0) {
					c = f32(1.0)
				}
				pos := if c > 0.0 { c } else { f32(0.0) }
				neg := if c < 0.0 { -c } else { f32(0.0) }
				mut ri := i32((f32(0.06) + pos * f32(0.94) + neg * f32(0.08)) * f32(255.0))
				mut gi := i32((f32(0.09) + pos * f32(0.44) + neg * f32(0.66)) * f32(255.0))
				mut bi := i32((f32(0.15) + neg * f32(0.85) + pos * f32(0.18)) * f32(255.0))
				if ri < 0 {
					ri = 0
				} else if ri > 255 {
					ri = 255
				}
				if gi < 0 {
					gi = 0
				} else if gi > 255 {
					gi = 255
				}
				if bi < 0 {
					bi = 0
				} else if bi > 255 {
					bi = 255
				}
				fb[i] = u32(0xff000000) | (u32(bi) << 16) | (u32(gi) << 8) | u32(ri)
				i++
			}
		} else if mode == 3 {
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				mut pv := p[i] * f32(1.8)
				if pv < f32(-1.0) {
					pv = f32(-1.0)
				} else if pv > f32(1.0) {
					pv = f32(1.0)
				}
				pos := if pv > 0.0 { pv } else { f32(0.0) }
				neg := if pv < 0.0 { -pv } else { f32(0.0) }
				mut ri := i32((f32(0.07) + pos * f32(0.92) + neg * f32(0.14)) * f32(255.0))
				mut gi := i32((f32(0.10) + pos * f32(0.28) + neg * f32(0.58)) * f32(255.0))
				mut bi := i32((f32(0.16) + neg * f32(0.84) + pos * f32(0.46)) * f32(255.0))
				if ri < 0 {
					ri = 0
				} else if ri > 255 {
					ri = 255
				}
				if gi < 0 {
					gi = 0
				} else if gi > 255 {
					gi = 255
				}
				if bi < 0 {
					bi = 0
				} else if bi > 255 {
					bi = 255
				}
				fb[i] = u32(0xff000000) | (u32(bi) << 16) | (u32(gi) << 8) | u32(ri)
				i++
			}
		} else {
			for i < n {
				ux := u[i]
				uy := v[i]
				spd2 := ux * ux + uy * uy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				cv := curl[i]
				ac := if cv < 0.0 { -cv } else { cv }
				mut vg := ac * f32(0.22)
				if vg > f32(0.35) {
					vg = f32(0.35)
				}
				mut sg := spd2 * f32(0.025)
				if sg > f32(0.14) {
					sg = f32(0.14)
				}
				mut ri := i32((f32(0.035) + dr[i] * f32(0.92) + vg * f32(0.42) + sg * f32(0.25)) * f32(255.0))
				mut gi := i32((f32(0.065) + dg[i] * f32(0.92) + vg * f32(0.75) + sg * f32(0.55)) * f32(255.0))
				mut bi := i32((f32(0.125) + db[i] * f32(0.94) + vg * f32(0.95) + sg * f32(0.90)) * f32(255.0))
				if ri < 0 {
					ri = 0
				} else if ri > 255 {
					ri = 255
				}
				if gi < 0 {
					gi = 0
				} else if gi > 255 {
					gi = 255
				}
				if bi < 0 {
					bi = 0
				} else if bi > 255 {
					bi = 255
				}
				fb[i] = u32(0xff000000) | (u32(bi) << 16) | (u32(gi) << 8) | u32(ri)
				i++
			}
		}

		// Overlay solid obstacles cleanly + compute deterministic FNV checksum
		mut y := i32(0)
		for y < h {
			row := y * w
			mut x := i32(0)
			for x < w {
				idx := int(row + x)
				if solid[idx] != 0 {
					hi := if x > 0 && y > 0 && solid[int((y - 1) * w + (x - 1))] == 0 {
						u32(0xff84705e)
					} else {
						u32(0xff52453b)
					}
					fb[idx] = hi
				} else {
					fluid_cells++
				}
				if (idx & 31) == 0 {
					hash ^= fb[idx] ^ u32(i32(u[idx] * f32(16384.0))) ^ u32(i32(v[idx] * f32(16384.0)))
					hash *= u32(16777619)
				}
				x++
			}
			y++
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
		g_ns.cap = i32(cap_n)
	}
	seed_preset(preset)
	render_and_measure()
	return 1
}

@[export: 'sim_reset']
pub fn sim_reset(preset i32) {
	if g_ns.w <= 0 || g_ns.h <= 0 {
		return
	}
	seed_preset(preset)
	render_and_measure()
}

@[export: 'sim_step']
pub fn sim_step(dt f32, viscosity f32, vorticity f32, substeps i32) {
	if g_ns.w <= 2 || g_ns.h <= 2 {
		return
	}
	clamped_dt := clamp_f32(finite_or(dt, f32(0.016)), f32(0.002), f32(0.04))
	clamped_visc := clamp_f32(finite_or(viscosity, f32(0.0001)), 0.0, f32(0.05))
	clamped_vort := clamp_f32(finite_or(vorticity, f32(2.0)), 0.0, f32(8.0))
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
	sr := clamp_f32(finite_or(r, 0.0), 0.0, f32(1.6))
	sg := clamp_f32(finite_or(g, 0.0), 0.0, f32(1.6))
	sb := clamp_f32(finite_or(b, 0.0), 0.0, f32(1.6))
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
