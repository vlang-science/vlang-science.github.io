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

export const LLAMAV_META = {
  creatorHandle: '@james-yusuke',
  creatorName: 'Yuu',
  creatorUrl: 'https://github.com/james-yusuke',
  copyright: 'Copyright (c) 2026 Yuu',
  license: 'MIT License',
  maintainerTeam: '@vlang-science/inference-maintainers',
  repoUrl: 'https://github.com/vlang-science/llama.v',
  projectUrl: 'https://github.com/orgs/vlang-science/projects/9',
  readmeJaUrl: 'https://github.com/vlang-science/llama.v/blob/main/README-ja.md',
  engineParityUrl: 'https://github.com/vlang-science/llama.v/blob/main/docs/engine-parity.md',
  licenseUrl: 'https://github.com/vlang-science/llama.v/blob/main/LICENSE',
  parityBaseline: 'llama.cpp v1.1.1 (1579b0254)',
  vVersion: 'V 0.5.3 (ed03b9e)',
} as const;

export const LLAMAV_QUICKSTART_CLI = `git clone https://github.com/vlang-science/llama.v.git
cd llama.v
v install --locked
v -prod -o llama-v .
./llama-v -m models/stories260K.gguf -p 'Once upon a time' -n 32`;

export const LLAMAV_ENGINE_SNIPPET = `import engine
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
    family: 'Gemma 1–4 & TinyGemma3',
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
    engineStack: 'vtl + vsl.blas (sgemv) + vsl.float.float32 + Pure-V packed GGUF integer inner products',
    verificationStatus: 'Linux, macOS & Windows CI (stories260K + extended Apple Silicon & reference parity fixtures)',
  },
  {
    backend: 'Vulkan',
    buildFlag: '-d vulkan',
    runtimeFlag: '--backend vulkan / --gpu',
    engineStack: 'vtl dense Vulkan tensors + vsl.vulkan packed GGUF projection compute shaders',
    verificationStatus: 'Mesa Lavapipe CI (Linux) + Apple M4 MoltenVK 1.4.2 hardware projection & inference',
  },
  {
    backend: 'NVIDIA CUDA',
    buildFlag: '-d cuda_driver',
    runtimeFlag: '--backend cuda',
    engineStack: 'NVIDIA Driver API + embedded PTX projection kernel (Pascal SM 6.0+)',
    verificationStatus: 'Built & packaged in Windows x86-64 CI; NVIDIA device inference verification pending',
  },
  {
    backend: 'Apple Metal',
    buildFlag: '-d metal',
    runtimeFlag: '--backend metal',
    engineStack: 'macOS Metal system framework + embedded dense & packed GGUF compute shader',
    verificationStatus: 'Apple M4 hardware-verified (stories260K, Qwen3.5-0.8B, Loggenix MoE, Llama 3.2 1B, LFM2-350M)',
  },
  {
    backend: 'OpenCL',
    buildFlag: '-d opencl',
    runtimeFlag: '--backend opencl',
    engineStack: 'OpenCL C 1.2 runtime-compiled embedded kernels (GPUs, accelerators & CPU devices)',
    verificationStatus: 'PoCL CPU tested in Linux CI + Apple M4 hardware-verified across 10 text & multimodal fixtures',
  },
];

export const LLAMAV_CAPABILITIES: LlamaVCapabilityCard[] = [
  {
    name: 'GBNF & JSON Schema',
    title: 'Constrained Grammar & Schema Decoding',
    badge: '--grammar · --json-schema',
    summary:
      'Constrains generated tokens via GBNF (--grammar / --grammar-file) or JSON Schema (--json-schema / --json-schema-file -> GBNF), including deferred literal/token triggers (--grammar-trigger-word / --grammar-trigger-token).',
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
    name: 'Multi-Sequence KV',
    title: 'Interleaved & Shared-Prefix Batch Cache',
    badge: 'BatchContext · SharedBatchContext',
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
