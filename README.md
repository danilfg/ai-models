# AI Models Hub

A public catalog and independent GitHub Container Registry (GHCR) mirror of local AI model weights.

**[Browse and filter the catalog](https://danilfg.github.io/ai-models/)** · [Registry snapshots and exact download commands](https://github.com/danilfg/ai-models/releases) · [Packages](https://github.com/danilfg/ai-models/packages) · [Model manifest](models.json) · [License audit for every model](LICENSES.md)

**97 model entries across 18 task categories, plus 11 video production tools.** Choose a task: text/reasoning, coding, translation, photo analysis, image generation/editing, video analysis/generation, audio analysis/generation, speech recognition/synthesis, music analysis/generation, browser agents, extraction, semantic search or OCR. Filter by system RAM, dedicated GPU VRAM, Apple unified memory, format and publication status. [Browse video production tools](https://danilfg.github.io/ai-models/tools.html) separately. The interface supports English and Russian.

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

### Русский

Проверено 97 моделей. 76 разрешены к зеркалированию при соблюдении условий, 21 остаётся с оригинальными ссылками. В [полном аудите](LICENSES.md) указаны ограничения каждого чекпоинта. Фактическое наличие весов и анонимный доступ проверяются отдельно в каталоге и релизах.

## Memory and runtime

Memory profiles distinguish:
- **System RAM**: CPU memory; **VRAM**: dedicated GPU memory; **Apple unified memory**: shared CPU/GPU memory. A 6 GB VRAM result does not imply 6 GB system RAM.
- **Documented**: publisher/runtime documentation describes a specific configuration; **experimental**: community report, not verified here; **estimate**: planning guidance, not a measured minimum. The "Any" filter also shows legacy general estimates without a verified memory type. Specific filters exclude such untyped entries.
- Memory tiers do not guarantee inference. Select 8, 16, 24, 32, 64, 96, 128 GB or a custom value. Filter out experimental profiles with the checkbox or `--no-experimental`. Context length, resolution, clip duration, quantization and runtime change usage. Models labeled browser agents need a browser controller and tools; models do not crawl the internet on their own. Some pipelines require additional dependencies or auxiliary checkpoints described on their upstream page.

### Compact video generation / Компактные видеомодели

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

[Searchable tool catalog](https://danilfg.github.io/ai-models/tools.html) · [Machine-readable tools](tools.json) · `ai-models tools --search subtitles`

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

The catalog and downloader are generated from `models.json` and `tools.json`. To edit the catalog, update the corresponding manifest and run `python scripts/build_catalog.py`. Model weights keep their original upstream licenses; the repository's software license does not override them.
