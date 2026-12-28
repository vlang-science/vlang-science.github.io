export interface ProductPackageRow {
  name: string;
  target: string;
  status: string;
  summary: string;
}

export interface ProductBenchRow {
  workload: string;
  measured: string;
  comparator: string;
  notes: string;
}

export const LANGCHAINV_DATA = {
  migrationSteps: [
    {
      step: '1. Remove legacy checkout',
      cmd: 'rm -rf ~/.vmodules/ulises_jeremias/langchainv',
      note: 'Eliminates stale v0.1.0 imports so V 0.5.3 resolves the canonical flat langchainv module.',
    },
    {
      step: '2. Install vlang-science/langchainv (v0.2.0)',
      cmd: 'v install --git https://github.com/vlang-science/langchainv',
      note: 'Installs directly into ~/.vmodules/langchainv (v.mod name: langchainv, dependencies: []).',
    },
    {
      step: '3. Update imports',
      cmd: '// Before: import ulises_jeremias.langchainv.agents\n// After:  import langchainv.agents',
      note: 'All core packages, examples, and tutorials now import langchainv.<pkg>.',
    },
  ],
  packages: [
    {
      name: 'langchainv.llms & llms.llamav',
      target: '16+ Providers, SSE/NDJSON Streaming, vlib/x/httpreplay & llama.v Adapter',
      status: 'v0.2.0',
      summary:
        'OpenAI, Anthropic, Bedrock, Gemini, Vertex, Ollama, Cohere, Mistral, HF, llamafile, deterministic offline HTTP replay via vlib/x/httpreplay, SSE/NDJSON backpressure streaming, and capability-gated llama.v GGUF adapter.',
    },
    {
      name: 'langchainv.structured & jsonschema',
      target: 'Typed Structured Outputs & Retry/Repair Loop',
      status: 'v0.2.0',
      summary:
        'Fenced/trailing-comma JSON repair + recursive JSON-Schema validation with deterministic retry/repair feedback.',
    },
    {
      name: 'langchainv.agents',
      target: 'ReAct, Tool-Calling & Checkpointed StatefulExecutor',
      status: 'v0.2.0',
      summary:
        'Strict schema-validated tool calling, bounded step limits, and durable checkpointed StatefulExecutor with SQLite/in-memory resume-from-checkpoint.',
    },
    {
      name: 'langchainv.retrievers & vectorstores',
      target: 'Hybrid BM25 + Dense RRF RAG, vlib/x/lsh & 13 Vector Stores',
      status: 'v0.2.0',
      summary:
        'Reciprocal Rank Fusion (RRF) combining BM25 lexical and dense cosine scores with vlib/x/lsh MinHash/SimHash deduplication, metadata filter predicates, and chunk provenance across 13 vector stores.',
    },
    {
      name: 'langchainv.mcp, a2a & telemetry',
      target: 'vlib/mcp Bridge, Agent-to-Agent & OTel Export',
      status: 'v0.2.0',
      summary:
        'Native vlib/mcp client/server bridge, signed A2A task cards/envelopes, and OTel-compatible span/trace JSON exporter with vlib/x/secret redaction.',
    },
    {
      name: 'langchainv.evals & security',
      target: 'Deterministic Evals, Prompt-Guard & vlib/x/secret Redaction',
      status: 'v0.2.0',
      summary:
        'Trajectory, exact-match, JSON-Schema, and budget graders plus nonce-tagged untrusted-content delimiters, indirect prompt-injection detection, path-traversal guards, and vlib/x/secret API-key redaction.',
    },
  ] as ProductPackageRow[],
  benchmarks: [
    {
      workload: 'Hybrid RRF Retrieval (retrievers)',
      measured: '31.304 ms · 6,389 queries/s',
      comparator: '200 queries across 500 chunks (BM25 + dense cosine + RRF top-5)',
      notes: 'Ryzen 9 5900X single-core pinned (-prod -fno-lto), 100% offline deterministic.',
    },
    {
      workload: 'Prompt Guard + Secret Redaction (security)',
      measured: '15.484 ms · 129,165.6 ops/s',
      comparator: '2,000 indirect-injection scans + Bearer/API-key redactions',
      notes: 'Zero external runtime dependencies.',
    },
    {
      workload: 'Structured Repair + JSON Schema (structured)',
      measured: '2.266 ms · 441,306.3 ops/s',
      comparator: '1,000 fenced/trailing-comma repairs + schema validations',
      notes: 'Deterministic schema validation loop.',
    },
  ] as ProductBenchRow[],
  snippet: `import langchainv.retrievers
import langchainv.security
import langchainv.telemetry

fn main() {
	tracer := telemetry.new_tracer(service_name: 'ai-demo', service_version: '0.2.0')!
	_ = tracer.start_span('rag.run', attributes: {'api_key': 'sk-demo-secret'})! // auto-redacted

	doc := 'LangChainV supports offline RRF retrieval and bounded agents.'
	if security.detect_prompt_injection(doc).blocked {
		return
	}
	wrapped := security.wrap_untrusted_content(doc, source: 'kb', nonce: 'demo01')!
	println(wrapped)
}`,
};

export const VDL_DATA = {
  packages: [
    {
      name: 'vdl.series',
      target: 'Typed Columnar Series[T], LSB Null Bitmaps, vlib/intern & vlib/x/sketches',
      status: 'v0.1.0',
      summary:
        'Contiguous f64, i64, string (with vlib/intern string interning), and bool columns with Arrow/Parquet LSB-first ValidityBitmap, vlib/x/sketches cardinality/frequency summaries, portable vlib/simd, and vsl.la / vsl.stats reductions.',
    },
    {
      name: 'vdl.frame',
      target: 'Schema-Validated DataFrame, GroupBy & Joins',
      status: 'v0.1.0',
      summary:
        'select, drop, with_column, zero-alloc RowView filter, sort, group_by (sum/mean/min/max/count), sync.parallel_for aggregations, and hash inner/left join.',
    },
    {
      name: 'vdl.io',
      target: 'CSV, JSONL, Arrow IPC & Bounded Parquet Subset',
      status: 'v0.1.0',
      summary:
        'Bounded CSV (vlib/encoding/csv) & JSONL (vlib/x/json2), Apache Arrow IPC Stream/File (ARROW1 + FlatBuffers), and bounded Parquet decompression (PAR1 + Thrift Compact + PLAIN/RLE_DICTIONARY + UNCOMPRESSED/SNAPPY/ZSTD); vdl.io.codecs kept as compat alias.',
    },
    {
      name: 'vdl.lazy',
      target: 'Lazy Logical Plan & Query Optimizer',
      status: 'v0.1.0',
      summary:
        'LazyFrame (Scan -> Filter -> Project -> Aggregate -> Limit) with predicate pushdown, top-down projection pruning, and explain().',
    },
    {
      name: 'vdl.interop',
      target: 'V Stdlib, VSL & Optional VTL Bridges',
      status: 'v0.1.0',
      summary:
        'Bidirectional vlib/x/dataframe conversions, vsl.la.Matrix[f64] / []f64 bridges, and optional -d vdl_vtl vtl.Tensor[f64] bridge.',
    },
    {
      name: 'vdl.vector',
      target: 'RAG & Scientific Vector Similarity Tables',
      status: 'v0.1.0',
      summary:
        'VectorTable cosine & L2 similarity search powered by vsl.la dot/norm paired with typed DataFrame metadata filtering.',
    },
  ] as ProductPackageRow[],
  benchmarks: [
    {
      workload: 'CSV scan + type inference (100,000 rows)',
      measured: '8.129 ms',
      comparator: '14.7x speedup · 8.9x faster than Python csv (72.713 ms) · 10.7x faster than vlib/x/dataframe (87.106 ms)',
      notes: 'Single-pass simd.U8x64 fast path + zero-alloc typed i64/f64/bool/string parser with LSB null bitmaps (vdl#40, 811584e3).',
    },
    {
      workload: 'Lazy filter + group_by (100,000 rows)',
      measured: '0.462 ms',
      comparator: '25.3x speedup · 2.6x faster than NumPy (1.207 ms)',
      notes: 'Fused zero-mask Scan -> Aggregate with open-addressing group tables and Knuth TwoSum (vdl#40, 811584e3).',
    },
    {
      workload: 'Vector Cosine Top-10 (10k x 64 dims)',
      measured: '0.100 ms',
      comparator: '15.3x speedup · 3.6x-7.4x faster than NumPy BLAS (0.736 ms same host)',
      notes: 'Contiguous flat f64 embeddings, 4-row blocked dot kernel, and fixed-k top-k heap (vdl#40, 811584e3).',
    },
    {
      workload: 'Apache Arrow IPC File round-trip (100k rows)',
      measured: '11.565 ms',
      comparator: '2,388,538 bytes (ARROW1 + FlatBuffers)',
      notes: 'Full schema + record-batch + null bitmap round-trip.',
    },
    {
      workload: 'Parquet Zstd + RLE Dictionary round-trip (100k rows)',
      measured: '28.508 ms',
      comparator: '351,004 bytes (6.8x smaller than Arrow IPC)',
      notes: 'Uses vlib/compress/zstd with documented Parquet subset.',
    },
  ] as ProductBenchRow[],
  snippet: `import vdl.frame
import vdl.io
import vdl.lazy

fn main() {
	df := io.from_csv('id,zone,temp_c\\n1,north,21.5\\n2,north,\\n3,south,19.0\\n')!
	pq := io.to_parquet(df, compression: .zstd, encoding: .rle_dictionary)!
	loaded := io.from_parquet(pq)!

	res := lazy.scan(loaded)
		.filter(lazy.is_not_null(lazy.col('temp_c')))
		.group_by_agg(['zone'], [frame.AggSpec{ column: 'temp_c', op: .mean }])
		.collect()!
	println(res.pretty(10))
}`,
};

export const VSCIML_DATA = {
  packages: [
    {
      name: 'vsciml.pinn',
      target: 'Physics-Informed Neural Networks (1D Poisson & Heat)',
      status: 'v0.1.0',
      summary:
        'solve_poisson_1d & solve_heat_1d using exact analytical derivative graphs in vtl.autograd with Adam and L-BFGS optimization.',
    },
    {
      name: 'vsciml.neural_ode',
      target: 'Continuous-Depth Neural ODEs + Adjoint Sensitivity',
      status: 'v0.1.0',
      summary:
        'Pairs vtl.autograd vector fields with vsl.ode.solve_rk45 (Dormand-Prince 5(4)), including reverse adjoint sensitivity verified against finite differences.',
    },
    {
      name: 'vsciml.operators',
      target: 'Fourier Neural Operator (FNO-1D) & DeepONet',
      status: 'v0.1.0',
      summary:
        'SpectralConv1d over vsl.fft PocketFFT with Parseval spectral gradients plus Branch-Trunk DeepONet built on vtl.nn.layers.',
    },
    {
      name: 'vsciml.sindy',
      target: 'Sparse Identification of Nonlinear Dynamics (STLSQ)',
      status: 'v0.1.0',
      summary:
        'fit_stlsq, build_library, and estimate_derivatives backed by vsl.la.lstsq and vsl.ode.solve_rk45 trajectory rollout.',
    },
    {
      name: 'vsciml.uq',
      target: 'Laplace Posterior & Deep Ensembles',
      status: 'v0.1.0',
      summary:
        'Bayesian Gauss-Newton Laplace approximation (fit_laplace_1d via vsl.la.lstsq), Deep Ensembles (vtl.stats), and 1-sigma / 2-sigma calibration checks.',
    },
  ] as ProductPackageRow[],
  benchmarks: [
    {
      workload: 'pinn_poisson_1d (200 epochs)',
      measured: '94.461 ms',
      comparator: 'rel_l2 = 0.004170 vs exact sin(pi*x)',
      notes: 'Exact vtl.autograd derivatives on Ryzen 9 5900X (-prod).',
    },
    {
      workload: 'neural_ode_rk45 (harmonic oscillator)',
      measured: '0.0053 ms/solve',
      comparator: 'vsl.ode: 0.0055 ms · Python RK4 loop: 2.0051 ms (378x speedup)',
      notes: 'Single-core pinned, zero duplicated ODE engine.',
    },
    {
      workload: 'fno1d_forward (grid=64, w=16)',
      measured: '0.2604 ms/eval',
      comparator: 'numpy.fft reference: 0.1226 ms',
      notes: 'Uses vsl.fft PocketFFT + vtl linear skip connections.',
    },
    {
      workload: 'sindy_lorenz_stlsq (400 pts)',
      measured: '0.9839 ms/fit',
      comparator: 'numpy.linalg.lstsq: 0.1716 ms',
      notes: 'Recovers all 7 exact Lorenz sparse polynomial terms.',
    },
    {
      workload: 'uq_laplace_1d (100 pts, d=3)',
      measured: '0.0089 ms/fit',
      comparator: 'NumPy baseline: 0.0473 ms (5.3x faster)',
      notes: 'Gauss-Newton posterior mean & uncertainty bounds.',
    },
  ] as ProductBenchRow[],
  snippet: `import math
import vsciml.pinn

fn rhs(x f64) f64 {
	return math.pi * math.pi * math.sin(math.pi * x)
}

fn main() {
	model, res := pinn.solve_poisson_1d(rhs, 0.0, 1.0, 0.0, 0.0, pinn.PinnConfig{
		epochs: 300
		seed:   42
	})!
	pred := model.predict_1d([0.5])!
	println('u(0.5)=\${pred[0]:.5f}, final_loss=\${res.final_loss:.6f}')
}`,
};

export interface StudioPlatformDownload {
  id: 'linux' | 'macos' | 'windows';
  os: string;
  formats: string[];
  runtimeNote: string;
  buttonLabel: string;
  href: string;
  badgeText: string;
}

export interface StudioVulpiPillar {
  title: string;
  detail: string;
}

export const STUDIO_DATA = {
  latestReleaseUrl: 'https://github.com/vlang-science/studio/releases/latest',
  v020ReleaseUrl: 'https://github.com/vlang-science/studio/releases/tag/v0.2.0',
  allReleasesUrl: 'https://github.com/vlang-science/studio/releases',
  vulpiSiteUrl: 'https://vulpi-apps.github.io/',
  vulpiRepoUrl: 'https://github.com/vulpi-apps/vulpi',
  downloads: [
    {
      id: 'linux',
      os: 'Linux',
      formats: ['.AppImage', '.deb'],
      runtimeNote: 'Uses system WebKitGTK with zero bundled browser engine.',
      buttonLabel: 'Download for Linux',
      href: 'https://github.com/vlang-science/studio/releases/latest',
      badgeText: 'x86_64 · Native GTK',
    },
    {
      id: 'macos',
      os: 'macOS',
      formats: ['.dmg'],
      runtimeNote: 'Uses native macOS WKWebView with crisp Retina rendering.',
      buttonLabel: 'Download for macOS',
      href: 'https://github.com/vlang-science/studio/releases/latest',
      badgeText: 'Universal · WKWebView',
    },
    {
      id: 'windows',
      os: 'Windows',
      formats: ['.exe', '.zip'],
      runtimeNote: 'Uses built-in Edge WebView2 for instant cold starts.',
      buttonLabel: 'Download for Windows',
      href: 'https://github.com/vlang-science/studio/releases/latest',
      badgeText: 'x64 · WebView2',
    },
  ] as StudioPlatformDownload[],
  vulpiPillars: [
    {
      title: 'Native OS Webviews',
      detail: 'Renders directly inside WebKitGTK (Linux), WKWebView (macOS), and WebView2 (Windows) so Studio feels calm, crisp, and native everywhere.',
    },
    {
      title: 'Tiny Multi-MB Footprint',
      detail: 'Ships as a compact compiled V binary with embedded frontend assets via $embed_file so installs stay small and memory stays free for compute.',
    },
    {
      title: 'Zero Electron Overhead',
      detail: 'No bundled Chromium or Node.js runtime competing for RAM while you run VSL, VTL, VQL, or VSciML workloads.',
    },
    {
      title: 'Multi-Window Deny-by-Default Isolation',
      detail: 'Vulpi v0.25.0+ isolates main, inspector, and mcp-app windows with require_sandbox, freeze_prototype, and explicit PermissionSet allowlists.',
    },
    {
      title: 'First-Party Plugins & In-Process MCP',
      detail: 'Combines @vulpi-apps/plugin-terminal (native Witty terminal), plugin-sql (SQLite Experiment & Run Tracker), and in-process science-mcp v0.2.0.',
    },
  ] as StudioVulpiPillar[],
  packages: [
    {
      name: 'studio.core',
      target: 'Parallel DAG (sync.with_task_group), CRDT Buffers & 36 Bounded Kernels',
      status: 'v0.3.0',
      summary:
        'Parallel reactive DAG scheduler via sync.with_task_group, collaborative CRDT buffers via datatypes.crdt.TextCRDT, bidirectional .ipynb codec, 36 bounded kernels across all 10 domains, and SandboxPolicy (allow_shell=false, allow_network=false, allow_arbitrary_codegen=false).',
    },
    {
      name: 'studio.viz & pipeline',
      target: 'Visual Node-Flow Pipeline Canvas & WCAG 2.2 AA SVGs',
      status: 'v0.3.0',
      summary:
        'Visual Node-Flow Pipeline Canvas with 10 curated 1-click domain templates plus accessible SVGs (role="img", <title>, <desc>, light/dark CSS tokens, >=4.5:1 contrast) for plots, tensors, Bloch/QEC syndromes, read-only PQC reports, and AI traces.',
    },
    {
      name: 'studio.server',
      target: '127.0.0.1 CSRF Server, In-Process science-mcp v0.2.0 & Static Export',
      status: 'v0.3.0',
      summary:
        'Loopback-only HTTP server with Host + Origin CSRF checks, mounted in-process science-mcp v0.2.0 (/mcp and Server Card), plus zero-script static HTML/SVG and .ipynb export.',
    },
    {
      name: 'studio.desktop',
      target: '6-Tab Vulpi v0.25.0+ Desktop App, Witty Terminal & SQLite Tracker',
      status: 'Vulpi v0.25.0+',
      summary:
        '6-tab WCAG 2.2 AA workbench routing studio.* commands over vulpi.ipc.Router, embedded native Witty terminal (@vulpi-apps/plugin-terminal), SQLite Experiment & Run Tracker (plugin-sql), and multi-window capability isolation.',
    },
  ] as ProductPackageRow[],
  benchmarks: [
    {
      workload: 'dag_topo_sort_64 (64-cell reactive DAG)',
      measured: '0.0172 ms · 58,055 ops/s',
      comparator: 'Kahn topological sort + cycle guard',
      notes: 'Ryzen 9 5900X single-core pinned (-prod -fno-lto).',
    },
    {
      workload: 'dag_invalidate_64 (transitive BFS)',
      measured: '0.0324 ms · 30,902 ops/s',
      comparator: 'Full downstream dirty propagation across 64 cells',
      notes: 'Deterministic execution ordering.',
    },
    {
      workload: 'vnb_json_parse_64 (.vnb.json decode + SandboxPolicy)',
      measured: '0.3526 ms · 2,836 ops/s',
      comparator: 'Python json.loads (unvalidated): 0.0211 ms',
      notes: 'Includes full schema validation, cycle check, and untrusted output stripping.',
    },
    {
      workload: 'svg_line_plot_64pts (WCAG 2.2 AA SVG)',
      measured: '0.0209 ms · 47,950 ops/s',
      comparator: 'Pure-V accessible SVG emission',
      notes: 'Emits light/dark CSS tokens and >=4.5:1 contrast palette.',
    },
  ] as ProductBenchRow[],
  snippet: `import studio.core
import studio.server

fn main() {
	mut nb := core.new_notebook(id: 'demo', title: 'Sandboxed Harmonic Oscillator')!
	nb.add_cell(core.Cell{
		id:     'osc'
		title:  'VSL RK45 Oscillator'
		kind:   .vsl_ode
		kernel: 'vsl.ode_harmonic'
		params: {'omega': '2.0', 'steps': '25'}
	})!

	// Enforces SandboxPolicy: allow_shell=false, allow_network=false, max_cells=64
	mut handler := server.new_studio_handler(server.ServerConfig{}, nb)!
	println('Studio server bound strictly to 127.0.0.1 with CSRF Origin checks')
}`,
};

export const SCIENCE_MCP_DATA = {
  tools: [
    {
      name: 'VSL & VTL Numerics (vsl_*, vtl_*)',
      target: 'Dense Linear Algebra, ODE RK45, FFT, Stats, SVD & Autograd',
      status: 'Bounded Caps',
      summary:
        'Bounded dense Ax = b solvers (N <= 256), Dormand-Prince RK45 (<= 5,000 steps), FFT, descriptive stats, root finding, classical ML, VTL SVD/covariance, autograd, and layer FLOP estimators.',
    },
    {
      name: 'VDL Columnar & Sketches (vdl_*)',
      target: 'Workspace CSV / JSONL / Parquet Queries & vlib/x/sketches',
      status: '<= 1 MiB · No Traversal',
      summary:
        'Inspects CSV, JSONL, and Parquet schemas strictly inside workspace_root with path-traversal and symlink-escape rejection, lazy aggregations, and vlib/x/sketches summaries.',
    },
    {
      name: 'VQL Quantum & QEC (vql_*)',
      target: 'StateVector, DensityMatrix, Stabilizer, OpenQASM 3.0, QEC & VQE',
      status: 'SV <= 14q · Clifford <= 100q',
      summary:
        'OOM-guarded Bell, GHZ, QFT, QASM 3.0, Pauli-frame QEC, and VQE tools with strict qubit and memory caps.',
    },
    {
      name: 'VPQC & llama.v (vpqc_*, llamav_*)',
      target: 'Zero-Secret FIPS 203/204/205 Audits & Pure-V GGUF Inspection',
      status: 'Zero Private-Key Export',
      summary:
        'Runs NIST IR 8547 PQC migration audits and ephemeral self-tests (zeroized via crypto.subtle.secure_zero and redacted via vlib/x/secret), plus pure-V GGUF header and KV-cache budget estimators.',
    },
    {
      name: 'LangChainV, VSciML & VSim (langchainv_*, vsciml_*, vsim_*)',
      target: 'Prompt-Guard, LSH, PINNs, Neural ODEs, SINDy & Sim-Only Robotics',
      status: 'Sim-Only · Redacted',
      summary:
        'Prompt-guard, vlib/x/lsh dedup, evals, 1D Poisson/Heat PINNs (epochs <= 500), Neural ODEs, SINDy, Laplace UQ, and simulation-only CartPole, DoublePendulum, PlanarArm, MPC, and RL rollouts.',
    },
    {
      name: 'Studio & Ecosystem (studio_*, ecosystem_version_check)',
      target: '.vnb.json / .ipynb Validator, DAG Compiler & Maturity Audit',
      status: '32 Tools Total',
      summary:
        'Validates Studio notebooks and visual pipelines against SandboxPolicy, inspects kernel catalogs, and audits installed v.mod versions and ADR-002 compute maturity.',
    },
  ] as ProductPackageRow[],
  resourcesAndSkills: [
    {
      uri: 'ui://vlang-science/* (10 MCP Apps)',
      kind: 'WCAG 2.2 AA Apps',
      detail: 'Ten embedded zero-CDN WCAG 2.2 AA interactive MCP App UIs covering all 10 Vlang Science domains, mountable in MCP hosts and Vlang Science Studio.',
    },
    {
      uri: 'vlib/mcp Tasks + /.well-known/mcp/server-card.json',
      kind: 'MCP v0.2.0',
      detail: 'Async MCP Tasks (tasks/get, tasks/cancel), Server Card discovery, completion/complete autocompletion, rate limiting, and Prometheus metrics.',
    },
    {
      uri: 'vlang-science://ecosystem/matrix & adrs/index & backends/maturity',
      kind: 'MCP Resources',
      detail: 'Read-only live ecosystem DAG, ADR-001 through ADR-009 contracts, and honest CPU vs hardware-unverified GPU maturity disclosures.',
    },
    {
      uri: 'skills/*.md (8 Agent Skills) + cmd/science-mcp',
      kind: 'Skills & CLI',
      detail: 'Eight version-aware coding-agent workflows exposed via skills/list & skills/get alongside the standalone cmd/science-mcp stdio/HTTP CLI.',
    },
  ],
  snippet: `import mcp
import os
import science_mcp.server

fn main() {
	mut srv := server.new_science_mcp_server(workspace_root: os.getwd())!
	mut client := srv.connect_in_process('quickstart-client', '0.2.0')
	defer { client.close() }
	client.initialize()!

	// 32 bounded typed tools + 10 ui://vlang-science/* MCP Apps (zero run_shell / eval_v_code)
	res := client.send_request(mcp.Request{
		id:     '1'
		method: 'tools/call'
		params: '{"name":"vql_simulate_circuit","arguments":{"backend":"statevector","n_qubits":2,"preset":"bell"}}'
	})!
	println(res.result)
}`,
};

export const VSIM_DATA = {
  packages: [
    {
      name: 'vsim.physics',
      target: 'Rigid-Body 2D/3D Dynamics & Benchmark Systems',
      status: 'v0.1.0',
      summary:
        'Fixed-dt RK4 & symplectic semi-implicit Euler integrators, vsl.ode.solve_rk45 bridge, CartPole, DoublePendulum, Planar2LinkArm, and DifferentialDriveRobot with energy/momentum checks.',
    },
    {
      name: 'vsim.control',
      target: 'PID, Discrete LQR (vsl.la) & Box-Constrained MPC',
      status: 'v0.1.0',
      summary:
        'Anti-windup PIDController, infinite-horizon DARE LQRController powered by vsl.la dense matrix algebra, and finite-horizon linear MPCController via adjoint projected gradient descent.',
    },
    {
      name: 'vsim.rl',
      target: 'Gymnasium Env, Vectorized BatchEnv & Policy Baselines',
      status: 'v0.1.0',
      summary:
        'Gymnasium-style Env (reset(seed), step(action)), CartPoleEnv, PlanarArmReachEnv, BatchEnv backed by vtl.Tensor[f64], and deterministic-seed ReinforceAgent & TabularQLearningAgent.',
    },
    {
      name: 'vsim.safety',
      target: 'vlib/x/verify Formal Safety-Gate Proofs & SafetyInterlock',
      status: 'v0.1.0',
      summary:
        'Defaults to DeploymentMode.simulation_only with vlib/x/verify exhaustive finite model proofs over the safety interlock. Blocks HardwareSink actuation unless BOTH -d vsim_allow_hardware_actuation AND a verified SHA-256 ValidationCertificate are provided.',
    },
  ] as ProductPackageRow[],
  benchmarks: [
    {
      workload: 'CartPole RK4 (single env)',
      measured: '1,386,411 steps/s',
      comparator: 'NumPy 2.5.5: 81,130 steps/s (17.09x faster)',
      notes: 'Ryzen 9 5900X single-core pinned (-prod -cc gcc -O3 -fno-lto).',
    },
    {
      workload: 'CartPole BatchEnv (n=64, vtl.Tensor)',
      measured: '604,683 env-steps/s',
      comparator: 'NumPy 2.5.5: 1,065,791 env-steps/s (0.57x)',
      notes: 'Honest baseline: batched SIMD tensor path is an active optimization target.',
    },
  ] as ProductBenchRow[],
  snippet: `import vsl.la
import vsim.control
import vsim.physics

fn main() {
	dt := 0.02
	mut cp := physics.CartPole{ x: 0.3, theta: 0.2 }
	ad, bd := cp.linearize_upright_discrete(dt)!
	q := la.Matrix.deep2([[1.0,0,0,0],[0,0.1,0,0],[0,0,20.0,0],[0,0,0,2.0]])
	r := la.Matrix.deep2([[0.1]])

	lqr := control.solve_discrete_lqr(ad, bd, q, r, control.LQRConfig{ u_min: [-20.0], u_max: [20.0] })!
	for _ in 0 .. 250 {
		u := lqr.compute_action(cp.state(), [0.0, 0.0, 0.0, 0.0])!
		cp.step(u[0], dt, .rk4)!
	}
}`,
};
