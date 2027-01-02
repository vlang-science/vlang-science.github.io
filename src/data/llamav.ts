export interface LlamaVModelFamily {
  family: string;
  ggufArchs: string;
  verifiedModels: string;
  capabilities: string;
}

export interface LlamaVBackendRow {
  backend: string;
  buildFlag: string;
  runtimeFlag: string;
  engineStack: string;
  verificationStatus: string;
}

export interface LlamaVCapabilityCard {
  name: string;
  title: string;
  badge: string;
  summary: string;
}

export interface LlamaVBenchmarkRow {
  category: string;
  workload: string;
  llamaV: string;
  comparison: string;
  notes: string;
}

export interface LlamaVDropInSurface {
  surface: string;
  dispatch: string;
  details: string;
}

export const LLAMAV_META = {
  version: 'v0.2.2',
  creatorName: 'Yuu',
  creatorUrl: 'https://github.com/james-yusuke',
  copyright: 'Copyright (c) 2026 Yuu',
  license: 'MIT License',
  repoUrl: 'https://github.com/vlang-science/llama.v',
  releaseUrl: 'https://github.com/vlang-science/llama.v/releases/tag/v0.2.2',
  projectUrl: 'https://github.com/orgs/vlang-science/projects/9',
  readmeJaUrl: 'https://github.com/vlang-science/llama.v/blob/main/README-ja.md',
  engineParityUrl: 'https://github.com/vlang-science/llama.v/blob/main/docs/engine-parity.md',
  benchmarkUrl: 'https://github.com/vlang-science/llama.v/blob/main/docs/head-to-head-benchmark.md',
  licenseUrl: 'https://github.com/vlang-science/llama.v/blob/main/LICENSE',
  parityBaseline: 'llama.cpp v1.1.1 (1579b0254)',
  vVersion: 'V 0.5.3 (d339825c96)',
} as const;

export const LLAMAV_QUICKSTART_CLI = `# Install prebuilt binary (macOS & Linux Homebrew)
brew install vlang-science/tap/llama-v

# Or install as a V module for embedding import llama_v.engine
v install --git https://github.com/vlang-science/llama.v

# Or build the CLI binary from source with V 0.5.3
git clone https://github.com/vlang-science/llama.v.git && cd llama.v
v install --locked && v -prod -o llama-v .

# 1:1 drop-in CLI, OpenAI server & llama-bench
llama-v -m models/stories260K.gguf -p 'Once upon a time' -n 64
llama-v server -m models/stories260K.gguf --port 8080 --api-key "$LLAMA_API_KEY"
llama-v bench -m models/stories260K.gguf -o md`;

export const LLAMAV_ENGINE_SNIPPET = `// Install module: v install --git https://github.com/vlang-science/llama.v
import llama_v.engine
import os

fn main() {
	mut model := engine.open_model(os.join_path('models', 'stories260K.gguf'))!
	defer { model.close() or { panic(err) } }

	tokens := model.tokenize('Once upon a time', 32)!
	mut ctx := model.new_context(64)!
	defer { ctx.close() }

	mut logits := ctx.decode(tokens)!
	next := engine.sample(mut logits, 0)!
	println('next_token_id=\${next}')
}`;

export const LLAMAV_BENCHMARK_HIGHLIGHTS = [
  {
    kicker: 'CPU Generation vs llama.cpp',
    metric: '12,214.5 tok/s',
    delta: '1.92x faster than llama.cpp (6,370 tok/s)',
    detail: 'Same-host stories260K.gguf, greedy --temp 0, exact 512-token SHA256 parity; 6.06 ms load+prompt (37.8x faster than llama.cpp 229 ms).',
  },
  {
    kicker: 'Batched Prefill GEMM',
    metric: '60,425 t/s (pp32)',
    delta: '6.79x to 12.63x vs prior main baseline',
    detail: 'llama-bench on stories260K.gguf: pp32 60,425 t/s (12.63x), pp64 45,945 t/s (9.78x), pp128 29,309 t/s (7.35x), pp256 25,392 t/s (6.79x).',
  },
  {
    kicker: 'Shared Prefix KV Cache TTFT',
    metric: '1.12 ms warm TTFT',
    delta: '47.6x vs prior cold baseline · 13.29x warm/cold',
    detail: 'llama-server with 237 cached prefix tokens: cold TTFT 53.42 ms -> 9.23 ms (5.79x), warm prefix-hit 4.22 ms -> 1.12 ms (13.29x single-version warm vs cold on 397 cached tokens).',
  },
  {
    kicker: 'Direct INT8 Quantized Kernels',
    metric: 'Up to 7.44x speedup',
    delta: 'Q5_K 7.44x · Q4_K 3.60x · Q6_K 3.05x · Q4_0 1.51x',
    detail: '1024x1024 batch=16 projections using 64 KiB lock-free f16_lut + vlib/simd Q8_K kernels with Online FlashAttention GQA and atomic ProjectionPool.',
  },
];

export const LLAMAV_BENCHMARK_ROWS: LlamaVBenchmarkRow[] = [
  {
    category: 'Head-to-Head vs llama.cpp',
    workload: 'CPU Generation (stories260K.gguf, greedy --temp 0)',
    llamaV: '12,214.5 tok/s',
    comparison: '1.92x faster than llama.cpp (6,370 tok/s)',
    notes: 'Same-host v0.2.0 run with exact 512-token SHA256 output parity.',
  },
  {
    category: 'Head-to-Head vs llama.cpp',
    workload: 'Cold Load + Prompt Processing (stories260K.gguf)',
    llamaV: '6.06 ms',
    comparison: '37.8x faster than llama.cpp (229 ms)',
    notes: 'mmap page hints (+ --no-mmap / --mlock support) and zero-alloc project_logits.',
  },
  {
    category: 'Batched Prefill GEMM',
    workload: 'llama-bench pp32 / pp64 (stories260K.gguf)',
    llamaV: '60,425 t/s · 45,945 t/s',
    comparison: '12.63x (pp32) · 9.78x (pp64) vs prior main baseline',
    notes: 'Ryzen 9 5900X, -O3 -march=native, exact 512-token SHA256 parity.',
  },
  {
    category: 'Batched Prefill GEMM',
    workload: 'llama-bench pp128 / pp256 (stories260K.gguf)',
    llamaV: '29,309 t/s · 25,392 t/s',
    comparison: '7.35x (pp128) · 6.79x (pp256) vs prior main baseline',
    notes: 'Batched Prefill GEMM + Online FlashAttention with GQA head grouping.',
  },
  {
    category: 'Shared Prefix KV Cache',
    workload: 'llama-server Cold TTFT (237 cached prefix tokens)',
    llamaV: '9.23 ms',
    comparison: '5.79x faster than prior cold baseline (53.42 ms)',
    notes: 'Multi-turn shared prefix KV cache with lock-free atomic work-stealing ProjectionPool.',
  },
  {
    category: 'Shared Prefix KV Cache',
    workload: 'llama-server Warm Prefix-Hit TTFT (237 / 397 cached tokens)',
    llamaV: '1.12 ms (237 cached)',
    comparison: '47.6x vs prior cold baseline (4.22 ms -> 1.12 ms) · 13.29x single-version warm vs cold (397 cached)',
    notes: 'Reuses prefix KV blocks without recomputing shared system/conversation turns.',
  },
  {
    category: 'Direct INT8 Kernels',
    workload: 'Quantized GEMM (1024x1024, batch=16): Q5_K / Q4_K / Q6_K / Q4_0',
    llamaV: '7.44x / 3.60x / 3.05x / 1.51x',
    comparison: '64 KiB lock-free f16_lut + vlib/simd Q8_K integer inner products',
    notes: 'Zero-alloc projection path with sync.stdatomic work-stealing ProjectionPool.',
  },
];

export const LLAMAV_DROPIN_SURFACES: LlamaVDropInSurface[] = [
  {
    surface: '1:1 Multi-Binary Dispatch',
    dispatch: 'argv[0] symlink or subcommand: llama-cli, llama-server, llama-bench, llama-embedding, llama-tokenize',
    details: 'A single compiled llama-v executable dispatches by subcommand or symlink name for drop-in llama.cpp CLI and tooling workflows.',
  },
  {
    surface: 'OpenAI + Native HTTP Server',
    dispatch: '/v1/chat/completions (SSE + JSON Schema GBNF), /v1/completions, /v1/embeddings, /v1/models',
    details: 'Also serves native endpoints (/completion, /tokenize, /detokenize, /health, /props, /slots, /metrics) with --api-key protection via x.secret.',
  },
  {
    surface: 'Built-In llama-bench',
    dispatch: 'llama-v bench -m <model.gguf> -o md | json | csv',
    details: 'Runs reproducible prompt-processing (pp32/pp64/pp128/pp256) and token-generation sweeps with Markdown, JSON, and CSV output.',
  },
  {
    surface: 'v0.2.0 Engine Architecture',
    dispatch: 'FlashAttention GQA · sync.stdatomic ProjectionPool · mmap / --no-mmap / --mlock',
    details: 'Combines Online FlashAttention with GQA head grouping, lock-free atomic work-stealing ProjectionPool, zero-alloc project_logits, mmap page hints, and 7 native prebuilt release targets.',
  },
];

export const LLAMAV_MODEL_FAMILIES: LlamaVModelFamily[] = [
  {
    family: 'Llama & SmolLM',
    ggufArchs: 'llama',
    verifiedModels: 'stories260K, stories15M (4 variants), stories42M, SmolLM2-135M(-Instruct), Llama 3.2 1B Instruct Q4_0',
    capabilities: 'Causal GQA attention, SentencePiece & Llama 3 BPE tokenization, sharded GGUF files',
  },
  {
    family: 'Qwen2 / Qwen3 / Qwen3.5',
    ggufArchs: 'qwen2, qwen3, qwen3moe, qwen35',
    verifiedModels: 'Qwen2.5-0.5B-Instruct, Qwen2.5-Coder FIM, Qwen3-0.6B, DeepSeek-R1-Distill-Qwen 1.5B, Qwen3.5 0.8B/2B/4B/9B, Loggenix MoE',
    capabilities: 'MoE routing, --thinking / --until-answer mode, Qwen3.5 Gated DeltaNet recurrent state + rollback',
  },
  {
    family: 'Qwen3-VL & Qwen3-ASR',
    ggufArchs: 'qwen3vl',
    verifiedModels: 'Qwen3-VL-2B (--mmproj + --image), Qwen3-ASR-0.6B (--mmproj + --audio)',
    capabilities: 'Spatial M-RoPE + 3 DeepStack image projections; WAV/FLAC/MP1-3 mono 16 kHz audio transcription',
  },
  {
    family: 'Gemma 1-4 & TinyGemma3',
    ggufArchs: 'gemma, gemma2, gemma3, gemma4',
    verifiedModels: 'Gemma 2B, Gemma 2 2B, Gemma 3 270M, TinyGemma3, Gemma 4 E2B (multimodal), Gemma 4 26B-A4B MoE (IQ1_S)',
    capabilities: 'Local/global sliding-window attention, logit soft-capping, Gemma 4 E2B image/audio/video & 8-of-128 MoE routing',
  },
  {
    family: 'EmbeddingGemma 1 & 2',
    ggufArchs: 'gemma-embedding, gemma-embedding2',
    verifiedModels: 'EmbeddingGemma 300M (768-d), EmbeddingGemma 2 (text, image, audio, sampled video)',
    capabilities: 'Bidirectional attention, mean/cls/last/none pooling, streaming audio push/step/flush & VideoEmbedding',
  },
  {
    family: 'Phi-3, BitNet, GPT-2 & LFM2',
    ggufArchs: 'phi3, bitnet, gpt2, lfm2',
    verifiedModels: 'Phi-3 Mini 4K & 128K (MIT Q4_K_M), BitNet b1.58-large 700M (Q2_K & TQ2_0), DistilGPT2, LFM2-350M Q4_0',
    capabilities: 'LongRoPE 128K factors, fused QKV/SwiGLU, ternary TQ2_0 BitNet, causal conv1d + attention in LFM2',
  },
];

export const LLAMAV_GGUF_FORMATS = [
  'F32', 'F16', 'BF16', 'F8_E4M3',
  'Q1_0', 'Q2_0', 'Q4_0', 'Q4_1', 'Q5_0', 'Q5_1', 'Q8_0',
  'Q2_K', 'Q3_K', 'Q4_K', 'Q5_K', 'Q6_K',
  'IQ1_S', 'IQ1_M', 'IQ2_XXS', 'IQ2_XS', 'IQ2_S', 'IQ3_XXS', 'IQ3_S', 'IQ4_NL', 'IQ4_XS',
  'TQ1_0', 'TQ2_0', 'MXFP4', 'NVFP4',
];

export const LLAMAV_BACKENDS: LlamaVBackendRow[] = [
  {
    backend: 'CPU (Default)',
    buildFlag: 'Default (no flags)',
    runtimeFlag: '--backend cpu',
    engineStack: 'vtl + vsl.blas + 64 KiB f16_lut + vlib/simd Q8_K + Online FlashAttention GQA + sync.stdatomic ProjectionPool',
    verificationStatus: 'Prebuilt Linux x86_64 & macOS ARM64 tarballs + CI (12,214.5 tok/s, exact 512-token SHA256 parity)',
  },
  {
    backend: 'Vulkan',
    buildFlag: '-d vulkan',
    runtimeFlag: '--backend vulkan / --gpu',
    engineStack: 'vtl dense Vulkan tensors + vsl.vulkan packed GGUF projection compute shaders',
    verificationStatus: 'Prebuilt Linux x86_64 & macOS ARM64 tarballs; Mesa Lavapipe CI + Apple M4 MoltenVK verified',
  },
  {
    backend: 'NVIDIA CUDA',
    buildFlag: '-d cuda_driver',
    runtimeFlag: '--backend cuda',
    engineStack: 'NVIDIA Driver API + embedded PTX projection kernel (Pascal SM 6.0+)',
    verificationStatus: 'Prebuilt Windows x86_64 CUDA release target in CI; NVIDIA device inference verification pending',
  },
  {
    backend: 'Apple Metal',
    buildFlag: '-d metal',
    runtimeFlag: '--backend metal',
    engineStack: 'macOS Metal system framework + embedded dense & packed GGUF compute shader',
    verificationStatus: 'Prebuilt macOS ARM64 Metal release target; Apple M4 hardware-verified across text & MoE models',
  },
  {
    backend: 'OpenCL',
    buildFlag: '-d opencl',
    runtimeFlag: '--backend opencl',
    engineStack: 'OpenCL C 1.2 runtime-compiled embedded kernels (GPUs, accelerators & CPU devices)',
    verificationStatus: 'Prebuilt Linux x86_64 OpenCL release target; PoCL CI + Apple M4 hardware-verified',
  },
];

export const LLAMAV_CAPABILITIES: LlamaVCapabilityCard[] = [
  {
    name: 'GBNF & JSON Schema',
    title: 'Constrained Grammar & Schema Decoding',
    badge: '--grammar · --json-schema',
    summary:
      'Constrains generated tokens in CLI and /v1/chat/completions via GBNF (--grammar / --grammar-file) or JSON Schema (--json-schema / --json-schema-file -> GBNF), including deferred literal/token triggers.',
  },
  {
    name: '6 Speculative Modes',
    title: 'Draft Model & 5 N-Gram Drafters',
    badge: '--model-draft · --spec-type',
    summary:
      'Supports greedy & probabilistic draft-model decoding plus 5 single-model history drafters: ngram-simple, ngram-map-k, ngram-map-k4v, shared-index ngram-mod, and persistent dynamic/static ngram-cache.',
  },
  {
    name: 'LoRA & aLoRA',
    title: 'Multi-Adapter & Activated LoRA Switching',
    badge: '--lora · --lora-scaled',
    summary:
      'Loads and composes multiple scaled GGUF LoRA adapters (model.load_lora) across token embeddings, dense layers, and routed experts, with activated LoRA (aLoRA) and set_loras preserving KV cache.',
  },
  {
    name: 'Control Vectors',
    title: 'Layer-Ranged Activation Steering',
    badge: '--control-vector',
    summary:
      'Combines scaled F32 direction.N vectors across inclusive block ranges (--control-vector-layer-range) via model.load_control_vectors and set_control_vector without invalidating populated KV caches.',
  },
  {
    name: 'Shared-Prefix KV',
    title: 'Multi-Turn Prefix Reuse & Batch Cache',
    badge: '1.12 ms warm TTFT · 47.6x',
    summary:
      'Interleaves multiple sequences over one projection backend with shared-prefix KV caching (BatchToken.shared_with, share_sequence_range), range eviction/position shifts, recurrent rollback, and save_state/restore_state.',
  },
  {
    name: 'Samplers & Multimodal',
    title: 'Full Sampler Pipeline & Media I/O',
    badge: 'Mirostat · DRY · Adaptive-P',
    summary:
      'Configurable sampler order (penalties, DRY, top-k, top-p, min-p, XTC, top-n-sigma, Mirostat v1/v2, adaptive-p, infill FIM) plus native image (stbi), WAV/FLAC/MP1-3 audio, and FFmpeg video embeddings.',
  },
];
