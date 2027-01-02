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

export type MaturityTier = 'stable' | 'beta' | 'alpha' | 'pre-audit-gate' | 'vertical-slice';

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

export interface HomepageBenchmarkHighlight {
  product: string;
  cssSlug: 'vsl' | 'vtl' | 'vdl' | 'vql' | 'vpqc' | 'llamav';
  prRef: string;
  headline: string;
  workload: string;
  metrics: string[];
  href: string;
}

export interface EcosystemReleaseRow {
  id: ProductId;
  name: string;
  cssSlug: EcosystemProduct['cssSlug'];
  version: string;
  releaseUrl: string;
  sitePath: string;
  distribution: string;
  highlights: string;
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
  { label: 'Fluid Lab', href: '/simulations/', matchPrefix: '/simulations/' },
  { label: 'Architecture', href: '/architecture/', matchPrefix: '/architecture/' },
  { label: 'GitHub', href: ECOSYSTEM.githubOrgUrl, external: true },
];

export const DISTRIBUTION_REPOS = {
  homebrewTapUrl: 'https://github.com/vlang-science/homebrew-tap',
  aurRepoUrl: 'https://github.com/vlang-science/aur-package',
  aurStudioUrl: 'https://aur.archlinux.org/packages/vlang-science-studio-bin',
  aurLlamaVUrl: 'https://aur.archlinux.org/packages/llama-v-bin',
  aurScienceMcpUrl: 'https://aur.archlinux.org/packages/science-mcp-bin',
} as const;

export const MORE_PRODUCT_LINKS: NavItem[] = [
  { label: 'Fluid Lab: Pure-V WASM CFD', href: '/simulations/', matchPrefix: '/simulations/' },
  { label: 'llama.v: Native GGUF Inference', href: '/llama.v/', matchPrefix: '/llama.v/' },
  { label: 'VDL: DataFrames & Arrow', href: '/vdl/', matchPrefix: '/vdl/' },
  { label: 'VSciML: PINNs & Neural ODEs', href: '/vsciml/', matchPrefix: '/vsciml/' },
  { label: 'Studio: Sandboxed Notebooks', href: '/studio/', matchPrefix: '/studio/' },
  { label: 'Science MCP: Typed Agent Tools', href: '/science-mcp/', matchPrefix: '/science-mcp/' },
  { label: 'VSim: Physics, Control & RL', href: '/vsim/', matchPrefix: '/vsim/' },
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
    version: 'v0.2.1',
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
    releasesUrl: 'https://github.com/vlang-science/vsl/releases/tag/v0.2.1',
    benchmarksUrl: 'https://github.com/vlang-science/vsl/tree/main/benchmarks',
    installCmd: 'v install vsl',
    installGitCmd: 'v install --git https://github.com/vlang-science/vsl',
    highlights: [
      'Recursive AVX2 dgesv beats NumPy 2.5.5 OpenBLAS (1.38x-1.55x) & BLIS AVX2+FMA dgemm hits 67.26 GFLOP/s',
      'Fused sparse CG (1.68x-1.97x vs GSL 2.9), CSR SpMV (1.57x vs GSL 2.9), solve_rk45_into (1.30x vs GSL 2.9)',
      'MT sgemm_f32 (1.005 ms, 1.94x 2-thread scaling, SciPy OpenBLAS parity) + explicit CUDA, Vulkan & VCL',
    ],
  },
  vtl: {
    id: 'vtl',
    name: 'VTL',
    fullName: 'The V Tensor Library',
    version: 'v0.2.1',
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
    releasesUrl: 'https://github.com/vlang-science/vtl/releases/tag/v0.2.1',
    benchmarksUrl: 'https://github.com/vlang-science/vtl/tree/main/benchmarks',
    installCmd: 'v install vtl',
    installGitCmd: 'v install --git https://github.com/vlang-science/vtl',
    highlights: [
      '135.32 GFLOP/s f32 matmul, SIMD RMSNorm (0.066 ms, 15.80 GB/s, 2.42x vs NumPy, 1.06x vs C) & autograd',
      'BLAS GEMM MultiHeadAttentionLayer CPU forward/backward (~2,000x-3,100x speedup) & Tiled Causal SDPA (4.652 ms, 1.46x vs C)',
      'SIMD Softmax (0.122 ms, 3.26x vs NumPy, 4.23x vs C), Safetensors (1.25 GB/s), GGUF Q4_0/Q8_0 KV-cache & CSR sparse tensors',
    ],
  },
};

export const STAGED_PROJECTS: Record<'vql' | 'vpqc', StagedProjectMeta> = {
  vql: {
    id: 'vql',
    name: 'VQL',
    fullName: 'The V Quantum Library',
    version: 'v0.4.0',
    statusBadge: 'alpha · v0.4.0',
    ciStatus: 'VQL CI · V Lint · 0 Open PRs',
    tagline:
      'Pure-V quantum circuits, OpenQASM 3.0 control flow, zero-alloc fused StateVector, bit-packed u64 StabilizerTableau, circuit-level QEC noise channels, Pauli-Frame QEC + DEM, Union-Find decoder, Adjoint Diff, and Lindblad RK4.',
    summary:
      'Zero-dependency Pure-V quantum computing (v0.4.0): canonical little-endian (q0 = LSB) circuits, DAG transpiler, zero-alloc fused StateVector, bit-packed u64 Clifford tableau, circuit-level QEC noise, Union-Find decoder, Adjoint Diff, Lindblad RK4, and gated -d vql_vsl bridge.',
    logo: '/assets/brand/vql-logo.svg',
    logoAlt: 'VQL Bloch sphere quantum vector logo',
    accentColor: '#0369A1',
    sitePath: '/vql/',
    repoUrl: 'https://github.com/vlang-science/vql',
    releasesUrl: 'https://github.com/vlang-science/vql/releases/tag/v0.4.0',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/4',
    installGitCmd: 'v install --git https://github.com/vlang-science/vql',
    apiNote: 'Browse /vql/api/ or run `v doc -m vql` locally',
    dependencies: 'dependencies: [] (Pure-V core; optional -d vql_vsl adapter)',
    highlights: [
      'Interleaved AVX2 StateVector (n=16: 1.496 ms, 31.98x vs NumPy, 1.30x faster than C11; n=14: 0.334 ms, 1.21x vs C11)',
      'Circuit-level QEC noise channels, 64-shot Pauli-Frame QEC (3.63B shot-gates/s @ d=7) + Union-Find decoder',
      'Bounded OpenQASM 3.0 control flow, Adjoint Diff (45.21x vs parameter-shift) & gated -d vql_vsl stats bridge',
    ],
  },
  vpqc: {
    id: 'vpqc',
    name: 'VPQC',
    fullName: 'The V Post-Quantum Cryptography Library',
    version: 'v0.5.1',
    statusBadge: 'alpha · pre-audit gate',
    ciStatus: 'VPQC CI · Isolation · KATs Verified',
    tagline:
      'Pure-V NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), all 12/12 FIPS 205 (SLH-DSA) sets, RFC 9180 Appendix A.1.1 verified DHKEM(X25519) HPKE default, gated experimental PQ-HPKE/hybrid/envelope, and mandatory expert-review gate before v1.0.0.',
    summary:
      'Minimal-TCB post-quantum cryptography (v0.5.1, dependencies: [], libcrypto_count=0): KAT-verified FIPS 203/204/205 primitives, byte-for-byte vlib/x/crypto interop, and RFC 9180 DHKEM(X25519, HKDF-SHA256) HPKE default, with draft/custom PQ-HPKE, hybrid, and envelope APIs strictly gated behind allow_experimental_unaudited: true until independent external cryptographic review signs off for v1.0.0.',
    logo: '/assets/brand/vpqc-logo.svg',
    logoAlt: 'VPQC cryptographic shield and lattice vector logo',
    accentColor: '#B45309',
    sitePath: '/vpqc/',
    repoUrl: 'https://github.com/vlang-science/vpqc',
    releasesUrl: 'https://github.com/vlang-science/vpqc/releases/tag/v0.5.1',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/5',
    installGitCmd: 'v install --git https://github.com/vlang-science/vpqc',
    apiNote: 'Browse /vpqc/api/ or run `v doc -m vpqc` locally',
    dependencies: 'dependencies: [] (ZERO dependency on VSL, VTL, or VQL)',
    highlights: [
      '100% pure V (LIBCRYPTO_COUNT=0, Valgrind ctgrind verified): beats OpenSSL 4.1.1 on 9/9 ML-KEM (1.17x-1.59x)',
      'Beats OpenSSL 4.1.1 on 3/3 ML-DSA keygen (1.09x-1.18x), 3/3 verify (1.91x-2.97x), ML-DSA-87 sign (1.16x) & 3/3 SLH-DSA-SHAKE-128f',
      '4.76x-5.69x speedup on SLH-DSA-SHA2-128f & 1.74x-2.12x on X25519MLKEM768; v1.0.0 blocked on external audit',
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
    version: 'v0.2.1',
    maturityTier: 'stable',
    maturityLabel: 'stable · v0.2.1',
    tagline:
      'Pure-V BLIS AVX2+FMA BLAS, blocked LAPACK, zero-alloc SparseLU/CG/GMRES, PocketFFT, RK45, STFT, classical ML, and vsl.compute.',
    summary:
      'Foundational scientific computing library with zero mandatory C dependencies, runtime CPUID dispatch, and explicit opt-in CBLAS/LAPACKE/CUDA/Vulkan/OpenCL.',
    logo: '/assets/brand/vsl-logo.svg',
    logoAlt: 'VSL atomic orbital vector logo',
    sitePath: '/vsl/',
    apiPath: '/vsl/api/',
    repoUrl: 'https://github.com/vlang-science/vsl',
    releasesUrl: 'https://github.com/vlang-science/vsl/releases/tag/v0.2.1',
    projectNumber: '#2',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/2',
    dependencies: 'dependencies: []',
    installCmd: 'v install --git https://github.com/vlang-science/vsl',
    highlights: [
      'Recursive AVX2 dgesv (0.049/0.296/1.963 ms, 1.38x-1.55x vs NumPy OpenBLAS) & BLIS dgemm (67.26 GFLOP/s)',
      'Fused CG (1.68x-1.97x vs GSL 2.9), CSR SpMV (0.1765 ms, 1.57x vs GSL 2.9) & solve_rk45_into (0.0261 ms, 1.30x vs GSL 2.9)',
      'MT sgemm_f32 (1.005 ms, best 0.999 ms, 1.94x 2-thread scaling, SciPy OpenBLAS parity)',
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
    version: 'v0.2.1',
    maturityTier: 'stable',
    maturityLabel: 'stable · v0.2.1',
    tagline:
      'Strided Tensor[T], reverse-mode & functional autograd, Tiled Causal SDPA + KVCache, RoPE/SwiGLU, and GGUF Q4_0/Q8_0 inference.',
    summary:
      'Deep learning and N-D array engine built lockstep on VSL, powering native inference adapters and downstream SciML and robotics stacks.',
    logo: '/assets/brand/vtl-logo.svg',
    logoAlt: 'VTL isometric tensor cube vector logo',
    sitePath: '/vtl/',
    apiPath: '/vtl/api/',
    repoUrl: 'https://github.com/vlang-science/vtl',
    releasesUrl: 'https://github.com/vlang-science/vtl/releases/tag/v0.2.1',
    projectNumber: '#1 / #3',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/1',
    dependencies: "['vsl@v0.2.1']",
    installCmd: 'v install --git https://github.com/vlang-science/vtl',
    highlights: [
      '135.32 GFLOP/s f32 matmul, SIMD RMSNorm (0.066 ms, 15.80 GB/s, 2.42x vs NumPy, 1.06x vs C)',
      'BLAS GEMM MultiHeadAttentionLayer (~2,000x-3,100x speedup), SIMD Softmax (3.26x vs NumPy) & Tiled Causal SDPA (1.46x vs C)',
      'GGUF v2/v3 metadata reader, Q4_0/Q8_0 KV-cache bridge & Safetensors (1.25 GB/s)',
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
    version: 'v0.3.0',
    maturityTier: 'alpha',
    maturityLabel: 'alpha · v0.3.0',
    tagline:
      'Migrated to vlang-science/langchainv: provider-neutral LLMs, llama.v adapter, SSE streaming, structured JSON repair, stateful agents, RRF hybrid RAG, MCP/A2A/OTel, evals & prompt-guard.',
    summary:
      'Zero-mandatory-dependency Pure-V AI engineering framework with bounded HTTP transports, offline test fakes, prompt-injection delimiters, and path-traversal guards.',
    logo: '/assets/brand/langchainv-logo.svg',
    logoAlt: 'LangChainV agent orchestration DAG and chain logo',
    sitePath: '/langchainv/',
    apiPath: '/langchainv/api/',
    repoUrl: 'https://github.com/vlang-science/langchainv',
    releasesUrl: 'https://github.com/vlang-science/langchainv/releases/tag/v0.3.0',
    projectNumber: '#6',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/6',
    dependencies: 'dependencies: [] (optional llama.v & MCP bridges)',
    installCmd: 'v install --git https://github.com/vlang-science/langchainv',
    highlights: [
      'Canonical flat namespace langchainv (v0.3.0) on V 0.5.3 (d339825c96)',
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
    version: 'v0.4.0',
    maturityTier: 'alpha',
    maturityLabel: 'alpha · v0.4.0',
    tagline:
      'Interleaved AVX2 StateVector (31.98x-53.38x vs NumPy, 1.05x-1.30x faster than C11 at n=12-16), 500q StabilizerTableau, 64-shot Pauli-Frame QEC, OpenQASM 3.0 & Adjoint Diff.',
    summary:
      'Pure-V quantum computing stack with checked i64 OOM admission controls, little-endian ordering, Union-Find QEC decoders, Lindblad RK4, and gated -d vql_vsl stats adapter.',
    logo: '/assets/brand/vql-logo.svg',
    logoAlt: 'VQL Bloch sphere quantum vector logo',
    sitePath: '/vql/',
    apiPath: '/vql/api/',
    repoUrl: 'https://github.com/vlang-science/vql',
    releasesUrl: 'https://github.com/vlang-science/vql/releases/tag/v0.4.0',
    projectNumber: '#4',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/4',
    dependencies: 'dependencies: [] (optional -d vql_vsl)',
    installCmd: 'v install --git https://github.com/vlang-science/vql',
    highlights: [
      'StateVector 4L RY+RZ+CX: n=8 0.007 ms (53.38x vs NumPy), n=12 0.080 ms (1.05x vs C11), n=14 0.334 ms (1.21x vs C11), n=16 1.496 ms (1.30x vs C11)',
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
    version: 'v0.5.1',
    maturityTier: 'pre-audit-gate',
    maturityLabel: 'alpha · v0.5.1 (pre-audit gate)',
    tagline:
      'Isolated Pure-V FIPS 203/204/205 & RFC 9180 DHKEM(X25519) HPKE default; experimental PQ-HPKE/hybrid/envelope opt-in gated; v1.0.0 blocked on expert review.',
    summary:
      'Minimal-TCB post-quantum cryptography with dependencies: [], LIBCRYPTO_COUNT=0, and Valgrind ctgrind verification, beating OpenSSL 4.1.1 on 9/9 ML-KEM, 3/3 ML-DSA keygen/verify, ML-DSA-87 sign, and 3/3 SLH-DSA-SHAKE-128f ops.',
    logo: '/assets/brand/vpqc-logo.svg',
    logoAlt: 'VPQC cryptographic shield and lattice vector logo',
    sitePath: '/vpqc/',
    apiPath: '/vpqc/api/',
    repoUrl: 'https://github.com/vlang-science/vpqc',
    releasesUrl: 'https://github.com/vlang-science/vpqc/releases/tag/v0.5.1',
    projectNumber: '#5',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/5',
    dependencies: 'dependencies: [] (strict TCB isolation)',
    installCmd: 'v install --git https://github.com/vlang-science/vpqc',
    highlights: [
      'Beats OpenSSL 4.1.1 on 9/9 ML-KEM (1.17x-1.59x), 3/3 ML-DSA keygen (1.09x-1.18x) & verify (1.91x-2.97x), ML-DSA-87 sign (1.16x)',
      'Beats OpenSSL 4.1.1 on 3/3 SLH-DSA-SHAKE-128f (1.36x-1.54x); 4.76x-5.69x speedup on SLH-DSA-SHA2-128f & 1.74x-2.12x on X25519MLKEM768',
      '100% pure V, LIBCRYPTO_COUNT=0, Valgrind ctgrind verified; v1.0.0 gate requires external expert audit',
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
    version: 'v0.3.1',
    maturityTier: 'alpha',
    maturityLabel: 'alpha · v0.3.1',
    tagline:
      'Typed columnar Series & DataFrames with LSB-first null bitmaps, Arrow IPC, Parquet subset (Zstd/Snappy/RLE), lazy predicate pushdown, and RAG vector tables.',
    summary:
      'Typed analytics and AI-data engine bridging vlib/x/dataframe, vsl.la.Matrix[f64], and optional -d vdl_vtl tensors without duplicating V stdlib CSV/JSON/compression codecs.',
    logo: '/assets/brand/vdl-logo.svg',
    logoAlt: 'VDL columnar DataFrame and Arrow stream logo',
    sitePath: '/vdl/',
    apiPath: '/vdl/api/',
    repoUrl: 'https://github.com/vlang-science/vdl',
    releasesUrl: 'https://github.com/vlang-science/vdl/releases/tag/v0.3.1',
    projectNumber: '#7',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/7',
    dependencies: "['vsl@v0.2.0-beta.7'] (optional -d vdl_vtl)",
    installCmd: 'v install --git https://github.com/vlang-science/vdl',
    highlights: [
      'CSV scan + type inference (100k rows): 8.129 ms (14.7x speedup, 8.9x vs Python csv, 10.7x vs vlib/x/dataframe)',
      'Lazy filter + group_by (100k rows): 0.462 ms (25.3x speedup, 2.6x faster than NumPy)',
      'Vector Cosine Top-10 (10k x 64): 0.100 ms (15.3x speedup, 3.6x-7.4x faster than NumPy BLAS) + Arrow/Parquet Zstd',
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
    version: 'v0.1.2',
    maturityTier: 'vertical-slice',
    maturityLabel: 'v0.1.2 vertical slice',
    tagline:
      'PINNs, continuous adjoint Neural ODEs, FNO-1D spectral operators, DeepONet, SINDy sparse discovery, and Laplace/Ensemble UQ atop VSL & VTL.',
    summary:
      'Physics-informed and scientific ML suite composing vsl.ode/vsl.fft/vsl.la and vtl.autograd/vtl.nn with zero duplicate compute engines and analytical L2 baseline checks.',
    logo: '/assets/brand/vsciml-logo.svg',
    logoAlt: 'VSciML phase-space portal and PINN wavefront logo',
    sitePath: '/vsciml/',
    apiPath: '/vsciml/api/',
    repoUrl: 'https://github.com/vlang-science/vsciml',
    releasesUrl: 'https://github.com/vlang-science/vsciml/releases/tag/v0.1.2',
    projectNumber: '#7',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/7',
    dependencies: "['vsl@v0.2.0-beta.7', 'vtl@v0.2.0-beta.7']",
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
    version: 'v0.3.1',
    maturityTier: 'alpha',
    maturityLabel: 'v0.3.1 · Homebrew & AUR',
    tagline:
      'Six-tab WCAG 2.2 AA workbench powered by Vulpi v0.25.0+ with a Visual Node-Flow Pipeline Canvas (10 domain templates), 36 bounded kernels across all 10 domains, parallel DAG execution, CRDT buffers, bidirectional .ipynb codec, native Witty 0.0.17 (libwitty-vt) terminal, SQLite run tracker, and in-process science-mcp v0.2.0.',
    summary:
      'Hard-sandboxed scientific workbench across all 10 Vlang Science domains packaged in a compact native Vulpi v0.25.0+ desktop app (zero Electron overhead), installable via Homebrew, Arch AUR, and signed installers.',
    logo: '/assets/brand/studio-logo.svg',
    logoAlt: 'Vlang Science Studio reactive notebook and plot logo',
    sitePath: '/studio/',
    repoUrl: 'https://github.com/vlang-science/studio',
    releasesUrl: 'https://github.com/vlang-science/studio/releases/tag/v0.3.1',
    projectNumber: '#8',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/8',
    dependencies: "['vsl', 'vtl', 'vql', 'vdl', 'vpqc', 'vsciml', 'vsim', 'science_mcp', 'vulpi@v0.25.0+']",
    installCmd: 'brew install --cask vlang-science/tap/vlang-science-studio',
    highlights: [
      '6-tab WCAG 2.2 AA Vulpi v0.25.0+ desktop app with Visual Node-Flow Pipeline Canvas (10 curated 1-click templates) & 36 bounded kernels',
      'Install via Homebrew Tap, Arch AUR (vlang-science-studio-bin), or direct .dmg/.deb/.AppImage/setup.exe + CycloneDX SBOM',
      'Embedded native Witty 0.0.17 (libwitty-vt) terminal (@vulpi-apps/plugin-terminal), SQLite Experiment & Run Tracker (plugin-sql) & in-process science-mcp v0.2.0',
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
    maturityLabel: 'v0.2.0 · Homebrew & AUR',
    tagline:
      'Native V 0.5.3 vlib/mcp server (2025-11-25 & 2026-07-28) with 32 bounded typed tools across all 10 domains + Studio, 10 embedded WCAG 2.2 AA MCP Apps (ui://vlang-science/*), Tasks, Server Card, 8 agent skills, and standalone cmd/science-mcp CLI.',
    summary:
      'Standards-compliant MCP server (v.mod name: science_mcp) with stdio + Origin-validated Streamable HTTP, async vlib/mcp Tasks, Server Card discovery, 10 embedded MCP App UIs, path-traversal guards, and zero arbitrary shell/code execution by default.',
    logo: '/assets/brand/science-mcp-logo.svg',
    logoAlt: 'Science MCP octagonal protocol frame and ports logo',
    sitePath: '/science-mcp/',
    repoUrl: 'https://github.com/vlang-science/science-mcp',
    releasesUrl: 'https://github.com/vlang-science/science-mcp/releases/tag/v0.2.0',
    projectNumber: '#8',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/8',
    dependencies: "['vsl', 'vtl', 'vql', 'vdl', 'vpqc', 'vsciml', 'vsim', 'langchainv']",
    installCmd: 'brew install vlang-science/tap/science-mcp',
    highlights: [
      '32 bounded typed tools spanning all 10 Vlang Science domains + Studio with standalone cmd/science-mcp CLI',
      'Install via Homebrew (vlang-science/tap/science-mcp), Arch AUR (science-mcp-bin), or linux-x86_64/macos-arm64 tarballs',
      '10 embedded WCAG 2.2 AA MCP Apps (ui://vlang-science/*), vlib/mcp Tasks + Server Card & zero run_shell / eval_v_code default',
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
    version: 'v0.2.1',
    maturityTier: 'vertical-slice',
    maturityLabel: 'v0.2.1 vertical slice',
    tagline:
      'Rigid-body RK4/symplectic dynamics with portable vlib/simd + sync.parallel_for, PID/LQR/MPC controllers, Gymnasium Env & vtl.Tensor BatchEnv RL, and vlib/x/verify formally proven simulation-only SafetyInterlock.',
    summary:
      'High-rate Pure-V physics and control suite (1.38M steps/s CartPole RK4, 17.09x vs NumPy) with vlib/x/verify formal safety-gate proofs preventing unverified controller deployment.',
    logo: '/assets/brand/vsim-logo.svg',
    logoAlt: 'VSim closed-loop control ring and 2-link robotic arm logo',
    sitePath: '/vsim/',
    apiPath: '/vsim/api/',
    repoUrl: 'https://github.com/vlang-science/vsim',
    releasesUrl: 'https://github.com/vlang-science/vsim/releases/tag/v0.2.1',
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
    version: 'v0.2.2',
    maturityTier: 'alpha',
    maturityLabel: 'v0.2.2 · Homebrew & AUR',
    tagline:
      '1:1 llama.cpp drop-in CLI, OpenAI + native HTTP server, and llama-bench in Pure V: 12,214.5 tok/s CPU generation (1.92x vs llama.cpp), 60,425 t/s batched prefill GEMM (12.63x vs prior baseline), 1.12 ms warm prefix KV cache TTFT, and 7 native prebuilt release targets.',
    summary:
      'MIT-licensed native GGUF inference engine, drop-in CLI, OpenAI HTTP server, and llama-bench built on VTL & VSL with 36 validated GGUF tensor layouts, Batched Prefill GEMM, direct INT8 Q8_K kernels (up to 7.44x), Online FlashAttention GQA, and Homebrew/AUR packages.',
    logo: '/assets/brand/llama-v-logo.svg',
    logoAlt: 'llama.v crimson inference flame and geometric vector logo',
    sitePath: '/llama.v/',
    repoUrl: 'https://github.com/vlang-science/llama.v',
    releasesUrl: 'https://github.com/vlang-science/llama.v/releases/tag/v0.2.2',
    projectNumber: '#9',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/9',
    dependencies: "['vtl@v0.2.0-beta.6'] (vsl.blas + vsl.vulkan)",
    installCmd: 'brew install vlang-science/tap/llama-v',
    highlights: [
      '12,214.5 tok/s CPU generation (1.92x vs llama.cpp 6,370 tok/s) & 6.06 ms load+prompt (37.8x vs llama.cpp 229 ms)',
      'v0.2.0: pp32 60,425 t/s (12.63x vs prior baseline), warm prefix KV cache TTFT 1.12 ms (47.6x vs prior cold baseline), INT8 Q5_K 7.44x / Q4_K 3.60x',
      '1:1 llama-cli/server/bench/embedding/tokenize dispatch + Homebrew, AUR (llama-v-bin) & 7 prebuilt release targets',
    ],
    safetyBadge: '1.92x vs llama.cpp · 7 Targets',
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
    id: 'homebrew',
    label: 'Homebrew Tap',
    title: 'Install Packaged Apps via vlang-science/homebrew-tap',
    code: `# Vlang Science Studio v0.3.1 (macOS Cask / Linux Formula)
brew install --cask vlang-science/tap/vlang-science-studio
brew install vlang-science/tap/vlang-science-studio

# llama.v v0.2.2 & Science MCP v0.2.0 (macOS & Linux)
brew install vlang-science/tap/llama-v
brew install vlang-science/tap/science-mcp`,
    note: 'Backed by github.com/vlang-science/homebrew-tap with SHA256-verified release archives.',
  },
  {
    id: 'aur',
    label: 'Arch AUR',
    title: 'Install Prebuilt Binary Packages on Arch Linux',
    code: `yay -S vlang-science-studio-bin
yay -S llama-v-bin
yay -S science-mcp-bin`,
    note: 'Maintained in github.com/vlang-science/aur-package for yay, paru, or makepkg.',
  },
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
    note: 'Generates a runnable project pinned to vlang-science/vsl and vlang-science/vtl v0.2.1 with tests and optional addons.',
  },
];

export const ECOSYSTEM_RELEASES: EcosystemReleaseRow[] = [
  {
    id: 'studio',
    name: 'Studio',
    cssSlug: 'studio',
    version: 'v0.3.1',
    releaseUrl: 'https://github.com/vlang-science/studio/releases/tag/v0.3.1',
    sitePath: '/studio/',
    distribution: 'Homebrew Cask/Formula · Arch AUR · .dmg / .deb / .AppImage / .tar.gz / setup.exe + SBOM',
    highlights: '6-tab Vulpi v0.25.0+ workbench, Visual Node-Flow Canvas, 36 bounded kernels, Witty 0.0.17 (libwitty-vt) terminal, SQLite tracker & embedded science-mcp',
  },
  {
    id: 'llama.v',
    name: 'llama.v',
    cssSlug: 'llamav',
    version: 'v0.2.2',
    releaseUrl: 'https://github.com/vlang-science/llama.v/releases/tag/v0.2.2',
    sitePath: '/llama.v/',
    distribution: 'Homebrew Tap · Arch AUR (llama-v-bin) · 7 prebuilt tarballs (CPU/Vulkan/OpenCL/Metal/CUDA)',
    highlights: '1:1 llama.cpp CLI/server/bench, engine.TokenArena (vlib/arena), 12,214.5 tok/s CPU (1.92x), 60,425 t/s pp32 prefill (12.63x), 1.12 ms warm prefix KV cache',
  },
  {
    id: 'science-mcp',
    name: 'Science MCP',
    cssSlug: 'mcp',
    version: 'v0.2.0',
    releaseUrl: 'https://github.com/vlang-science/science-mcp/releases/tag/v0.2.0',
    sitePath: '/science-mcp/',
    distribution: 'Homebrew Tap · Arch AUR (science-mcp-bin) · linux-x86_64 & macos-arm64 tarballs',
    highlights: '32 bounded typed tools across 10 domains + Studio, 10 embedded WCAG 2.2 AA ui:// MCP Apps, Tasks & Server Card',
  },
  {
    id: 'vsl',
    name: 'VSL',
    cssSlug: 'vsl',
    version: 'v0.2.1',
    releaseUrl: 'https://github.com/vlang-science/vsl/releases/tag/v0.2.1',
    sitePath: '/vsl/',
    distribution: 'VPM (`v install vsl`) · GitHub Release',
    highlights: 'Recursive AVX2 dgesv (1.38x-1.55x vs NumPy OpenBLAS), BLIS dgemm (67.26 GFLOP/s), util.ArenaWorkspace (vlib/arena), vlib/math/decimal interop & MT sgemm_f32',
  },
  {
    id: 'vtl',
    name: 'VTL',
    cssSlug: 'vtl',
    version: 'v0.2.1',
    releaseUrl: 'https://github.com/vlang-science/vtl/releases/tag/v0.2.1',
    sitePath: '/vtl/',
    distribution: 'VPM (`v install vtl`) · GitHub Release',
    highlights: 'Paired with vsl@v0.2.1, autograd.StepArena (vlib/arena), BLAS GEMM MultiHeadAttentionLayer, 135.32 GFLOP/s f32 matmul & GGUF bridge',
  },
  {
    id: 'vdl',
    name: 'VDL',
    cssSlug: 'vdl',
    version: 'v0.3.1',
    releaseUrl: 'https://github.com/vlang-science/vdl/releases/tag/v0.3.1',
    sitePath: '/vdl/',
    distribution: 'GitHub VPM URL · GitHub Release',
    highlights: 'Typed columnar Series/DataFrames, lazy.QueryScratch (vlib/arena), 8.129 ms 100k CSV scan (14.7x), 0.462 ms lazy GroupBy (25.3x), Arrow IPC & Parquet Zstd',
  },
  {
    id: 'vql',
    name: 'VQL',
    cssSlug: 'vql',
    version: 'v0.4.0',
    releaseUrl: 'https://github.com/vlang-science/vql/releases/tag/v0.4.0',
    sitePath: '/vql/',
    distribution: 'GitHub VPM URL · GitHub Release',
    highlights: 'Interleaved AVX2 StateVector (1.30x faster than C11 at n=16), 3.63B shot-gates/s Pauli-Frame QEC & OpenQASM 3.0 flow',
  },
  {
    id: 'vpqc',
    name: 'VPQC',
    cssSlug: 'vpqc',
    version: 'v0.5.1',
    releaseUrl: 'https://github.com/vlang-science/vpqc/releases/tag/v0.5.1',
    sitePath: '/vpqc/',
    distribution: 'GitHub VPM URL · GitHub Release (Pre-Audit Gate)',
    highlights: '100% pure V (LIBCRYPTO_COUNT=0, ctgrind verified): vlib/x/crypto/{mldsa,hpke} byte-for-byte interop, beats OpenSSL 4.1.1 on 9/9 ML-KEM & 3/3 ML-DSA keygen/verify',
  },
  {
    id: 'langchainv',
    name: 'LangChainV',
    cssSlug: 'lcv',
    version: 'v0.3.0',
    releaseUrl: 'https://github.com/vlang-science/langchainv/releases/tag/v0.3.0',
    sitePath: '/langchainv/',
    distribution: 'GitHub VPM URL · GitHub Release',
    highlights: 'Provider-neutral LLMs, llama.v adapter, 6,389 q/s hybrid RRF RAG, stateful agents, MCP/A2A/OTel & prompt-guard',
  },
  {
    id: 'vsciml',
    name: 'VSciML',
    cssSlug: 'vsciml',
    version: 'v0.1.2',
    releaseUrl: 'https://github.com/vlang-science/vsciml/releases/tag/v0.1.2',
    sitePath: '/vsciml/',
    distribution: 'GitHub VPM URL · GitHub Release',
    highlights: '1D Poisson/Heat PINNs, continuous adjoint Neural ODEs (378x vs Python), FNO-1D, DeepONet, SINDy & Laplace UQ',
  },
  {
    id: 'vsim',
    name: 'VSim',
    cssSlug: 'vsim',
    version: 'v0.2.1',
    releaseUrl: 'https://github.com/vlang-science/vsim/releases/tag/v0.2.1',
    sitePath: '/vsim/',
    distribution: 'GitHub VPM URL · GitHub Release',
    highlights: '1.38M steps/s CartPole RK4 (17.09x vs NumPy), rl.RolloutScratch (vlib/arena), PID/LQR/MPC controllers, Gymnasium RL & vlib/x/verify safety proofs',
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
      'Llama, Qwen2/3/3.5/VL/ASR, Gemma 1-4, Phi-3, BitNet & LFM2 across CPU, Vulkan, CUDA, Metal & OpenCL with grammars, speculative decoding & LoRA.',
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

export const HOMEPAGE_BENCHMARK_HIGHLIGHTS: HomepageBenchmarkHighlight[] = [
  {
    product: 'llama.v',
    cssSlug: 'llamav',
    prRef: 'llama.v v0.2.0',
    headline: '1.92x vs llama.cpp · 60,425 t/s Prefill · 1.12 ms Warm TTFT',
    workload: 'Native GGUF LLM Engine, Batched Prefill GEMM & Shared Prefix KV Cache',
    metrics: [
      'CPU generation (stories260K.gguf, greedy --temp 0, 512-token SHA256 parity): 12,214.5 tok/s (1.92x faster than llama.cpp 6,370 tok/s) & 6.06 ms load+prompt (37.8x vs 229 ms)',
      'Batched Prefill GEMM (llama-bench): pp32 60,425 t/s (12.63x), pp64 45,945 t/s (9.78x), pp128 29,309 t/s (7.35x), pp256 25,392 t/s (6.79x vs prior main baseline)',
      'Multi-turn shared prefix KV cache: warm TTFT 1.12 ms (47.6x vs prior cold baseline; 13.29x single-version warm vs cold on 397 tokens) & direct INT8 Q5_K 7.44x / Q4_K 3.60x',
    ],
    href: '/llama.v/#benchmarks',
  },
  {
    product: 'VSL',
    cssSlug: 'vsl',
    prRef: 'vsl#930 · vsl#918',
    headline: '5.37x vs NumPy (Pure V) · 1.97x vs GSL 2.9',
    workload: 'Pure-V Kernels (No CBLAS), Dense LU, Sparse CG & RK45 ODE',
    metrics: [
      'Pure-V zero-alloc kernels vs NumPy 2.6.0 (vsl#930): dot_100k 0.0119 ms (5.37x), matvec_512 0.0421 ms (3.91x), stats_100k 0.0641 ms (3.39x), axpy_100k 0.0158 ms (1.90x)',
      'dgesv (128 / 256 / 512): 0.049 / 0.296 / 1.963 ms (1.55x / 1.38x / 1.43x faster than NumPy 2.5.5 OpenBLAS, up to 3.88x vs prior VSL)',
      'CG tol=1e-8 (10k / 100k): 5.319 / 184.706 ms (1.68x-1.97x vs GSL 2.9); solve_rk45_into: 0.0261 ms (1.30x vs GSL 2.9 rkf45)',
    ],
    href: '/vsl/#benchmarks',
  },
  {
    product: 'VTL',
    cssSlug: 'vtl',
    prRef: 'vtl#1098 · vtl#1090',
    headline: '4.02x dot · 1.65x matmul · 4.23x Softmax vs C',
    workload: 'Contiguous Tensors, Autograd & vlib/simd Kernels',
    metrics: [
      'Zero-copy f64 tensors vs NumPy 2.6.0 (vtl#1098): dot_100k 0.0158 ms (4.02x), matmul_256 1.473 ms (1.65x vs OpenBLAS), XOR MLP 86.3 us/step',
      'RMSNorm ([1, 8, 256, 64] f32): 0.066 ms (15.80 GB/s, 2.42x faster than NumPy, 1.06x faster than C -O3 -march=native)',
      'Softmax (dim=-1): 0.122 ms (8.57 GB/s, 3.26x faster than NumPy, 4.23x faster than C -O3 -march=native)',
    ],
    href: '/vtl/#benchmarks',
  },
  {
    product: 'VDL',
    cssSlug: 'vdl',
    prRef: 'vdl#44 · vdl#40',
    headline: '0.276 ms 250k Aggs · 14.7x-25.3x vs Python',
    workload: 'Columnar DataFrames (250k / 100k Rows), Filter & Vector Top-10',
    metrics: [
      '250k-row columnar kernels (vdl#44): mean+min+max 0.276 ms, SIMD filter_gt_f64 3.87 ms, rolling_mean(16) 2.47 ms, filter+groupby 4.60 ms',
      'CSV scan + type inference (100k rows): 8.129 ms (14.7x speedup, 8.9x faster than Python csv, 10.7x faster than vlib/x/dataframe)',
      'Lazy filter + group_by (100k rows): 0.462 ms (25.3x speedup, 2.6x vs NumPy); Vector Cosine Top-10: 0.100 ms (15.3x speedup)',
    ],
    href: '/vdl/#benchmarks',
  },
  {
    product: 'VQL',
    cssSlug: 'vql',
    prRef: 'vql#29 (ac17e38c)',
    headline: '53.38x vs NumPy · 1.30x Faster Than C11 AVX2',
    workload: 'Interleaved AVX2 StateVector (4-Layer RY+RZ+CX)',
    metrics: [
      'n=8: 0.007 ms (53.38x faster than NumPy); n=12: 0.080 ms (32.69x vs NumPy, 1.05x faster than C11)',
      'n=14: 0.334 ms (33.60x vs NumPy, 1.21x faster than C11)',
      'n=16: 1.496 ms (31.98x vs NumPy, 1.30x faster than C11 -O3 -march=native -mavx2 -mfma)',
    ],
    href: '/vql/#benchmarks',
  },
  {
    product: 'VPQC',
    cssSlug: 'vpqc',
    prRef: 'vpqc#42 (d5502b84)',
    headline: 'Beats OpenSSL 4.1.1 (100% Pure V, LIBCRYPTO_COUNT=0)',
    workload: 'ML-KEM, ML-DSA, SLH-DSA & Hybrid (Valgrind ctgrind verified)',
    metrics: [
      'Beats OpenSSL 4.1.1 across 9/9 ML-KEM-512/768/1024 ops (1.17x-1.59x faster), 3/3 ML-DSA keygen (1.09x-1.18x), 3/3 ML-DSA verify (1.91x-2.97x), ML-DSA-87 sign (1.16x), and 3/3 SLH-DSA-SHAKE-128f ops (1.36x-1.54x)',
      '4.76x-5.69x speedup on Pure-V SLH-DSA-SHA2-128f and 1.74x-2.12x speedup on X25519MLKEM768',
      '100% pure V (dependencies: [], LIBCRYPTO_COUNT=0); v1.0.0 production certification remains gated on external audit',
    ],
    href: '/vpqc/#benchmarks',
  },
];

export const ECOSYSTEM_BENCHMARKS: EcosystemBenchmarkItem[] = [
  {
    category: 'numerics',
    product: 'VSL',
    productHref: '/vsl/#benchmarks',
    workload: 'Recursive AVX2 dgesv (128 / 256 / 512 f64)',
    measured: '0.049 / 0.296 / 1.963 ms',
    comparator: '1.55x / 1.38x / 1.43x faster than NumPy 2.5.5 OpenBLAS · up to 3.88x vs prior VSL',
    notes: 'Row-major AVX2+FMA LU + stride padding (vsl#918, c8372407), single-core taskset -c 0.',
  },
  {
    category: 'numerics',
    product: 'VSL',
    productHref: '/vsl/#benchmarks',
    workload: 'Sparse CG (tol=1e-8, 10k / 100k) & CSR SpMV (100k)',
    measured: '5.319 / 184.706 ms · 0.1765 ms',
    comparator: 'CG: 1.68x-1.97x faster than GSL 2.9 · SpMV: 1.57x faster than GSL 2.9',
    notes: 'Fused AVX2+FMA sparse CG and 4-way unrolled CSR matvec_into (vsl#918, c8372407).',
  },
  {
    category: 'numerics',
    product: 'VSL',
    productHref: '/vsl/#benchmarks',
    workload: 'ODE solve_rk45_into (Lotka-Volterra) & MT sgemm_f32 (512x512, VJOBS=2)',
    measured: '0.0261 ms · 1.005 ms (best 0.999 ms)',
    comparator: 'RK45: 1.30x vs GSL 2.9 rkf45 (3.22x vs prior VSL) · sgemm_f32: 1.94x 2-thread scaling, parity with SciPy 1.18.1 OpenBLAS (0.987 ms)',
    notes: 'Zero per-step RHS allocations in solve_rk45_into; persistent worker pool in sgemm_f32 (vsl#918).',
  },
  {
    category: 'numerics',
    product: 'VSL',
    productHref: '/vsl/#benchmarks',
    workload: 'BLIS AVX2+FMA dgemm (512 x 512 f64)',
    measured: '3.991 ms · 67.26 GFLOP/s',
    comparator: 'Parity with NumPy OpenBLAS wheel (4.035 ms) · ~89% of single-core FMA peak',
    notes: 'Pure-V BLIS microkernel (vsl#846 / vsl#865), single-core pinned Ryzen 9 5900X.',
  },
  {
    category: 'numerics',
    product: 'VTL',
    productHref: '/vtl/#benchmarks',
    workload: 'SIMD RMSNorm & Softmax (dim=-1) f32 ([1, 8, 256, 64])',
    measured: '0.066 ms (15.80 GB/s) · 0.122 ms (8.57 GB/s)',
    comparator: 'RMSNorm: 2.42x vs NumPy, 1.06x vs C -O3 -march=native · Softmax: 3.26x vs NumPy, 4.23x vs C -O3 -march=native',
    notes: 'Pure-V vlib/simd F32x8 kernels with uninitialized float outputs (vtl#1090, 381a2630).',
  },
  {
    category: 'numerics',
    product: 'VTL',
    productHref: '/vtl/#benchmarks',
    workload: 'la.matmul[f32] (512x512) & Tiled Causal SDPA ([1, 8, 256, 64])',
    measured: '1.984 ms (135.32 GFLOP/s) · 4.652 ms',
    comparator: 'SDPA: 1.46x vs GCC 16 -O3 C (6.810 ms) · 4.95x vs NumPy (23.041 ms)',
    notes: 'Autograd Variable.matmul[f32] 1024x1024 hits 129.88 GFLOP/s fwd (vtl#1057).',
  },
  {
    category: 'quantum-crypto',
    product: 'VQL',
    productHref: '/vql/#benchmarks',
    workload: 'StateVector 4L RY+RZ+CX (n = 8 / 12 / 14 / 16)',
    measured: '0.007 / 0.080 / 0.334 / 1.496 ms',
    comparator: '53.38x / 32.69x / 33.60x / 31.98x vs NumPy · 1.05x (n=12), 1.21x (n=14), 1.30x (n=16) faster than C11',
    notes: 'Interleaved simd.F64x4 1q+CX fusion + L1 cache blocking vs C11 -O3 -march=native -mavx2 -mfma (vql#29, ac17e38c).',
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
    workload: 'Pure-V ML-KEM-512 / 768 / 1024 (all 9/9 ops)',
    measured: '13.4-18.8 / 19.5-27.1 / 28.1-36.8 us',
    comparator: 'Beats OpenSSL 4.1.1 across 9/9 ML-KEM-512/768/1024 ops (1.17x-1.59x faster)',
    notes: '100% pure V, LIBCRYPTO_COUNT=0, Valgrind ctgrind verified (vpqc#42, d5502b84).',
  },
  {
    category: 'quantum-crypto',
    product: 'VPQC',
    productHref: '/vpqc/#benchmarks',
    workload: 'Pure-V ML-DSA-44 / 65 / 87 (keygen, verify, 87 sign)',
    measured: 'verify 16.2 / 21.2 / 29.9 us · keygen 36.5 / 69.9 / 91.2 us',
    comparator: 'Beats OpenSSL 4.1.1 on 3/3 keygen (1.09x-1.18x), 3/3 verify (1.91x-2.97x) & ML-DSA-87 sign (1.16x)',
    notes: 'Self-contained zero-alloc pure-V FIPS 204 engine, LIBCRYPTO_COUNT=0, ctgrind verified (vpqc#42).',
  },
  {
    category: 'quantum-crypto',
    product: 'VPQC',
    productHref: '/vpqc/#benchmarks',
    workload: 'Pure-V SLH-DSA-SHAKE-128f / SHA2-128f & X25519MLKEM768',
    measured: 'SHAKE-128f: 1.36x-1.54x vs OpenSSL · SHA2-128f: 4.76x-5.69x speedup',
    comparator: 'Beats OpenSSL 4.1.1 on 3/3 SLH-DSA-SHAKE-128f ops · 1.74x-2.12x speedup on X25519MLKEM768',
    notes: '100% pure V, LIBCRYPTO_COUNT=0; v1.0.0 production gate requires independent external review (vpqc#42).',
  },
  {
    category: 'ai-data',
    product: 'llama.v',
    productHref: '/llama.v/#benchmarks',
    workload: 'CPU Generation & Cold Load+Prompt (stories260K.gguf, greedy --temp 0)',
    measured: '12,214.5 tok/s · 6.06 ms',
    comparator: '1.92x faster generation than llama.cpp (6,370 tok/s) · 37.8x faster load+prompt (229 ms)',
    notes: 'Exact 512-token SHA256 parity on Ryzen 9 5900X (-O3 -march=native), v0.2.0.',
  },
  {
    category: 'ai-data',
    product: 'llama.v',
    productHref: '/llama.v/#benchmarks',
    workload: 'Batched Prefill GEMM (pp32 / pp64 / pp128 / pp256)',
    measured: '60,425 / 45,945 / 29,309 / 25,392 t/s',
    comparator: '12.63x / 9.78x / 7.35x / 6.79x faster than prior main baseline',
    notes: 'llama-bench on stories260K.gguf + Online FlashAttention GQA + atomic ProjectionPool.',
  },
  {
    category: 'ai-data',
    product: 'llama.v',
    productHref: '/llama.v/#benchmarks',
    workload: 'Shared Prefix KV Cache TTFT & Direct INT8 Kernels',
    measured: '1.12 ms warm TTFT · 7.44x Q5_K',
    comparator: '47.6x vs prior cold baseline (13.29x warm/cold on 397 tokens) · Q4_K 3.60x, Q6_K 3.05x, Q4_0 1.51x',
    notes: 'llama-server 237/397 cached prefix tokens; 1024x1024 batch=16 f16_lut + vlib/simd Q8_K.',
  },
  {
    category: 'ai-data',
    product: 'VDL',
    productHref: '/vdl/#benchmarks',
    workload: 'CSV Scan + Type Inference (100k rows)',
    measured: '8.129 ms',
    comparator: '14.7x speedup · 8.9x faster than Python csv · 10.7x faster than vlib/x/dataframe',
    notes: 'Single-pass simd.U8x64 fast path + zero-alloc typed parser (vdl#40, 811584e3).',
  },
  {
    category: 'ai-data',
    product: 'VDL',
    productHref: '/vdl/#benchmarks',
    workload: 'Lazy Filter + group_by (100k rows) & Vector Cosine Top-10 (10k x 64)',
    measured: '0.462 ms · 0.100 ms',
    comparator: 'Filter+group_by: 25.3x speedup (2.6x vs NumPy) · Vector Top-10: 15.3x speedup (3.6x-7.4x vs NumPy BLAS)',
    notes: 'Fused streaming group tables + 4-row blocked dot top-k heap; Arrow IPC 11.565 ms, Parquet Zstd 28.508 ms (vdl#40).',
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
    category: 'sciml-sim',
    product: 'VSciML',
    productHref: '/vsciml/#benchmarks',
    workload: 'Neural ODE Adjoint VJP / RK45 / Laplace UQ / Poisson-1D PINN',
    measured: '4.43 ms adjoint · 0.0053 ms/solve · 0.0089 ms/fit',
    comparator: '46.8x adjoint VJP speedup · 378x faster than Python RK4 loop · 5.3x vs NumPy UQ',
    notes: 'Analytical VJP + zero-alloc RK4 (vsciml#14); Poisson-1D PINN rel_l2 = 0.004170 (94.461 ms).',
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
    workload: 'CartPole RK4 Single Env / 4-Wide SoA BatchEnv (64 envs x 4,000 steps)',
    measured: '12,921,829 steps/s · 13,092,773 env-steps/s',
    comparator: '11.60x faster BatchEnv than NumPy 2.6.0 (1,128,819 env-steps/s) · 113.93x vs prior VSim',
    notes: '4-wide SoA vectorized RK4 kernel (vsim#16), V 0.5.3 -prod -gc none.',
  },
  {
    category: 'sciml-sim',
    product: 'WASM Labs',
    productHref: '/simulations/#benchmarks',
    workload: 'Fluid NS / LBM D2Q9 / VSim Chaos & N-Body / VSL Radix-2 FFT',
    measured: '11.34 ms (88.2 FPS) · 8.99 ms (111.3 FPS) · 2.12 ms (472.2 FPS) · 4.09 ms (244.7 FPS)',
    comparator: '61.9-84.8 KB raw (27.7-38.5 KB gzip) · 0 host imports · 0 B alloc delta',
    notes: 'All 4 freestanding pure-V kernels compiled via -gc none -b wasm -prod with SoA pointer hoisting.',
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
    product: 'VSL (v0.2.1)',
    href: '/vsl/',
    peerTargets: 'SciPy / GSL 2.9 / scikit-learn',
    maturity: 'stable',
    maturityLabel: 'stable',
    verifiedScope: 'BLIS AVX2+FMA dgemm, blocked dgesv, SparseLU/CG/GMRES, RK45, L-BFGS, STFT/ISTFT, GBDT/ExtraTrees, exact decimal + vlib/arena workspace',
    honestCaveat: 'CUDA/Vulkan/OpenCL hardware-unverified locally; liblapacke tested in Ubuntu/macOS CI',
  },
  {
    product: 'VTL (v0.2.1)',
    href: '/vtl/',
    peerTargets: 'NumPy / PyTorch / Burn / Safetensors',
    maturity: 'stable',
    maturityLabel: 'stable',
    verifiedScope: 'Strided Tensor[T], f32 SGEMM autograd + StepArena, vjp/grad, Conv2D, Tiled Causal SDPA + KVCache, RoPE/SwiGLU, GGUF Q4_0/Q8_0, Safetensors',
    honestCaveat: 'No f16/bf16 compute dtype yet; CUDA/Vulkan hardware-unverified locally',
  },
  {
    product: 'LangChainV (v0.3.0)',
    href: '/langchainv/',
    peerTargets: 'LangChainGo / PydanticAI / Rig',
    maturity: 'alpha',
    maturityLabel: 'alpha · v0.3.0',
    verifiedScope: '16+ providers, llama.v adapter, SSE streaming, structured JSON repair, StatefulExecutor, RRF RAG, MCP/A2A/OTel, evals, prompt-guard',
    honestCaveat: 'Live cloud providers tested via offline injectable mock transports unless keys supplied',
  },
  {
    product: 'VQL (v0.4.0)',
    href: '/vql/',
    peerTargets: 'Qiskit / Stim / PennyLane / QuTiP',
    maturity: 'alpha',
    maturityLabel: 'alpha · v0.4.0',
    verifiedScope: 'Fused StateVector, 500q StabilizerTableau, 64-shot Pauli-Frame QEC + DEM, Union-Find, noise channels, OpenQASM 3.0 control flow, Adjoint Diff, Lindblad RK4',
    honestCaveat: 'Pure-V CPU only (optional -d vql_vsl stats bridge); no GPU tensor-network backend yet',
  },
  {
    product: 'VPQC (v0.5.1)',
    href: '/vpqc/',
    peerTargets: 'OpenSSL 4.1.1 / liboqs / Go crypto/mlkem',
    maturity: 'pre-audit-gate',
    maturityLabel: 'alpha · pre-audit gate',
    verifiedScope: 'Pure-V FIPS 203/204/205 (12/12 SLH-DSA), RFC 9180 DHKEM(X25519) default, vlib/x/crypto interop, dudect Welch t-test, X.509/PEM/CSR NIST IR 8547 auditor',
    honestCaveat: 'v1.0.0 blocked on external expert audit; PQ-HPKE/hybrid/envelope opt-in only; mldsa inner heap wipe Gate B open',
  },
  {
    product: 'VDL (v0.3.1)',
    href: '/vdl/',
    peerTargets: 'Polars / Pandas / PyArrow',
    maturity: 'alpha',
    maturityLabel: 'alpha · v0.3.1',
    verifiedScope: 'Typed Series[T] + LSB null bitmaps, DataFrame joins/groupby, CSV/JSONL, Arrow IPC, Parquet Zstd/Snappy/RLE subset, lazy pushdown + QueryScratch, VectorTable',
    honestCaveat: 'Parquet covers flat REQUIRED/OPTIONAL boolean/i64/f64/utf8 subset',
  },
  {
    product: 'VSciML (v0.1.2)',
    href: '/vsciml/',
    peerTargets: 'Julia SciML / DeepXDE / Modulus',
    maturity: 'vertical-slice',
    maturityLabel: 'v0.1.2 slice',
    verifiedScope: 'Poisson/Heat-1D PINNs, continuous adjoint Neural ODEs, FNO-1D (vsl.fft), DeepONet, SINDy STLSQ, Laplace/Ensemble UQ',
    honestCaveat: 'Early vertical slice focused on 1D/ODE/small-grid analytical & classical solver baselines',
  },
  {
    product: 'Studio (v0.3.1)',
    href: '/studio/',
    peerTargets: 'Marimo / Observable / Jupyter',
    maturity: 'alpha',
    maturityLabel: 'v0.3.1 · Vulpi v0.25.0+',
    verifiedScope: '6-tab WCAG 2.2 AA Vulpi desktop workbench, Visual Node-Flow Pipeline Canvas (10 domain templates), 36 bounded kernels across 10 domains, parallel DAG (sync.with_task_group), CRDT buffers (datatypes.crdt.TextCRDT), bidirectional .ipynb, Witty 0.0.17 (libwitty-vt) terminal (@vulpi-apps/plugin-terminal), SQLite run tracker (plugin-sql), in-process science-mcp v0.2.0, Homebrew & AUR packages',
    honestCaveat: 'Executes registered bounded kernels only (zero unrestricted public native execution); private VPQC keys never exported',
  },
  {
    product: 'Science MCP (v0.2.0)',
    href: '/science-mcp/',
    peerTargets: 'Official MCP Python/TS SDKs',
    maturity: 'alpha',
    maturityLabel: 'v0.2.0 · MCP Apps',
    verifiedScope: 'vlib/mcp (2025-11-25 & 2026-07-28), 32 bounded typed tools across all 10 domains + Studio, 10 embedded WCAG 2.2 AA MCP Apps (ui://vlang-science/*), Tasks + Server Card, 8 agent skills, standalone cmd/science-mcp CLI, Homebrew & AUR packages, Origin DNS-rebinding defense',
    honestCaveat: 'Requires science_mcp symlink when cloning from Git source; zero arbitrary exec default',
  },
  {
    product: 'VSim (v0.2.1)',
    href: '/vsim/',
    peerTargets: 'MuJoCo / Gymnasium / Drake',
    maturity: 'vertical-slice',
    maturityLabel: 'v0.2.1 slice',
    verifiedScope: 'CartPole, DoublePendulum, 2-link arm, DifferentialDrive, PID/LQR/MPC, Gymnasium Env + BatchEnv + RolloutScratch, REINFORCE/Q-learning, SafetyInterlock',
    honestCaveat: 'Early vertical slice; simulation-only default; 4-wide SoA BatchEnv hits 13.09M env-steps/s (11.60x vs NumPy 2.6.0)',
  },
  {
    product: 'llama.v (v0.2.2)',
    href: '/llama.v/',
    peerTargets: 'llama.cpp v1.1.1 / Ollama / Candle',
    maturity: 'alpha',
    maturityLabel: 'v0.2.2 · MIT',
    verifiedScope: '1:1 llama.cpp CLI/server/bench, engine.TokenArena (vlib/arena), Batched Prefill GEMM (60,425 t/s pp32), 12,214.5 tok/s CPU (1.92x vs llama.cpp), 1.12 ms warm prefix KV cache, INT8 Q8_K kernels (up to 7.44x), 36 GGUF layouts, Homebrew/AUR & 7 prebuilt targets',
    honestCaveat: 'CUDA built in Windows CI (NVIDIA HW check pending); Linux/Windows GPU OpenCL checks pending; parity tracked in docs/engine-parity.md',
  },
];
