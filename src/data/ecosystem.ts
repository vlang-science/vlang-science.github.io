export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
  matchPrefix?: string;
}

export interface ProjectMeta {
  id: 'vsl' | 'vtl';
  name: string;
  fullName: string;
  version: string;
  tagline: string;
  summary: string;
  logo: string;
  logoAlt: string;
  accentColor: string;
  sitePath: string;
  gettingStartedPath: string;
  apiPath: string;
  repoUrl: string;
  releasesUrl: string;
  benchmarksUrl: string;
  installCmd: string;
  installGitCmd: string;
  highlights: string[];
}

export interface StagedProjectMeta {
  id: 'vql' | 'vpqc';
  name: string;
  fullName: string;
  version: string;
  statusBadge: string;
  ciStatus: string;
  tagline: string;
  summary: string;
  logo: string;
  logoAlt: string;
  accentColor: string;
  sitePath: string;
  repoUrl: string;
  releasesUrl: string;
  projectUrl: string;
  installGitCmd: string;
  apiNote: string;
  dependencies: string;
  highlights: string[];
}

export type ProductId =
  | 'vsl'
  | 'vtl'
  | 'vql'
  | 'vpqc'
  | 'langchainv'
  | 'llama.v'
  | 'vdl'
  | 'vsciml'
  | 'studio'
  | 'science-mcp'
  | 'vsim';

export type MaturityTier = 'beta' | 'alpha' | 'pre-audit-gate' | 'vertical-slice';

export interface EcosystemProduct {
  id: ProductId;
  cssSlug: 'vsl' | 'vtl' | 'vql' | 'vpqc' | 'lcv' | 'llamav' | 'vdl' | 'vsciml' | 'studio' | 'mcp' | 'vsim';
  initiativeNumber: string;
  name: string;
  fullName: string;
  domain: string;
  version: string;
  maturityTier: MaturityTier;
  maturityLabel: string;
  tagline: string;
  summary: string;
  logo: string;
  logoAlt: string;
  sitePath: string;
  apiPath?: string;
  repoUrl: string;
  releasesUrl: string;
  projectNumber: string;
  projectUrl: string;
  dependencies: string;
  installCmd: string;
  highlights: string[];
  safetyBadge: string;
}

export interface ComputeBackendMaturity {
  backend: string;
  flags: string;
  maturity: 'stable' | 'beta' | 'experimental' | 'planned';
  maturityLabel: string;
  verificationStatus: string;
  fallbackContract: string;
}

export interface AdrSummary {
  id: string;
  title: string;
  status: 'Accepted' | 'Proposed';
  scope: string;
  summary: string;
}

export interface RoadmapProject {
  number: string;
  title: string;
  focus: string;
  scope: string;
  url: string;
}

export interface InstallMethod {
  id: string;
  label: string;
  title: string;
  code: string;
  note: string;
}

export interface EcosystemBenchmarkItem {
  category: 'numerics' | 'quantum-crypto' | 'ai-data' | 'sciml-sim';
  product: string;
  productHref: string;
  workload: string;
  measured: string;
  comparator: string;
  notes: string;
}

export interface SecurityAuditItem {
  surface: string;
  href: string;
  standardOrAdr: string;
  status: 'verified' | 'gated' | 'blocked';
  statusLabel: string;
  defaultContract: string;
  detail: string;
}

export interface ParityOverviewRow {
  product: string;
  href: string;
  peerTargets: string;
  maturity: MaturityTier;
  maturityLabel: string;
  verifiedScope: string;
  honestCaveat: string;
}

export const ECOSYSTEM = {
  orgName: 'Vlang Science',
  siteUrl: 'https://vlang-science.github.io',
  githubOrgUrl: 'https://github.com/vlang-science',
  dotGithubUrl: 'https://github.com/vlang-science/.github',
  contributingUrl: 'https://github.com/vlang-science/.github/blob/main/CONTRIBUTING.md',
  securityUrl: 'https://github.com/vlang-science/.github/blob/main/SECURITY.md',
  responsibleAiUrl: 'https://github.com/vlang-science/.github/blob/main/RESPONSIBLE_AI.md',
  releasePolicyUrl: 'https://github.com/vlang-science/.github/blob/main/RELEASE_POLICY.md',
  codeOfConductUrl: 'https://github.com/vlang-science/.github/blob/main/CODE_OF_CONDUCT.md',
  assetsUrl: 'https://github.com/vlang-science/.github/blob/main/ASSETS.md',
  description:
    'Eleven open-source V projects across nine strategic initiatives: scientific computing (VSL), tensors & autograd (VTL), quantum & QEC (VQL), isolated PQC (VPQC), AI engineering (LangChainV), native LLM & multimodal GGUF inference (llama.v), columnar data (VDL), SciML (VSciML), sandboxed notebooks (Studio), MCP tools (Science MCP), and robotics simulation (VSim).',
  logo: '/assets/brand/vlang-science-logo.svg',
  logoAlt: 'Vlang Science official Veasel and orbital vector logo',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'VSL', href: '/vsl/', matchPrefix: '/vsl/' },
  { label: 'VTL', href: '/vtl/', matchPrefix: '/vtl/' },
  { label: 'VQL', href: '/vql/', matchPrefix: '/vql/' },
  { label: 'VPQC', href: '/vpqc/', matchPrefix: '/vpqc/' },
  { label: 'LangChainV', href: '/langchainv/', matchPrefix: '/langchainv/' },
  { label: 'Architecture', href: '/architecture/', matchPrefix: '/architecture/' },
  { label: 'GitHub', href: ECOSYSTEM.githubOrgUrl, external: true },
];

export const MORE_PRODUCT_LINKS: NavItem[] = [
  { label: 'llama.v — Native GGUF Inference', href: '/llama.v/', matchPrefix: '/llama.v/' },
  { label: 'VDL — DataFrames & Arrow', href: '/vdl/', matchPrefix: '/vdl/' },
  { label: 'VSciML — PINNs & Neural ODEs', href: '/vsciml/', matchPrefix: '/vsciml/' },
  { label: 'Studio — Sandboxed Notebooks', href: '/studio/', matchPrefix: '/studio/' },
  { label: 'Science MCP — Typed Agent Tools', href: '/science-mcp/', matchPrefix: '/science-mcp/' },
  { label: 'VSim — Physics, Control & RL', href: '/vsim/', matchPrefix: '/vsim/' },
];

export const API_NAV_LINKS: NavItem[] = [
  { label: 'VSL API Reference', href: '/vsl/api/' },
  { label: 'VTL API Reference', href: '/vtl/api/' },
  { label: 'VQL API Reference', href: '/vql/api/' },
  { label: 'VPQC API Reference', href: '/vpqc/api/' },
  { label: 'LangChainV API Reference', href: '/langchainv/api/' },
  { label: 'VDL API Reference', href: '/vdl/api/' },
  { label: 'VSciML API Reference', href: '/vsciml/api/' },
  { label: 'VSim API Reference', href: '/vsim/api/' },
];

export const PROJECTS: Record<'vsl' | 'vtl', ProjectMeta> = {
  vsl: {
    id: 'vsl',
    name: 'VSL',
    fullName: 'The V Scientific Library',
    version: 'v0.2.0-beta.7',
    tagline:
      'High-performance numerical methods, BLAS/LAPACK, FFT, special functions, statistics, STFT/signal, classical ML, and GPU compute backends in V.',
    summary:
      'Zero-dependency pure-V scientific foundation with runtime-dispatched AVX2+FMA BLIS DGEMM, blocked DGESV, zero-alloc SparseLU/CG/GMRES, RK45, L-BFGS, STFT/ISTFT, GBDT/ExtraTrees, and opt-in CBLAS/LAPACKE/CUDA/Vulkan/OpenCL backends.',
    logo: '/assets/brand/vsl-logo.svg',
    logoAlt: 'VSL atomic orbital vector logo',
    accentColor: '#0D9488',
    sitePath: '/vsl/',
    gettingStartedPath: '/vsl/getting-started/',
    apiPath: '/vsl/api/',
    repoUrl: 'https://github.com/vlang-science/vsl',
    releasesUrl: 'https://github.com/vlang-science/vsl/releases',
    benchmarksUrl: 'https://github.com/vlang-science/vsl/tree/main/benchmarks',
    installCmd: 'v install vsl',
    installGitCmd: 'v install --git https://github.com/vlang-science/vsl',
    highlights: [
      'BLIS AVX2+FMA dgemm (67.26 GFLOP/s), portable vlib/simd (x86-64 SSE/AVX + ARM64 NEON) & sync.parallel_for',
      'Blocked dgesv, zero-alloc SparseLU/CG/GMRES, RK45, L-BFGS, STFT/ISTFT, exact decimal & GBDT/ExtraTrees',
      'vsl.compute environment probe & explicit opt-in CBLAS, LAPACKE, CUDA, Vulkan & VCL',
    ],
  },
  vtl: {
    id: 'vtl',
    name: 'VTL',
    fullName: 'The V Tensor Library',
    version: 'v0.2.0-beta.7',
    tagline:
      'N-dimensional tensors, reverse-mode & functional autograd, transformers, GGUF Q4_0/Q8_0 inference, and VSL-backed CPU, CUDA, and Vulkan compute paths.',
    summary:
      'Generic Tensor[T] arrays, NumPy/PyTorch parity, native f32 AVX2 SGEMM autograd, functional vjp/grad/value_and_grad, im2col Conv2D, RoPE, SwiGLU, Tiled Causal SDPA + KVCache, GGUF v2/v3 metadata + Q4_0/Q8_0 inference bridge, and Safetensors.',
    logo: '/assets/brand/vtl-logo.svg',
    logoAlt: 'VTL isometric tensor cube vector logo',
    accentColor: '#6D4EC7',
    sitePath: '/vtl/',
    gettingStartedPath: '/vtl/getting-started/',
    apiPath: '/vtl/api/',
    repoUrl: 'https://github.com/vlang-science/vtl',
    releasesUrl: 'https://github.com/vlang-science/vtl/releases',
    benchmarksUrl: 'https://github.com/vlang-science/vtl/tree/main/benchmarks',
    installCmd: 'v install vtl',
    installGitCmd: 'v install --git https://github.com/vlang-science/vtl',
    highlights: [
      '135.32 GFLOP/s f32 matmul, portable vlib/simd (x86-64 SSE/AVX + ARM64 NEON), sync.parallel_for & autograd',
      'Tiled Causal SDPA (4.652 ms, 1.46x vs GCC 16 C), RoPE, SwiGLU & GGUF Q4_0/Q8_0 KV-cache',
      'Safetensors (1.25 GB/s), fail-closed checkpoint migration registry, CSR sparse tensors & complex LU/Cholesky',
    ],
  },
};

export const STAGED_PROJECTS: Record<'vql' | 'vpqc', StagedProjectMeta> = {
  vql: {
    id: 'vql',
    name: 'VQL',
    fullName: 'The V Quantum Library',
    version: 'v0.3.0',
    statusBadge: 'alpha · v0.3.0',
    ciStatus: 'VQL CI · V Lint · 0 Open PRs',
    tagline:
      'Pure-V quantum circuits, OpenQASM 3.0 control flow, zero-alloc fused StateVector, bit-packed u64 StabilizerTableau, circuit-level QEC noise channels, Pauli-Frame QEC + DEM, Union-Find decoder, Adjoint Diff, and Lindblad RK4.',
    summary:
      'Zero-dependency Pure-V quantum computing (v0.3.0 + QEC noise channels & OpenQASM 3.0 control flow): canonical little-endian (q0 = LSB) circuits, DAG transpiler, zero-alloc fused StateVector, bit-packed u64 Clifford tableau, circuit-level QEC noise, Union-Find decoder, Adjoint Diff, Lindblad RK4, and gated -d vql_vsl bridge.',
    logo: '/assets/brand/vql-logo.svg',
    logoAlt: 'VQL Bloch sphere quantum vector logo',
    accentColor: '#0369A1',
    sitePath: '/vql/',
    repoUrl: 'https://github.com/vlang-science/vql',
    releasesUrl: 'https://github.com/vlang-science/vql/releases/tag/v0.3.0',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/4',
    installGitCmd: 'v install --git https://github.com/vlang-science/vql',
    apiNote: 'Browse /vql/api/ or run `v doc -m vql` locally',
    dependencies: 'dependencies: [] (Pure-V core; optional -d vql_vsl adapter)',
    highlights: [
      'Zero-alloc fused StateVector (0.548 ms @ n=14, 20.86x vs NumPy) & bit-packed u64 StabilizerTableau (500q)',
      'Circuit-level QEC noise channels, 64-shot Pauli-Frame QEC (3.63B shot-gates/s @ d=7) + Union-Find decoder',
      'Bounded OpenQASM 3.0 control flow, Adjoint Diff (45.21x vs parameter-shift) & gated -d vql_vsl stats bridge',
    ],
  },
  vpqc: {
    id: 'vpqc',
    name: 'VPQC',
    fullName: 'The V Post-Quantum Cryptography Library',
    version: 'v0.4.0',
    statusBadge: 'alpha · pre-audit gate',
    ciStatus: 'VPQC CI · Isolation · KATs Verified',
    tagline:
      'Pure-V NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), all 12/12 FIPS 205 (SLH-DSA) sets, RFC 9180 Appendix A.1.1 verified DHKEM(X25519) HPKE default, gated experimental PQ-HPKE/hybrid/envelope, and mandatory expert-review gate before v1.0.0.',
    summary:
      'Minimal-TCB post-quantum cryptography (v0.4.0, dependencies: [], libcrypto_count=0): KAT-verified FIPS 203/204/205 primitives and RFC 9180 DHKEM(X25519, HKDF-SHA256) HPKE default, with draft/custom PQ-HPKE, hybrid, and envelope APIs strictly gated behind allow_experimental_unaudited: true until independent external cryptographic review signs off for v1.0.0.',
    logo: '/assets/brand/vpqc-logo.svg',
    logoAlt: 'VPQC cryptographic shield and lattice vector logo',
    accentColor: '#B45309',
    sitePath: '/vpqc/',
    repoUrl: 'https://github.com/vlang-science/vpqc',
    releasesUrl: 'https://github.com/vlang-science/vpqc/releases/tag/v0.4.0',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/5',
    installGitCmd: 'v install --git https://github.com/vlang-science/vpqc',
    apiNote: 'Browse /vpqc/api/ or run `v doc -m vpqc` locally',
    dependencies: 'dependencies: [] (ZERO dependency on VSL, VTL, or VQL)',
    highlights: [
      'Standardized defaults: FIPS 203 ML-KEM, FIPS 204 ML-DSA, 12/12 FIPS 205 SLH-DSA, RFC 9180 HPKE & strict DER SPKI/PKCS#8',
      'Experimental/draft PQ-HPKE, X25519MLKEM768 / SecP256r1MLKEM768 (TLS 0x11eb) / X448MLKEM1024 hybrids & envelopes disabled by default',
      'libcrypto_count=0 in default Pure-V build; v1.0.0 production certification blocked pending external expert audit',
    ],
  },
};

export const ALL_PRODUCTS: EcosystemProduct[] = [
  {
    id: 'vsl',
    cssSlug: 'vsl',
    initiativeNumber: 'Initiative #2',
    name: 'VSL',
    fullName: 'The V Scientific Library',
    domain: 'Numerical Methods & Compute',
    version: 'v0.2.0-beta.7',
    maturityTier: 'beta',
    maturityLabel: 'beta · v0.2.0-beta.7',
    tagline:
      'Pure-V BLIS AVX2+FMA BLAS, blocked LAPACK, zero-alloc SparseLU/CG/GMRES, PocketFFT, RK45, STFT, classical ML, and vsl.compute.',
    summary:
      'Foundational scientific computing library with zero mandatory C dependencies, runtime CPUID dispatch, and explicit opt-in CBLAS/LAPACKE/CUDA/Vulkan/OpenCL.',
    logo: '/assets/brand/vsl-logo.svg',
    logoAlt: 'VSL atomic orbital vector logo',
    sitePath: '/vsl/',
    apiPath: '/vsl/api/',
    repoUrl: 'https://github.com/vlang-science/vsl',
    releasesUrl: 'https://github.com/vlang-science/vsl/releases',
    projectNumber: '#2',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/2',
    dependencies: 'dependencies: []',
    installCmd: 'v install --git https://github.com/vlang-science/vsl',
    highlights: [
      'BLIS AVX2+FMA dgemm (67.26 GFLOP/s single-core), portable vlib/simd (SSE/AVX + NEON) & sync.parallel_for',
      'STFT/ISTFT spectrograms, Dormand-Prince RK45, L-BFGS & exact decimal',
      'Explicit compute probe; GPU backends marked hardware-unverified locally',
    ],
    safetyBadge: 'CPU Verified · GPU Hardware-Unverified',
  },
  {
    id: 'vtl',
    cssSlug: 'vtl',
    initiativeNumber: 'Initiative #2',
    name: 'VTL',
    fullName: 'The V Tensor Library',
    domain: 'Tensors, Autograd & Deep Learning',
    version: 'v0.2.0-beta.7',
    maturityTier: 'beta',
    maturityLabel: 'beta · v0.2.0-beta.7',
    tagline:
      'Strided Tensor[T], reverse-mode & functional autograd, Tiled Causal SDPA + KVCache, RoPE/SwiGLU, and GGUF Q4_0/Q8_0 inference.',
    summary:
      'Deep learning and N-D array engine built lockstep on VSL, powering native inference adapters and downstream SciML and robotics stacks.',
    logo: '/assets/brand/vtl-logo.svg',
    logoAlt: 'VTL isometric tensor cube vector logo',
    sitePath: '/vtl/',
    apiPath: '/vtl/api/',
    repoUrl: 'https://github.com/vlang-science/vtl',
    releasesUrl: 'https://github.com/vlang-science/vtl/releases',
    projectNumber: '#1 / #3',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/1',
    dependencies: "['vsl@v0.2.0-beta.7']",
    installCmd: 'v install --git https://github.com/vlang-science/vtl',
    highlights: [
      '135.32 GFLOP/s f32 matmul, portable vlib/simd (SSE/AVX + NEON), sync.parallel_for & AVX2 SGEMM autograd',
      'Tiled Causal SDPA (4.652 ms, 1.46x vs GCC 16 C) & Safetensors (1.25 GB/s)',
      'GGUF v2/v3 metadata reader, Q4_0/Q8_0 KV-cache bridge & fail-closed checkpoint migration registry',
    ],
    safetyBadge: 'CPU Verified · GPU Hardware-Unverified',
  },
  {
    id: 'langchainv',
    cssSlug: 'lcv',
    initiativeNumber: 'Initiative #1',
    name: 'LangChainV',
    fullName: 'LangChainV AI Engineering Framework',
    domain: 'LLM Orchestration, RAG & Agent Safety',
    version: 'v0.2.0',
    maturityTier: 'alpha',
    maturityLabel: 'alpha · v0.2.0',
    tagline:
      'Migrated to vlang-science/langchainv: provider-neutral LLMs, llama.v adapter, SSE streaming, structured JSON repair, stateful agents, RRF hybrid RAG, MCP/A2A/OTel, evals & prompt-guard.',
    summary:
      'Zero-mandatory-dependency Pure-V AI engineering framework with bounded HTTP transports, offline test fakes, prompt-injection delimiters, and path-traversal guards.',
    logo: '/assets/brand/langchainv-logo.svg',
    logoAlt: 'LangChainV agent orchestration DAG and chain logo',
    sitePath: '/langchainv/',
    apiPath: '/langchainv/api/',
    repoUrl: 'https://github.com/vlang-science/langchainv',
    releasesUrl: 'https://github.com/vlang-science/langchainv/releases',
    projectNumber: '#6',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/6',
    dependencies: 'dependencies: [] (optional llama.v & MCP bridges)',
    installCmd: 'v install --git https://github.com/vlang-science/langchainv',
    highlights: [
      'Migrated namespace: ulises_jeremias.langchainv -> langchainv (v0.2.0) on V 0.5.3 (d339825c96)',
      '6,389 q/s RRF hybrid RAG, 129,165 ops/s prompt-guard & 441,306 ops/s JSON repair',
      'vlib/x/secret redaction, vlib/x/lsh dedup/similarity, vlib/x/httpreplay, vlib/mcp, A2A, OTel & evals',
    ],
    safetyBadge: 'Prompt-Guard + Secret Redaction',
  },
  {
    id: 'vql',
    cssSlug: 'vql',
    initiativeNumber: 'Initiative #4',
    name: 'VQL',
    fullName: 'The V Quantum Library',
    domain: 'Quantum Simulation, QIS & QEC',
    version: 'v0.3.0',
    maturityTier: 'alpha',
    maturityLabel: 'alpha · v0.3.0',
    tagline:
      'Zero-alloc fused StateVector (20.86x vs NumPy), 500-qubit StabilizerTableau, 64-shot Pauli-Frame QEC, noise channels, OpenQASM 3.0 & Adjoint Diff.',
    summary:
      'Pure-V quantum computing stack with checked i64 OOM admission controls, little-endian ordering, Union-Find QEC decoders, Lindblad RK4, and gated -d vql_vsl stats adapter.',
    logo: '/assets/brand/vql-logo.svg',
    logoAlt: 'VQL Bloch sphere quantum vector logo',
    sitePath: '/vql/',
    apiPath: '/vql/api/',
    repoUrl: 'https://github.com/vlang-science/vql',
    releasesUrl: 'https://github.com/vlang-science/vql/releases/tag/v0.3.0',
    projectNumber: '#4',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/4',
    dependencies: 'dependencies: [] (optional -d vql_vsl)',
    installCmd: 'v install --git https://github.com/vlang-science/vql',
    highlights: [
      'StateVector 0.548 ms @ n=14 (1.38x of C11), portable vlib/simd (SSE/AVX + NEON) & sync.parallel_for',
      'Circuit-level depolarizing/damping QEC noise, 3.63B shot-gates/s QEC @ d=7 & OpenQASM 3.0 flow',
      'Adjoint diff (45.21x vs parameter-shift) + checked OOM admission guard',
    ],
    safetyBadge: 'Pre-Alloc OOM Guard · Pure V',
  },
  {
    id: 'vpqc',
    cssSlug: 'vpqc',
    initiativeNumber: 'Initiative #3',
    name: 'VPQC',
    fullName: 'The V Post-Quantum Cryptography Library',
    domain: 'Isolated Post-Quantum Cryptography',
    version: 'v0.4.0',
    maturityTier: 'pre-audit-gate',
    maturityLabel: 'alpha · v0.4.0 (pre-audit gate)',
    tagline:
      'Isolated Pure-V FIPS 203/204/205 & RFC 9180 DHKEM(X25519) HPKE default; experimental PQ-HPKE/hybrid/envelope opt-in gated; v1.0.0 blocked on expert review.',
    summary:
      'Minimal-TCB post-quantum cryptography with dependencies: [] and libcrypto_count=0, beating OpenSSL 4.1.1 on ML-KEM-512 and ML-DSA verify while isolating unaudited draft constructions.',
    logo: '/assets/brand/vpqc-logo.svg',
    logoAlt: 'VPQC cryptographic shield and lattice vector logo',
    sitePath: '/vpqc/',
    apiPath: '/vpqc/api/',
    repoUrl: 'https://github.com/vlang-science/vpqc',
    releasesUrl: 'https://github.com/vlang-science/vpqc/releases/tag/v0.4.0',
    projectNumber: '#5',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/5',
    dependencies: 'dependencies: [] (strict TCB isolation)',
    installCmd: 'v install --git https://github.com/vlang-science/vpqc',
    highlights: [
      'RFC 9180 DHKEM(X25519) via crypto.x25519, crypto.subtle.secure_zero & x.crypto.mldsa ACVP cross-checks',
      'ML-KEM-512 (65.6 µs) & ML-DSA verify beat OpenSSL 4.1.1; 12/12 Pure-V SLH-DSA + vlib/quick property tests',
      'libcrypto_count=0; v1.0.0 production gate requires independent expert audit',
    ],
    safetyBadge: 'Pre-Audit Gate · libcrypto_count=0',
  },
  {
    id: 'vdl',
    cssSlug: 'vdl',
    initiativeNumber: 'Initiative #5',
    name: 'VDL',
    fullName: 'The V Data Library',
    domain: 'Columnar DataFrames, Arrow & Parquet',
    version: 'v0.1.0',
    maturityTier: 'vertical-slice',
    maturityLabel: 'v0.1.0 vertical slice',
    tagline:
      'Typed columnar Series & DataFrames with LSB-first null bitmaps, Arrow IPC, Parquet subset (Zstd/Snappy/RLE), lazy predicate pushdown, and RAG vector tables.',
    summary:
      'Typed analytics and AI-data engine bridging vlib/x/dataframe, vsl.la.Matrix[f64], and optional -d vdl_vtl tensors without duplicating V stdlib CSV/JSON/compression codecs.',
    logo: '/assets/brand/vdl-logo.svg',
    logoAlt: 'VDL columnar DataFrame and Arrow stream logo',
    sitePath: '/vdl/',
    apiPath: '/vdl/api/',
    repoUrl: 'https://github.com/vlang-science/vdl',
    releasesUrl: 'https://github.com/vlang-science/vdl/releases',
    projectNumber: '#7',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/7',
    dependencies: "['vsl@v0.2.0-beta.6'] (optional -d vdl_vtl)",
    installCmd: 'v install --git https://github.com/vlang-science/vdl',
    highlights: [
      'Arrow IPC Stream/File & bounded Parquet Zstd+RLE round-trips (6.8x smaller than Arrow)',
      'vlib/x/sketches cardinality/frequency, vlib/intern string interning & portable vlib/simd + sync.parallel_for',
      '10k x 64 cosine Top-10 VectorTable in 1.532 ms + lazy predicate pushdown + vlib/x/dataframe interop',
    ],
    safetyBadge: 'Bounded I/O · Typed Null Bitmaps',
  },
  {
    id: 'vsciml',
    cssSlug: 'vsciml',
    initiativeNumber: 'Initiative #6',
    name: 'VSciML',
    fullName: 'V Scientific Machine Learning',
    domain: 'PINNs, Neural ODEs & Operators',
    version: 'v0.1.0',
    maturityTier: 'vertical-slice',
    maturityLabel: 'v0.1.0 vertical slice',
    tagline:
      'PINNs, continuous adjoint Neural ODEs, FNO-1D spectral operators, DeepONet, SINDy sparse discovery, and Laplace/Ensemble UQ atop VSL & VTL.',
    summary:
      'Physics-informed and scientific ML suite composing vsl.ode/vsl.fft/vsl.la and vtl.autograd/vtl.nn with zero duplicate compute engines and analytical L2 baseline checks.',
    logo: '/assets/brand/vsciml-logo.svg',
    logoAlt: 'VSciML phase-space portal and PINN wavefront logo',
    sitePath: '/vsciml/',
    apiPath: '/vsciml/api/',
    repoUrl: 'https://github.com/vlang-science/vsciml',
    releasesUrl: 'https://github.com/vlang-science/vsciml/releases',
    projectNumber: '#7',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/7',
    dependencies: "['vsl@v0.2.0-beta.6', 'vtl@v0.2.0-beta.6']",
    installCmd: 'v install --git https://github.com/vlang-science/vsciml',
    highlights: [
      '1D Poisson PINN (rel L2 = 0.004170) & continuous adjoint Neural ODE (378x vs Python)',
      'FNO-1D (vsl.fft PocketFFT) + Branch-Trunk DeepONet with portable vlib/simd & sync.parallel_for',
      'SINDy STLSQ Lorenz recovery (7 exact terms) & Laplace UQ (5.3x vs NumPy)',
    ],
    safetyBadge: 'CPU Analytical Verified · GPU Unverified',
  },
  {
    id: 'studio',
    cssSlug: 'studio',
    initiativeNumber: 'Initiative #7',
    name: 'Studio',
    fullName: 'Vlang Science Studio',
    domain: 'Sandboxed Notebooks & Vulpi Desktop',
    version: 'v0.3.0',
    maturityTier: 'alpha',
    maturityLabel: 'v0.3.0 · Vulpi v0.25.0+',
    tagline:
      'Six-tab WCAG 2.2 AA workbench powered by Vulpi v0.25.0+ with a Visual Node-Flow Pipeline Canvas (10 domain templates), 36 bounded kernels across all 10 domains, parallel DAG execution, CRDT buffers, bidirectional .ipynb codec, native Witty terminal, SQLite run tracker, and in-process science-mcp v0.2.0.',
    summary:
      'Hard-sandboxed scientific workbench across all 10 Vlang Science domains packaged in a compact native Vulpi v0.25.0+ desktop app (zero Electron overhead), pairing sync.with_task_group parallel DAGs, datatypes.crdt.TextCRDT, @vulpi-apps/plugin-terminal, plugin-sql, and in-process science-mcp v0.2.0.',
    logo: '/assets/brand/studio-logo.svg',
    logoAlt: 'Vlang Science Studio reactive notebook and plot logo',
    sitePath: '/studio/',
    repoUrl: 'https://github.com/vlang-science/studio',
    releasesUrl: 'https://github.com/vlang-science/studio/releases/latest',
    projectNumber: '#8',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/8',
    dependencies: "['vsl', 'vtl', 'vql', 'vdl', 'vpqc', 'vsciml', 'vsim', 'science_mcp', 'vulpi@v0.25.0+']",
    installCmd: 'v install --git https://github.com/vlang-science/studio',
    highlights: [
      '6-tab WCAG 2.2 AA Vulpi v0.25.0+ desktop app with Visual Node-Flow Pipeline Canvas (10 curated 1-click templates) & 36 bounded kernels',
      'Parallel DAG scheduler (sync.with_task_group), CRDT buffers (datatypes.crdt.TextCRDT) & bidirectional .ipynb codec',
      'Embedded native Witty terminal (@vulpi-apps/plugin-terminal), SQLite Experiment & Run Tracker (plugin-sql) & in-process science-mcp v0.2.0',
    ],
    safetyBadge: 'Vulpi v0.25.0+ · Sandboxed',
  },
  {
    id: 'science-mcp',
    cssSlug: 'mcp',
    initiativeNumber: 'Initiative #8',
    name: 'Science MCP',
    fullName: 'Vlang Science Model Context Protocol',
    domain: 'Bounded MCP Tools, Apps & Skills',
    version: 'v0.2.0',
    maturityTier: 'alpha',
    maturityLabel: 'v0.2.0 · MCP Apps',
    tagline:
      'Native V 0.5.3 vlib/mcp server (2025-11-25 & 2026-07-28) with 32 bounded typed tools across all 10 domains + Studio, 10 embedded WCAG 2.2 AA MCP Apps (ui://vlang-science/*), Tasks, Server Card, 8 agent skills, and standalone cmd/science-mcp CLI.',
    summary:
      'Standards-compliant MCP server (v.mod name: science_mcp) with stdio + Origin-validated Streamable HTTP, async vlib/mcp Tasks, Server Card discovery, 10 embedded MCP App UIs, path-traversal guards, and zero arbitrary shell/code execution by default.',
    logo: '/assets/brand/science-mcp-logo.svg',
    logoAlt: 'Science MCP octagonal protocol frame and ports logo',
    sitePath: '/science-mcp/',
    repoUrl: 'https://github.com/vlang-science/science-mcp',
    releasesUrl: 'https://github.com/vlang-science/science-mcp/releases',
    projectNumber: '#8',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/8',
    dependencies: "['vsl', 'vtl', 'vql', 'vdl', 'vpqc', 'vsciml', 'vsim', 'langchainv']",
    installCmd: 'v install --git https://github.com/vlang-science/science-mcp',
    highlights: [
      '32 bounded typed tools spanning all 10 Vlang Science domains + Studio with standalone cmd/science-mcp CLI',
      '10 embedded WCAG 2.2 AA MCP Apps (ui://vlang-science/*), vlib/mcp Tasks + Server Card & 8 version-aware agent skills',
      'Zero run_shell / eval_v_code / arbitrary execution tools registered by default (ADR-008)',
    ],
    safetyBadge: '32 Tools · 10 MCP Apps',
  },
  {
    id: 'vsim',
    cssSlug: 'vsim',
    initiativeNumber: 'Initiative #9',
    name: 'VSim',
    fullName: 'V Physics, Robotics, Control & RL Simulator',
    domain: 'Robotics Physics, Control & RL',
    version: 'v0.1.0',
    maturityTier: 'vertical-slice',
    maturityLabel: 'v0.1.0 vertical slice',
    tagline:
      'Rigid-body RK4/symplectic dynamics with portable vlib/simd + sync.parallel_for, PID/LQR/MPC controllers, Gymnasium Env & vtl.Tensor BatchEnv RL, and vlib/x/verify formally proven simulation-only SafetyInterlock.',
    summary:
      'High-rate Pure-V physics and control suite (1.38M steps/s CartPole RK4, 17.09x vs NumPy) with vlib/x/verify formal safety-gate proofs preventing unverified controller deployment.',
    logo: '/assets/brand/vsim-logo.svg',
    logoAlt: 'VSim closed-loop control ring and 2-link robotic arm logo',
    sitePath: '/vsim/',
    apiPath: '/vsim/api/',
    repoUrl: 'https://github.com/vlang-science/vsim',
    releasesUrl: 'https://github.com/vlang-science/vsim/releases',
    projectNumber: '#8',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/8',
    dependencies: "['vsl@v0.2.0-beta.7', 'vtl@v0.2.0-beta.7']",
    installCmd: 'v install --git https://github.com/vlang-science/vsim',
    highlights: [
      'CartPole RK4: 1,386,411 steps/s (17.09x vs NumPy 2.5.5); portable vlib/simd + sync.parallel_for rollouts',
      'PID, discrete LQR (vsl.la DARE), box-constrained MPC & REINFORCE/Q-learning',
      'vlib/x/verify formal safety-gate proofs lock DeploymentMode.simulation_only default',
    ],
    safetyBadge: 'vlib/x/verify Safety Proofs',
  },
  {
    id: 'llama.v',
    cssSlug: 'llamav',
    initiativeNumber: 'Project #9',
    name: 'llama.v',
    fullName: 'llama.v Native GGUF Inference Engine',
    domain: 'Native LLM & Multimodal GGUF Inference',
    version: 'v0.1.0',
    maturityTier: 'alpha',
    maturityLabel: 'alpha · v0.1.0',
    tagline:
      'Native V GGUF v2/v3 LLM & multimodal inference engine (Llama, Qwen2/3/3.5/VL/ASR, Gemma 1-4, Phi-3, BitNet, LFM2) with portable vlib/simd + sync.parallel_for across CPU, Vulkan, CUDA, Metal & OpenCL.',
    summary:
      'MIT-licensed native inference engine and CLI built on VTL & VSL with 36 validated GGUF tensor layouts, portable x86-64 SSE/AVX + ARM64 NEON vlib/simd CPU kernels, GBNF/JSON Schema grammars, 6 speculative decoding modes, LoRA/aLoRA, control vectors, and shared-prefix KV cache.',
    logo: '/assets/brand/llama-v-logo.svg',
    logoAlt: 'llama.v crimson inference flame and geometric vector logo',
    sitePath: '/llama.v/',
    repoUrl: 'https://github.com/vlang-science/llama.v',
    releasesUrl: 'https://github.com/vlang-science/llama.v/releases',
    projectNumber: '#9',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/9',
    dependencies: "['vtl@v0.2.0-beta.7'] (vsl.blas + vsl.vulkan)",
    installCmd: 'git clone https://github.com/vlang-science/llama.v && cd llama.v && v install --locked',
    highlights: [
      '36 validated GGUF tensor layouts: Llama, Qwen2-3.5/VL/ASR, Gemma 1-4, Phi-3, BitNet & LFM2',
      '5 execution backends: CPU (vlib/simd SSE/AVX + NEON, sync.parallel_for), Vulkan, CUDA (PTX), Metal (M4), OpenCL',
      'GBNF & JSON Schema grammars, 6 speculative modes, LoRA/aLoRA, Control Vectors & shared KV cache',
    ],
    safetyBadge: 'MIT · CPU & 4 GPU Backends',
  },
];

export const COMPUTE_MATURITY_MATRIX: ComputeBackendMaturity[] = [
  {
    backend: 'Pure-V CPU (vsl.blas, vsl.compute, vtl)',
    flags: 'Default (no flags)',
    maturity: 'stable',
    maturityLabel: 'Stable (Beta API)',
    verificationStatus: 'Verified on Linux, macOS, Windows CI and local Ryzen 9 5900X',
    fallbackContract: 'Always available; canonical numerical reference path.',
  },
  {
    backend: 'Portable vlib/simd (x86-64 SSE/AVX + ARM64 NEON) & sync.parallel_for',
    flags: 'Default + CPUID / NEON dispatch',
    maturity: 'stable',
    maturityLabel: 'Stable',
    verificationStatus: 'Verified across x86-64 SSE/AVX2+FMA and ARM64 NEON targets on V 0.5.3 (d339825c96)',
    fallbackContract: 'Automatic Pure-V scalar fallback when SIMD width is unavailable or under TCC.',
  },
  {
    backend: 'CBLAS / OpenBLAS',
    flags: '-d vsl_blas_cblas / -d vsl_blas_generic_cblas',
    maturity: 'beta',
    maturityLabel: 'Beta',
    verificationStatus: 'Verified on Ubuntu/macOS CI; libcblas present locally',
    fallbackContract: 'Explicit compile-time opt-in; no silent fallback when requested.',
  },
  {
    backend: 'LAPACKE',
    flags: '-d vsl_lapack_lapacke',
    maturity: 'beta',
    maturityLabel: 'Beta',
    verificationStatus: 'Verified on Ubuntu 24.04 & macOS CI (liblapacke absent locally)',
    fallbackContract: 'Explicit compile-time opt-in; Pure-V Jacobi runs only when flag is omitted.',
  },
  {
    backend: 'CUDA / cuBLAS / cuDNN (RTX 3060 local)',
    flags: '-d cuda (+ VTL_USE_CUDA=1)',
    maturity: 'experimental',
    maturityLabel: 'Experimental · HW Unverified',
    verificationStatus: 'Hardware-unverified locally (NVML 620.85 mismatch); skipped on hosted CI',
    fallbackContract: 'Explicit error when device/op unavailable; never fakes GPU execution on CPU.',
  },
  {
    backend: 'Vulkan Compute',
    flags: '-d vulkan (+ VTL_USE_VULKAN=1)',
    maturity: 'experimental',
    maturityLabel: 'Experimental · HW Unverified',
    verificationStatus: 'Hardware-unverified locally (vkEnumeratePhysicalDevices failed); CI Mesa checks',
    fallbackContract: 'Explicit error when Vulkan device is unavailable.',
  },
  {
    backend: 'OpenCL / VCL',
    flags: '-d vcl / -d vsl_vcl_dlopencl',
    maturity: 'experimental',
    maturityLabel: 'Experimental · HW Unverified',
    verificationStatus: 'Hardware-unverified locally (clinfo absent); CI PoCL smoke (limited ops)',
    fallbackContract: 'Explicit error on missing OpenCL device or unimplemented VTL tensor ops.',
  },
  {
    backend: 'ROCm / Metal / WebGPU',
    flags: 'Planned (ADR-002)',
    maturity: 'planned',
    maturityLabel: 'Planned',
    verificationStatus: 'Hardware-unverified / not yet implemented',
    fallbackContract: 'Not advertised as active; downstream apps use Vulkan/MoltenVK where supported.',
  },
];

export const ADR_SUMMARIES: AdrSummary[] = [
  {
    id: 'ADR-001',
    title: 'Ecosystem DAG & Module Boundaries',
    status: 'Accepted',
    scope: 'All 11 Repos',
    summary:
      'Enforces an acyclic dependency DAG from V 0.5.3 stdlib with zero circular imports and zero duplicate compute engines; VPQC stays strictly isolated while llama.v composes VTL & VSL.',
  },
  {
    id: 'ADR-002',
    title: 'Compute Acceleration, Maturity Tiers & Fallback',
    status: 'Accepted',
    scope: 'VSL · VTL · Accelerators',
    summary:
      'Publishes explicit maturity tiers, marks unverified local CUDA/Vulkan/OpenCL paths honestly as hardware-unverified, and forbids silent CPU fallback.',
  },
  {
    id: 'ADR-003',
    title: 'VQL Quantum Simulation & QEC Architecture',
    status: 'Accepted',
    scope: 'VQL v0.3.0',
    summary:
      'Locks Pure-V zero-dependency simulation, canonical little-endian (q0 = LSB) qubit ordering, fused StateVector, bit-packed Clifford, Pauli-Frame QEC, and OOM guards.',
  },
  {
    id: 'ADR-004',
    title: 'VPQC Cryptographic Isolation & NIST PQC Compliance',
    status: 'Accepted',
    scope: 'VPQC',
    summary:
      'Enforces dependencies: [] minimal-TCB isolation (libcrypto_count=0), zero-alloc stack SHAKE/NTT + CT Barrett, Pure-V FIPS 203/204/205, and dudect timing checks.',
  },
  {
    id: 'ADR-005',
    title: 'Governance, Issue-First PRs & Repository Standards',
    status: 'Accepted',
    scope: 'Org-Wide',
    summary:
      'Establishes VSL/VTL as the minimum engineering/visual floor across all 11 repos: DangerJS issue linking, main-branch-governance, audit_public_docs, and transparent SVG/PNG logos.',
  },
  {
    id: 'ADR-006',
    title: 'LangChainV Migration & AI Engineering Vertical Slice',
    status: 'Accepted',
    scope: 'LangChainV v0.2.0',
    summary:
      'Migrates ulises_jeremias.langchainv to flat langchainv namespace, adds capability-gated llama.v adapter, streaming, structured JSON repair, stateful agents, RRF RAG, MCP/A2A/OTel, evals & prompt-guard.',
  },
  {
    id: 'ADR-007',
    title: 'VDL DataFrames & VSciML Scientific AI',
    status: 'Accepted',
    scope: 'VDL · VSciML v0.1.0',
    summary:
      'Defines typed columnar Series[T]/Arrow IPC/Parquet subset in VDL (bridging vlib/x/dataframe, VSL & VTL) and PINNs/Neural ODEs/FNO/DeepONet/SINDy/UQ in VSciML atop VSL+VTL.',
  },
  {
    id: 'ADR-008',
    title: 'Studio, Science MCP & VSim Safety Boundaries',
    status: 'Accepted',
    scope: 'Studio · Science MCP · VSim',
    summary:
      'Mandates zero unrestricted public web native execution in Studio, zero default arbitrary shell/code exec in Science MCP (built on vlib/mcp), and simulation-only SafetyInterlock default in VSim.',
  },
  {
    id: 'ADR-009',
    title: 'VPQC Standards Audit Remediation & Expert Review Gate',
    status: 'Accepted',
    scope: 'VPQC v0.4.0 -> v1.0.0',
    summary:
      'Sets RFC 9180 DHKEM(X25519) as default HPKE, isolates draft/custom PQ-HPKE, hybrid & envelope APIs behind allow_experimental_unaudited: true, and blocks v1.0.0 until external expert review.',
  },
];

export const INSTALL_METHODS: InstallMethod[] = [
  {
    id: 'git',
    label: 'Git / VPM URL',
    title: 'Install Any Vlang Science Module from GitHub',
    code: `# Core numerical & tensor stack
v install --git https://github.com/vlang-science/vsl
v install --git https://github.com/vlang-science/vtl

# Quantum, isolated PQC & AI engineering
v install --git https://github.com/vlang-science/vql
v install --git https://github.com/vlang-science/vpqc
v install --git https://github.com/vlang-science/langchainv

# Data, SciML, Studio, Science MCP & VSim
v install --git https://github.com/vlang-science/vdl
v install --git https://github.com/vlang-science/vsciml
v install --git https://github.com/vlang-science/vsim
v install --git https://github.com/vlang-science/studio
v install --git https://github.com/vlang-science/science-mcp

# Native LLM & multimodal inference
git clone https://github.com/vlang-science/llama.v && cd llama.v
v install --locked && v -prod -o llama-v .`,
    note: 'For science-mcp, V identifiers cannot contain hyphens: ensure `ln -sfn ~/.vmodules/science-mcp ~/.vmodules/science_mcp` so `import science_mcp.*` resolves cleanly.',
  },
  {
    id: 'vpm',
    label: 'VPM (Registry)',
    title: 'Install Core VSL & VTL via VPM',
    code: `# Install VSL for numerical & scientific computing
v install vsl

# Install VTL (automatically resolves VSL dependency)
v install vtl`,
    note: 'Installs directly into ~/.vmodules/ with zero external C dependencies required for the default pure-V path.',
  },
  {
    id: 'cva',
    label: 'create-vlang-app',
    title: 'Scaffold a Starter Project',
    code: `# Install the create-vlang-app CLI (once)
curl -fsSL \\
  https://create-awesome-vlang-app.vercel.app/install.sh | sh

# Scaffold a VSL or VTL starter project
create-vlang-app my-vsl-app --template vsl-starter
create-vlang-app my-vtl-app --template vtl-starter`,
    note: 'Generates a runnable project pinned to vlang-science/vsl and vlang-science/vtl v0.2.0-beta.7 with tests and optional addons.',
  },
  {
    id: 'vpkg',
    label: 'vpkg',
    title: 'Install via vpkg',
    code: `vpkg get https://github.com/vlang-science/vsl
vpkg get https://github.com/vlang-science/vtl`,
    note: 'Alternative package installation for workflows using vpkg manifests.',
  },
];

export const ECOSYSTEM_PRINCIPLES = [
  {
    eyebrow: 'Portable Core',
    title: 'Pure-V & V 0.5.3 (d339825c96) Stdlib First',
    description:
      'Every module targets V 0.5.3 (d339825c96) and shares vlib/simd (x86-64 SSE/AVX + ARM64 NEON), sync.parallel_for, sync.with_task_group, vlib/mcp, vlib/x/verify, vlib/x/secret, vlib/x/sketches, vlib/intern, and vlib/quick.',
  },
  {
    eyebrow: 'Safety & Isolation',
    title: 'Explicit Boundaries & Hard Gates',
    description:
      'VPQC keeps dependencies: [] (libcrypto_count=0) with an expert-audit gate; Studio forbids public native execution; Science MCP forbids default arbitrary exec; VSim locks simulation-only.',
  },
  {
    eyebrow: 'Measured Truth',
    title: 'Honest Maturity & -prod Benchmarks',
    description:
      'Every speed claim comes from pinned single-core Ryzen 9 5900X -prod runs with warm-up outside loops, while unverified local GPU hardware is explicitly disclosed.',
  },
];

export const ROADMAP_PROJECTS: RoadmapProject[] = [
  {
    number: '#1',
    title: 'Vlang ML Roadmap',
    focus: 'End-to-end ML & GPU readiness',
    scope:
      'Autograd coverage, NN layers and optimizers, INT8 quantization, CUDA/Vulkan compute kernels, datasets, and ML benchmarks across VSL and VTL.',
    url: 'https://github.com/orgs/vlang-science/projects/1',
  },
  {
    number: '#2',
    title: 'VSL Scientific Computing & Numerics',
    focus: 'Numerical & accelerator foundation',
    scope:
      'BLAS/LAPACK, sparse iterative & direct solvers, special functions, ODEs, quadrature, stats, plotting, and cross-platform CI.',
    url: 'https://github.com/orgs/vlang-science/projects/2',
  },
  {
    number: '#3',
    title: 'VTL Core, NumPy Parity & Tooling',
    focus: 'Tensor semantics & developer DX',
    scope:
      'Core tensor operations, Array API & NumPy parity, NPY/NPZ & Safetensors I/O, GGUF inference bridge, device naming, and developer workflows.',
    url: 'https://github.com/orgs/vlang-science/projects/3',
  },
  {
    number: '#4',
    title: 'VQL Quantum Computing & QEC',
    focus: 'Pure-V circuits, simulators & QEC',
    scope:
      'Quantum circuits, OOM-guarded simulators, QIS metrics, algorithms, circuit-level noise channels, OpenQASM 3.0 control flow, and QEC decoders.',
    url: 'https://github.com/orgs/vlang-science/projects/4',
  },
  {
    number: '#5',
    title: 'VPQC Post-Quantum Cryptography & Security',
    focus: 'Isolated NIST PQC & review gate',
    scope:
      'Strictly isolated Pure-V FIPS 203/204/205, RFC 9180 DHKEM, gated experimental PQ constructions, NIST IR 8547 migration, and external audit gate.',
    url: 'https://github.com/orgs/vlang-science/projects/5',
  },
  {
    number: '#6',
    title: 'LangChainV & AI Engineering',
    focus: 'v0.2.0 migration, RAG, MCP & safety',
    scope:
      'Namespace migration to langchainv, structured outputs, SSE streaming, stateful agents, hybrid RRF RAG, MCP/A2A/OTel, evals, prompt-guard & llama.v adapter.',
    url: 'https://github.com/orgs/vlang-science/projects/6',
  },
  {
    number: '#7',
    title: 'VDL & VSciML Scientific AI',
    focus: 'DataFrames, Arrow/Parquet & SciML',
    scope:
      'Typed columnar Series/DataFrames, Arrow IPC, Parquet subset, lazy query engine (VDL) plus PINNs, Neural ODEs, FNO/DeepONet, SINDy & UQ (VSciML).',
    url: 'https://github.com/orgs/vlang-science/projects/7',
  },
  {
    number: '#8',
    title: 'Studio, Science MCP & VSim',
    focus: 'Sandboxed UX, MCP tools & robotics',
    scope:
      'Hard-sandboxed Studio notebooks & WCAG 2.2 AA viz, bounded vlib/mcp Science MCP tools & skills, and simulation-first VSim physics, control & RL.',
    url: 'https://github.com/orgs/vlang-science/projects/8',
  },
  {
    number: '#9',
    title: 'llama.v & Native AI Inference',
    focus: 'GGUF v2/v3 LLMs, multimodal & 5 backends',
    scope:
      'Llama, Qwen2/3/3.5/VL/ASR, Gemma 1–4, Phi-3, BitNet & LFM2 across CPU, Vulkan, CUDA, Metal & OpenCL with grammars, speculative decoding & LoRA.',
    url: 'https://github.com/orgs/vlang-science/projects/9',
  },
];

export const GOVERNANCE_RULES = [
  {
    title: 'Issue-First Pull Requests',
    detail:
      'Every PR across Vlang Science links an active GitHub issue (Closes #n / Refs #n), enforced by DangerJS with automatic closure of unlinked PRs.',
  },
  {
    title: 'Public API Docs & Standards Gate',
    detail:
      'Every module enforces audit_public_docs.py (missing_public_docs=0), V fmt/check-md checks, and org-wide standards verification via check_repo_standards.py.',
  },
  {
    title: 'Hard Security & Sandbox Defaults',
    detail:
      'VPQC enforces dependencies: [] and expert-review gating; Studio, Science MCP, and VSim enforce sandboxed, bounded, and simulation-only defaults.',
  },
];

export const ECOSYSTEM_BENCHMARKS: EcosystemBenchmarkItem[] = [
  {
    category: 'numerics',
    product: 'VSL',
    productHref: '/vsl/#benchmarks',
    workload: 'BLIS AVX2+FMA dgemm (512 x 512 f64)',
    measured: '3.930 ms · 68.30 GFLOP/s',
    comparator: '~89% of single-core AVX2+FMA peak',
    notes: 'Pure-V BLIS microkernel (vsl#846), single-core pinned Ryzen 9 5900X.',
  },
  {
    category: 'numerics',
    product: 'VSL',
    productHref: '/vsl/#benchmarks',
    workload: 'Blocked dgesv Linear Solve (512 x 512 f64)',
    measured: '4.941 ms',
    comparator: '2.78x vs NumPy 2.5.5 (13.726 ms) · 3.24x vs GSL 2.9 (16.018 ms)',
    notes: 'Pure-V blocked LU solver; NumPy links Arch reference cblas/lapack 3.12.0.',
  },
  {
    category: 'numerics',
    product: 'VSL',
    productHref: '/vsl/#benchmarks',
    workload: 'Sparse CSR SpMV (100k-row 2D Laplacian)',
    measured: '0.220 ms',
    comparator: '1.26x faster than C GSL 2.9 (0.278 ms)',
    notes: 'Zero-alloc CSR matrix-vector multiply.',
  },
  {
    category: 'numerics',
    product: 'VTL',
    productHref: '/vtl/#benchmarks',
    workload: 'la.matmul[f32] (512 x 512)',
    measured: '1.984 ms · 135.32 GFLOP/s',
    comparator: 'Single-core AVX2 SGEMM hardware throughput',
    notes: 'Autograd Variable.matmul[f32] 1024x1024 hits 129.88 GFLOP/s fwd (vtl#1057).',
  },
  {
    category: 'numerics',
    product: 'VTL',
    productHref: '/vtl/#benchmarks',
    workload: 'Tiled Causal SDPA f32 ([1,8,256,64])',
    measured: '4.652 ms',
    comparator: '1.46x vs GCC 16 -O3 C (6.810 ms) · 4.95x vs NumPy (23.041 ms)',
    notes: 'Online softmax + GQA tiled causal attention (vtl#1057).',
  },
  {
    category: 'quantum-crypto',
    product: 'VQL',
    productHref: '/vql/#benchmarks',
    workload: 'Fused StateVector (4L RY+RZ+CX, n=14)',
    measured: '0.548 ms',
    comparator: '20.86x vs NumPy (11.442 ms) · 32.2x vs v0.2.0 · 1.38x of C11',
    notes: 'Zero-alloc Pure-V kernel; n=16 hits 2.393 ms (1.23x of C11).',
  },
  {
    category: 'quantum-crypto',
    product: 'VQL',
    productHref: '/vql/#benchmarks',
    workload: '64-Shot Pauli-Frame Surface QEC (10k shots, d=7)',
    measured: '10.214 ms',
    comparator: '3.63B shot-gates/s (3,625.26 M shot-gates/s)',
    notes: '97 qubits, 3,703 ops/shot; StabilizerTableau GHZ 500q = 2.694 ms.',
  },
  {
    category: 'quantum-crypto',
    product: 'VPQC',
    productHref: '/vpqc/#benchmarks',
    workload: 'Pure-V ML-KEM-512 (KeyGen+Encaps+Decaps)',
    measured: '65.6 µs/op',
    comparator: 'Beats OpenSSL 4.1.1 (69.5 µs/op) · 1.71x vs v0.2.0',
    notes: 'Zero-alloc stack SHAKE/NTT + CT Barrett, libcrypto_count=0.',
  },
  {
    category: 'quantum-crypto',
    product: 'VPQC',
    productHref: '/vpqc/#benchmarks',
    workload: 'Pure-V ML-DSA-65 / ML-DSA-87 Verify',
    measured: '41.6 µs / 62.2 µs',
    comparator: '1.23x / 1.43x faster than OpenSSL 4.1.1 (51.2 µs / 89.1 µs)',
    notes: 'Pre-audit beta; v1.0.0 production gate requires independent expert review.',
  },
  {
    category: 'ai-data',
    product: 'LangChainV',
    productHref: '/langchainv/#benchmarks',
    workload: 'Hybrid RRF Retrieval (200 queries x 500 chunks)',
    measured: '31.304 ms (6,389 q/s)',
    comparator: 'BM25 + dense cosine + RRF top-5 offline deterministic',
    notes: 'Zero external dependencies; single-core pinned -prod.',
  },
  {
    category: 'ai-data',
    product: 'LangChainV',
    productHref: '/langchainv/#benchmarks',
    workload: 'Prompt Guard + Redaction / Structured JSON Repair',
    measured: '129,165.6 ops/s · 441,306.3 ops/s',
    comparator: '2k injection+redaction scans (15.484 ms) · 1k JSON repairs (2.266 ms)',
    notes: 'Deterministic indirect-injection defense & JSON-Schema validation loop.',
  },
  {
    category: 'ai-data',
    product: 'VDL',
    productHref: '/vdl/#benchmarks',
    workload: 'Lazy Filter + GroupBy / Arrow IPC / Parquet Zstd (100k rows)',
    measured: '11.699 ms / 11.565 ms / 28.508 ms',
    comparator: 'Parquet Zstd+RLE (351 KB) is 6.8x smaller than Arrow IPC (2.39 MB)',
    notes: 'CSV scan + type inference (100k rows): 119.250 ms; Vector top-10 (10k x 64): 1.532 ms.',
  },
  {
    category: 'sciml-sim',
    product: 'VSciML',
    productHref: '/vsciml/#benchmarks',
    workload: 'Neural ODE RK45 / Laplace UQ / Poisson-1D PINN',
    measured: '0.0053 ms/solve · 0.0089 ms/fit · 94.461 ms (200 ep)',
    comparator: '378x faster than Python RK4 loop · 5.3x faster than NumPy UQ',
    notes: 'Poisson-1D PINN reaches rel_l2 = 0.004170; SINDy recovers 7 exact Lorenz terms in 0.9839 ms.',
  },
  {
    category: 'sciml-sim',
    product: 'Studio',
    productHref: '/studio/#benchmarks',
    workload: '64-Cell Reactive DAG Topo Sort / WCAG SVG Plot',
    measured: '0.0172 ms (58,055 ops/s) · 0.0209 ms (47,950 ops/s)',
    comparator: 'Full .vnb.json decode + SandboxPolicy + cycle check: 0.3526 ms (2,836 ops/s)',
    notes: 'All executions strictly bounded inside SandboxPolicy (allow_shell=false).',
  },
  {
    category: 'sciml-sim',
    product: 'VSim',
    productHref: '/vsim/#benchmarks',
    workload: 'CartPole RK4 Single Env / BatchEnv (n=64, vtl.Tensor)',
    measured: '1,386,411 steps/s · 604,683 env-steps/s',
    comparator: '17.09x vs NumPy 2.5.5 (81,130 steps/s) · 0.57x BatchEnv vs NumPy',
    notes: 'BatchEnv SIMD optimization noted honestly as future improvement target.',
  },
];

export const SECURITY_AUDIT_ITEMS: SecurityAuditItem[] = [
  {
    surface: 'VPQC Standardized Core (mlkem, mldsa, slhdsa, hpke DHKEM-X25519)',
    href: '/vpqc/#audit',
    standardOrAdr: 'ADR-004 · ADR-009 · NIST FIPS 203/204/205 · RFC 9180',
    status: 'gated',
    statusLabel: 'KAT-Verified · Pre-Audit Gate',
    defaultContract: 'dependencies: [], libcrypto_count=0, CSPRNG-only production APIs',
    detail:
      'v0.4.0 sets RFC 9180 Appendix A.1.1 DHKEM(X25519, HKDF-SHA256) as default HPKE and verifies all 12/12 FIPS 205 SLH-DSA sets against OpenSSL 4.1.1. v1.0.0 production certification remains BLOCKED until independent external cryptographic & CT/side-channel review signs off.',
  },
  {
    surface: 'VPQC Draft & Custom Constructions (PQ-HPKE, hybrid, envelope)',
    href: '/vpqc/#audit',
    standardOrAdr: 'ADR-009 · draft-ietf-hpke-pq / X-Wing / custom VPQC v1',
    status: 'blocked',
    statusLabel: 'Disabled by Default (Opt-In)',
    defaultContract: 'Rejected unless allow_experimental_unaudited: true is explicitly passed',
    detail:
      'Audited in v0.4.0: PQ-HPKE uses X-Wing ct_T || pk_T binding; custom vpqc-*-v1 combiners and VPQC v1 KEM-DEM envelopes are isolated from production defaults and require explicit opt-in.',
  },
  {
    surface: 'Vlang Science Studio (studio.core, studio.viz, studio.server)',
    href: '/studio/#sandbox',
    standardOrAdr: 'ADR-008 · SandboxPolicy · WCAG 2.2 AA',
    status: 'verified',
    statusLabel: 'Sandboxed · No Public Exec',
    defaultContract: 'allow_shell=false, allow_network=false, allow_arbitrary_codegen=false',
    detail:
      'Never exposes unrestricted native V compilation or os.execute on a public web server. Local server binds to 127.0.0.1 with Origin/CSRF checks; public portal embeds use zero-execution static .vnb.json + WCAG 2.2 AA SVGs with zero access to VPQC secrets.',
  },
  {
    surface: 'Science MCP v0.2.0 (science_mcp.server, tools, ui, skills)',
    href: '/science-mcp/#safety',
    standardOrAdr: 'ADR-008 · vlib/mcp (2025-11-25 & 2026-07-28)',
    status: 'verified',
    statusLabel: '32 Bounded Tools · 10 MCP Apps',
    defaultContract: 'Zero run_shell, eval_v_code, or arbitrary execution tools registered',
    detail:
      'Exposes 32 strictly schema-validated, bounded tools across all 10 domains + Studio, 10 embedded WCAG 2.2 AA MCP Apps (ui://vlang-science/*), async vlib/mcp Tasks, Server Card, 8 agent skills, and Origin DNS-rebinding defense on Streamable HTTP.',
  },
  {
    surface: 'VSim Physical AI & Robotics (vsim.safety)',
    href: '/vsim/#safety',
    standardOrAdr: 'ADR-008 · vlib/x/verify · DeploymentMode.simulation_only',
    status: 'verified',
    statusLabel: 'Formally Proven Sim-Only Default',
    defaultContract: 'SafetyInterlock blocks HardwareSink without flag + SHA-256 certificate',
    detail:
      'Strictly simulation-only by default, backed by vlib/x/verify formal safety-gate proofs. Requires BOTH compile-time -d vsim_allow_hardware_actuation AND a verified non-tampered simulation envelope ValidationCertificate; never auto-deploys unverified controllers.',
  },
  {
    surface: 'LangChainV AI Security (security/prompt_guard.v)',
    href: '/langchainv/#security',
    standardOrAdr: 'ADR-006 · vlib/x/secret · OWASP Agentic Defenses',
    status: 'verified',
    statusLabel: 'Bounded & Redacted',
    defaultContract: 'vlib/x/secret redaction, untrusted-content nonce delimiters, prompt-injection scan',
    detail:
      'Isolates retrieved RAG chunks in nonce-tagged untrusted delimiters, sanitizes tool arguments against path traversal, wraps credentials in vlib/x/secret for automatic log/OTel redaction, and tests transports offline with vlib/x/httpreplay.',
  },
];

export const PARITY_OVERVIEW_ROWS: ParityOverviewRow[] = [
  {
    product: 'VSL (v0.2.0-beta.7)',
    href: '/vsl/',
    peerTargets: 'SciPy / GSL 2.9 / scikit-learn',
    maturity: 'beta',
    maturityLabel: 'beta',
    verifiedScope: 'BLIS AVX2+FMA dgemm, blocked dgesv, SparseLU/CG/GMRES, RK45, L-BFGS, STFT/ISTFT, GBDT/ExtraTrees, exact decimal',
    honestCaveat: 'CUDA/Vulkan/OpenCL hardware-unverified locally; liblapacke tested in Ubuntu/macOS CI',
  },
  {
    product: 'VTL (v0.2.0-beta.7)',
    href: '/vtl/',
    peerTargets: 'NumPy / PyTorch / Burn / Safetensors',
    maturity: 'beta',
    maturityLabel: 'beta',
    verifiedScope: 'Strided Tensor[T], f32 SGEMM autograd, vjp/grad, Conv2D, Tiled Causal SDPA + KVCache, RoPE/SwiGLU, GGUF Q4_0/Q8_0, Safetensors',
    honestCaveat: 'No f16/bf16 compute dtype yet; CUDA/Vulkan hardware-unverified locally',
  },
  {
    product: 'LangChainV (v0.2.0)',
    href: '/langchainv/',
    peerTargets: 'LangChainGo / PydanticAI / Rig',
    maturity: 'alpha',
    maturityLabel: 'alpha · v0.2.0',
    verifiedScope: '16+ providers, llama.v adapter, SSE streaming, structured JSON repair, StatefulExecutor, RRF RAG, MCP/A2A/OTel, evals, prompt-guard',
    honestCaveat: 'Live cloud providers tested via offline injectable mock transports unless keys supplied',
  },
  {
    product: 'VQL (v0.3.0)',
    href: '/vql/',
    peerTargets: 'Qiskit / Stim / PennyLane / QuTiP',
    maturity: 'alpha',
    maturityLabel: 'alpha · v0.3.0',
    verifiedScope: 'Fused StateVector, 500q StabilizerTableau, 64-shot Pauli-Frame QEC + DEM, Union-Find, noise channels, OpenQASM 3.0 control flow, Adjoint Diff, Lindblad RK4',
    honestCaveat: 'Pure-V CPU only (optional -d vql_vsl stats bridge); no GPU tensor-network backend yet',
  },
  {
    product: 'VPQC (v0.4.0)',
    href: '/vpqc/',
    peerTargets: 'OpenSSL 4.1.1 / liboqs / Go crypto/mlkem',
    maturity: 'pre-audit-gate',
    maturityLabel: 'alpha · pre-audit gate',
    verifiedScope: 'Pure-V FIPS 203/204/205 (12/12 SLH-DSA), RFC 9180 DHKEM(X25519) default, dudect Welch t-test, X.509/PEM/CSR NIST IR 8547 auditor',
    honestCaveat: 'v1.0.0 blocked on external expert audit; PQ-HPKE/hybrid/envelope opt-in only; mldsa inner heap wipe Gate B open',
  },
  {
    product: 'VDL (v0.1.0)',
    href: '/vdl/',
    peerTargets: 'Polars / Pandas / PyArrow',
    maturity: 'vertical-slice',
    maturityLabel: 'v0.1.0 slice',
    verifiedScope: 'Typed Series[T] + LSB null bitmaps, DataFrame joins/groupby, CSV/JSONL, Arrow IPC, Parquet Zstd/Snappy/RLE subset, lazy pushdown, VectorTable',
    honestCaveat: 'Early vertical slice; Parquet covers flat REQUIRED/OPTIONAL boolean/i64/f64/utf8 subset',
  },
  {
    product: 'VSciML (v0.1.0)',
    href: '/vsciml/',
    peerTargets: 'Julia SciML / DeepXDE / Modulus',
    maturity: 'vertical-slice',
    maturityLabel: 'v0.1.0 slice',
    verifiedScope: 'Poisson/Heat-1D PINNs, continuous adjoint Neural ODEs, FNO-1D (vsl.fft), DeepONet, SINDy STLSQ, Laplace/Ensemble UQ',
    honestCaveat: 'Early vertical slice focused on 1D/ODE/small-grid analytical & classical solver baselines',
  },
  {
    product: 'Studio (v0.3.0)',
    href: '/studio/',
    peerTargets: 'Marimo / Observable / Jupyter',
    maturity: 'alpha',
    maturityLabel: 'v0.3.0 · Vulpi v0.25.0+',
    verifiedScope: '6-tab WCAG 2.2 AA Vulpi desktop workbench, Visual Node-Flow Pipeline Canvas (10 domain templates), 36 bounded kernels across 10 domains, parallel DAG (sync.with_task_group), CRDT buffers (datatypes.crdt.TextCRDT), bidirectional .ipynb, Witty terminal (@vulpi-apps/plugin-terminal), SQLite run tracker (plugin-sql), in-process science-mcp v0.2.0',
    honestCaveat: 'Executes registered bounded kernels only (zero unrestricted public native execution); private VPQC keys never exported',
  },
  {
    product: 'Science MCP (v0.2.0)',
    href: '/science-mcp/',
    peerTargets: 'Official MCP Python/TS SDKs',
    maturity: 'alpha',
    maturityLabel: 'v0.2.0 · MCP Apps',
    verifiedScope: 'vlib/mcp (2025-11-25 & 2026-07-28), 32 bounded typed tools across all 10 domains + Studio, 10 embedded WCAG 2.2 AA MCP Apps (ui://vlang-science/*), Tasks + Server Card, 8 agent skills, standalone cmd/science-mcp CLI, Origin DNS-rebinding defense',
    honestCaveat: 'Requires science_mcp symlink when cloned as science-mcp; zero arbitrary exec default',
  },
  {
    product: 'VSim (v0.1.0)',
    href: '/vsim/',
    peerTargets: 'MuJoCo / Gymnasium / Drake',
    maturity: 'vertical-slice',
    maturityLabel: 'v0.1.0 slice',
    verifiedScope: 'CartPole, DoublePendulum, 2-link arm, DifferentialDrive, PID/LQR/MPC, Gymnasium Env + BatchEnv, REINFORCE/Q-learning, SafetyInterlock',
    honestCaveat: 'Early vertical slice; simulation-only default; BatchEnv SIMD optimization still trailing NumPy',
  },
  {
    product: 'llama.v (v0.1.0)',
    href: '/llama.v/',
    peerTargets: 'llama.cpp v1.1.1 / Ollama / Candle',
    maturity: 'alpha',
    maturityLabel: 'v0.1.0 · MIT',
    verifiedScope: '36 GGUF layouts, Llama/Qwen2-3.5/VL/ASR, Gemma 1–4, Phi-3, BitNet, LFM2, GBNF/JSON Schema, 6 speculative modes, LoRA/aLoRA, CPU/Vulkan/Metal/OpenCL/CUDA',
    honestCaveat: 'CUDA built in Windows CI (NVIDIA HW check pending); Linux/Windows GPU OpenCL checks pending; parity tracked in docs/engine-parity.md',
  },
];
