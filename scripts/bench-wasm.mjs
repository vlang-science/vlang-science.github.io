#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const REQUIRED_EXPORTS = [
  'memory',
  'sim_init',
  'sim_reset',
  'sim_step',
  'sim_splat',
  'sim_set_obstacle',
  'sim_set_viz_mode',
  'sim_fb_ptr',
  'sim_width',
  'sim_height',
  'sim_step_count',
  'sim_kinetic_energy',
  'sim_max_speed',
  'sim_checksum',
];

const TARGETS = [
  { id: 'fluid_ns', wasmRel: 'public/wasm/fluid_ns.wasm', w: 160, h: 100 },
  { id: 'fluid_lbm', wasmRel: 'public/wasm/fluid_lbm.wasm', w: 160, h: 100 },
];

function parseArgs(argv) {
  let warmupSteps = 50;
  let timedSteps = 200;
  let stabilitySteps = 500;
  let writeManifest = false;

  for (const arg of argv) {
    if (arg.startsWith('--warmup=')) {
      warmupSteps = Number(arg.split('=')[1]);
    } else if (arg.startsWith('--steps=')) {
      timedSteps = Number(arg.split('=')[1]);
    } else if (arg.startsWith('--stability-steps=')) {
      stabilitySteps = Number(arg.split('=')[1]);
    } else if (arg === '--write-manifest') {
      writeManifest = true;
    }
  }
  return { warmupSteps, timedSteps, stabilitySteps, writeManifest };
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * p));
  return sorted[idx];
}

function benchOne(spec, opts) {
  const wasmPath = path.join(REPO_ROOT, spec.wasmRel);
  if (!fs.existsSync(wasmPath)) {
    throw new Error(`Missing WASM binary: ${wasmPath}`);
  }
  const bytes = fs.readFileSync(wasmPath);
  if (!WebAssembly.validate(bytes)) {
    throw new Error(`WebAssembly.validate failed: ${spec.wasmRel}`);
  }
  const mod = new WebAssembly.Module(bytes);
  const imports = WebAssembly.Module.imports(mod);
  if (imports.length !== 0) {
    throw new Error(`Expected 0 imports in ${spec.wasmRel}, found ${imports.length}`);
  }
  const exportNames = WebAssembly.Module.exports(mod).map((e) => e.name);
  for (const req of REQUIRED_EXPORTS) {
    if (!exportNames.includes(req)) {
      throw new Error(`Missing export ${req} in ${spec.wasmRel}`);
    }
  }

  const inst = new WebAssembly.Instance(mod, {});
  const ex = inst.exports;

  // Verify presets, viz modes, splat & obstacle operations
  for (let preset = 0; preset <= 3; preset += 1) {
    const ok = ex.sim_init(spec.w, spec.h, preset);
    if (ok !== 1) throw new Error(`${spec.id}: sim_init preset ${preset} failed`);
    ex.sim_set_viz_mode(preset);
    ex.sim_splat(0.5, 0.5, 1.2, -0.8, 0.9, 0.4, 0.2, 0.08);
    ex.sim_set_obstacle(0.35, 0.5, 0.05, 1);
    ex.sim_set_obstacle(0.35, 0.5, 0.05, 0);
    ex.sim_step(0.016, 0.0001, 2.0, 1);
    if (!Number.isFinite(ex.sim_kinetic_energy()) || !Number.isFinite(ex.sim_max_speed())) {
      throw new Error(`${spec.id}: non-finite telemetry on preset ${preset}`);
    }
  }

  // Re-initialize to canonical preset 0 (Karman Vortex Street) for timed benchmark
  ex.sim_init(spec.w, spec.h, 0);
  ex.sim_set_viz_mode(0);

  for (let i = 0; i < opts.warmupSteps; i += 1) {
    ex.sim_step(0.016, 0.0001, 2.0, 1);
  }
  const memBaseline = ex.memory.buffer.byteLength;
  const checksumBefore = ex.sim_checksum() >>> 0;

  const samples = [];
  for (let i = 0; i < opts.timedSteps; i += 1) {
    const t0 = performance.now();
    ex.sim_step(0.016, 0.0001, 2.0, 1);
    const t1 = performance.now();
    samples.push(t1 - t0);
  }
  const checksumAfter = ex.sim_checksum() >>> 0;
  const memAfterTimed = ex.memory.buffer.byteLength;

  if (memAfterTimed !== memBaseline) {
    throw new Error(`${spec.id}: memory grew during timed loop (${memBaseline} -> ${memAfterTimed})`);
  }
  if (checksumBefore === 0 || checksumAfter === 0 || checksumBefore === checksumAfter) {
    throw new Error(`${spec.id}: invalid checksum progression (${checksumBefore} -> ${checksumAfter})`);
  }

  // Zero-alloc stability loop across extra steps
  for (let i = 0; i < opts.stabilitySteps; i += 1) {
    ex.sim_step(0.016, 0.0001, 2.0, 1);
  }
  const memAfterStability = ex.memory.buffer.byteLength;
  if (memAfterStability !== memBaseline) {
    throw new Error(`${spec.id}: memory grew during stability loop (${memBaseline} -> ${memAfterStability})`);
  }

  const fbPtr = ex.sim_fb_ptr() >>> 0;
  const fbPixels = new Uint32Array(ex.memory.buffer, fbPtr, spec.w * spec.h);
  let nonUniform = false;
  const firstPx = fbPixels[0];
  for (let i = 1; i < fbPixels.length; i += 1) {
    if (fbPixels[i] !== firstPx) {
      nonUniform = true;
      break;
    }
  }
  if (!nonUniform) {
    throw new Error(`${spec.id}: framebuffer appears uniform/blank`);
  }

  const sorted = [...samples].sort((a, b) => a - b);
  const medianMs = percentile(sorted, 0.5);
  const p95Ms = percentile(sorted, 0.95);
  const meanMs = samples.reduce((a, b) => a + b, 0) / samples.length;
  const gzipBytes = zlib.gzipSync(bytes, { level: 9 }).length;

  return {
    id: spec.id,
    grid: `${spec.w}x${spec.h}`,
    rawBytes: bytes.length,
    gzipBytes,
    importsCount: imports.length,
    memoryPages: memBaseline / 65536,
    memoryDeltaBytes: memAfterStability - memBaseline,
    warmupSteps: opts.warmupSteps,
    timedSteps: opts.timedSteps,
    stabilitySteps: opts.stabilitySteps,
    totalStepsVerified: ex.sim_step_count(),
    medianStepMs: Number(medianMs.toFixed(3)),
    p95StepMs: Number(p95Ms.toFixed(3)),
    meanStepMs: Number(meanMs.toFixed(3)),
    sustainedFpsMedian: Number((1000 / Math.max(medianMs, 0.001)).toFixed(1)),
    sustainedFpsMean: Number((1000 / Math.max(meanMs, 0.001)).toFixed(1)),
    kineticEnergy: Number(ex.sim_kinetic_energy().toFixed(4)),
    maxSpeed: Number(ex.sim_max_speed().toFixed(4)),
    checksumBefore,
    checksumAfter,
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const results = TARGETS.map((t) => benchOne(t, opts));

  console.log('\nVlang -> WASM Fluid Simulation Benchmark (0 host imports, 0 step allocations):');
  for (const r of results) {
    console.log(
      `  - ${r.id} (${r.grid}): median=${r.medianStepMs} ms (${r.sustainedFpsMedian} FPS), p95=${r.p95StepMs} ms, mean=${r.meanStepMs} ms (${r.sustainedFpsMean} FPS), raw=${r.rawBytes} B, gzip=${r.gzipBytes} B, mem=${r.memoryPages} pages (delta=${r.memoryDeltaBytes} B), steps=${r.totalStepsVerified}, checksum=${r.checksumBefore}->${r.checksumAfter}`,
    );
  }

  if (opts.writeManifest) {
    const manifestPath = path.join(REPO_ROOT, 'src/data/wasm-simulations.json');
    if (fs.existsSync(manifestPath)) {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      for (const m of manifest.modules || []) {
        const res = results.find((r) => r.id === m.id);
        if (res) {
          m.benchmark = {
            warmupSteps: res.warmupSteps,
            timedSteps: res.timedSteps,
            stabilitySteps: res.stabilitySteps,
            medianStepMs: res.medianStepMs,
            p95StepMs: res.p95StepMs,
            meanStepMs: res.meanStepMs,
            sustainedFpsMedian: res.sustainedFpsMedian,
            sustainedFpsMean: res.sustainedFpsMean,
            memoryDeltaBytes: res.memoryDeltaBytes,
          };
        }
      }
      fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
      console.log(`Updated benchmarks in ${path.relative(REPO_ROOT, manifestPath)}`);
    }
  }
}

main();
