import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const MODULES = [
  { id: 'fluid_ns', kind: 'fluid' },
  { id: 'fluid_lbm', kind: 'fluid' },
  { id: 'vsim_chaos', kind: 'chaos' },
  { id: 'vsl_fft', kind: 'fft' },
];

function instantiate(name) {
  const bytes = fs.readFileSync(path.join(REPO_ROOT, 'public/wasm', `${name}.wasm`));
  const mod = new WebAssembly.Module(bytes);
  assert.equal(WebAssembly.Module.imports(mod).length, 0, `${name}: must have 0 host imports`);
  return new WebAssembly.Instance(mod, {}).exports;
}

function assertFiniteMetrics(ex, spec, label) {
  if (spec.kind === 'fluid') {
    assert.equal(Number.isFinite(ex.sim_kinetic_energy()), true, `${spec.id}: ke non-finite (${label})`);
    assert.equal(Number.isFinite(ex.sim_max_speed()), true, `${spec.id}: max_speed non-finite (${label})`);
  } else if (spec.kind === 'chaos') {
    assert.equal(Number.isFinite(ex.sim_energy()), true, `${spec.id}: energy non-finite (${label})`);
    assert.equal(Number.isFinite(ex.sim_spread()), true, `${spec.id}: spread non-finite (${label})`);
  } else if (spec.kind === 'fft') {
    assert.equal(Number.isFinite(ex.sim_peak_hz()), true, `${spec.id}: peak_hz non-finite (${label})`);
    assert.equal(Number.isFinite(ex.sim_peak_mag()), true, `${spec.id}: peak_mag non-finite (${label})`);
  }
}

for (const spec of MODULES) {
  test(`${spec.id}: sim_init rejects i32-overflowing dimensions without trapping`, () => {
    for (const [w, h] of [
      [65536, 65536],
      [46342, 46342],
      [65537, 65536],
      [-1, -1],
      [0, 0],
    ]) {
      const ex = instantiate(spec.id);
      assert.equal(ex.sim_init(w, h, 0), 0, `${spec.id}: sim_init(${w}, ${h}, 0) must return 0`);
    }
  });

  test(`${spec.id}: sim_step ignores NaN/Inf inputs and keeps linear memory constant`, () => {
    const exNan = instantiate(spec.id);
    assert.equal(exNan.sim_init(64, 64, 0), 1);
    const mem0 = exNan.memory.buffer.byteLength;
    exNan.sim_step(Number.NaN, Number.NaN, Number.NaN, 1);
    exNan.sim_step(0.016, 1.0, 0.002, 1);
    assert.equal(exNan.memory.buffer.byteLength, mem0, `${spec.id}: memory grew during NaN step`);
    assertFiniteMetrics(exNan, spec, 'NaN sim_step');

    const exInf = instantiate(spec.id);
    assert.equal(exInf.sim_init(64, 64, 0), 1);
    exInf.sim_step(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, 1);
    assertFiniteMetrics(exInf, spec, 'Inf sim_step');
  });

  if (spec.kind === 'fluid') {
    test(`${spec.id}: sim_splat sanitizes NaN velocity/color inputs without poisoning solver state`, () => {
      const ex = instantiate(spec.id);
      assert.equal(ex.sim_init(64, 64, 0), 1);
      ex.sim_splat(0.5, 0.5, Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN, 0.1);
      ex.sim_step(0.016, 0.0001, 2.0, 1);
      assertFiniteMetrics(ex, spec, 'NaN sim_splat');
    });
  } else {
    test(`${spec.id}: sim_interact sanitizes NaN/Inf pointer inputs without poisoning state`, () => {
      const ex = instantiate(spec.id);
      assert.equal(ex.sim_init(64, 64, 0), 1);
      ex.sim_interact(Number.NaN, Number.POSITIVE_INFINITY, Number.NaN);
      ex.sim_step(0.016, 1.0, 0.002, 1);
      assertFiniteMetrics(ex, spec, 'NaN sim_interact');
    });
  }
}
