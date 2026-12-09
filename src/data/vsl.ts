export interface ModuleItem {
  name: string;
  apiHref: string;
  summary: string;
}

export interface ModuleDomain {
  id: string;
  title: string;
  description: string;
  docsHref: string;
  modules: ModuleItem[];
}

export interface CodeExample {
  id: string;
  label: string;
  title: string;
  description: string;
  code: string;
}

export interface BackendRow {
  backend: string;
  flag: string;
  highlights: string;
  downstreamUse: string;
  status: 'default' | 'opt-in';
}

export interface BenchmarkMetric {
  value: string;
  title: string;
  comparison: string;
  detail: string;
}

export const VSL_SUBNAV = [
  { label: 'Overview', href: '/vsl/' },
  { label: 'Getting Started', href: '/vsl/getting-started/' },
  { label: 'Modules', href: '/vsl/#modules' },
  { label: 'Backends', href: '/vsl/#backends' },
  { label: 'Benchmarks', href: '/vsl/#benchmarks' },
  { label: 'API Reference', href: '/vsl/api/' },
];

export const VSL_EXAMPLES: CodeExample[] = [
  {
    id: 'la',
    label: 'Linear Algebra',
    title: 'vsl_la_matrix.v',
    description: 'Create dense matrices and solve sparse systems with Conjugate Gradient or GMRES.',
    code: `import vsl.la

fn main() {
	mut a := la.Matrix.new[f64](2, 2)
	a.set(0, 0, 2.0)
	a.set(0, 1, 1.0)
	a.set(1, 0, 1.0)
	a.set(1, 1, 3.0)
	println(a.get(1, 1)) // 3.0

	mut entries := la.Triplet.new[f64](3, 3, 5)
	entries.put(0, 0, 4.0)!
	entries.put(1, 1, 3.0)!
	entries.put(2, 2, 2.0)!
	res := entries.to_csr()!.conjugate_gradient([4.0, 6.0, 6.0], 1e-12, 10)!
	println(res.x) // [1.0, 2.0, 3.0]
}`,
  },
  {
    id: 'fft',
    label: 'FFT & Signal',
    title: 'vsl_fft_spectrum.v',
    description: 'Build reusable PocketFFT plans for forward frequency transforms in pure V.',
    code: `import math
import vsl.fft

fn main() {
	mut signal := []f64{len: 64, init: math.sin(0.2 * f64(index)) +
		0.5 * math.cos(0.5 * f64(index))}

	mut plan := fft.create_plan(signal) or { return }
	fft.forward_fft(plan, mut signal)
	println('Transformed bins: \${signal.len}')
}`,
  },
  {
    id: 'ode',
    label: 'ODE & Events',
    title: 'vsl_ode_rk23.v',
    description: 'Adaptive Bogacki-Shampine RK23 integration with root-finding event detection.',
    code: `import math
import vsl.ode

fn harmonic_oscillator(_ f64, state []f64, _ []f64) []f64 {
	return [state[1], -state[0]]
}

fn first_zero(_ f64, state []f64, _ []f64) f64 {
	return state[0]
}

fn main() {
	res := ode.solve_rk23(harmonic_oscillator, ode.RK23Params{
		t_start:        0.0
		t_end:          2.0 * math.pi
		initial_state:  [1.0, 0.0]
		abs_tol:        1e-9
		rel_tol:        1e-9
		event_function: first_zero
	})!
	println('Event t=\${res.t}, steps=\${res.n_accepted}')
}`,
  },
  {
    id: 'stats',
    label: 'Stats & Plot',
    title: 'vsl_stats_plot.v',
    description: 'Compute descriptive summaries, quantiles, and interactive Plotly-style charts.',
    code: `import vsl.stats
import vsl.plot

fn main() {
	samples := [1.2, 1.5, 1.7, 2.1, 2.4, 2.8, 3.0, 3.6]
	summary := stats.summarize(samples, 1)!
	q25 := stats.quantile(samples, 0.25)!
	println('mean=\${summary.mean}, q25=\${q25}')

	mut plt := plot.Plot.new()
	plt.scatter(x: [1.0, 2.0, 3.0], y: [2.0, 4.0, 6.0], mode: 'lines+markers')
	plt.layout(title: 'VSL Quick Plot')
	plt.show()!
}`,
  },
];

export const VSL_MODULE_DOMAINS: ModuleDomain[] = [
  {
    id: 'linalg',
    title: 'Linear Algebra, BLAS & LAPACK',
    description:
      'Dense and sparse matrices, iterative/direct solvers, factorizations, and runtime-dispatched SIMD Level 1–3 kernels.',
    docsHref: 'https://github.com/vlang-science/vsl/blob/main/docs/linear-algebra/01-blas-basics.md',
    modules: [
      { name: 'vsl.la', apiHref: '/vsl/api/la.html', summary: 'Dense Matrix, sparse Triplet/CSR, CG/GMRES/BiCGSTAB solvers & sparse LU' },
      { name: 'vsl.blas', apiHref: '/vsl/api/blas.html', summary: 'Pure-V & CBLAS Level 1–3 routines, AVX2/FMA dispatch, SGEMM/DGEMM' },
      { name: 'vsl.blas.blas64', apiHref: '/vsl/api/blas64.html', summary: '64-bit indexed BLAS routines for large dense arrays' },
      { name: 'vsl.lapack', apiHref: '/vsl/api/lapack.html', summary: 'Linear solvers, LU, Cholesky, QR, SVD, and eigenvalue decomposition' },
      { name: 'vsl.lapack.lapack64', apiHref: '/vsl/api/lapack64.html', summary: '64-bit LAPACK interface wrappers' },
    ],
  },
  {
    id: 'calculus',
    title: 'Special Functions, Calculus & ODEs',
    description:
      'GSL-inspired numerical differentiation, quadrature, root finding, curve fitting, polynomials, and adaptive ODE solvers.',
    docsHref: 'https://github.com/vlang-science/vsl/blob/main/docs/scientific-computing/02-numerical-differentiation.md',
    modules: [
      { name: 'vsl.fun', apiHref: '/vsl/api/fun.html', summary: 'Special functions (Bessel, erf/erfinv, gamma, beta) & vectorized transcendental kernels' },
      { name: 'vsl.func', apiHref: '/vsl/api/func.html', summary: 'Function descriptors and callback types for numerical solvers' },
      { name: 'vsl.deriv', apiHref: '/vsl/api/deriv.html', summary: 'Forward, backward, central numerical derivatives & Jacobians' },
      { name: 'vsl.diff', apiHref: '/vsl/api/diff.html', summary: 'Finite-difference differentiation helpers' },
      { name: 'vsl.integrate', apiHref: '/vsl/api/integrate.html', summary: 'Adaptive Gauss-Kronrod quadrature and definite integration' },
      { name: 'vsl.ode', apiHref: '/vsl/api/ode.html', summary: 'Explicit RK23/RK45 and stiff implicit Euler solvers with event detection' },
      { name: 'vsl.roots', apiHref: '/vsl/api/roots.html', summary: 'Brent, bisection, Newton-Raphson, BFGS & Nelder-Mead solvers' },
      { name: 'vsl.poly', apiHref: '/vsl/api/poly.html', summary: 'Polynomial evaluation, arithmetic, matrix powers & roots' },
      { name: 'vsl.fit', apiHref: '/vsl/api/fit.html', summary: 'Linear and nonlinear least-squares curve fitting' },
    ],
  },
  {
    id: 'signal-stats',
    title: 'FFT, Signal, Image & Statistics',
    description:
      'PocketFFT transforms, filtering, multidimensional image ops, descriptive statistics, and precision floating-point utilities.',
    docsHref: 'https://github.com/vlang-science/vsl/blob/main/docs/scientific-computing/01-fft-signal-processing.md',
    modules: [
      { name: 'vsl.fft', apiHref: '/vsl/api/fft.html', summary: 'Reusable real and complex 1D/N-D FFT plans backed by PocketFFT' },
      { name: 'vsl.signal', apiHref: '/vsl/api/signal.html', summary: 'Signal windows, convolution, correlation & spectral filtering' },
      { name: 'vsl.ndimage', apiHref: '/vsl/api/ndimage.html', summary: 'Multidimensional image filtering, kernels & morphology' },
      { name: 'vsl.stats', apiHref: '/vsl/api/stats.html', summary: 'Descriptive summaries, quantiles, covariance, correlation & tests' },
      { name: 'vsl.noise', apiHref: '/vsl/api/noise.html', summary: 'Deterministic procedural Perlin & Simplex noise generators' },
      { name: 'vsl.float.float32', apiHref: '/vsl/api/float32.html', summary: 'SIMD f32 unitary kernels (exp, log, tanh, sigmoid, reductions)' },
      { name: 'vsl.float.float64', apiHref: '/vsl/api/float64.html', summary: 'SIMD f64 unitary kernels and pairwise reductions' },
      { name: 'vsl.consts', apiHref: '/vsl/api/consts.html', summary: 'High-precision mathematical and physical constants' },
      { name: 'vsl.prec', apiHref: '/vsl/api/prec.html', summary: 'Machine epsilon and numerical tolerance helpers' },
    ],
  },
  {
    id: 'ml',
    title: 'Classical Machine Learning & Metrics',
    description:
      'Supervised and unsupervised estimators, preprocessing scalers, train/test splitting, and evaluation metrics.',
    docsHref: 'https://github.com/vlang-science/vsl/blob/main/docs/machine-learning/01-data-preparation.md',
    modules: [
      { name: 'vsl.ml', apiHref: '/vsl/api/ml.html', summary: 'LinReg, LogReg, K-Means, KNN, GaussianNB, PCA, SVM & Decision Trees' },
      { name: 'vsl.preprocessing', apiHref: '/vsl/api/preprocessing.html', summary: 'Feature scaling, normalization, encoding & transformers' },
      { name: 'vsl.model_selection', apiHref: '/vsl/api/model_selection.html', summary: 'Train/test splitting and k-fold cross-validation helpers' },
      { name: 'vsl.metrics', apiHref: '/vsl/api/metrics.html', summary: 'MSE, MAE, R2, accuracy, confusion matrix & classification scores' },
      { name: 'vsl.nlp', apiHref: '/vsl/api/nlp.html', summary: 'Text tokenization, n-grams & TF-IDF utilities' },
    ],
  },
  {
    id: 'geometry-plot',
    title: 'Geometry, Graphs, Plotting & I/O',
    description:
      '3D geometry and quaternions, graph algorithms, Plotly-powered scientific charts, CSV, and HDF5 storage.',
    docsHref: 'https://github.com/vlang-science/vsl/blob/main/docs/visualization/01-2d-plotting.md',
    modules: [
      { name: 'vsl.plot', apiHref: '/vsl/api/plot.html', summary: '2D/3D scatter, line, contour, surface, heatmap & statistical charts' },
      { name: 'vsl.gm', apiHref: '/vsl/api/gm.html', summary: '2D/3D geometric primitives, NURBS curves, planes & transformations' },
      { name: 'vsl.quaternion', apiHref: '/vsl/api/quaternion.html', summary: 'Unit quaternions, SLERP interpolation & 3D orientation math' },
      { name: 'vsl.graph', apiHref: '/vsl/api/graph.html', summary: 'Directed/undirected graphs, shortest paths & traversals' },
      { name: 'vsl.easings', apiHref: '/vsl/api/easings.html', summary: 'Analytical easing curves for scientific animations' },
      { name: 'vsl.inout.csv', apiHref: '/vsl/api/csv.html', summary: 'Structured CSV reading and writing helpers' },
      { name: 'vsl.inout.h5', apiHref: '/vsl/api/h5.html', summary: 'HDF5 scientific dataset I/O bindings (optional libhdf5)' },
    ],
  },
  {
    id: 'compute',
    title: 'Compute Dispatch, GPU & Parallelism',
    description:
      'Unified vsl.compute dispatch surface plus optional CUDA, Vulkan, OpenCL (VCL), and MPI acceleration backends.',
    docsHref: 'https://github.com/vlang-science/vsl/blob/main/cuda/README.md',
    modules: [
      { name: 'vsl.compute', apiHref: '/vsl/api/compute.html', summary: 'Recommended backend-agnostic compute & GEMM dispatch interface' },
      { name: 'vsl.gpu', apiHref: '/vsl/api/gpu.html', summary: 'Shared GPU device abstraction and buffer management' },
      { name: 'vsl.cuda', apiHref: '/vsl/api/cuda.html', summary: 'CUDA/cuBLAS/cuDNN kernels, pooled device buffers & LayerNorm (-d cuda)' },
      { name: 'vsl.vulkan', apiHref: '/vsl/api/vulkan.html', summary: 'Vulkan compute shaders: GEMM, Conv2D im2col & fused Adam (-d vulkan)' },
      { name: 'vsl.vcl', apiHref: '/vsl/api/vcl.html', summary: 'OpenCL cross-vendor GPU kernel runner and buffer wrappers' },
      { name: 'vsl.mpi', apiHref: '/vsl/api/mpi.html', summary: 'MPI rank communication, broadcast & reductions (-d vsl_mpi)' },
      { name: 'vsl.util', apiHref: '/vsl/api/util.html', summary: 'Array generators (arange, linspace), benchmarking & helpers' },
      { name: 'vsl.errors', apiHref: '/vsl/api/errors.html', summary: 'Typed numerical and backend error definitions' },
    ],
  },
];

export const VSL_BACKENDS: BackendRow[] = [
  {
    backend: 'Pure V (Default)',
    flag: 'none',
    highlights: 'Portable BLAS/LAPACK routines, AVX2+FMA runtime dispatch, PocketFFT, softmax & LayerNorm',
    downstreamUse: 'Default CPU path across Linux, macOS, and Windows',
    status: 'default',
  },
  {
    backend: 'C BLAS / LAPACK',
    flag: '-d vsl_blas_cblas -d vsl_lapack_lapacke',
    highlights: 'Links OpenBLAS and LAPACKE C/Fortran kernels for maximum CPU linear algebra throughput',
    downstreamUse: 'Heavy dense GEMM and LAPACK factorizations',
    status: 'opt-in',
  },
  {
    backend: 'System CBLAS',
    flag: '-d vsl_blas_generic_cblas',
    highlights: 'Dense f32/f64 GEMM and GEMV via generic CBLAS; remaining BLAS routines use pure V',
    downstreamUse: 'Linux system library fallback',
    status: 'opt-in',
  },
  {
    backend: 'CUDA',
    flag: '-d cuda',
    highlights: 'cuBLAS/cuDNN GEMM, activations, softmax, Conv2D, V-owned LayerNorm kernel (f32/f64) & GpuBufferPool',
    downstreamUse: 'VTL CUDA training and GPU matrix benchmarks',
    status: 'opt-in',
  },
  {
    backend: 'Vulkan',
    flag: '-d vulkan',
    highlights: 'GEMM (32x32 / 64x64 tiles), Conv2D im2col, elementwise ops, fused f32 Adam shader',
    downstreamUse: 'VTL cross-vendor f32 Vulkan training',
    status: 'opt-in',
  },
  {
    backend: 'OpenCL / VCL',
    flag: 'module-specific (-d vcl)',
    highlights: 'Cross-vendor OpenCL kernel execution, image/fractal pipelines, compute dispatch',
    downstreamUse: 'Experimental GPU path',
    status: 'opt-in',
  },
];

export const VSL_BENCHMARKS: BenchmarkMetric[] = [
  {
    value: '1.43 ms',
    title: '512 x 512 f64 GEMM',
    comparison: 'VSL + OpenBLAS 0.3.34 vs NumPy 2.5.3 wheel (2.11 ms)',
    detail: '1.48x faster in this paired Ryzen 9 5900X, 2-thread measurement.',
  },
  {
    value: '8.47 ms',
    title: '1024 x 1024 f64 GEMM',
    comparison: 'VSL + OpenBLAS 0.3.34 vs NumPy 2.5.3 wheel (17.38 ms)',
    detail: '2.05x faster in this paired Ryzen 9 5900X, 2-thread measurement.',
  },
  {
    value: '1.9x',
    title: 'SIMD f64 Unit-Stride Dot',
    comparison: 'AVX2+FMA vs scalar pure-V dot product (1M elements)',
    detail: 'Measured with -prod build; correctness checked against reference.',
  },
  {
    value: '1.64x',
    title: 'CUDA Pooled GEMM Reuse',
    comparison: '5.078 ms pooled vs 8.349 ms unpooled (256x256, 50 iters)',
    detail: 'NVIDIA RTX 3060, -prod -d cuda; pinned async H2D reaches 12.59 GB/s.',
  },
];
