import type { CodeExample, ModuleDomain } from './vsl';

export interface ParityRow {
  domain: string;
  status: 'Implemented' | 'Partial';
  notes: string;
  trackerHref: string;
}

export interface VtlBenchmarkRow {
  workload: string;
  baseline: string;
  result: string;
  notes: string;
}

export const VTL_SUBNAV = [
  { label: 'Overview', href: '/vtl/' },
  { label: 'Getting Started', href: '/vtl/getting-started/' },
  { label: 'Modules', href: '/vtl/#modules' },
  { label: 'Parity', href: '/vtl/#parity' },
  { label: 'Benchmarks', href: '/vtl/#benchmarks' },
  { label: 'API Reference', href: '/vtl/api/' },
];

export const VTL_EXAMPLES: CodeExample[] = [
  {
    id: 'tensors',
    label: 'Tensors & Views',
    title: 'vtl_tensors.v',
    description: 'Create generic N-D tensors, reshape zero-copy views, and inspect elements.',
    code: `import vtl

fn main() {
	a := vtl.from_array([1.0, 2.0, 3.0, 4.0, 5.0, 6.0], [2, 3])!
	b := a.reshape([3, 2])!
	println(b.get([2, 1])) // 6.0

	// 2D construction + broadcasting
	c := vtl.from_2d([[1.0, 2.0], [3.0, 4.0]])!
	bias := vtl.from_1d([10.0, 20.0])!
	println(c.add(bias)!)
}`,
  },
  {
    id: 'autograd',
    label: 'Autograd',
    title: 'vtl_autograd.v',
    description: 'Build dynamic computational graphs and compute reverse-mode gradients.',
    code: `import vtl
import vtl.autograd

fn main() {
	mut ctx := autograd.ctx[f64]()
	x := ctx.variable(vtl.from_1d([3.0])!)
	y := ctx.variable(vtl.from_1d([2.0])!)

	mut pow_result := x.pow(y)!
	pow_result.backprop()!

	println(pow_result.value) // [9.0]
	println(x.grad)           // [6.0]
}`,
  },
  {
    id: 'nn',
    label: 'Sequential NN',
    title: 'vtl_sequential_nn.v',
    description: 'Define layers, compute loss, backpropagate, and step an Adam optimizer.',
    code: `import vtl
import vtl.autograd
import vtl.nn.models
import vtl.nn.optimizers

fn main() {
	mut ctx := autograd.ctx[f32]()
	mut model := models.sequential_from_ctx[f32](ctx)
	model.input([784])
	model.linear(256)
	model.relu()
	model.linear(10)
	model.mse_loss()

	x := ctx.variable(vtl.zeros[f32]([64, 784]))
	target := vtl.zeros[f32]([64, 10])
	y_pred := model.forward(x)!
	mut loss_val := model.loss(y_pred, target)!
	loss_val.backprop()!

	mut opt := optimizers.adam_optimizer[f32](learning_rate: 0.001)
	opt.build_params(model.info.layers)
	opt.update()!
}`,
  },
  {
    id: 'device',
    label: 'Device Naming',
    title: 'vtl_device_ref.v',
    description: 'Validate device strings, ordinals, and compiled backend flags explicitly.',
    code: `import vtl

fn main() {
	device := vtl.parse_device('cuda:0')!
	println('family=\${device.family()}, ordinal=\${device.ordinal()}')
	println('compiled=\${device.compiled()}')

	// Rejects missing backends or out-of-range ordinals (e.g. cuda:99)
	device.ensure_available()!
	println(device.name())
}`,
  },
];

export const VTL_MODULE_DOMAINS: ModuleDomain[] = [
  {
    id: 'core',
    title: 'Core Tensors & Array API',
    description:
      'Generic Tensor[T] creation, strided views, broadcasting, indexing, einsum, and Python Array API compatibility.',
    docsHref: 'https://github.com/vlang-science/vtl/blob/main/docs/TUTORIAL_FIRST_STEPS.md',
    modules: [
      { name: 'vtl', apiHref: '/vtl/api/vtl.html', summary: 'Tensor[T], slicing, broadcasting, einsum, complex128, ufuncs & DeviceRef' },
      { name: 'vtl.array_api', apiHref: '/vtl/api/array_api.html', summary: 'Explicit capability-discoverable Python Array API namespace subset' },
      { name: 'vtl.stats', apiHref: '/vtl/api/stats.html', summary: 'Reductions, quantiles, weighted averages & VSL AVX2 contiguous paths' },
      { name: 'vtl.la', apiHref: '/vtl/api/la.html', summary: 'VSL-backed real matmul (135.32 GFLOP/s f32 AVX2) & eigensolvers; QR, LU, Cholesky, SVD & pinv' },
      { name: 'vtl.fft', apiHref: '/vtl/api/fft.html', summary: 'Real and complex 1D/N-D Fourier transforms via VSL PocketFFT' },
    ],
  },
  {
    id: 'autograd-nn',
    title: 'Autograd & Neural Networks',
    description:
      'Reverse-mode automatic differentiation, Sequential models, layers, losses, optimizers, and gradient hooks.',
    docsHref: 'https://github.com/vlang-science/vtl/blob/main/docs/TUTORIAL_NEURAL_NETWORKS.md',
    modules: [
      { name: 'vtl.autograd', apiHref: '/vtl/api/autograd.html', summary: 'Context, Variable, native f32 AVX2 SGEMM AD, retained graph, vjp/grad/vmap/jvp' },
      { name: 'vtl.autograd_cuda', apiHref: '/vtl/api/autograd_cuda.html', summary: 'Optional CUDA autograd operations (-d cuda)' },
      { name: 'vtl.nn.models', apiHref: '/vtl/api/models.html', summary: 'Sequential model builder, forward/loss & checkpoint serialization' },
      { name: 'vtl.nn.layers', apiHref: '/vtl/api/layers.html', summary: 'Linear, im2col Conv2D, GRU/LSTM, Tiled Causal SDPA + KVCache, RoPE, SwiGLU' },
      { name: 'vtl.nn.inference', apiHref: '/vtl/api/inference.html', summary: 'GGUF v2/v3 metadata reader & Q4_0/Q8_0 KV-cache bridge (vtl#1060)' },
      { name: 'vtl.nn.loss', apiHref: '/vtl/api/loss.html', summary: 'MSE, MAE, BCE, CrossEntropy, Hinge, Focal & Huber losses' },
      { name: 'vtl.nn.optimizers', apiHref: '/vtl/api/optimizers.html', summary: 'Adam, AdamW, NAdam, RAdam, RMSProp, SGD & LR schedulers' },
      { name: 'vtl.nn.activation', apiHref: '/vtl/api/activation.html', summary: 'ReLU, GELU, SiLU, Softplus, SELU, Sigmoid, Tanh & Softmax' },
      { name: 'vtl.nn.hooks', apiHref: '/vtl/api/hooks.html', summary: 'Forward and backward module inspection hooks' },
      { name: 'vtl.nn.types', apiHref: '/vtl/api/types.html', summary: 'Layer, Loss, Optimizer & Activation interface contracts' },
      { name: 'vtl.nn.internal', apiHref: '/vtl/api/internal.html', summary: 'Low-level NN kernels and fused activation helpers' },
    ],
  },
  {
    id: 'acceleration-io',
    title: 'Precision, Storage, Datasets & I/O',
    description:
      'Mixed precision, INT8 quantization, sparse COO/CSR, device storage, datasets, and NumPy/CSV serialization.',
    docsHref: 'https://github.com/vlang-science/vtl/blob/main/docs/DEVICE_MEMORY.md',
    modules: [
      { name: 'vtl.storage', apiHref: '/vtl/api/storage.html', summary: 'CPU, CUDA, Vulkan, and OpenCL/VCL tensor storage abstractions' },
      { name: 'vtl.amp', apiHref: '/vtl/api/amp.html', summary: 'Automatic Mixed Precision (AMP) gradient scaler utilities' },
      { name: 'vtl.quantization', apiHref: '/vtl/api/quantization.html', summary: 'Signed INT8 affine quantization, observers & quantized Linear/Conv2D' },
      { name: 'vtl.sparse', apiHref: '/vtl/api/sparse.html', summary: 'CPU COO and CSR sparse tensor containers' },
      { name: 'vtl.datasets', apiHref: '/vtl/api/datasets.html', summary: 'MNIST, CIFAR-10, IMDB loaders & DataLoader samplers' },
      { name: 'vtl.nn.data', apiHref: '/vtl/api/data.html', summary: 'Neural network batching and DataLoader pipelines' },
      { name: 'vtl.npy', apiHref: '/vtl/api/npy.html', summary: 'Typed NumPy .npy binary array reader & writer' },
      { name: 'vtl.npz', apiHref: '/vtl/api/npz.html', summary: 'Compressed NumPy .npz multi-array archive reader & writer' },
      { name: 'vtl.csv', apiHref: '/vtl/api/csv.html', summary: 'Numeric CSV tensor input and output' },
      { name: 'vtl.ml.metrics', apiHref: '/vtl/api/metrics.html', summary: 'Classification and regression evaluation metrics' },
      { name: 'vtl.profiler', apiHref: '/vtl/api/profiler.html', summary: 'Execution timing and kernel profiling utilities' },
      { name: 'vtl.graph', apiHref: '/vtl/api/graph.html', summary: 'Computational graph inspection and visualization helpers' },
    ],
  },
];

export const VTL_PARITY_LEDGER: ParityRow[] = [
  {
    domain: 'Array creation & manipulation',
    status: 'Implemented',
    notes: 'Zeros/ones/arange/linspace/vander, reshape/transpose views, stacking, padding, sorting; copy-vs-view audit ongoing.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/NUMPY_PARITY.md',
  },
  {
    domain: 'Indexing & set operations',
    status: 'Implemented',
    notes: 'Advanced/mixed indexing, unique, searchsorted, take/take_nd/put families, and boolean masks.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/NUMPY_PARITY.md',
  },
  {
    domain: 'Math, reductions & statistics',
    status: 'Implemented',
    notes: 'Ufuncs with out/where masks, VSL AVX2 transcendental & pairwise sum kernels, quantiles, and histograms.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/NUMPY_PARITY.md',
  },
  {
    domain: 'FFT & linear algebra',
    status: 'Implemented',
    notes: 'VSL PocketFFT modules plus VSL-backed matmul, solve, QR, LU, Cholesky, SVD, pinv, and eigensolvers.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/NUMPY_PARITY.md',
  },
  {
    domain: 'Autograd & transforms',
    status: 'Implemented',
    notes: 'Reverse-mode graphs with native f32 AVX2 SGEMM autograd (vtl#1057), single-traversal fused backward gates, vmap, analytic jacobian, and jvp.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/PYTORCH_PARITY.md',
  },
  {
    domain: 'Neural networks & quantization',
    status: 'Partial',
    notes: 'Sequential API, Linear, im2col+BLAS Conv2D, GRU/LSTM, Tiled Causal SDPA + KVCache, RoPE, SwiGLU, Adam/AdamW/SGD, INT8 quantization; some CUDA backward paths still land.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/PYTORCH_PARITY.md',
  },
  {
    domain: 'GPU backends (CUDA / Vulkan / VCL)',
    status: 'Partial',
    notes: 'Opt-in CUDA and Vulkan paths for Linear/Conv2D/activations/Adam; OpenCL compute dispatch remains incomplete.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/BURN_PARITY.md',
  },
  {
    domain: 'Serialization & data pipelines',
    status: 'Implemented',
    notes: 'Safetensors (1,220.5 MB/s save / 1,256.3 MB/s load), NPY/NPZ archives, CSV I/O, sequential checkpoints, MNIST/CIFAR-10/IMDB loaders, and DataLoader.',
    trackerHref: 'https://github.com/vlang-science/vtl/blob/main/docs/PYTORCH_PARITY.md',
  },
];

export const VTL_BENCHMARKS: VtlBenchmarkRow[] = [
  {
    workload: 'RMSNorm f32 ([1, 8, 256, 64])',
    baseline: 'NumPy 2.5.5: 0.161 ms (6.53 GB/s) · C -O3 -march=native: 0.070 ms (15.04 GB/s)',
    result: '0.066 ms · 15.80 GB/s (2.42x vs NumPy · 1.06x vs C)',
    notes: 'Pure-V vlib/simd F32x8 kernel + uninitialized float output allocation, taskset -c 0, -prod (vtl#1090, 381a2630).',
  },
  {
    workload: 'Softmax f32 (dim=-1, [1, 8, 256, 64])',
    baseline: 'NumPy 2.5.5: 0.399 ms (2.63 GB/s) · C -O3 -march=native: 0.516 ms (2.03 GB/s)',
    result: '0.122 ms · 8.57 GB/s (3.26x vs NumPy · 4.23x vs C)',
    notes: 'Pure-V vlib/simd F32x8 minimax exp + 3-pass fused softmax, taskset -c 0, -prod (vtl#1090, 381a2630).',
  },
  {
    workload: 'la.matmul[f32] (512 x 512)',
    baseline: 'Single-core AVX2 SGEMM hardware throughput',
    result: '1.984 ms · 135.32 GFLOP/s',
    notes: 'AMD Ryzen 9 5900X, taskset -c 0, -prod (vtl#1057).',
  },
  {
    workload: 'la.matmul[f32] (1024 x 1024)',
    baseline: 'Single-core AVX2 SGEMM hardware throughput',
    result: '16.150 ms · 132.97 GFLOP/s',
    notes: 'Sustained single-core f32 throughput on pinned core 0.',
  },
  {
    workload: 'autograd.Variable.matmul[f32] (1024 x 1024)',
    baseline: 'Forward vs Forward + Backward reverse-mode AD',
    result: '16.534 ms fwd (129.88 GFLOP/s) · 55.726 ms fwd+bwd (115.61 GFLOP/s)',
    notes: 'Native f32 AVX2 SGEMM autograd path; minimal tape overhead vs raw matmul.',
  },
  {
    workload: 'Conv2D f32 ([4,32,28,28] * [64,32,3,3])',
    baseline: 'Prior VTL: 46.366 ms · NumPy 2.5.5: 34.064 ms',
    result: '1.590 ms · 72.73 GFLOP/s (29.17x speedup)',
    notes: 'im2col + BLAS path (vtl#1057).',
  },
  {
    workload: 'Tiled Causal SDPA f32 ([1,8,256,64])',
    baseline: 'GCC 16 -O3 -march=native C: 6.810 ms · NumPy 2.5.5: 23.041 ms',
    result: '4.652 ms (1.46x vs GCC 16 C · 4.95x vs NumPy)',
    notes: 'Online softmax + GQA tiled causal attention (vtl#1057), single-core pinned.',
  },
  {
    workload: 'Safetensors I/O (64 MiB f32)',
    baseline: 'Zero-copy / buffered tensor serialization throughput',
    result: '1,220.5 MB/s save · 1,256.3 MB/s load',
    notes: 'Measured on Ryzen 9 5900X with -prod binary (vtl#1057).',
  },
];
