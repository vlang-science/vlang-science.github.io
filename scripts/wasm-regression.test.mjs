import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const MODULES = ['fluid_ns', 'fluid_lbm'];

function instantiate(name) {
  const bytes = fs.readFileSync(path.join(REPO_ROOT, 'public/wasm', `${name}.wasm`));
  const mod = new WebAssembly.Module(bytes);
  return new WebAssembly.Instance(mod, {}).exports;
}

for (const name of MODULES) {
  test(`${name}: sim_init rejects i32-overflowing dimensions without trapping`, () => {
    for (const [w, h] of [
      [65536, 65536],
      [46342, 46342],
      [65537, 65536],
      [-1, -1],
      [0, 0],
    ]) {
      const ex = instantiate(name);
      assert.equal(ex.sim_init(w, h, 0), 0, `${name}: sim_init(${w}, ${h}, 0) must return 0`);
    }
  });

  test(`${name}: sim_step ignores NaN/Inf inputs without poisoning kinetic energy`, () => {
    const exNan = instantiate(name);
    assert.equal(exNan.sim_init(64, 64, 0), 1);
    exNan.sim_step(Number.NaN, Number.NaN, Number.NaN, 1);
    exNan.sim_step(0.016, 0.0001, 2.0, 1);
    assert.equal(Number.isFinite(exNan.sim_kinetic_energy()), true, `${name}: ke became non-finite after NaN sim_step`);
    assert.equal(Number.isFinite(exNan.sim_max_speed()), true, `${name}: max_speed became non-finite after NaN sim_step`);

    const exInf = instantiate(name);
    assert.equal(exInf.sim_init(64, 64, 0), 1);
    exInf.sim_step(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, 1);
    assert.equal(Number.isFinite(exInf.sim_kinetic_energy()), true, `${name}: ke became non-finite after Inf sim_step`);
    assert.equal(Number.isFinite(exInf.sim_max_speed()), true, `${name}: max_speed became non-finite after Inf sim_step`);
  });

  test(`${name}: sim_splat sanitizes NaN velocity/color inputs without poisoning solver state`, () => {
    const ex = instantiate(name);
    assert.equal(ex.sim_init(64, 64, 0), 1);
    ex.sim_splat(0.5, 0.5, Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN, 0.1);
    ex.sim_step(0.016, 0.0001, 2.0, 1);
    assert.equal(Number.isFinite(ex.sim_kinetic_energy()), true, `${name}: ke became non-finite after NaN sim_splat`);
    assert.equal(Number.isFinite(ex.sim_max_speed()), true, `${name}: max_speed became non-finite after NaN sim_splat`);
  });
}
