module main

import math

const max_grid_cells = 65536
const max_grid_dim = 4096
const two_pi_f32 = f32(6.28318530718)

struct LbmFluidSim {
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
	f0         []f32
	f1         []f32
	f2         []f32
	f3         []f32
	f4         []f32
	f5         []f32
	f6         []f32
	f7         []f32
	f8         []f32
	t0         []f32
	t1         []f32
	t2         []f32
	t3         []f32
	t4         []f32
	t5         []f32
	t6         []f32
	t7         []f32
	t8         []f32
	ux         []f32
	uy         []f32
	rho        []f32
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
	g_lbm LbmFluidSim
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
fn set_eq_cell(idx int, rho f32, u f32, v f32) {
	u2 := u * u + v * v
	base := f32(1.0) - f32(1.5) * u2
	w49 := f32(4.0) / f32(9.0) * rho
	w19 := f32(1.0) / f32(9.0) * rho
	w36 := f32(1.0) / f32(36.0) * rho
	mut f0 := unsafe { &f32(g_lbm.f0.data) }
	mut f1 := unsafe { &f32(g_lbm.f1.data) }
	mut f2 := unsafe { &f32(g_lbm.f2.data) }
	mut f3 := unsafe { &f32(g_lbm.f3.data) }
	mut f4 := unsafe { &f32(g_lbm.f4.data) }
	mut f5 := unsafe { &f32(g_lbm.f5.data) }
	mut f6 := unsafe { &f32(g_lbm.f6.data) }
	mut f7 := unsafe { &f32(g_lbm.f7.data) }
	mut f8 := unsafe { &f32(g_lbm.f8.data) }
	mut ux_p := unsafe { &f32(g_lbm.ux.data) }
	mut uy_p := unsafe { &f32(g_lbm.uy.data) }
	mut rho_p := unsafe { &f32(g_lbm.rho.data) }
	unsafe {
		ux_p[idx] = u
		uy_p[idx] = v
		rho_p[idx] = rho
		f0[idx] = w49 * base
		f1[idx] = w19 * (base + f32(3.0) * u + f32(4.5) * u * u)
		f2[idx] = w19 * (base + f32(3.0) * v + f32(4.5) * v * v)
		f3[idx] = w19 * (base - f32(3.0) * u + f32(4.5) * u * u)
		f4[idx] = w19 * (base - f32(3.0) * v + f32(4.5) * v * v)
		c5 := u + v
		c6 := -u + v
		c7 := -u - v
		c8 := u - v
		f5[idx] = w36 * (base + f32(3.0) * c5 + f32(4.5) * c5 * c5)
		f6[idx] = w36 * (base + f32(3.0) * c6 + f32(4.5) * c6 * c6)
		f7[idx] = w36 * (base + f32(3.0) * c7 + f32(4.5) * c7 * c7)
		f8[idx] = w36 * (base + f32(3.0) * c8 + f32(4.5) * c8 * c8)
	}
}

@[direct_array_access]
fn set_solid_cell(idx int, is_solid bool) {
	mut solid := unsafe { &u8(g_lbm.solid.data) }
	mut mask := unsafe { &f32(g_lbm.mask.data) }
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
fn clear_fields() {
	n := int(g_lbm.w * g_lbm.h)
	mut f0 := unsafe { &f32(g_lbm.f0.data) }
	mut f1 := unsafe { &f32(g_lbm.f1.data) }
	mut f2 := unsafe { &f32(g_lbm.f2.data) }
	mut f3 := unsafe { &f32(g_lbm.f3.data) }
	mut f4 := unsafe { &f32(g_lbm.f4.data) }
	mut f5 := unsafe { &f32(g_lbm.f5.data) }
	mut f6 := unsafe { &f32(g_lbm.f6.data) }
	mut f7 := unsafe { &f32(g_lbm.f7.data) }
	mut f8 := unsafe { &f32(g_lbm.f8.data) }
	mut t0 := unsafe { &f32(g_lbm.t0.data) }
	mut t1 := unsafe { &f32(g_lbm.t1.data) }
	mut t2 := unsafe { &f32(g_lbm.t2.data) }
	mut t3 := unsafe { &f32(g_lbm.t3.data) }
	mut t4 := unsafe { &f32(g_lbm.t4.data) }
	mut t5 := unsafe { &f32(g_lbm.t5.data) }
	mut t6 := unsafe { &f32(g_lbm.t6.data) }
	mut t7 := unsafe { &f32(g_lbm.t7.data) }
	mut t8 := unsafe { &f32(g_lbm.t8.data) }
	mut ux := unsafe { &f32(g_lbm.ux.data) }
	mut uy := unsafe { &f32(g_lbm.uy.data) }
	mut rho := unsafe { &f32(g_lbm.rho.data) }
	mut curl := unsafe { &f32(g_lbm.curl.data) }
	mut dr := unsafe { &f32(g_lbm.dr.data) }
	mut dg := unsafe { &f32(g_lbm.dg.data) }
	mut db := unsafe { &f32(g_lbm.db.data) }
	mut dr0 := unsafe { &f32(g_lbm.dr0.data) }
	mut dg0 := unsafe { &f32(g_lbm.dg0.data) }
	mut db0 := unsafe { &f32(g_lbm.db0.data) }
	mut mask := unsafe { &f32(g_lbm.mask.data) }
	mut solid := unsafe { &u8(g_lbm.solid.data) }
	mut fb := unsafe { &u32(g_lbm.fb.data) }
	w49 := f32(4.0) / f32(9.0)
	w19 := f32(1.0) / f32(9.0)
	w36 := f32(1.0) / f32(36.0)
	mut i := 0
	unsafe {
		for i < n {
			f0[i] = w49
			f1[i] = w19
			f2[i] = w19
			f3[i] = w19
			f4[i] = w19
			f5[i] = w36
			f6[i] = w36
			f7[i] = w36
			f8[i] = w36
			t0[i] = w49
			t1[i] = w19
			t2[i] = w19
			t3[i] = w19
			t4[i] = w19
			t5[i] = w36
			t6[i] = w36
			t7[i] = w36
			t8[i] = w36
			ux[i] = 0.0
			uy[i] = 0.0
			rho[i] = f32(1.0)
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
fn seed_preset(preset i32) {
	w := g_lbm.w
	h := g_lbm.h
	clear_fields()
	g_lbm.preset = preset
	g_lbm.step_count = 0
	g_lbm.kin_energy = 0.0
	g_lbm.max_speed = 0.0

	mut dr := unsafe { &f32(g_lbm.dr.data) }
	mut dg := unsafe { &f32(g_lbm.dg.data) }
	mut db := unsafe { &f32(g_lbm.db.data) }

	unsafe {
		if preset == 0 {
			// Karman Vortex Street: D2Q9 Zou-He wind tunnel with cylinder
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
						vy := f32(0.008) * fast_sin(f32(x) * f32(0.12) + f32(y) * f32(0.10))
						set_eq_cell(idx, f32(1.0), f32(0.095), vy)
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
			// Double Shear Layer
			mut y := i32(0)
			for y < h {
				ny := f32(y) / f32(h)
				mut x := i32(0)
				for x < w {
					nx := f32(x) / f32(w)
					idx := int(y * w + x)
					in_band := ny > f32(0.25) && ny < f32(0.75)
					ux := if in_band { f32(0.088) } else { f32(-0.088) }
					uy := f32(0.032) * fast_sin(nx * two_pi_f32 * f32(2.0))
					set_eq_cell(idx, f32(1.0), ux, uy)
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
			splat_disk(f32(0.22), f32(0.50), f32(0.11), f32(0.014), f32(0.12), f32(0.88), f32(0.95), f32(0.09))
			splat_disk(f32(0.78), f32(0.50), f32(-0.11), f32(-0.014), f32(0.96), f32(0.42), f32(0.18), f32(0.09))
			splat_disk(f32(0.50), f32(0.22), f32(-0.014), f32(0.105), f32(0.55), f32(0.35), f32(0.98), f32(0.09))
			splat_disk(f32(0.50), f32(0.78), f32(0.014), f32(-0.105), f32(0.22), f32(0.94), f32(0.56), f32(0.09))
		} else {
			// Lid-Driven Cavity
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
			mut cx := i32(1)
			for cx < w - 1 {
				idx := int(w + cx)
				set_eq_cell(idx, f32(1.0), f32(0.10), 0.0)
				dr[idx] = f32(0.18)
				dg[idx] = f32(0.82)
				db[idx] = f32(0.95)
				cx++
			}
			splat_disk(f32(0.32), f32(0.35), f32(0.03), f32(0.01), f32(0.95), f32(0.52), f32(0.18), f32(0.10))
			splat_disk(f32(0.68), f32(0.60), f32(-0.03), f32(-0.01), f32(0.48), f32(0.38), f32(0.96), f32(0.10))
		}
	}
}

@[direct_array_access]
fn splat_disk(nx f32, ny f32, vx f32, vy f32, r f32, g f32, b f32, radius f32) {
	w := g_lbm.w
	h := g_lbm.h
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

	// Scale external velocity inputs safely into subsonic D2Q9 Mach regime (|u| <= 0.14)
	mut svx := vx
	mut svy := vy
	if svx > f32(0.14) || svx < f32(-0.14) || svy > f32(0.14) || svy < f32(-0.14) {
		svx = clamp_f32(vx * f32(0.035), f32(-0.13), f32(0.13))
		svy = clamp_f32(vy * f32(0.035), f32(-0.13), f32(0.13))
	}

	ux_p := unsafe { &f32(g_lbm.ux.data) }
	uy_p := unsafe { &f32(g_lbm.uy.data) }
	rho_p := unsafe { &f32(g_lbm.rho.data) }
	mut dr := unsafe { &f32(g_lbm.dr.data) }
	mut dg := unsafe { &f32(g_lbm.dg.data) }
	mut db := unsafe { &f32(g_lbm.db.data) }
	solid := unsafe { &u8(g_lbm.solid.data) }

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
						nu := clamp_f32(ux_p[idx] + svx * w_s, f32(-0.14), f32(0.14))
						nv := clamp_f32(uy_p[idx] + svy * w_s, f32(-0.14), f32(0.14))
						set_eq_cell(idx, clamp_f32(rho_p[idx], f32(0.85), f32(1.15)), nu, nv)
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
fn lbm_collide_and_stream(omega f32) {
	w := g_lbm.w
	h := g_lbm.h
	wi := int(w)

	mut f0 := unsafe { &f32(g_lbm.f0.data) }
	mut f1 := unsafe { &f32(g_lbm.f1.data) }
	mut f2 := unsafe { &f32(g_lbm.f2.data) }
	mut f3 := unsafe { &f32(g_lbm.f3.data) }
	mut f4 := unsafe { &f32(g_lbm.f4.data) }
	mut f5 := unsafe { &f32(g_lbm.f5.data) }
	mut f6 := unsafe { &f32(g_lbm.f6.data) }
	mut f7 := unsafe { &f32(g_lbm.f7.data) }
	mut f8 := unsafe { &f32(g_lbm.f8.data) }

	mut t0 := unsafe { &f32(g_lbm.t0.data) }
	mut t1 := unsafe { &f32(g_lbm.t1.data) }
	mut t2 := unsafe { &f32(g_lbm.t2.data) }
	mut t3 := unsafe { &f32(g_lbm.t3.data) }
	mut t4 := unsafe { &f32(g_lbm.t4.data) }
	mut t5 := unsafe { &f32(g_lbm.t5.data) }
	mut t6 := unsafe { &f32(g_lbm.t6.data) }
	mut t7 := unsafe { &f32(g_lbm.t7.data) }
	mut t8 := unsafe { &f32(g_lbm.t8.data) }

	mut ux_p := unsafe { &f32(g_lbm.ux.data) }
	mut uy_p := unsafe { &f32(g_lbm.uy.data) }
	mut rho_p := unsafe { &f32(g_lbm.rho.data) }
	mask := unsafe { &f32(g_lbm.mask.data) }

	w49 := f32(4.0) / f32(9.0)
	w19 := f32(1.0) / f32(9.0)
	w36 := f32(1.0) / f32(36.0)
	one_minus_omega := f32(1.0) - omega

	unsafe {
		// 1. Branchless BGK Collision Pass
		mut y := i32(1)
		for y < h - 1 {
			row := y * w
			mut x := i32(1)
			for x < w - 1 {
				idx := int(row + x)
				m := mask[idx]
				v0 := f0[idx]
				v1 := f1[idx]
				v2 := f2[idx]
				v3 := f3[idx]
				v4 := f4[idx]
				v5 := f5[idx]
				v6 := f6[idx]
				v7 := f7[idx]
				v8 := f8[idx]

				mut r := v0 + v1 + v2 + v3 + v4 + v5 + v6 + v7 + v8
				if !(r >= f32(0.25)) {
					r = f32(0.25)
				} else if !(r <= f32(2.5)) {
					r = f32(2.5)
				}
				inv_r := f32(1.0) / r
				mut u := ((v1 + v5 + v8) - (v3 + v6 + v7)) * inv_r * m
				mut v := ((v2 + v5 + v6) - (v4 + v7 + v8)) * inv_r * m

				// Subsonic Mach clamp for unconditional D2Q9 stability
				spd2 := u * u + v * v
				if !(spd2 <= f32(0.0256)) {
					scale := f32(0.16) / math.sqrtf(finite_or(spd2, f32(0.0256)))
					u = finite_or(u, 0.0) * scale
					v = finite_or(v, 0.0) * scale
				}
				ux_p[idx] = u
				uy_p[idx] = v
				rho_p[idx] = r

				base := f32(1.0) - f32(1.5) * (u * u + v * v)
				rw49 := w49 * r
				rw19 := w19 * r
				rw36 := w36 * r
				eq0 := rw49 * base
				eq1 := rw19 * (base + f32(3.0) * u + f32(4.5) * u * u)
				eq2 := rw19 * (base + f32(3.0) * v + f32(4.5) * v * v)
				eq3 := rw19 * (base - f32(3.0) * u + f32(4.5) * u * u)
				eq4 := rw19 * (base - f32(3.0) * v + f32(4.5) * v * v)
				c5 := u + v
				c6 := -u + v
				c7 := -u - v
				c8 := u - v
				eq5 := rw36 * (base + f32(3.0) * c5 + f32(4.5) * c5 * c5)
				eq6 := rw36 * (base + f32(3.0) * c6 + f32(4.5) * c6 * c6)
				eq7 := rw36 * (base + f32(3.0) * c7 + f32(4.5) * c7 * c7)
				eq8 := rw36 * (base + f32(3.0) * c8 + f32(4.5) * c8 * c8)

				t0[idx] = v0 * one_minus_omega + eq0 * omega
				t1[idx] = v1 * one_minus_omega + eq1 * omega
				t2[idx] = v2 * one_minus_omega + eq2 * omega
				t3[idx] = v3 * one_minus_omega + eq3 * omega
				t4[idx] = v4 * one_minus_omega + eq4 * omega
				t5[idx] = v5 * one_minus_omega + eq5 * omega
				t6[idx] = v6 * one_minus_omega + eq6 * omega
				t7[idx] = v7 * one_minus_omega + eq7 * omega
				t8[idx] = v8 * one_minus_omega + eq8 * omega
				x++
			}
			y++
		}

		// 2. Branchless Pull-Streaming + Exact Half-Way Bounce-Back
		y = 1
		for y < h - 1 {
			row := y * w
			mut x := i32(1)
			for x < w - 1 {
				idx := int(row + x)
				m1 := mask[idx - 1]
				m2 := mask[idx - wi]
				m3 := mask[idx + 1]
				m4 := mask[idx + wi]
				m5 := mask[idx - wi - 1]
				m6 := mask[idx - wi + 1]
				m7 := mask[idx + wi + 1]
				m8 := mask[idx + wi - 1]

				f0[idx] = t0[idx]
				f1[idx] = t1[idx - 1] * m1 + t3[idx] * (f32(1.0) - m1)
				f2[idx] = t2[idx - wi] * m2 + t4[idx] * (f32(1.0) - m2)
				f3[idx] = t3[idx + 1] * m3 + t1[idx] * (f32(1.0) - m3)
				f4[idx] = t4[idx + wi] * m4 + t2[idx] * (f32(1.0) - m4)
				f5[idx] = t5[idx - wi - 1] * m5 + t7[idx] * (f32(1.0) - m5)
				f6[idx] = t6[idx - wi + 1] * m6 + t8[idx] * (f32(1.0) - m6)
				f7[idx] = t7[idx + wi + 1] * m7 + t5[idx] * (f32(1.0) - m7)
				f8[idx] = t8[idx + wi - 1] * m8 + t6[idx] * (f32(1.0) - m8)
				x++
			}
			y++
		}
	}
}

@[direct_array_access]
fn apply_lbm_boundaries() {
	w := g_lbm.w
	h := g_lbm.h
	mut f0 := unsafe { &f32(g_lbm.f0.data) }
	mut f1 := unsafe { &f32(g_lbm.f1.data) }
	mut f2 := unsafe { &f32(g_lbm.f2.data) }
	mut f3 := unsafe { &f32(g_lbm.f3.data) }
	mut f4 := unsafe { &f32(g_lbm.f4.data) }
	mut f5 := unsafe { &f32(g_lbm.f5.data) }
	mut f6 := unsafe { &f32(g_lbm.f6.data) }
	mut f7 := unsafe { &f32(g_lbm.f7.data) }
	mut f8 := unsafe { &f32(g_lbm.f8.data) }
	mut dr := unsafe { &f32(g_lbm.dr.data) }
	mut dg := unsafe { &f32(g_lbm.dg.data) }
	mut db := unsafe { &f32(g_lbm.db.data) }
	solid := unsafe { &u8(g_lbm.solid.data) }

	unsafe {
		if g_lbm.preset == 0 {
			// Zou-He velocity inflow on x = 1, zero-gradient outflow on x = w - 2
			t := f32(g_lbm.step_count) * f32(0.06)
			mut y := i32(1)
			for y < h - 1 {
				in_idx := int(y * w + 1)
				if solid[in_idx] == 0 {
					ux_in := f32(0.095)
					uy_in := f32(0.005) * fast_sin(t + f32(y) * f32(0.14))
					rho_in := (f0[in_idx] + f2[in_idx] + f4[in_idx] + f32(2.0) * (f3[in_idx] + f6[in_idx] + f7[in_idx])) / (f32(1.0) - ux_in)
					f1[in_idx] = f3[in_idx] + (f32(2.0) / f32(3.0)) * rho_in * ux_in
					f5[in_idx] = f7[in_idx] - f32(0.5) * (f2[in_idx] - f4[in_idx]) + (f32(1.0) / f32(6.0)) * rho_in * ux_in + f32(0.5) * rho_in * uy_in
					f8[in_idx] = f6[in_idx] + f32(0.5) * (f2[in_idx] - f4[in_idx]) + (f32(1.0) / f32(6.0)) * rho_in * ux_in - f32(0.5) * rho_in * uy_in

					ny := f32(y) / f32(h)
					if ny > f32(0.32) && ny < f32(0.42) {
						dr[in_idx] = f32(0.15)
						dg[in_idx] = f32(0.95)
						db[in_idx] = f32(1.05)
					} else if ny > f32(0.45) && ny < f32(0.55) {
						dr[in_idx] = f32(0.98)
						dg[in_idx] = f32(0.82)
						db[in_idx] = f32(0.25)
					} else if ny > f32(0.58) && ny < f32(0.68) {
						dr[in_idx] = f32(0.96)
						dg[in_idx] = f32(0.32)
						db[in_idx] = f32(0.48)
					}
				}
				out_idx := int(y * w + (w - 2))
				src_idx := out_idx - 1
				if solid[out_idx] == 0 {
					f3[out_idx] = f3[src_idx]
					f6[out_idx] = f6[src_idx]
					f7[out_idx] = f7[src_idx]
					dr[out_idx] = dr[src_idx] * f32(0.95)
					dg[out_idx] = dg[src_idx] * f32(0.95)
					db[out_idx] = db[src_idx] * f32(0.95)
				}
				y++
			}
		} else if g_lbm.preset == 1 {
			// Periodic wrap for Double Shear Layer
			mut y := i32(1)
			for y < h - 1 {
				l_idx := int(y * w + 1)
				r_src := int(y * w + (w - 2))
				r_idx := int(y * w + (w - 1))
				l_src := int(y * w)
				f1[l_src] = f1[r_src]
				f5[l_src] = f5[r_src]
				f8[l_src] = f8[r_src]
				f3[r_idx] = f3[l_idx]
				f6[r_idx] = f6[l_idx]
				f7[r_idx] = f7[l_idx]
				y++
			}
			mut x := i32(1)
			for x < w - 1 {
				t_src := int(x)
				b_val := int((h - 2) * w + x)
				b_src := int((h - 1) * w + x)
				t_val := int(w + x)
				f2[t_src] = f2[b_val]
				f5[t_src] = f5[b_val]
				f6[t_src] = f6[b_val]
				f4[b_src] = f4[t_val]
				f7[b_src] = f7[t_val]
				f8[b_src] = f8[t_val]
				x++
			}
		} else if g_lbm.preset == 2 {
			if (g_lbm.step_count & 1) == 0 {
				splat_disk(f32(0.14), f32(0.50), f32(0.055), f32(0.008), f32(0.05), f32(0.24), f32(0.28), f32(0.06))
				splat_disk(f32(0.86), f32(0.50), f32(-0.055), f32(-0.008), f32(0.28), f32(0.13), f32(0.05), f32(0.06))
				splat_disk(f32(0.50), f32(0.14), f32(-0.008), f32(0.052), f32(0.15), f32(0.11), f32(0.28), f32(0.06))
				splat_disk(f32(0.50), f32(0.86), f32(0.008), f32(-0.052), f32(0.07), f32(0.26), f32(0.16), f32(0.06))
			}
		} else {
			// Moving top lid at y = 1
			mut x := i32(1)
			for x < w - 1 {
				idx := int(w + x)
				if solid[idx] == 0 {
					set_eq_cell(idx, f32(1.0), f32(0.105), 0.0)
				}
				x++
			}
		}
	}
}

@[direct_array_access]
fn advect_dye_and_curl() {
	w := g_lbm.w
	h := g_lbm.h
	wi := int(w)
	n := int(w * h)
	ux := unsafe { &f32(g_lbm.ux.data) }
	uy := unsafe { &f32(g_lbm.uy.data) }
	mut curl := unsafe { &f32(g_lbm.curl.data) }
	mut dr := unsafe { &f32(g_lbm.dr.data) }
	mut dg := unsafe { &f32(g_lbm.dg.data) }
	mut db := unsafe { &f32(g_lbm.db.data) }
	mut dr0 := unsafe { &f32(g_lbm.dr0.data) }
	mut dg0 := unsafe { &f32(g_lbm.dg0.data) }
	mut db0 := unsafe { &f32(g_lbm.db0.data) }
	mask := unsafe { &f32(g_lbm.mask.data) }

	unsafe {
		mut i := 0
		for i < n {
			dr0[i] = dr[i]
			dg0[i] = dg[i]
			db0[i] = db[i]
			i++
		}
		max_x := f32(w - 1) - f32(0.501)
		max_y := f32(h - 1) - f32(0.501)
		min_xy := f32(0.501)
		adv_scale := f32(8.5)
		decay := f32(0.9965)

		mut y := i32(1)
		for y < h - 1 {
			row := y * w
			mut x := i32(1)
			for x < w - 1 {
				idx := int(row + x)
				m := mask[idx]
				curl[idx] = f32(0.5) * ((uy[idx + 1] - uy[idx - 1]) - (ux[idx + wi] - ux[idx - wi])) * m

				mut bx := f32(x) - adv_scale * ux[idx]
				if !(bx >= min_xy) {
					bx = min_xy
				} else if !(bx <= max_x) {
					bx = max_x
				}
				mut by := f32(y) - adv_scale * uy[idx]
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

				dr[idx] = (w00 * dr0[i00] + w10 * dr0[i10] + w01 * dr0[i01] + w11 * dr0[i11]) * decay * m
				dg[idx] = (w00 * dg0[i00] + w10 * dg0[i10] + w01 * dg0[i01] + w11 * dg0[i11]) * decay * m
				db[idx] = (w00 * db0[i00] + w10 * db0[i10] + w01 * db0[i01] + w11 * db0[i11]) * decay * m
				x++
			}
			y++
		}
	}
}

@[direct_array_access]
fn render_and_measure() {
	w := g_lbm.w
	h := g_lbm.h
	n := int(w * h)
	mode := g_lbm.viz_mode
	mut sum_ke := f32(0.0)
	mut max_spd2 := f32(0.0)
	mut fluid_cells := i32(0)
	mut hash := u32(2166136261) ^ u32(g_lbm.step_count)

	ux_p := unsafe { &f32(g_lbm.ux.data) }
	uy_p := unsafe { &f32(g_lbm.uy.data) }
	rho_p := unsafe { &f32(g_lbm.rho.data) }
	curl_p := unsafe { &f32(g_lbm.curl.data) }
	dr := unsafe { &f32(g_lbm.dr.data) }
	dg := unsafe { &f32(g_lbm.dg.data) }
	db := unsafe { &f32(g_lbm.db.data) }
	solid := unsafe { &u8(g_lbm.solid.data) }
	mut fb := unsafe { &u32(g_lbm.fb.data) }

	unsafe {
		mut i := 0
		if mode == 1 {
			for i < n {
				vx := ux_p[i]
				vy := uy_p[i]
				spd2 := vx * vx + vy * vy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				spd := math.sqrtf(spd2)
				mut t := spd * f32(7.5)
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
				vx := ux_p[i]
				vy := uy_p[i]
				spd2 := vx * vx + vy * vy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				mut c := curl_p[i] * f32(26.0)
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
				vx := ux_p[i]
				vy := uy_p[i]
				spd2 := vx * vx + vy * vy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				mut pv := (rho_p[i] - f32(1.0)) * f32(28.0)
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
				vx := ux_p[i]
				vy := uy_p[i]
				spd2 := vx * vx + vy * vy
				sum_ke += f32(0.5) * spd2
				if spd2 > max_spd2 {
					max_spd2 = spd2
				}
				cv := curl_p[i]
				ac := if cv < 0.0 { -cv } else { cv }
				mut vg := ac * f32(4.2)
				if vg > f32(0.35) { vg = f32(0.35) }
				mut sg := spd2 * f32(7.0)
				if sg > f32(0.14) { sg = f32(0.14) }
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
					hash ^= fb[idx] ^ u32(i32(ux_p[idx] * f32(65536.0))) ^ u32(i32(uy_p[idx] * f32(65536.0)))
					hash *= u32(16777619)
				}
				x++
			}
			y++
		}
		if fluid_cells > 0 {
			g_lbm.kin_energy = sum_ke * f32(100.0) / f32(fluid_cells)
		} else {
			g_lbm.kin_energy = 0.0
		}
		g_lbm.max_speed = math.sqrtf(max_spd2) * f32(10.0)
		if n > 0 {
			hash ^= fb[n / 2]
		}
		g_lbm.checksum = if hash == 0 { u32(1) } else { hash }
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
	g_lbm.w = w
	g_lbm.h = h
	if g_lbm.cap == 0 {
		cap_n := max_grid_cells
		g_lbm.f0 = []f32{len: cap_n}
		g_lbm.f1 = []f32{len: cap_n}
		g_lbm.f2 = []f32{len: cap_n}
		g_lbm.f3 = []f32{len: cap_n}
		g_lbm.f4 = []f32{len: cap_n}
		g_lbm.f5 = []f32{len: cap_n}
		g_lbm.f6 = []f32{len: cap_n}
		g_lbm.f7 = []f32{len: cap_n}
		g_lbm.f8 = []f32{len: cap_n}
		g_lbm.t0 = []f32{len: cap_n}
		g_lbm.t1 = []f32{len: cap_n}
		g_lbm.t2 = []f32{len: cap_n}
		g_lbm.t3 = []f32{len: cap_n}
		g_lbm.t4 = []f32{len: cap_n}
		g_lbm.t5 = []f32{len: cap_n}
		g_lbm.t6 = []f32{len: cap_n}
		g_lbm.t7 = []f32{len: cap_n}
		g_lbm.t8 = []f32{len: cap_n}
		g_lbm.ux = []f32{len: cap_n}
		g_lbm.uy = []f32{len: cap_n}
		g_lbm.rho = []f32{len: cap_n, init: f32(1.0)}
		g_lbm.curl = []f32{len: cap_n}
		g_lbm.dr = []f32{len: cap_n}
		g_lbm.dg = []f32{len: cap_n}
		g_lbm.db = []f32{len: cap_n}
		g_lbm.dr0 = []f32{len: cap_n}
		g_lbm.dg0 = []f32{len: cap_n}
		g_lbm.db0 = []f32{len: cap_n}
		g_lbm.mask = []f32{len: cap_n, init: f32(1.0)}
		g_lbm.solid = []u8{len: cap_n}
		g_lbm.fb = []u32{len: cap_n}
		g_lbm.cap = i32(cap_n)
	}
	seed_preset(preset)
	render_and_measure()
	return 1
}

@[export: 'sim_reset']
pub fn sim_reset(preset i32) {
	if g_lbm.w <= 0 || g_lbm.h <= 0 {
		return
	}
	seed_preset(preset)
	render_and_measure()
}

@[export: 'sim_step']
pub fn sim_step(dt f32, viscosity f32, vorticity f32, substeps i32) {
	if g_lbm.w <= 2 || g_lbm.h <= 2 {
		return
	}
	_ = dt
	_ = vorticity
	clamped_visc := clamp_f32(finite_or(viscosity, f32(0.0001)), f32(0.00005), f32(0.02))
	// Map user viscosity to stable BGK relaxation time tau in [0.545, 0.92]
	tau := clamp_f32(f32(0.545) + clamped_visc * f32(18.0), f32(0.545), f32(0.92))
	omega := f32(1.0) / tau
	subs := clamp_i32(substeps, 1, 6)

	mut s := i32(0)
	for s < subs {
		lbm_collide_and_stream(omega)
		apply_lbm_boundaries()
		s++
	}
	advect_dye_and_curl()
	g_lbm.step_count++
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
	w := g_lbm.w
	h := g_lbm.h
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

	mut dr := unsafe { &f32(g_lbm.dr.data) }
	mut dg := unsafe { &f32(g_lbm.dg.data) }
	mut db := unsafe { &f32(g_lbm.db.data) }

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
						set_eq_cell(idx, f32(1.0), 0.0, 0.0)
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
	g_lbm.viz_mode = clamp_i32(mode, 0, 3)
	if g_lbm.w > 0 && g_lbm.h > 0 {
		render_and_measure()
	}
}

@[export: 'sim_fb_ptr']
@[unsafe]
pub fn sim_fb_ptr() &u32 {
	return unsafe { &u32(g_lbm.fb.data) }
}

@[export: 'sim_width']
pub fn sim_width() i32 {
	return g_lbm.w
}

@[export: 'sim_height']
pub fn sim_height() i32 {
	return g_lbm.h
}

@[export: 'sim_step_count']
pub fn sim_step_count() i32 {
	return g_lbm.step_count
}

@[export: 'sim_kinetic_energy']
pub fn sim_kinetic_energy() f32 {
	return g_lbm.kin_energy
}

@[export: 'sim_max_speed']
pub fn sim_max_speed() f32 {
	return g_lbm.max_speed
}

@[export: 'sim_checksum']
pub fn sim_checksum() u32 {
	return g_lbm.checksum
}

fn main() {}
