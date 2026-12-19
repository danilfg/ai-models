# AI Models Hub

An independent fallback mirror for situations where Hugging Face is unavailable or model downloads fail. Model weights are distributed exclusively as OCI artifacts through GitHub Container Registry (GHCR). This project is not affiliated with the original model publishers. No weights are committed to Git or attached to GitHub Releases.

## Catalog

| ID | Model | Approximate download | License | Source |
|---|---|---|---|---|
| psychology | Qwen3-1.7B Q8_0 | 1.83 GB | apache-2.0 | [Hugging Face](https://huggingface.co/Qwen/Qwen3-1.7B-GGUF) |
| coder | Qwen2.5-Coder-1.5B-Instruct Q8_0 | 1.89 GB | apache-2.0 | [Hugging Face](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF) |
| whisper | Whisper Base Multilingual | 148 MB | mit | [Hugging Face](https://huggingface.co/ggerganov/whisper.cpp) |
| vision | Qwen2.5-VL-3B-Instruct Q4_K_M | 2.78 GB | apache-2.0 | [Hugging Face](https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF) |
| translation | Qwen2.5-1.5B-Instruct Q4_K_M | 1.12 GB | apache-2.0 | [Hugging Face](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) |

### Qwen3-1.7B Q8_0 — `psychology`

Reflective journaling, summarization, emotion-label suggestions and structured text extraction. General-purpose model, not clinically validated; not for diagnosis or crisis decisions.

- Runtime: llama.cpp
- Files: `Qwen3-1.7B-Q8_0.gguf`
- Memory planning estimate: 8 GB recommended
- Upstream: https://huggingface.co/Qwen/Qwen3-1.7B-GGUF
- Registry: `ghcr.io/danilfg/ai-models/psychology:latest`

### Qwen2.5-Coder-1.5B-Instruct Q8_0 — `coder`

Code generation, explanation, unit test drafts, debugging and refactoring. Review generated code before execution.

- Runtime: llama.cpp
- Files: `qwen2.5-coder-1.5b-instruct-q8_0.gguf`
- Memory planning estimate: 8 GB recommended
- Upstream: https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF
- Registry: `ghcr.io/danilfg/ai-models/coder:latest`

### Whisper Base Multilingual — `whisper`

Offline speech transcription, captions, voice notes and multilingual speech-to-English translation. Accuracy varies with noise and language.

- Runtime: whisper.cpp
- Files: `ggml-base.bin`
- Memory planning estimate: 2 GB recommended
- Upstream: https://huggingface.co/ggerganov/whisper.cpp
- Registry: `ghcr.io/danilfg/ai-models/whisper:latest`

### Qwen2.5-VL-3B-Instruct Q4_K_M — `vision`

Image descriptions, visual question answering, OCR and document/image extraction. Not reliable for medical or safety-critical image interpretation.

- Runtime: llama.cpp (multimodal)
- Files: `Qwen2.5-VL-3B-Instruct-Q4_K_M.gguf`, `mmproj-Qwen2.5-VL-3B-Instruct-Q8_0.gguf`
- Memory planning estimate: 8 GB minimum planning target; 16 GB recommended
- Upstream: https://huggingface.co/ggml-org/Qwen2.5-VL-3B-Instruct-GGUF
- Registry: `ghcr.io/danilfg/ai-models/vision:latest`

### Qwen2.5-1.5B-Instruct Q4_K_M — `translation`

Draft translation, multilingual rewriting and summarization. General instruction model; verify translations with a qualified reviewer for important documents.

- Runtime: llama.cpp
- Files: `qwen2.5-1.5b-instruct-q4_k_m.gguf`
- Memory planning estimate: 4–8 GB recommended
- Upstream: https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF
- Registry: `ghcr.io/danilfg/ai-models/translation:latest`

Memory recommendations are general engineering estimates, not measured requirements or guarantees. Actual RAM depends on context length, runtime, batch size and hardware. CPU inference is supported by the respective runtimes; acceleration is optional. Allow at least twice the download size in free disk space during installation.

## Download

Install [ORAS](https://oras.land/docs/installation/) (no Docker daemon required). After initial publication and public visibility setup:

```sh
oras pull ghcr.io/danilfg/ai-models/psychology:latest -o ./models/psychology
```

All five IDs use the same command. For reproducible deployment use the digest references in [Releases](https://github.com/danilfg/ai-models/releases), not the mutable latest tag.

Alternatively, use the included Python CLI (Python 3.10+ and ORAS):

```sh
pip install git+https://github.com/danilfg/ai-models.git
ai-models list
ai-models pull psychology --output ./models/psychology
```

```python
from ai_models import pull
path = pull("coder", "./models/coder")
```

The client verifies the SHA-256 manifest after download. See [runtime examples](examples/README.md).

## Updates and provenance

The workflow checks configured upstream repositories every Sunday at 04:17 UTC and can also be started manually. It mirrors selected files without modifying or splitting weights. Each package includes upstream model card, license, checksums and provenance. Source revisions are pinned during download. A failed model does not prevent other models from publishing; its previous successful version is retained. Release notes contain registry references only. Unchanged models are not republished. The catalog selects fixed model families and quantizations, not arbitrary new upstream model families.

First publication creates private packages by default. The maintainer must change each package visibility to Public in GitHub package settings and check anonymous access. Until then downloads may require authentication. Do not store tokens in source code. Scheduled workflows may be disabled by GitHub after 60 days without repository activity.

## Licensing

Models retain their upstream licenses and attribution; this mirror does not relicense model weights. Each artifact carries its own license and original model card. See original sources for training, evaluation and limitations. Repository helper code is MIT-licensed. Models can generate incorrect or unsafe outputs; validate for the intended use.
