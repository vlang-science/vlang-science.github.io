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
    'Open-source scientific computing, numerical linear algebra, and tensor machine learning libraries built in the V programming language.',
  logo: '/assets/brand/vlang-science-logo.svg',
  logoAlt: 'Vlang Science official Veasel and orbital vector logo',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'VSL', href: '/vsl/', matchPrefix: '/vsl/' },
  { label: 'VTL', href: '/vtl/', matchPrefix: '/vtl/' },
  { label: 'VSL API', href: '/vsl/api/' },
  { label: 'VTL API', href: '/vtl/api/' },
  { label: 'Roadmap', href: '/#roadmap' },
  { label: 'GitHub', href: ECOSYSTEM.githubOrgUrl, external: true },
];

export const PROJECTS: Record<'vsl' | 'vtl', ProjectMeta> = {
  vsl: {
    id: 'vsl',
    name: 'VSL',
    fullName: 'The V Scientific Library',
    version: 'v0.2.0-beta.5',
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
    version: 'v0.2.0-beta.5',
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
    label: 'Git (Latest main)',
    title: 'Install latest main from GitHub',
    code: `v install --git https://github.com/vlang-science/vsl\nv install --git https://github.com/vlang-science/vtl`,
    note: 'Recommended when tracking paired main-branch VSL kernels used by VTL development builds.',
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
    note: 'Generates a runnable project pinned to vlang-science/vsl and vlang-science/vtl v0.2.0-beta.5 with tests and optional addons.',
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
      'Every speed claim is backed by correctness-checked benchmark drivers compiled with -prod and paired against NumPy, SciPy, scikit-learn, GSL, and PyTorch on fixed hardware.',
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
      'Every PR across VSL and VTL links an active GitHub issue (Closes #n / Refs #n), enforced by DangerJS with automatic closure of newly opened unlinked PRs (exempting bots).',
  },
  {
    title: 'Public API Documentation Gate',
    detail:
      'Every public symbol is checked by tools/audit_public_docs.py (missing_public_docs=0) and built directly into /vsl/api/ and /vtl/api/.',
  },
  {
    title: 'Scoped, Memory-Safe CI & Benchmarks',
    detail:
      'Targeted module tests, v fmt verification, and -prod benchmark gates prevent regressions without bloated builds.',
  },
];
