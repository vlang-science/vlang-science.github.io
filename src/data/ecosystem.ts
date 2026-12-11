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

export interface CommunityProject {
  name: string;
  author: string;
  repoUrl: string;
  tagline: string;
  description: string;
  uses: string[];
  highlights: string[];
  license: string;
}

export const ECOSYSTEM = {
  orgName: 'Vlang Science',
  siteUrl: 'https://vlang-science.github.io',
  githubOrgUrl: 'https://github.com/vlang-science',
  dotGithubUrl: 'https://github.com/vlang-science/.github',
  contributingUrl: 'https://github.com/vlang-science/.github/blob/main/CONTRIBUTING.md',
  securityUrl: 'https://github.com/vlang-science/.github/blob/main/SECURITY.md',
  codeOfConductUrl: 'https://github.com/vlang-science/.github/blob/main/CODE_OF_CONDUCT.md',
  assetsUrl: 'https://github.com/vlang-science/.github/blob/main/ASSETS.md',
  description:
    'Open-source scientific computing (VSL), tensor machine learning (VTL), quantum simulation & QEC (VQL), and isolated post-quantum cryptography (VPQC) built in the V programming language.',
  logo: '/assets/brand/vlang-science-logo.svg',
  logoAlt: 'Vlang Science official Veasel and orbital vector logo',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'VSL', href: '/vsl/', matchPrefix: '/vsl/' },
  { label: 'VTL', href: '/vtl/', matchPrefix: '/vtl/' },
  { label: 'VQL', href: '/vql/', matchPrefix: '/vql/' },
  { label: 'VPQC', href: '/vpqc/', matchPrefix: '/vpqc/' },
  { label: 'Architecture', href: '/architecture/', matchPrefix: '/architecture/' },
  { label: 'VSL API', href: '/vsl/api/' },
  { label: 'VTL API', href: '/vtl/api/' },
  { label: 'GitHub', href: ECOSYSTEM.githubOrgUrl, external: true },
];

export const PROJECTS: Record<'vsl' | 'vtl', ProjectMeta> = {
  vsl: {
    id: 'vsl',
    name: 'VSL',
    fullName: 'The V Scientific Library',
    version: 'v0.2.0-beta.6',
    tagline:
      'High-performance numerical methods, BLAS/LAPACK, FFT, special functions, statistics, classical ML, and GPU compute backends in V.',
    summary:
      'Zero-dependency pure-V scientific foundation with runtime-dispatched AVX2+FMA kernels and opt-in OpenBLAS, LAPACKE, CUDA, Vulkan, and OpenCL acceleration.',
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
      'Pure-V BLAS/LAPACK + opt-in CBLAS/LAPACKE',
      'PocketFFT, ODE solvers, quadrature & root finding',
      'vsl.compute dispatch across CPU, CUDA, Vulkan & VCL',
    ],
  },
  vtl: {
    id: 'vtl',
    name: 'VTL',
    fullName: 'The V Tensor Library',
    version: 'v0.2.0-beta.6',
    tagline:
      'N-dimensional tensors, reverse-mode autograd, neural networks, and VSL-backed CPU, CUDA, and Vulkan compute paths.',
    summary:
      'Generic Tensor[T] arrays, NumPy-style slicing and ufuncs, reverse-mode autograd, Sequential neural networks, INT8 quantization, and NPY/NPZ interchange.',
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
      'Generic Tensor[T] views, einsum & complex128',
      'Reverse-mode autograd & Sequential NN training',
      'VSL-backed CPU + opt-in CUDA & Vulkan paths',
    ],
  },
};

export const STAGED_PROJECTS: Record<'vql' | 'vpqc', StagedProjectMeta> = {
  vql: {
    id: 'vql',
    name: 'VQL',
    fullName: 'The V Quantum Library',
    version: 'v0.3.0',
    statusBadge: 'v0.3.0',
    ciStatus: 'VQL Continuous Integration · V Lint',
    tagline:
      'Pure-V quantum circuits, DAG transpiler, zero-alloc fused StateVector, bit-packed u64 StabilizerTableau, 64-shot Pauli-Frame QEC + DEM, Union-Find decoder, Adjoint Diff, and Lindblad RK4.',
    summary:
      'Zero-dependency Pure-V quantum computing (v0.3.0): canonical little-endian (q0 = LSB) circuits, DAG transpiler, zero-alloc fused StateVector, bit-packed u64 Clifford tableau, 64-shot Pauli-Frame QEC + DEM, Union-Find decoder, Adjoint Diff, and Lindblad RK4.',
    logo: '/assets/brand/vql-logo.svg',
    logoAlt: 'VQL Bloch sphere quantum vector logo',
    accentColor: '#0369A1',
    sitePath: '/vql/',
    repoUrl: 'https://github.com/vlang-science/vql',
    releasesUrl: 'https://github.com/vlang-science/vql/releases/tag/v0.3.0',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/4',
    installGitCmd: 'v install --git https://github.com/vlang-science/vql',
    apiNote: 'Run `v doc -m vql` locally (portal API docs coming soon)',
    dependencies: 'dependencies: [] (Pure-V core; zero external runtime)',
    highlights: [
      'Zero-alloc fused StateVector (0.548 ms @ n=14, 20.86x vs NumPy) & bit-packed u64 StabilizerTableau (500q)',
      '64-shot Pauli-Frame Surface QEC (3.63B shot-gates/s @ d=7) + DEM & Union-Find decoder',
      'Adjoint Differentiation (45.21x vs parameter-shift), Lindblad RK4 & DAG transpiler',
    ],
  },
  vpqc: {
    id: 'vpqc',
    name: 'VPQC',
    fullName: 'The V Post-Quantum Cryptography Library',
    version: 'v0.3.0',
    statusBadge: 'v0.3.0',
    ciStatus: 'VPQC Continuous Integration · V Lint',
    tagline:
      'Pure-V NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), all 12/12 FIPS 205 (SLH-DSA) sets, zero-alloc stack SHAKE/NTT, CT Barrett, RFC 9180 PQ-Hybrid HPKE, X.509/PEM/CSR auditor, and dudect Welch t-test.',
    summary:
      'Minimal-TCB post-quantum cryptography (v0.3.0, libcrypto_count=0): zero-alloc stack SHAKE/NTT with CT Barrett, Pure-V ML-KEM & ML-DSA beating OpenSSL 4.1.1 on ML-KEM-512 and ML-DSA verify, 12/12 FIPS 205 SLH-DSA, RFC 9180 PQ-Hybrid HPKE, X.509/PEM/CSR migration auditor, and dudect Welch t-test.',
    logo: '/assets/brand/vpqc-logo.svg',
    logoAlt: 'VPQC cryptographic shield and lattice vector logo',
    accentColor: '#B45309',
    sitePath: '/vpqc/',
    repoUrl: 'https://github.com/vlang-science/vpqc',
    releasesUrl: 'https://github.com/vlang-science/vpqc/releases/tag/v0.3.0',
    projectUrl: 'https://github.com/orgs/vlang-science/projects/5',
    installGitCmd: 'v install --git https://github.com/vlang-science/vpqc',
    apiNote: 'Run `v doc -m vpqc` locally (portal API docs coming soon)',
    dependencies: 'dependencies: [] (ZERO dependency on VSL, VTL, or VQL)',
    highlights: [
      'Zero-alloc stack SHAKE/NTT + CT Barrett: ML-KEM-512 (65.6 µs/op) & ML-DSA verify beat OpenSSL 4.1.1',
      'All 12/12 Pure-V FIPS 205 SLH-DSA parameter sets (libcrypto_count=0) + RFC 9180 PQ-Hybrid HPKE',
      'X.509/PEM/CSR migration auditor (NIST IR 8547 / SP 800-227) & dudect Welch t-test',
    ],
  },
};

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
    backend: 'x86_64 AVX2 + FMA (vsl.blas, vsl.float)',
    flags: 'Default + CPUID dispatch',
    maturity: 'stable',
    maturityLabel: 'Stable',
    verificationStatus: 'Verified CPUID (avx2, fma) and x86_64 CI targets',
    fallbackContract: 'Automatic Pure-V fallback when CPUID lacks AVX2/FMA or under TCC.',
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
    backend: 'CUDA / cuBLAS / cuDNN',
    flags: '-d cuda (+ VTL_USE_CUDA=1)',
    maturity: 'experimental',
    maturityLabel: 'Experimental',
    verificationStatus: 'Hardware-unverified locally (NVML mismatch); skipped on hosted CI',
    fallbackContract: 'Explicit error when device/op unavailable; never fakes GPU execution on CPU.',
  },
  {
    backend: 'Vulkan Compute',
    flags: '-d vulkan (+ VTL_USE_VULKAN=1)',
    maturity: 'experimental',
    maturityLabel: 'Experimental',
    verificationStatus: 'Hardware-unverified locally (no ICD device); CI Mesa software checks',
    fallbackContract: 'Explicit error when Vulkan device is unavailable.',
  },
  {
    backend: 'OpenCL / VCL',
    flags: '-d vcl / -d vsl_vcl_dlopencl',
    maturity: 'experimental',
    maturityLabel: 'Experimental',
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
    scope: 'VSL · VTL · VQL · VPQC',
    summary:
      'Establishes an acyclic dependency DAG from V stdlib: VSL, VQL core, and VPQC each declare dependencies: [], while VTL pairs with VSL. VPQC never imports VSL, VTL, or VQL.',
  },
  {
    id: 'ADR-002',
    title: 'Compute Acceleration, Maturity Tiers & Fallback',
    status: 'Accepted',
    scope: 'VSL · VTL · Accelerators',
    summary:
      'Publishes explicit maturity tiers (stable, beta, experimental, planned), marks unverified GPU paths honestly as hardware-unverified locally, and forbids silent CPU fallback when a GPU backend is requested.',
  },
  {
    id: 'ADR-003',
    title: 'VQL Quantum Simulation & QEC Architecture',
    status: 'Accepted',
    scope: 'VQL v0.3.0',
    summary:
      'Locks Pure-V zero-dependency simulation, canonical little-endian (q0 = LSB) qubit ordering, zero-alloc fused StateVector, bit-packed u64 StabilizerTableau, 64-shot Pauli-Frame QEC + DEM, and checked i64 pre-execution OOM admission control.',
  },
  {
    id: 'ADR-004',
    title: 'VPQC Cryptographic Isolation & NIST PQC Compliance',
    status: 'Accepted',
    scope: 'VPQC v0.3.0',
    summary:
      'Enforces dependencies: [] minimal-TCB isolation (libcrypto_count=0), zero-alloc stack SHAKE/NTT + CT Barrett, Pure-V FIPS 203/204 and all 12/12 FIPS 205 SLH-DSA sets, RFC 9180 PQ-Hybrid HPKE, X.509/PEM/CSR auditing, and dudect Welch t-test.',
  },
];

export const INSTALL_METHODS: InstallMethod[] = [
  {
    id: 'vpm',
    label: 'VPM (Registry)',
    title: 'Install via V Package Manager',
    code: `# Install VSL for numerical & scientific computing\nv install vsl\n\n# Install VTL (automatically resolves VSL dependency)\nv install vtl`,
    note: 'Installs directly into ~/.vmodules/ with zero external C dependencies required for the default pure-V path.',
  },
  {
    id: 'git',
    label: 'Git (GitHub)',
    title: 'Install directly from GitHub',
    code: `v install --git https://github.com/vlang-science/vsl\nv install --git https://github.com/vlang-science/vtl\nv install --git https://github.com/vlang-science/vql\nv install --git https://github.com/vlang-science/vpqc`,
    note: 'Installs VSL, VTL, VQL (v0.3.0), and VPQC (v0.3.0) directly from the official vlang-science GitHub repositories.',
  },
  {
    id: 'vpkg',
    label: 'vpkg',
    title: 'Install via vpkg',
    code: `vpkg get https://github.com/vlang-science/vsl\nvpkg get https://github.com/vlang-science/vtl`,
    note: 'Alternative package installation for workflows using vpkg manifests.',
  },
  {
    id: 'cva',
    label: 'create-vlang-app',
    title: 'Scaffold a starter project',
    code: `# Install the create-vlang-app CLI (once)\ncurl -fsSL \\\n  https://create-awesome-vlang-app.vercel.app/install.sh | sh\n\n# Scaffold a VSL or VTL starter project\ncreate-vlang-app my-vsl-app --template vsl-starter\ncreate-vlang-app my-vtl-app --template vtl-starter`,
    note: 'Generates a runnable project pinned to vlang-science/vsl and vlang-science/vtl v0.2.0-beta.6 with tests and optional addons.',
  },
];

export const ECOSYSTEM_PRINCIPLES = [
  {
    eyebrow: 'Portable Core',
    title: 'Pure-V by Default',
    description:
      'Start on Linux, macOS, or Windows with only the V compiler. VSL and VTL ship pure-V BLAS, LAPACK, PocketFFT, special functions, and tensor kernels with zero mandatory C runtime.',
  },
  {
    eyebrow: 'Explicit Acceleration',
    title: 'Opt-In Native & GPU Backends',
    description:
      'Enable OpenBLAS (-d vsl_blas_cblas), LAPACKE (-d vsl_lapack_lapacke), CUDA (-d cuda), Vulkan (-d vulkan), or OpenCL (-d vcl) explicitly. Backend requests never silently fall back.',
  },
  {
    eyebrow: 'Measured Truth',
    title: 'Reproducible -prod Benchmarks',
    description:
      'Every speed claim is backed by correctness-checked benchmark drivers compiled with -prod on pinned single-core hardware (Ryzen 9 5900X) with transparent BLAS disclosure and native C, GSL, and OpenSSL comparisons.',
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
      'Core tensor operations, Array API & NumPy parity, NPY/NPZ & CSV I/O, device naming contracts, documentation, and developer workflows.',
    url: 'https://github.com/orgs/vlang-science/projects/3',
  },
  {
    number: '#4',
    title: 'VQL Quantum Computing & QEC',
    focus: 'Pure-V circuits, simulators & QEC',
    scope:
      'Quantum circuits, state-vector/density-matrix/Clifford/MPS simulators, OOM admission controls, QIS metrics, algorithms, and QEC decoders in pure V.',
    url: 'https://github.com/orgs/vlang-science/projects/4',
  },
  {
    number: '#5',
    title: 'VPQC Post-Quantum Cryptography & Security',
    focus: 'Isolated NIST PQC & migration',
    scope:
      'Strictly isolated pure-V post-quantum cryptography (FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA, X25519+ML-KEM-768, KEM-DEM envelopes, NIST IR 8547 migration).',
    url: 'https://github.com/orgs/vlang-science/projects/5',
  },
];

export const COMMUNITY_SHOWCASE: CommunityProject[] = [
  {
    name: 'llama.v',
    author: 'james-yusuke',
    repoUrl: 'https://github.com/james-yusuke/llama.v',
    tagline: 'LLM inference CLI for GGUF models on CPU and Vulkan GPU',
    description:
      'Pure-V inference engine for Llama, Qwen2, Qwen3, Qwen3-MoE, and text-only Qwen3.5 (Gated DeltaNet) GGUF v3 models. Uses VTL for CPU matmul and Vulkan tensor operations alongside direct VSL Vulkan compute pipelines for packed quantized matvec shaders on Linux and Apple Silicon (MoltenVK).',
    uses: ['vtl', 'vtl.la', 'vtl.VulkanTensor', 'vsl.vulkan'],
    highlights: [
      'GGUF v3 models: F32, F16, Q4_0, Q4_1, Q8_0, Q4_K, Q5_K, Q6_K',
      'CPU & Vulkan GPU execution (Linux Vulkan and macOS Apple M4 via MoltenVK)',
      'Outputs verified against llama.cpp (stories260K/15M/42M, SmolLM2-135M, Qwen2.5/3/3.5)',
    ],
    license: 'MIT',
  },
];

export const GOVERNANCE_RULES = [
  {
    title: 'Issue-First Pull Requests',
    detail:
      'Every PR across VSL, VTL, VQL, and VPQC links an active GitHub issue (Closes #n / Refs #n), enforced by DangerJS with automatic closure of newly opened unlinked PRs (exempting bots).',
  },
  {
    title: 'Public API Documentation Gate',
    detail:
      'Every public symbol is checked by tools/audit_public_docs.py (missing_public_docs=0), with VSL and VTL API docs built directly into /vsl/api/ and /vtl/api/.',
  },
  {
    title: 'Scoped, Memory-Safe CI & Benchmarks',
    detail:
      'Targeted module tests, v fmt verification, and -prod benchmark gates prevent regressions without bloated builds.',
  },
];
