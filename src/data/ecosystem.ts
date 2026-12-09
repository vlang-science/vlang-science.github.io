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
  logo: string;
  logoAlt: string;
  accentColor: string;
  sitePath: string;
  gettingStartedPath: string;
  apiPath: string;
  repoUrl: string;
  installCmd: string;
}

export const ECOSYSTEM = {
  orgName: 'Vlang Science',
  siteUrl: 'https://vlang-science.github.io',
  githubOrgUrl: 'https://github.com/vlang-science',
  dotGithubUrl: 'https://github.com/vlang-science/.github',
  description:
    'Open-source scientific computing, numerical linear algebra, and tensor machine learning ecosystem in V.',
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
    version: 'v0.2.0-beta.3',
    tagline:
      'High-performance numerical methods, BLAS/LAPACK, FFT, special functions, statistics, classical ML, and GPU compute backends in V.',
    logo: '/assets/brand/vsl-logo.svg',
    logoAlt: 'VSL atomic orbital vector logo',
    accentColor: '#0D9488',
    sitePath: '/vsl/',
    gettingStartedPath: '/vsl/getting-started/',
    apiPath: '/vsl/api/',
    repoUrl: 'https://github.com/vlang-science/vsl',
    installCmd: 'v install vsl',
  },
  vtl: {
    id: 'vtl',
    name: 'VTL',
    fullName: 'The V Tensor Library',
    version: 'v0.2.0-beta.3',
    tagline:
      'N-dimensional tensors, reverse-mode autograd, neural networks, and VSL-backed CPU, CUDA, and Vulkan compute paths.',
    logo: '/assets/brand/vtl-logo.svg',
    logoAlt: 'VTL isometric tensor cube vector logo',
    accentColor: '#6D4EC7',
    sitePath: '/vtl/',
    gettingStartedPath: '/vtl/getting-started/',
    apiPath: '/vtl/api/',
    repoUrl: 'https://github.com/vlang-science/vtl',
    installCmd: 'v install vtl',
  },
};
