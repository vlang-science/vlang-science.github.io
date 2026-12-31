#!/usr/bin/env node
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const FLUID_EXPORTS = [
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

const CHAOS_EXPORTS = [
  'memory',
  'sim_init',
  'sim_reset',
  'sim_step',
  'sim_interact',
  'sim_fb_ptr',
  'sim_width',
  'sim_height',
  'sim_step_count',
  'sim_energy',
  'sim_spread',
  'sim_checksum',
];

const FFT_EXPORTS = [
  'memory',
  'sim_init',
  'sim_reset',
  'sim_step',
  'sim_interact',
  'sim_fb_ptr',
  'sim_width',
  'sim_height',
  'sim_step_count',
  'sim_peak_hz',
  'sim_peak_mag',
  'sim_checksum',
];

const MODULES = [
  {
    id: 'fluid_ns',
    kind: 'fluid',
    name: '2D Eulerian Navier-Stokes (Stable Fluids)',
    sourceRel: 'src/wasm/fluid_ns.v',
    outRel: 'public/wasm/fluid_ns.wasm',
    publicPath: '/wasm/fluid_ns.wasm',
    defaultWidth: 224,
    defaultHeight: 140,
    requiredExports: FLUID_EXPORTS,
    stepArgs: [0.016, 0.0001, 2.0, 1],
  },
  {
    id: 'fluid_lbm',
    kind: 'fluid',
    name: '2D Lattice Boltzmann Method (D2Q9 BGK)',
    sourceRel: 'src/wasm/fluid_lbm.v',
    outRel: 'public/wasm/fluid_lbm.wasm',
    publicPath: '/wasm/fluid_lbm.wasm',
    defaultWidth: 224,
    defaultHeight: 140,
    requiredExports: FLUID_EXPORTS,
    stepArgs: [0.016, 0.0001, 2.0, 1],
  },
  {
    id: 'vsim_chaos',
    kind: 'chaos',
    name: 'VSim Chaotic Physics & N-Body Ensemble',
    sourceRel: 'src/wasm/vsim_chaos.v',
    outRel: 'public/wasm/vsim_chaos.wasm',
    publicPath: '/wasm/vsim_chaos.wasm',
    defaultWidth: 240,
    defaultHeight: 150,
    requiredExports: CHAOS_EXPORTS,
    stepArgs: [0.016, 1.0, 0.002, 2],
  },
  {
    id: 'vsl_fft',
    kind: 'fft',
    name: 'VSL Real-Time Radix-2 FFT & Spectrogram',
    sourceRel: 'src/wasm/vsl_fft.v',
    outRel: 'public/wasm/vsl_fft.wasm',
    publicPath: '/wasm/vsl_fft.wasm',
    defaultWidth: 224,
    defaultHeight: 140,
    requiredExports: FFT_EXPORTS,
    stepArgs: [0.016, 1.0, 1.0, 1],
  },
];

function resolveCompiler() {
  const candidates = [process.env.V_WASM, 'v'].filter(Boolean);

  for (const bin of candidates) {
    try {
      if (bin.includes('/') && !fs.existsSync(bin)) {
        continue;
      }
      const out = execFileSync(bin, ['-h'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      if (out.includes('wasm')) {
        return bin;
      }
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    'Unable to locate a V compiler with WASM backend. Set V_WASM=/path/to/v_wasm.',
  );
}

function main() {
  const compiler = resolveCompiler();
  fs.mkdirSync(path.join(REPO_ROOT, 'public/wasm'), { recursive: true });
  fs.mkdirSync(path.join(REPO_ROOT, 'src/data'), { recursive: true });

  const manifestModules = [];

  for (const spec of MODULES) {
    const srcPath = path.join(REPO_ROOT, spec.sourceRel);
    const outPath = path.join(REPO_ROOT, spec.outRel);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing V WASM source: ${srcPath}`);
    }

    const args = ['-enable-globals', '-gc', 'none', '-b', 'wasm', '-prod', '-o', outPath, srcPath];
    execFileSync(compiler, args, { cwd: REPO_ROOT, stdio: 'inherit' });

    const bytes = fs.readFileSync(outPath);
    if (!WebAssembly.validate(bytes)) {
      throw new Error(`WebAssembly.validate failed for ${spec.outRel}`);
    }

    const mod = new WebAssembly.Module(bytes);
    const imports = WebAssembly.Module.imports(mod);
    if (imports.length !== 0) {
      throw new Error(
        `Freestanding contract violated in ${spec.outRel}: expected 0 imports, got ${JSON.stringify(imports)}`,
      );
    }

    const exportNames = WebAssembly.Module.exports(mod).map((e) => e.name);
    for (const req of spec.requiredExports) {
      if (!exportNames.includes(req)) {
        throw new Error(`Missing required export "${req}" in ${spec.outRel}`);
      }
    }

    const inst = new WebAssembly.Instance(mod, {});
    const ex = inst.exports;
    const ok = ex.sim_init(spec.defaultWidth, spec.defaultHeight, 0);
    if (ok !== 1) {
      throw new Error(`${spec.id} sim_init returned ${ok}`);
    }
    const memInit = ex.memory.buffer.byteLength;
    const c0 = ex.sim_checksum() >>> 0;
    for (let i = 0; i < 5; i += 1) {
      ex.sim_step(...spec.stepArgs);
    }
    const memAfter = ex.memory.buffer.byteLength;
    const c1 = ex.sim_checksum() >>> 0;
    if (memAfter !== memInit) {
      throw new Error(`${spec.id} allocated during sim_step (${memInit} -> ${memAfter})`);
    }
    if (c1 === 0 || c1 === c0) {
      throw new Error(`${spec.id} checksum did not advance (${c0} -> ${c1})`);
    }

    const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    const gzipBytes = zlib.gzipSync(bytes, { level: 9 }).length;

    manifestModules.push({
      id: spec.id,
      kind: spec.kind,
      name: spec.name,
      sourcePath: spec.sourceRel,
      wasmPath: spec.outRel,
      publicPath: spec.publicPath,
      defaultWidth: spec.defaultWidth,
      defaultHeight: spec.defaultHeight,
      rawBytes: bytes.length,
      gzipBytes,
      sha256,
      importsCount: imports.length,
      linearMemoryBytes: memAfter,
      linearMemoryPages: memAfter / 65536,
      exports: spec.requiredExports,
    });

    console.log(
      `Built ${spec.outRel}: ${bytes.length} B raw (${gzipBytes} B gzip), 0 imports, mem=${memAfter / 65536} pages, sha256=${sha256.slice(0, 12)}...`,
    );
  }

  const manifestPath = path.join(REPO_ROOT, 'src/data/wasm-simulations.json');
  const existing = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : {};

  const nextManifest = {
    schemaVersion: 2,
    compilerFlags: '-enable-globals -gc none -b wasm -prod',
    compilerBinary: path.basename(compiler),
    generatedAt: new Date().toISOString(),
    modules: manifestModules.map((m) => {
      const prev = Array.isArray(existing.modules)
        ? existing.modules.find((x) => x.id === m.id)
        : null;
      return prev?.benchmark ? { ...m, benchmark: prev.benchmark } : m;
    }),
  };

  fs.writeFileSync(manifestPath, `${JSON.stringify(nextManifest, null, 2)}\n`, 'utf8');
  console.log(`Updated ${path.relative(REPO_ROOT, manifestPath)}`);
}

main();
