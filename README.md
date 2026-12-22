# AI Models Hub

**English** · [Русский](README.ru.md)

A public catalog and independent GitHub Container Registry (GHCR) mirror of local AI model weights.

**[Browse and filter the catalog](https://danilfg.github.io/ai-models/)** · [Registry snapshots and exact download commands](https://github.com/danilfg/ai-models/releases) · [Packages](https://github.com/danilfg/ai-models/packages) · [Model manifest](models.json) · [License audit for every model](LICENSES.md)

**101 model entries across 18 task categories, plus 11 video production tools.** Choose a task: text/reasoning, coding, translation, photo analysis, image generation/editing, video analysis/generation, audio analysis/generation, speech recognition/synthesis, music analysis/generation, browser agents, extraction, semantic search or OCR. Filter by system RAM, dedicated GPU VRAM, Apple unified memory, format, OS, download source, and Open WebUI compatibility. [Browse video production tools](https://danilfg.github.io/ai-models/?task=video_tools) directly in the main catalog. English is the default; switch languages using **EN / RU**. Your choice is remembered across pages. Dates are verified HF repository publication dates unless an official model release date is available. Every model has a bilingual description, example uses and limitations. Download sizes are shown separately from RAM: exact Registry payload for the verified digest, selected HF files when identifiable, otherwise the complete HF repository (not necessarily the required download).

[Model directory](#all-models-by-primary-task) · [Video production tools](#video-production-tools)

## Use models in Open WebUI (recommended)

**[Download Open WebUI](https://danilfg.github.io/ai-models/openwebui.html)** — official Desktop installers for macOS (Intel and Apple Silicon), Windows and Linux.

1. Install and open the original Open WebUI Desktop; select **Get Started** and enable its optional llama.cpp runtime.
2. Select a compatible GGUF model. Click **Download from GitHub**, download its file or ZIP. For big models, download all parts and use the catalog's local browser assembly (Chrome/Edge). Alternatively use Hugging Face.
3. Place the GGUF files together in the folder shown in Desktop Settings → Models, including any projector and shards. Restart Desktop and select your model in a new chat.

[Official Desktop source](https://github.com/open-webui/desktop) · [Open WebUI license](https://docs.openwebui.com/license/). Images, video and audio require local generation services; the chat interface remains the same.

## Direct model downloads from GitHub

**Download without a terminal:** Open a model in the [catalog](https://danilfg.github.io/ai-models/), click **Download from GitHub**, and download the ZIP or model file. For large models, start all file downloads in Chrome/Edge, allow multiple downloads if asked, wait until they finish, and click **Assemble downloaded files**. Missing downloads can be retried individually. A model in the Registry is not necessarily ready for browser download; the catalog's GitHub download filter shows published releases only. For FLUX.2 Klein, the complete folder must be loaded into a local image runtime and connected to Open WebUI, not copied into the chat-model folder.

The original public packages stay in [GitHub Registry](https://github.com/danilfg/ai-models/packages). OCI layers cannot be fetched directly by the browser because of authorization/CORS. The [release publishing workflow](https://github.com/danilfg/ai-models/actions/workflows/publish-browser-models.yml) copies verified original files into GitHub Releases. Small complete packages get a single ZIP; single files below the limit download directly. GitHub allows less than 2 GiB per release asset, so larger files are split into up-to-1-GiB parts. Download the files and use the browser's assembly button to restore original paths and verify SHA-256 locally. Choose a separate output folder with space for a second copy; if assembly fails, remove only the incomplete output folder before retrying. Without folder access, concatenate parts of each original file in numerical order using `cat part0001 part0002 > model.gguf` (macOS/Linux) or `copy /b part0001+part0002 model.gguf` (Windows cmd), restoring paths using download-index.json. Large checkpoints cannot be hosted as one physical GitHub release asset. Until published, the catalog displays status rather than a broken download link. Advanced users can still run `ai-models pull MODEL_ID`.

## Media generation in chat

- **Images:** Z-Image Turbo, Qwen-Image, FLUX.2 Klein 4B — local Image API using the complete downloaded Diffusers checkpoint. Python 3.10+ and appropriate PyTorch / Diffusers versions are required.
- **8 GB Apple Silicon:** Stable Diffusion 1.5 FP16 can be used via ComfyUI (experimental 512×512, batch 1, low VRAM). The smaller SD 1.5 / 2.1 and BK-SDM Tiny Core ML ZIP versions are native-app alternatives, not direct Open WebUI imports. They are upstream-only under the current license policy.
- **Video / image editing:** ComfyUI with a matching API workflow (Wan 2.1 / 2.2, LTX-2, Qwen-Image-Edit). Enable the feature in Settings → Images & Videos, connect ComfyUI, upload the API workflow and map its nodes. Your Open WebUI backend must support the feature; video needs a chat model with Native function calling. ComfyUI may require repackaged weights rather than the original mirrored files; follow the workflow's instructions.
- **Speech:** Kokoro or Chatterbox via a compatible TTS server in Audio settings; use the model's runtime guide. The server may require additional model files.
- **Music / sounds:** ACE-Step 1.5 via its local API, AudioLDM2 via our local OpenAPI audio server. In Settings → Integrations → Tools, add the OpenAPI server, verify the connection and enable the tools in chat with a tool-capable chat model. ACE-Step uses task creation and polling; AudioLDM2 returns a WAV download link. This is not a native Music button.

```bash
python -m venv .media-venv
# Activate the environment according to your operating system.
python -m pip install "diffusers>=0.37" transformers accelerate torch fastapi uvicorn pillow scipy sentencepiece protobuf
python scripts/media_server.py z-image-turbo "/path/to/complete-model-folder"
# or: python scripts/media_server.py audioldm2 "/path/to/complete-model-folder"
```

The service listens only on 127.0.0.1:7865 and loads local weights with Hugging Face offline mode enabled. For images enable Image Generation, add an OpenAI-compatible connection pointing to `http://127.0.0.1:7865/v1` and specify the model ID; for audio add `http://127.0.0.1:7865` as an OpenAPI tool server. These instructions target local Desktop, not a remote container. Dependencies install separately. Full checkpoint inference and end-to-end GPU integration have not been tested. [ComfyUI setup](https://docs.openwebui.com/features/images/comfyui/) · [Video](https://docs.openwebui.com/features/images/video/) · [OpenAPI tools](https://docs.openwebui.com/features/tools/openapi-servers/).

## Offline first launch (Apple Silicon test kit)

The official Desktop installer requires internet for setup and may abort while downloading its default embedding model ([upstream issue #354](https://github.com/open-webui/desktop/issues/354)). Before clicking **Get Started** or retrying a failed startup, open Desktop **Settings → General → Advanced → Environment variables** and add `OFFLINE_MODE=true` and `HF_HUB_OFFLINE=1`. Under **Settings → Open WebUI**, disable **Auto Update**. This prevents model fetches but does not install missing Python/backend, llama.cpp or support-model files. See [the official offline instructions](https://docs.openwebui.com/tutorials/maintenance/offline-mode/).

The independent [Apple Silicon offline test kit](https://danilfg.github.io/ai-models/openwebui.html#offline-kit) prepares those files separately and keeps the original signed Desktop DMG unchanged. [Build workflow](https://github.com/danilfg/ai-models/actions/workflows/build-openwebui-offline.yml) · [Test release and actual sizes](https://github.com/danilfg/ai-models/releases/tag/openwebui-offline-v0.1.0) · [Source and installation instructions](offline/macos-arm64/README.md). The kit uses an unsigned setup script, not a new Apple-signed installer; no macOS security settings need to be disabled. The release is published only after offline service smoke checks. A clean desktop GUI launch must still be validated on a user's Mac. Download chat model weights separately from our catalog.

## Download weights

Install [ORAS](https://oras.land/docs/installation/) and the Python client:

```bash
pip install git+https://github.com/danilfg/ai-models.git
ai-models list --ram 16 --task speech_in
ai-models list --unified 16 --task video_out
ai-models list --vram 8 --task video_out
ai-models list --memory 32 --no-experimental
ai-models tools --category editing
ai-models pull whisper-base-multilingual
```

For reproducible downloads, use the exact digest from a release:

```bash
ai-models pull MODEL_ID --version sha256:YOUR_DIGEST
```

The client verifies SHA-256 checksums and reconstructs original files, including large shards and subdirectories. Legacy packages can also be downloaded directly using `oras pull ghcr.io/danilfg/ai-models/MODEL_ID:latest -o ./models/MODEL_ID`. New v2 packages require the client to reconstruct chunks. No model is converted during transfer; GGUF stays GGUF, Safetensors stays Safetensors.

For upstream downloads, each model links to its Hugging Face repository and file list. For full checkpoints use `hf download OWNER/MODEL --local-dir ./MODEL` after installing the Hugging Face CLI. Gated models may require acceptance of the original terms.

## Registry and availability

- **Mirrored:** GHCR manifest digest was verified by the synchronization job. This is not the same as anonymous access.
- **Public access:** unauthenticated registry access was verified separately.
- **Pending / failed:** not yet confirmed, or the latest attempt failed. Failed updates retain any previous verified manifest.
- **Upstream only:** the model's reviewed license or access conditions are incompatible with unattended public mirroring, or require additional owner confirmation. The catalog links to the original source and explains why. No claim is made that these weights are in GHCR.

New GHCR packages may default to private even in a public GitHub repository. The owner can change each eligible package's visibility in its package settings, then rerun the workflow to verify anonymous pulling. Private packages require an authorized `oras login ghcr.io`.

Weights are stored in packages, not Git history. Sync runs on catalog changes, manually, and weekly (Sunday 04:17 UTC). Each model has its own job; errors do not stop other models. The release includes the registry snapshot as machine-readable JSON. Each new format-v2 checkpoint stores original paths, source revision, license and checksums; chunks are bounded to 1 GiB. Updates preserve previous working versions.

## Model licenses and redistribution

Reviewed on **21 December 2026** using upstream model cards and, for the previously unapproved checkpoints, the published license agreements. See [LICENSES.md](LICENSES.md) for all 97 entries, official Hugging Face sources, exact terms, and the redistribution decision for each checkpoint.

| License / decision | Models | GHCR policy |
|---|---:|---|
| Apache 2.0 | 61 | Allowed, subject to upstream notices and license |
| MIT | 13 | Allowed, preserve copyright and license |
| CC BY 4.0 (Magenta RealTime 3) | 1 | Allowed, preserve attribution, full license, and upstream usage terms |
| Qwen Community 1.0 (Qwen3.8 Flash Next) | 1 | Allowed for this mirror under the reviewed terms; custom license is checked against the reviewed revision |
| Remaining models | 21 | Upstream only: gated, territorial, recipient-acceptance, purpose/revenue confirmation or unverified terms |
| **Total** | **97** | **76 eligible for mirroring; 21 upstream only** |

Eligibility is not evidence that a package is already uploaded. See the [live registry snapshot](https://github.com/danilfg/ai-models/releases) and [catalog](https://danilfg.github.io/ai-models/) for actual package status. The licenses apply to the **weights**, not merely the inference code. Commercial use is not universally allowed even when redistribution is permitted.

Important restrictions:

- Qwen3.8 Flash Next requires the original license and copyright. Commercial model-as-a-service and AI work-assistant businesses require a separate license; large products/services have an attribution requirement.
- Devstral 2 has a modified MIT license with a preceding-month consolidated revenue ceiling for the company or employer.
- Tencent HY-MT1.5 excludes the EU, UK and South Korea; a global GHCR mirror is therefore not enabled.
- MusicGen Large, MERT, F5-TTS and SeamlessM4T have CC BY-NC 4.0 terms; AudioLDM 2 has CC BY-NC-SA 4.0. Their noncommercial redistribution rights are documented, but mirroring is not enabled until the owner's noncommercial-purpose confirmation.
- Gated checkpoints remain available through their original publisher access process even when redistribution may otherwise be allowed. An anonymous mirror is not used to circumvent access or recipient-agreement conditions.

The mirror preserves the original license and third-party notices. For Creative Commons weights it additionally ships a source/revision attribution file; custom terms are checked before copying weights. A changed or unknown license declaration, or a changed reviewed custom license text, blocks synchronization rather than silently accepting new terms. A project software license does not relicense upstream checkpoints.

## Memory and runtime

Memory profiles distinguish:
- **System RAM**: CPU memory; **VRAM**: dedicated GPU memory; **Apple unified memory**: shared CPU/GPU memory. A 6 GB VRAM result does not imply 6 GB system RAM.
- **Documented**: publisher/runtime documentation describes a specific configuration; **experimental**: community report, not verified here; **estimate**: planning guidance, not a measured minimum. The "Any" filter also shows legacy general estimates without a verified memory type. Specific filters exclude such untyped entries.
- Memory tiers do not guarantee inference. Select 8, 16, 24, 32, 64, 96, 128 GB or a custom value. Filter out experimental profiles with the checkbox or `--no-experimental`. Context length, resolution, clip duration, quantization and runtime change usage. Models labeled browser agents need a browser controller and tools; models do not crawl the internet on their own. Some pipelines require additional dependencies or auxiliary checkpoints described on their upstream page.

### Compact video generation

| Model (Hugging Face) | Profile | Runtime / evidence |
|---|---|---|
| [Stable Video Diffusion I2V](https://huggingface.co/stabilityai/stable-video-diffusion-img2vid) | Apple 8 GB, experimental | [VideoAi](https://github.com/lukaphp/VideoAi), very slow image-to-video; upstream only |
| [FastMetal 1.3B QAD](https://huggingface.co/FastVideo/FastMetal-1.3B-QAD) | Apple 16 GB+, documented | [FastVideo](https://github.com/hao-ai-lab/FastVideo/blob/main/docs/inference/support_matrix.md), validated on M4 Max |
| [FastMetal 5B QAD](https://huggingface.co/FastVideo/FastMetal-5B-QAD) | Apple 16 GB+, documented | Same matrix; text-to-video, 480p/720p, 81 frames |
| [LTX 2.3 MLX Q4](https://huggingface.co/dgrauet/ltx-2.3-mlx-q4) | Apple 16 GB+, experimental | [ollamadiffuser](https://github.com/LocalKinAI/ollamadiffuser) distilled low-RAM; upstream only |
| [CogVideoX 2B](https://huggingface.co/zai-org/CogVideoX-2b) | 4 GB **VRAM** | Diffusers FP16 with CPU offload and VAE optimizations |
| [FramePack](https://huggingface.co/lllyasviel/FramePackI2V_HY) | 6 GB **VRAM** | [FramePack](https://github.com/lllyasviel/FramePack), upstream only pending weight-license confirmation |
| [Wan 2.1 1.3B](https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B) | 8 GB **VRAM** | [DiffSynth-Studio](https://github.com/modelscope/DiffSynth-Studio/blob/main/docs/en/Model_Details/Wan.md), disk offload |
| [Wan 2.2 5B](https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B) | 8 GB **VRAM** | [ComfyUI native offload](https://docs.comfy.org/tutorials/video/wan/wan2_2), may require its file layout |

No confirmed 8 GB system-RAM-only video generation profile is claimed. Experimental Apple 8 GB support is not the same as 8 GB dedicated VRAM.

### Recent multimodal models

- [Muse Glimmer 1.5 30B INT4 GGUF](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF): Apache-2.0 weights with Usage Policy, text/vision/video understanding (no audio), code and agents. Exact files include the model, projector and optional DFlash-2 drafter. Approximately 15.7 GB text weights, 17.4 GB with projector, 19.2 GB including drafter; 24 GB is a short-context planning tier, 32 GB+ preferable. Not guaranteed on 16 GB total RAM.
- [LongCat-Video-Avatar 1.6](https://huggingface.co/meituan-longcat/LongCat-Video-Avatar-1.6): MIT weights; audio-driven avatar generation, including continuation and multi-character mode. Requires [LongCat-Video](https://huggingface.co/meituan-longcat/LongCat-Video) shared components, also catalogued. No confirmed small-memory claim.
- [LongCat-Video-Avatar 1.6 MLX BF16](https://huggingface.co/fedeinfe/LongCat-Video-Avatar-1.6-MLX-bf16): MIT community conversion. Reported on an M5 Max 64 GB, 47 GB peak at 480p; not independently tested here.

## Video production tools

[Searchable tool catalog](https://danilfg.github.io/ai-models/?task=video_tools) · [Machine-readable tools](tools.json) · `ai-models tools --search subtitles`

These are software/agent skills, not model checkpoints. They are listed with their official GitHub repositories rather than published as GGUF/weight packages. No RAM claim is made without a specific execution configuration. A coding agent, models, API credentials or media assets may still be required.

- [HyperFrames](https://github.com/heygen-com/hyperframes) — Edit footage and render HTML/GSAP motion projects to MP4. (Apache-2.0).
- [OpenMontage](https://github.com/OpenMontageInc/OpenMontage) — Workflows for research, script, assets, narration and final rendering. (AGPL-3.0).
- [Video Use](https://github.com/browser-use/video-use) — Remove filler words, retakes and pauses; add captions and overlays. (MIT).
- [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) — Code-based film styles and reusable animation techniques. (MIT (code); CC BY-NC 4.0 (docs/styles); CC BY 4.0 (demos)).
- [Video Shotcraft](https://github.com/Vincentwei1021/video-shotcraft) — Editable product promos with shot recipes and Remotion. (Apache-2.0 (code/docs)).
- [Brag](https://github.com/latent-spaces/brag) — Create short launch videos from a software project. (MIT).
- [AutoClip](https://github.com/zhouxiaoka/autoclip) — Cut long videos, podcasts and streams into captioned vertical clips. (MIT).
- [OpenMotion](https://github.com/nexu-io/openmotion) — Editable motion-graphics timeline and MP4 export with coding agents. (Apache-2.0 (repository code)).
- [Rea Video](https://github.com/JuneYaooo/rea-video) — Shot-by-shot breakdown and VIDEO.md description of video structure. (Apache-2.0).
- [FFmpeg Skill](https://github.com/kajisho5/ffmpeg-skill) — Local FFmpeg tools and MCP for trims, captions, reframing and exports. (MIT).
- [Explainer Video](https://github.com/doorlessai/explainer-video) — Code-rendered explainer animations with Three.js, WebGL and Canvas templates. (MIT).

See the tool catalog for dependency and asset-license qualifications; code licenses do not automatically license fonts, audio, templates or external provider outputs.

The catalog is generated from `models.json` and `tools.json`. To edit the catalog, update the corresponding manifest and run `python scripts/build_catalog.py`. Model weights keep their original upstream licenses; the repository's software license does not override them.

## Local Playground — download and try a model

Install Python 3.10+ and the local runtimes once. On macOS with Homebrew:

```bash
brew install oras llama.cpp whisper.cpp
python -m pip install --upgrade https://github.com/danilfg/ai-models/archive/refs/heads/main.zip
ai-models playground
```

On Windows or Linux, install [ORAS](https://oras.land/docs/installation/), [llama.cpp](https://github.com/ggml-org/llama.cpp) and [whisper.cpp](https://github.com/ggml-org/whisper.cpp) as needed. If the CLI is not on PATH, use `python -m ai_models playground`.

The browser opens a local dashboard: search models, select a memory tier, download verified files from GHCR, and launch the supported test interface. Cached files are reused after checksum validation. For direct launch:

```bash
ai-models try qwen3-1.7b-q8-0
ai-models try qwen2.5-vl-3b-instruct-q4-k-m
ai-models try whisper-base-multilingual
```

- **Chat, code, translation, and supported visual inputs:** the native [llama.cpp server chat](https://github.com/ggml-org/llama.cpp/tree/master/tools/server) for compatible GGUF models.
- **Speech recognition:** the [whisper.cpp server](https://github.com/ggml-org/whisper.cpp/tree/master/examples/server) with audio uploads and transcription.
- **Other formats and generation pipelines:** downloads and upstream documentation are available where permitted; image/video/music generation and other specialist inference interfaces are not yet integrated.

The automatic launch adapters cover 21 catalog entries by runtime/format, subject to package availability, hardware and engine architecture support. Memory tiers are guidance, not guarantees. GitHub Pages serves the model catalog; inference runs on your own computer, not on GitHub. No hosted inference API or API key is required. Keep the terminal running, stop the runtime from the dashboard or press Ctrl+C to exit. Weights default to `~/.ai-models/models`.

<!-- BEGIN MODEL DIRECTORY -->
## All models by primary task

Each model appears once, under its primary task. The web catalog filters by every supported task. Memory is a documented profile, estimate, or experimental configuration, not a guarantee of inference.

### Text & reasoning

- **[Qwen3-1.7B Q8_0](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 1.83 GB; HF 1.83 GB (files); apache-2.0. Compact multilingual assistant for short answers, summaries, draft translations and structured extraction. The Q8_0 build prioritizes fidelity at a manageable size; select thinking or non-thinking mode according to your task.
- **[Qwen2.5-1.5B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 1.12 GB; HF 1.12 GB (files); apache-2.0. Entry-level instruction model for short translations, rewriting, summaries and extraction into simple structured fields. Its compact Q4 checkpoint is intended for limited-memory environments; complex instructions need review.
- **[Qwen2.5-7B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 4.68 GB; HF 4.68 GB (files); apache-2.0. General-purpose multilingual model for document summaries, correspondence, question answering and draft translation. A practical middle ground between the smallest local models and larger checkpoints.
- **[Qwen3-4B Q4_K_M](https://huggingface.co/Qwen/Qwen3-4B-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 2.50 GB; HF 2.50 GB (files); apache-2.0. Compact Qwen3 assistant for everyday text, reasoning, classification and data extraction. Its quantized GGUF is useful when fast local interaction and modest memory matter more than maximum reasoning capacity.
- **[Qwen3-8B Q4_K_M](https://huggingface.co/Qwen/Qwen3-8B-GGUF)** — GGUF; RAM 16 GB (estimate); Apple unified 16 GB (estimate); GitHub 5.03 GB; HF 5.03 GB (files); apache-2.0. Mid-sized local multilingual assistant for longer answers, text analysis and structured data extraction. Prefer short contexts on limited-memory machines and verify factual or mathematical answers.
- **[Qwen3-0.6B Q8_0](https://huggingface.co/Qwen/Qwen3-0.6B-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 639.5 MB; HF 639.4 MB (files); apache-2.0. Very small Qwen3 text model for simple classification, short replies, basic extraction and lightweight experiments. It is not a substitute for larger models on complex reasoning or high-quality translation.
- **[Qwen3-14B](https://huggingface.co/Qwen/Qwen3-14B-GGUF)** — GGUF; RAM 16 GB (estimate); Apple unified 16 GB (estimate); GitHub 9.00 GB; HF 9.00 GB (files); apache-2.0. General Qwen3 checkpoint for multilingual writing, document analysis and structured answers with more capacity than the smaller variants. Useful for a local assistant with moderate hardware resources.
- **[Qwen3-32B](https://huggingface.co/Qwen/Qwen3-32B-GGUF)** — GGUF; RAM 32 GB (estimate); Apple unified 32 GB (estimate); GitHub 19.76 GB; HF 19.76 GB (files); apache-2.0. Large text-oriented Qwen3 for demanding reasoning, summarization and complex multi-step writing. A quantized build is still resource intensive, especially with long contexts.
- **[Qwen3-30B-A3B](https://huggingface.co/Qwen/Qwen3-30B-A3B-GGUF)** — GGUF; RAM 32 GB (estimate); Apple unified 32 GB (estimate); GitHub 18.56 GB; HF 18.56 GB (files); apache-2.0. Mixture-of-experts Qwen3 for general reasoning, multilingual text and extraction. A subset of experts is active per token, but the complete checkpoint must still be stored and loaded appropriately.
- **[Qwen4-35B-A3B Q4_K_M](https://huggingface.co/ggml-org/Qwen4-35B-A3B-GGUF)** — GGUF; RAM 64 GB (estimate); Apple unified 64 GB (estimate); GitHub 33.51 GB; HF 33.51 GB (files); apache-2.0. Multimodal Qwen4 mixture-of-experts checkpoint for text, code, images, OCR and tool-driven workflows. It requires a llama.cpp build supporting the architecture; browser access depends on an external controller.
- **[Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 55.59 GB; HF 55.59 GB (whole repository); apache-2.0. Multimodal instruction checkpoint for reasoning, coding, image-based questions and agent workflows. The listed Safetensors package is a resource-intensive configuration; tool calls must be executed by the host application.
- **[Qwen3.5-4B Q4_K_M](https://huggingface.co/ggml-org/Qwen3.5-4B-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 3.40 GB; HF 3.40 GB (files); apache-2.0. Compact multimodal checkpoint for text, image questions, OCR, small coding tasks and extraction. Useful for a lightweight visual assistant; verify vision support in the selected GGUF runtime.
- **[Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 19.33 GB; HF 19.33 GB (whole repository); apache-2.0. Multimodal assistant for working with text, code, photos and video frames. The listed full-precision checkpoint needs more memory than the 4B GGUF variant, particularly for long visual inputs.
- **[Qwen3.5-27B](https://huggingface.co/Qwen/Qwen3.5-27B)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 55.59 GB; HF 55.59 GB (whole repository); apache-2.0. Larger multimodal reasoning model for complex document understanding, video analysis, code and multi-step instructions. Choose it for quality-oriented workloads when the full-precision memory requirement is affordable.
- **[Qwen3.5-122B-A10B](https://huggingface.co/Qwen/Qwen3.5-122B-A10B)** — Safetensors; 288 GB (general estimate, type unverified); GitHub 250.20 GB; HF 250.20 GB (whole repository); apache-2.0. High-capacity multimodal mixture-of-experts checkpoint for demanding text, code and visual understanding. The total parameter count determines storage and loading cost; active experts alone do not describe hardware requirements.
- **[Gemma 4 12B IT](https://huggingface.co/google/gemma-4-12B-it)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 23.95 GB; HF 23.95 GB (whole repository); apache-2.0. Multimodal instruction-tuned checkpoint for text assistance, coding, translation and image-based questions. Useful for general-purpose workflows that combine everyday language tasks and visual inputs.
- **[Muse Glimmer 1.5 30B GGUF](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF)** — GGUF; RAM 24 GB (estimate); Apple unified 24 GB (estimate); VRAM 24 GB (estimate); GitHub 19.23 GB; HF 19.23 GB (files); apache-2.0. Official INT4 GGUF multimodal assistant for reasoning, coding, agents and image or silent-video understanding. The projector enables visual input and the optional DFlash-2 drafter can accelerate supported inference; no audio input/output.
- **[Qwen3.8 Flash Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next)** — Safetensors; 448 GB (general estimate, type unverified); HF 360.02 GB (whole repository); qwen-community-1.0. Large multimodal checkpoint listed for text, coding, image understanding and agent tasks. Consult the publisher for supported inference settings and current license terms; availability in the registry is not guaranteed.
- **[Mistral Small 4 119B](https://huggingface.co/mistralai/Mistral-Small-4-119B-2603)** — Safetensors; 288 GB (general estimate, type unverified); GitHub 241.89 GB; HF 241.89 GB (whole repository); apache-2.0. Large multimodal reasoning checkpoint for text, programming, translation, images and tool-assisted tasks. The listed 119B Safetensors package targets high-resource environments and requires a compatible runtime.

### Coding

- **[Qwen2.5-Coder-1.5B-Instruct Q8_0](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 1.89 GB; HF 1.89 GB (files); apache-2.0. Lightweight coding assistant for explaining snippets, generating small functions, suggesting unit tests and identifying simple mistakes. Useful for quick offline tasks rather than large repository-wide changes.
- **[Qwen2.5-Coder-7B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-Coder-7B-Instruct-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 4.68 GB; HF 4.68 GB (files); apache-2.0. Local programming assistant for generating code, explaining error messages, refactoring individual modules and drafting automated tests. The Q4 build trades some precision for a smaller memory footprint.
- **[Qwen3-Coder-Next Q4_K_M](https://huggingface.co/Qwen/Qwen3-Coder-Next-GGUF)** — GGUF; RAM 96 GB (estimate); Apple unified 96 GB (estimate); HF 48.41 GB (files); apache-2.0. Agent-oriented coding model for planning changes, inspecting repositories, editing files and iterating on tests through a host integration. Q4 quantization does not make the entire 80B mixture-of-experts model a small-memory checkpoint.
- **[Qwen3-Coder-30B-A3B Instruct](https://huggingface.co/Qwen/Qwen3-Coder-30B-A3B-Instruct)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 61.08 GB; HF 61.08 GB (whole repository); apache-2.0. Coding and software-agent checkpoint for multi-file edits, debugging, test scaffolding and repository analysis. The listed full-precision mixture-of-experts package needs substantial resources and a host to execute tools.
- **[Devstral Small 2 24B](https://huggingface.co/mistralai/Devstral-Small-2-24B-Instruct-2512)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 51.62 GB; HF 51.62 GB (whole repository); apache-2.0. Repository-oriented coding assistant for reading existing projects, proposing patches, debugging and maintaining tests. Pair it with a coding agent that can safely access files and run a test suite.
- **[Devstral 2 123B](https://huggingface.co/mistralai/Devstral-2-123B-Instruct-2512)** — Safetensors; 288 GB (general estimate, type unverified); HF 256.53 GB (whole repository); mistral-modified-mit. Large repository-oriented coding checkpoint for complex software-engineering workflows, multi-file changes and tool-assisted debugging. Requires substantial hardware and review of the publisher's modified license before deployment.

### Translation

- **[Index Translate 2B](https://huggingface.co/IndexTeam/Index-Translate-2B)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 4.57 GB; HF 4.57 GB (whole repository); apache-2.0. Specialized multilingual translation model for translating passages, interface strings and short documents. A focused alternative to general-purpose chat models; verify terminology and formatting for important translations.
- **[HY-MT1.5 1.8B](https://huggingface.co/tencent/HY-MT1.5-1.8B)** — Safetensors; 8 GB (general estimate, type unverified); HF 4.09 GB (whole repository); tencent-hy-community. Compact specialized translation checkpoint for translating short text, messages and interface copy across supported languages. Its territorial license limitations apply independently of technical suitability.
- **[HY-MT1.5 7B](https://huggingface.co/tencent/HY-MT1.5-7B)** — Safetensors; 32 GB (general estimate, type unverified); HF 16.08 GB (whole repository); tencent-hy-community. Larger specialized translation checkpoint for longer passages and more demanding multilingual workflows. Compare with the 1.8B variant on your language pairs and terminology; territorial restrictions remain applicable.
- **[SeamlessM4T v2 Large](https://huggingface.co/facebook/seamless-m4t-v2-large)** — Safetensors; 16 GB (general estimate, type unverified); HF 29.88 GB (whole repository); cc-by-nc-4.0. Multilingual speech-and-text translation checkpoint for translating spoken or written content. Useful for multilingual transcripts and speech translation experiments; verify language support and the noncommercial conditions.

### Image analysis

- **[Qwen2.5-VL-3B-Instruct Q4_K_M](https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF)** — GGUF; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 2.77 GB; HF 2.77 GB (files); apache-2.0. Small vision-language assistant for describing photos, reading visible text and extracting fields from screenshots and document images. Use a compatible multimodal llama.cpp build and vision projector.
- **[MiniCPM-V 4.6](https://huggingface.co/openbmb/MiniCPM-V-4.6)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 2.62 GB; HF 2.62 GB (whole repository); apache-2.0. Compact visual-language model for photos, video frames, OCR and extracting visible information. Useful for screenshots, scanned material and visual question answering rather than generating images.
- **[Molmo3 4B](https://huggingface.co/allenai/Molmo3-4B)** — Safetensors; 16 GB (general estimate, type unverified); GitHub 19.52 GB; HF 19.52 GB (whole repository); apache-2.0. Smaller Molmo3 visual model for interpreting photos, screenshots and video frames, answering questions and extracting visible text or spatial relationships. Good for testing vision workflows with fewer resources.
- **[Molmo3 8B](https://huggingface.co/allenai/Molmo3-8B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 34.79 GB; HF 34.79 GB (whole repository); apache-2.0. Larger Molmo3 visual checkpoint for scene understanding, document images, video-frame analysis and spatial questions. Use it when the 4B version is insufficient; high-resolution visual inputs increase memory use.
- **[Granite Vision 3.3 2B](https://huggingface.co/ibm-granite/granite-vision-3.3-2b)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 5.96 GB; HF 5.96 GB (whole repository); apache-2.0. Small visual-language checkpoint oriented toward document images, OCR and extraction of visible information. Suitable for screenshots, reports and scanned pages where a compact model is useful.

### Image generation

- **[Z-Image Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 32.85 GB; HF 32.90 GB (whole repository); apache-2.0. Text-to-image model focused on efficient image synthesis and photorealistic output. Use for conceptual imagery, illustrations and production mockups; image dimensions and runtime determine actual resource usage.
- **[FLUX.2 Klein 4B](https://huggingface.co/black-forest-labs/FLUX.2-klein-4B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 23.73 GB; HF 23.74 GB (whole repository); apache-2.0. Compact FLUX.2 checkpoint for generating and editing still images. Useful for visual iterations, creative concepts and reference-based edits; check that the runtime supports the exact image-editing pipeline.
- **[Qwen Image](https://huggingface.co/Qwen/Qwen-Image)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 57.70 GB; HF 57.70 GB (whole repository); apache-2.0. Text-to-image generator for illustrations, realistic scenes, graphical compositions and text-bearing imagery. Typography can still contain mistakes; verify written words before publishing.
- **[FLUX.2 dev](https://huggingface.co/black-forest-labs/FLUX.2-dev)** — Safetensors; 96 GB (general estimate, type unverified); HF 177.64 GB (whole repository); flux-non-commercial-license. Higher-resource FLUX.2 checkpoint for still-image synthesis and editing, including creative visual production and reference-oriented workflows. Check access conditions and separate rights for weights and generated assets.
- **[FLUX 3 Klein FP8](https://huggingface.co/unsloth/flux-3-image-klein-FP8)** — Safetensors; 32 GB (general estimate, type unverified); HF 50.51 GB (whole repository); flux-kommunity-license. FP8 image-generation and editing checkpoint for visual iterations and creative prototypes. The runtime must support the specific FP8 variant; community license conditions apply before redistribution or commercial deployment.
- **[Ideogram 4.6 dev](https://huggingface.co/ideogram-ai/Ideogram-4.6-dev)** — Safetensors; 96 GB (general estimate, type unverified); HF 37.98 GB (whole repository); ideogram-4-6-non-commercial. Image generation checkpoint for visual concepts, graphics and creative compositions. Review the upstream model agreement and access requirements before using it in a production or commercial workflow.
- **[Qwen Image 2.1 Turbo](https://huggingface.co/Qwen/Qwen-Image-2.1-Turbo)** — Safetensors; 64 GB (general estimate, type unverified); HF 32.49 GB (whole repository); qwen-research. Turbo image-generation checkpoint for rapid visual concepts and creative iteration. Check the original runtime, supported settings and research-license conditions before broader use.
- **[Stable Diffusion 1.5 FP16](https://huggingface.co/Comfy-Org/stable-diffusion-1.5)** — Safetensors; Apple unified 8 GB (experimental); HF 2.13 GB (files); creativeml-openrail-m. Compact original SD 1.5 checkpoint in ComfyUI-ready FP16 format; generates images from prompts and can be connected to Open WebUI through ComfyUI.
- **[Stable Diffusion 1.5 Core ML 6-bit](https://huggingface.co/apple/coreml-stable-diffusion-v1-5-palettized)** — Core ML (ZIP); Apple unified 8 GB (estimate); HF 1.57 GB (files); creativeml-openrail-m. Apple-optimized SD 1.5 with 6-bit palettization and split attention for Neural Engine inference.
- **[Stable Diffusion 2.1 Base Core ML 6-bit](https://huggingface.co/apple/coreml-stable-diffusion-2-1-base-palettized)** — Core ML (ZIP); Apple unified 8 GB (estimate); HF 1.14 GB (files); openrail++. Quantized 512 px base model optimized for Apple Core ML and Neural Engine.
- **[BK-SDM Tiny 2M Core ML](https://huggingface.co/nota-ai/coreml-bk-sdm)** — Core ML (ZIP); Apple unified 8 GB (estimate); HF 1.43 GB (files); creativeml-openrail-m. Distilled Stable Diffusion with a compressed U-Net and palettized Core ML packaging for low-memory devices.

### Image editing

- **[Qwen Image Edit](https://huggingface.co/Qwen/Qwen-Image-Edit)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 57.72 GB; HF 57.72 GB (whole repository); apache-2.0. Instruction-driven image editing checkpoint for modifying photographs and existing illustrations using textual requests. Useful for changing backgrounds, objects or visual attributes while reviewing preservation of important details.

### Video generation

- **[Wan 2.1 T2V 1.3B](https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B)** — PyTorch; VRAM 8 GB (documented); GitHub 17.57 GB; HF 17.57 GB (whole repository); apache-2.0. Compact text-to-video checkpoint for short animated clips, motion studies and storyboard prototypes. Low-VRAM execution depends on offloading and runtime configuration; it is not a long-form film generator.
- **[Wan 2.2 TI2V 5B](https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B)** — Safetensors; VRAM 8 GB (documented); GitHub 34.20 GB; HF 34.20 GB (whole repository); apache-2.0. Hybrid text/image-to-video checkpoint for generating clips from descriptions or animating reference images. Its smaller 5B configuration is useful for prototyping; low-VRAM operation requires the documented offload workflow.
- **[SANA Video 2.5](https://huggingface.co/Efficient-Large-Model/SANA-Video_2.5)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 76.60 GB; HF 76.60 GB (whole repository); apache-2.0. Video synthesis checkpoint for creative sequences and generated motion. Use the original SANA runtime and inspect its model card for supported resolutions, duration and auxiliary checkpoint requirements.
- **[LTX 2.5](https://huggingface.co/Lightricks/LTX-2.5)** — Safetensors; 96 GB (general estimate, type unverified); HF 200.85 GB (whole repository); ltx-2.x-community-license-agreement. Audiovisual generation checkpoint for creating video scenes with accompanying sound. Suitable for short scene experiments and audiovisual prototyping; consult exact runtime requirements and community agreement.
- **[Wan 2.2 T2V A14B](https://huggingface.co/Wan-AI/Wan2.2-T2V-A14B)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 126.20 GB; HF 126.20 GB (whole repository); apache-2.0. Large text-to-video mixture-of-experts checkpoint for ambitious scene generation and motion experiments. Its total resource requirement depends on loading strategy, resolution, clip length and inference pipeline.
- **[Wan 2.1 VACE 14B](https://huggingface.co/Wan-AI/Wan2.1-VACE-14B)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 75.14 GB; HF 75.15 GB (whole repository); apache-2.0. Conditioned video-generation and editing checkpoint for modifying clips, generating motion with visual guidance and experimenting with controlled scenes. Use the exact VACE pipeline and supported conditioning inputs.
- **[LTX 2](https://huggingface.co/Lightricks/LTX-2)** — Safetensors; 96 GB (general estimate, type unverified); HF 314.35 GB (whole repository); ltx-2-community-license-agreement. Audiovisual generation checkpoint for producing video clips and synchronized sound. Useful for scene and motion prototyping with audio; review the original runtime and license before distribution.
- **[FastMetal 1.3B QAD INT8](https://huggingface.co/FastVideo/FastMetal-1.3B-QAD)** — Safetensors / MLX; Apple unified 16 GB (documented); GitHub 13.40 GB; HF 13.40 GB (whole repository); apache-2.0. Compact Apple Silicon text-to-video checkpoint with INT8 DiT and a short distilled inference path. Suited to short animation studies and storyboard clips on supported Macs; use the documented FastVideo MLX components.
- **[FastMetal 5B QAD INT8](https://huggingface.co/FastVideo/FastMetal-5B-QAD)** — Safetensors / MLX; Apple unified 16 GB (documented); GitHub 19.52 GB; HF 19.52 GB (whole repository); apache-2.0. Larger Apple Silicon FastMetal text-to-video checkpoint for short clips and scene iterations at the documented 480p/720p settings. Run through FastVideo MLX and verify the actual device and auxiliary components.
- **[CogVideoX 2B](https://huggingface.co/zai-org/CogVideoX-2b)** — Safetensors; VRAM 4 GB (documented); GitHub 13.78 GB; HF 13.78 GB (whole repository); apache-2.0. Compact text-to-video checkpoint for short prompt-driven motion clips. The documented low-VRAM Diffusers path uses CPU offload and VAE slicing or tiling; it still depends on separate system RAM.
- **[Stable Video Diffusion I2V](https://huggingface.co/stabilityai/stable-video-diffusion-img2vid)** — Safetensors; Apple unified 8 GB (experimental); HF 32.61 GB (whole repository); stable-video-diffusion-community. Image-to-video generator for turning a still image into a short animated clip. The experimental 8 GB Mac configuration trades speed and flexibility for memory savings; it is not a text-to-video model.
- **[LTX 2.3 MLX Q4](https://huggingface.co/dgrauet/ltx-2.3-mlx-q4)** — Safetensors / MLX; Apple unified 16 GB (experimental); HF 59.69 GB (whole repository); ltx-2-community-license-agreement. Community Q4 MLX conversion for distilled low-memory video generation with accompanying audio. Useful for experimenting on Macs with limited unified memory; use the exact community runtime and review the original license.
- **[FramePack I2V](https://huggingface.co/lllyasviel/FramePackI2V_HY)** — Safetensors; VRAM 6 GB (documented); HF 25.75 GB (whole repository); unverified. Image-to-video checkpoint used in FramePack's autoregressive video workflow for animating references and longer sequences. A documented 6 GB VRAM configuration is not a statement about total system memory.
- **[LongCat-Video](https://huggingface.co/meituan-longcat/LongCat-Video)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 83.31 GB; HF 83.31 GB (whole repository); mit. Foundational LongCat checkpoint for prompt-driven or image-conditioned video and continuation. Also provides shared components used by Avatar 1.6; requires a suitable high-end CUDA environment.
- **[LongCat-Video-Avatar 1.6](https://huggingface.co/meituan-longcat/LongCat-Video-Avatar-1.6)** — Safetensors / ONNX; 96 GB (general estimate, type unverified); GitHub 77.40 GB; HF 77.63 GB (whole repository); mit. Audio-driven video avatar model for animating reference characters, lip synchronization and continuation of talking or singing scenes. The upstream CUDA pipeline supports single- and multi-character workflows and requires shared LongCat-Video components.
- **[LongCat-Video-Avatar 1.6 MLX BF16](https://huggingface.co/fedeinfe/LongCat-Video-Avatar-1.6-MLX-bf16)** — Safetensors / MLX; Apple unified 64 GB (experimental); GitHub 51.48 GB; HF 51.48 GB (whole repository); mit. Community BF16 MLX conversion of LongCat Avatar 1.6 for generating talking or singing clips from a portrait and audio on Apple Silicon. The reported 64 GB configuration is not a guarantee of real-time performance.

### Audio analysis

- **[Qwen2 Audio 7B Instruct](https://huggingface.co/Qwen/Qwen2-Audio-7B-Instruct)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 16.81 GB; HF 16.81 GB (whole repository); apache-2.0. Audio-language instruction model for answering questions about speech, sounds and music recordings. Suitable for audio understanding and interpretation, not creating audio or replacing a specialist acoustic analysis tool.
- **[Audio Flamingo 3](https://huggingface.co/nvidia/audio-flamingo-3)** — Safetensors; 32 GB (general estimate, type unverified); HF 17.96 GB (whole repository); nvidia-oneway-noncommercial. Audio understanding model for asking questions about speech, environmental sounds and music. Useful for analyzing recorded content, not composing audio; the upstream research terms restrict its use.
- **[Voxtral Small 24B](https://huggingface.co/mistralai/Voxtral-Small-24B-2507)** — Safetensors; 64 GB (general estimate, type unverified); GitHub 97.06 GB; HF 97.06 GB (whole repository); apache-2.0. Audio-language model for transcription, audio questions and understanding spoken content. Useful for analyzing recordings and extracting spoken information using a compatible Transformers or vLLM pipeline.

### Audio generation

- **[AudioLDM 2](https://huggingface.co/cvssp/audioldm2)** — Safetensors; 16 GB (general estimate, type unverified); HF 8.96 GB (whole repository); cc-by-nc-sa-4.0. Text-to-audio generation checkpoint for environmental sounds, effects and musical audio experiments. Suitable for sound-design drafts; the noncommercial share-alike weight license must be respected.
- **[Stable Audio Open 1.0](https://huggingface.co/stabilityai/stable-audio-open-1.0)** — Safetensors; 16 GB (general estimate, type unverified); HF 15.68 GB (whole repository); stable-audio-community. Short-form audio generation checkpoint for sound effects, textures and musical snippets. Useful as a source of editable sound-design ideas; original access and community license conditions apply.

### Speech recognition

- **[Whisper Base Multilingual](https://huggingface.co/ggerganov/whisper.cpp)** — GGML; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 148.0 MB; HF 148.0 MB (files); mit. Compact offline speech-to-text model for voice notes, short interviews and captions in multiple languages. It can also translate speech into English; check names, numbers and noisy recordings manually.
- **[Whisper Tiny](https://huggingface.co/ggerganov/whisper.cpp)** — GGML; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 77.7 MB; HF 77.7 MB (files); mit. Smallest Whisper variant in the catalog, suitable for lightweight speech recognition, draft captions and short dictation. Its low resource demand comes with reduced robustness on challenging audio.
- **[Whisper Small](https://huggingface.co/ggerganov/whisper.cpp)** — GGML; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 487.6 MB; HF 487.6 MB (files); mit. Offline speech recognizer for everyday recordings, meeting notes and caption drafts. Choose it when the smallest Whisper variants are insufficient but you want to limit inference costs.
- **[Whisper Medium](https://huggingface.co/ggerganov/whisper.cpp)** — GGML; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 1.53 GB; HF 1.53 GB (files); mit. Larger Whisper variant for transcribing long recordings, interviews and multilingual material. Process long recordings in segments and review timestamps and ambiguous speech.
- **[Whisper Large V3 Turbo](https://huggingface.co/ggerganov/whisper.cpp)** — GGML; RAM 8 GB (estimate); Apple unified 8 GB (estimate); GitHub 1.62 GB; HF 1.62 GB (files); mit. Speech recognition checkpoint aimed at efficient transcription of recordings and captioning. A useful choice for repeated audio processing where throughput matters; do not assume every language or noisy input is equally accurate.
- **[Cohere Transcribe 2 Nano](https://huggingface.co/CohereLabs/cohere-transcribe-2.0-nano)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 916.1 MB; HF 933.4 MB (whole repository); apache-2.0. 450M speech recognizer for lightweight transcription and word-level timestamp workflows. Suitable for dictation and subtitles when resource use matters; check alignment against the recording.
- **[Cohere Transcribe 2](https://huggingface.co/CohereLabs/cohere-transcribe-2.0)** — Safetensors; 16 GB (general estimate, type unverified); GitHub 4.30 GB; HF 4.32 GB (whole repository); apache-2.0. Multilingual transcription checkpoint for recorded speech, subtitles and time-aligned transcripts. Useful for processing longer spoken content with segmentation and manual review when needed.
- **[Qwen3 ASR 0.6B](https://huggingface.co/Qwen/Qwen3-ASR-0.6B)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 1.88 GB; HF 1.88 GB (whole repository); apache-2.0. Compact ASR model for local speech recognition and language identification. Useful for quick dictation, voice commands and transcription pipelines with limited memory.
- **[Qwen3 ASR 1.7B](https://huggingface.co/Qwen/Qwen3-ASR-1.7B)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 4.70 GB; HF 4.70 GB (whole repository); apache-2.0. Larger Qwen3 ASR checkpoint for multilingual transcription and language identification. Intended for workflows where accuracy and handling of varied recordings matter more than minimum model size.
- **[PersonaPlex 7B](https://huggingface.co/nvidia/personaplex-7b-v1)** — Safetensors; 32 GB (general estimate, type unverified); HF 17.14 GB (whole repository); nvidia-open-model-license. Full-duplex spoken dialogue model for experimental voice interfaces that combine listening and speaking. It is not simply a transcription service or standalone voice synthesizer; runtime and original access conditions matter.
- **[Pyannote Speaker Diarization Community 1](https://huggingface.co/pyannote/speaker-diarization-community-1)** — PyTorch; 8 GB (general estimate, type unverified); HF 33.7 MB (whole repository); cc-by-4.0. Speaker diarization checkpoint that estimates who spoke when in multi-speaker recordings. Pair it with speech recognition for speaker-labeled transcripts; it does not identify a person's real-world identity.

### Voice synthesis

- **[Qwen3 TTS 0.6B](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 2.52 GB; HF 2.52 GB (whole repository); apache-2.0. Compact multilingual text-to-speech checkpoint for voice assistants, narration and synthetic spoken messages. Pick an authorized voice and verify pronunciation in the target language.
- **[Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M)** — PyTorch; 8 GB (general estimate, type unverified); GitHub 355.5 MB; HF 363.3 MB (whole repository); apache-2.0. Small speech synthesis model for generating narration, accessible reading and lightweight voice interfaces. Useful when low inference overhead is important; available voices and languages depend on the package.
- **[Chatterbox](https://huggingface.co/ResembleAI/chatterbox)** — Safetensors; 16 GB (general estimate, type unverified); GitHub 13.87 GB; HF 13.87 GB (whole repository); mit. Expressive speech synthesis for dialogue, narration and character voice experiments with authorized voice material. It generates speech, not a finished music production; review pacing and pronunciation.
- **[LongCat AudioDiT2 AR 2.5B](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 23.79 GB; HF 23.79 GB (whole repository); mit. Autoregressive LongCat AudioDiT2 variant for speech generation and voice-focused audio workflows. Uses its own inference pipeline; compare output and generation behavior with the non-autoregressive variant.
- **[LongCat AudioDiT2 NAR 3.5B](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-NAR-3.5B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 30.72 GB; HF 30.72 GB (whole repository); mit. Non-autoregressive LongCat AudioDiT2 checkpoint for speech generation. An alternative architecture for narration and voice prototypes; it needs the upstream inference pipeline and suitable hardware.
- **[F5-TTS](https://huggingface.co/SWivid/F5-TTS)** — Safetensors; 16 GB (general estimate, type unverified); HF 6.74 GB (whole repository); cc-by-nc-4.0. Text-to-speech pipeline for producing spoken narration from text with suitable voice conditioning. Use only voices for which you have permission; the listed weights are subject to noncommercial terms.

### Music analysis

- **[MERT 330M](https://huggingface.co/m-a-p/MERT-v1-330M)** — PyTorch; 8 GB (general estimate, type unverified); HF 5.25 GB (whole repository); cc-by-nc-4.0. Music representation model for extracting features from audio recordings. Useful for downstream music retrieval, classification and similarity tasks; it is not a music generator or a standalone classifier.

### Music generation

- **[ACE-Step 1.5](https://huggingface.co/ACE-Music/Ace-Step1.5)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 10.09 GB; HF 10.09 GB (whole repository); mit. Music and audio generation pipeline for song concepts, instrumental arrangements and musical audio from prompts. Use generated drafts as an editable starting point and review lyrics, transitions and sound quality.
- **[ACE-Step v1 3.5B](https://huggingface.co/ACE-Music/ACE-Step-v1-3.5B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 8.28 GB; HF 8.28 GB (whole repository); apache-2.0. Earlier ACE-Step music-generation checkpoint for experimenting with songs and instrumental audio. Compare its outputs with newer ACE-Step variants using the same prompts rather than assuming equivalent behavior.
- **[Magenta RealTime 3](https://huggingface.co/google/magenta-realtime-3)** — Safetensors / LiteRT / MLX; 32 GB (general estimate, type unverified); GitHub 13.66 GB; HF 13.66 GB (files); cc-by-4.0. Music-generation checkpoint for interactive musical audio and creative sound workflows. Choose a supported Magenta runtime and package variant; compare latency and performance for the target device.
- **[YuE 7B stage 1](https://huggingface.co/m-a-p/YuE-s1-7B-anneal-en-cot)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 12.45 GB; HF 12.45 GB (whole repository); apache-2.0. First-stage YuE song-generation checkpoint for musical sequences and song prototypes. This package is not the complete pipeline: stage 2 and codec dependencies are required for full audio generation.
- **[MusicGen Large](https://huggingface.co/facebook/musicgen-large)** — Safetensors; 32 GB (general estimate, type unverified); HF 20.47 GB (whole repository); cc-by-nc-4.0. Text-conditioned music generation model for instrumental ideas, background music experiments and arrangement drafts. The weights have noncommercial terms; check audio rights separately before publishing outputs.

### Browser & web agents

- **[MolmoWeb2 2B](https://huggingface.co/allenai/molmoweb2_2B)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 4.45 GB; HF 4.45 GB (whole repository); apache-2.0. Lightweight browser UI model for interpreting web page screenshots and proposing navigation actions. A separate controller must execute clicks, scrolling and text entry; the model is not a standalone crawler.
- **[MolmoWeb2 4B](https://huggingface.co/allenai/molmoweb2_4B)** — Safetensors; 16 GB (general estimate, type unverified); GitHub 9.10 GB; HF 9.10 GB (whole repository); apache-2.0. Compact web agent model for interpreting page layout and assisting with multi-step browser tasks such as forms and information collection. Requires an external browser controller and validation of actions.
- **[MolmoWeb2 9B](https://huggingface.co/allenai/molmoweb2_9B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 18.84 GB; HF 18.84 GB (whole repository); apache-2.0. Higher-capacity browser navigation model for interpreting web interfaces and choosing actions for multi-step tasks. Pair it with a controller and permission checks, especially for submissions and data changes.
- **[MolmoWeb2 27B](https://huggingface.co/allenai/molmoweb2_27B)** — Safetensors; 96 GB (general estimate, type unverified); GitHub 54.73 GB; HF 54.73 GB (whole repository); apache-2.0. Large browser-agent checkpoint for complex visual navigation, page interpretation and tool-driven information gathering. It still needs a browser controller; it cannot independently fetch sites or execute actions.
- **[UI-TARS 1.5 7B](https://huggingface.co/ByteDance-Seed/UI-TARS-1.5-7B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 33.18 GB; HF 33.18 GB (whole repository); apache-2.0. Visual GUI agent for understanding screens and proposing interface actions. Useful for UI workflow automation and browser navigation with an external controller; supervise operations that change data.

### Search, embeddings & reranking

- **[Qwen3 Embedding 0.6B](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 1.21 GB; HF 1.21 GB (whole repository); apache-2.0. Lightweight text embedding model for creating vectors of documents and queries. Useful for local semantic search, indexing, clustering and retrieval-augmented generation; it returns representations rather than conversational answers.
- **[Qwen3 Embedding 8B](https://huggingface.co/Qwen/Qwen3-Embedding-8B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 15.15 GB; HF 15.15 GB (whole repository); apache-2.0. Larger embedding checkpoint for semantic retrieval and document indexing in quality-oriented search systems. Use matching model and vector configuration for both indexed documents and queries.
- **[Qwen3 Reranker 0.6B](https://huggingface.co/Qwen/Qwen3-Reranker-0.6B)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 1.21 GB; HF 1.21 GB (whole repository); apache-2.0. Compact relevance-scoring model that reranks candidate passages after initial retrieval. Useful for improving local search and RAG results without replacing the embedding index or generative assistant.
- **[Qwen3 Reranker 8B](https://huggingface.co/Qwen/Qwen3-Reranker-8B)** — Safetensors; 32 GB (general estimate, type unverified); GitHub 16.39 GB; HF 16.39 GB (whole repository); apache-2.0. Higher-capacity relevance-ranking checkpoint for sorting retrieved passages by their relationship to a query. Its larger size is best reserved for a shortlist of candidates instead of scoring an entire corpus.

### OCR & documents

- **[PaddleOCR-VL](https://huggingface.co/PaddlePaddle/PaddleOCR-VL)** — Safetensors; 8 GB (general estimate, type unverified); GitHub 1.93 GB; HF 2.14 GB (whole repository); apache-2.0. Document-oriented visual model for reading text and extracting structured content from scans and document images. Useful for processing invoices, reports and forms while verifying complex layouts and handwritten content.
- **[DeepSeek OCR](https://huggingface.co/deepseek-ai/DeepSeek-OCR)** — Safetensors; 16 GB (general estimate, type unverified); GitHub 6.68 GB; HF 6.68 GB (whole repository); mit. Document recognition checkpoint for transforming visible text and layout into machine-readable content. Useful for digitizing scanned material and preparing text for downstream search; check tables and unusual layouts.

<!-- END MODEL DIRECTORY -->
