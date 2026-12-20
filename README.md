# AI Models Hub

An independent fallback mirror for situations where Hugging Face is unavailable or model downloads fail. Model weights are distributed exclusively as OCI artifacts through GitHub Container Registry (GHCR). This project is not affiliated with the original model publishers. No weights are committed to Git or attached to GitHub Releases.

## Browse and download models

Browse the [searchable catalog](https://danilfg.github.io/ai-models/) (requires GitHub Pages to be enabled), or use the table below. Every mirrored model links to its original Hugging Face repository.

| Model | Original files (direct download) | Mirror |
|---|---|---|
| Qwen3-1.7B Q8_0 | [Qwen3-1.7B-Q8_0.gguf](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF/resolve/main/Qwen3-1.7B-Q8_0.gguf) | [GHCR packages](https://github.com/danilfg/ai-models/pkgs/container/ai-models%2Fqwen3-1.7b-q8-0) |
| Qwen2.5-Coder-1.5B-Instruct Q8_0 | [qwen2.5-coder-1.5b-instruct-q8_0.gguf](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF/resolve/main/qwen2.5-coder-1.5b-instruct-q8_0.gguf) | [GHCR packages](https://github.com/danilfg/ai-models/pkgs/container/ai-models%2Fqwen2.5-coder-1.5b-instruct-q8-0) |
| Whisper Base Multilingual | [ggml-base.bin](https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin) | [GHCR packages](https://github.com/danilfg/ai-models/pkgs/container/ai-models%2Fwhisper-base-multilingual) |
| Qwen2.5-VL-3B-Instruct Q4_K_M | [Qwen2.5-VL-3B-Instruct-Q4_K_M.gguf](https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF/resolve/main/Qwen2.5-VL-3B-Instruct-Q4_K_M.gguf), [mmproj-Qwen2.5-VL-3B-Instruct-Q8_0.gguf](https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF/resolve/main/mmproj-Qwen2.5-VL-3B-Instruct-Q8_0.gguf) | [GHCR packages](https://github.com/danilfg/ai-models/pkgs/container/ai-models%2Fqwen2.5-vl-3b-instruct-q4-k-m) |
| Qwen2.5-1.5B-Instruct Q4_K_M | [qwen2.5-1.5b-instruct-q4_k_m.gguf](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/qwen2.5-1.5b-instruct-q4_k_m.gguf) | [GHCR packages](https://github.com/danilfg/ai-models/pkgs/container/ai-models%2Fqwen2.5-1.5b-instruct-q4-k-m) |

Direct links above download from Hugging Face, not the fallback mirror. For fallback downloads use ORAS or the Python CLI below. GitHub Packages does not expose ordinary anonymous direct weight-file URLs; a separate download gateway would be required.

### Formats and categories

GGUF is preferred for compatible language and vision models; Safetensors for image, video, audio and music models; ONNX, MLX, Core ML and LiteRT where supported upstream; GGML for compatible Whisper runtimes. Formats are listed only when available. The catalog separates image understanding, generation and editing; video understanding, generation and editing; audio understanding, generation and enhancement; speech recognition, understanding and synthesis; music, coding, translation and web agents. Memory tiers are planning estimates, not measured requirements.

## Catalog

| ID | Model | Approximate download | License | Source |
|---|---|---|---|---|
| qwen3-1.7b-q8-0 | Qwen3-1.7B Q8_0 | 1.83 GB | apache-2.0 | [Hugging Face](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF) |
| qwen2.5-coder-1.5b-instruct-q8-0 | Qwen2.5-Coder-1.5B-Instruct Q8_0 | 1.89 GB | apache-2.0 | [Hugging Face](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF) |
| whisper-base-multilingual | Whisper Base Multilingual | 148 MB | mit | [Hugging Face](https://huggingface.co/ggerganov/whisper.cpp) |
| qwen2.5-vl-3b-instruct-q4-k-m | Qwen2.5-VL-3B-Instruct Q4_K_M | 2.78 GB | apache-2.0 | [Hugging Face](https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF) |
| qwen2.5-1.5b-instruct-q4-k-m | Qwen2.5-1.5B-Instruct Q4_K_M | 1.12 GB | apache-2.0 | [Hugging Face](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) |

### Qwen3-1.7B Q8_0 — `qwen3-1.7b-q8-0`

A general-purpose multilingual language model for text generation, question answering, reasoning, summarization, translation, information extraction, conversational assistants and instruction following. Supports thinking and non-thinking modes; output quality depends on the task and runtime configuration.

- Runtime: llama.cpp
- Files: `Qwen3-1.7B-Q8_0.gguf`
- Memory planning estimate: 8 GB recommended
- Upstream: https://huggingface.co/Qwen/Qwen3-1.7B-GGUF
- Registry: `ghcr.io/danilfg/ai-models/qwen3-1.7b-q8-0:latest`

### Qwen2.5-Coder-1.5B-Instruct Q8_0 — `qwen2.5-coder-1.5b-instruct-q8-0`

Code generation, explanation, unit test drafts, debugging and refactoring. Review generated code before execution.

- Runtime: llama.cpp
- Files: `qwen2.5-coder-1.5b-instruct-q8_0.gguf`
- Memory planning estimate: 8 GB recommended
- Upstream: https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF
- Registry: `ghcr.io/danilfg/ai-models/qwen2.5-coder-1.5b-instruct-q8-0:latest`

### Whisper Base Multilingual — `whisper-base-multilingual`

Offline speech transcription, captions, voice notes and multilingual speech-to-English translation. Accuracy varies with noise and language.

- Runtime: whisper.cpp
- Files: `ggml-base.bin`
- Memory planning estimate: 2 GB recommended
- Upstream: https://huggingface.co/ggerganov/whisper.cpp
- Registry: `ghcr.io/danilfg/ai-models/whisper-base-multilingual:latest`

### Qwen2.5-VL-3B-Instruct Q4_K_M — `qwen2.5-vl-3b-instruct-q4-k-m`

Image descriptions, visual question answering, OCR and document/image extraction. Not reliable for medical or safety-critical image interpretation.

- Runtime: llama.cpp (multimodal)
- Files: `Qwen2.5-VL-3B-Instruct-Q4_K_M.gguf`, `mmproj-Qwen2.5-VL-3B-Instruct-Q8_0.gguf`
- Memory planning estimate: 8 GB minimum planning target; 16 GB recommended
- Upstream: https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF
- Registry: `ghcr.io/danilfg/ai-models/qwen2.5-vl-3b-instruct-q4-k-m:latest`

### Qwen2.5-1.5B-Instruct Q4_K_M — `qwen2.5-1.5b-instruct-q4-k-m`

Draft translation, multilingual rewriting and summarization. General instruction model; verify translations with a qualified reviewer for important documents.

- Runtime: llama.cpp
- Files: `qwen2.5-1.5b-instruct-q4_k_m.gguf`
- Memory planning estimate: 4–8 GB recommended
- Upstream: https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF
- Registry: `ghcr.io/danilfg/ai-models/qwen2.5-1.5b-instruct-q4-k-m:latest`

Memory recommendations are general engineering estimates, not measured requirements or guarantees. Actual RAM depends on context length, runtime, batch size and hardware. CPU inference is supported by the respective runtimes; acceleration is optional. Allow at least twice the download size in free disk space during installation.

## Download

Install [ORAS](https://oras.land/docs/installation/) (no Docker daemon required). After initial publication and public visibility setup:

```sh
oras pull ghcr.io/danilfg/ai-models/qwen3-1.7b-q8-0:latest -o ./models/qwen3-1.7b-q8-0
```

All five IDs use the same command. For reproducible deployment use the digest references in [Releases](https://github.com/danilfg/ai-models/releases), not the mutable latest tag.

Alternatively, use the included Python CLI (Python 3.10+ and ORAS):

```sh
pip install git+https://github.com/danilfg/ai-models.git
ai-models list
ai-models pull qwen3-1.7b-q8-0 --output ./models/qwen3-1.7b-q8-0
```

```python
from ai_models import pull
path = pull("qwen2.5-coder-1.5b-instruct-q8-0", "./models/qwen2.5-coder-1.5b-instruct-q8-0")
```

The client verifies the SHA-256 manifest after download. See [runtime examples](examples/README.md).

## Updates and provenance

The workflow checks configured upstream repositories every Sunday at 04:17 UTC and can also be started manually. It mirrors selected files without modifying or splitting weights. Each package includes upstream model card, license, checksums and provenance. Source revisions are pinned during download. A failed model does not prevent other models from publishing; its previous successful version is retained. Release notes contain registry references only. Unchanged models are not republished. The catalog selects fixed model families and quantizations, not arbitrary new upstream model families.

First publication creates private packages by default. The maintainer must change each package visibility to Public in GitHub package settings and check anonymous access. Until then downloads may require authentication. Do not store tokens in source code. Scheduled workflows may be disabled by GitHub after 60 days without repository activity.

## Licensing

Models retain their upstream licenses and attribution; this mirror does not relicense model weights. Each artifact carries its own license and original model card. See original sources for training, evaluation and limitations. Repository helper code is MIT-licensed. Models can generate incorrect or unsafe outputs; validate for the intended use.
