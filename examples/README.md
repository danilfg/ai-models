# Runtime examples

Install ORAS and the relevant runtime from its official project. Pull each model first using the same OCI interface.

```sh
oras pull ghcr.io/danilfg/ai-models/psychology:latest -o psychology
llama-cli -m psychology/Qwen3-1.7B-Q8_0.gguf -cnv
# Example prompt: Summarize this journal entry without making a diagnosis.

oras pull ghcr.io/danilfg/ai-models/coder:latest -o coder
llama-cli -m coder/qwen2.5-coder-1.5b-instruct-q8_0.gguf -cnv
# Example prompt: Write a Python unit test for a function that sums integers.

oras pull ghcr.io/danilfg/ai-models/whisper:latest -o whisper
whisper-cli -m whisper/ggml-base.bin -f audio.wav -l auto

oras pull ghcr.io/danilfg/ai-models/vision:latest -o vision
llama-mtmd-cli -m vision/Qwen2.5-VL-3B-Instruct-Q4_K_M.gguf --mmproj vision/mmproj-Qwen2.5-VL-3B-Instruct-Q8_0.gguf --image photo.jpg -p "Describe this image."

oras pull ghcr.io/danilfg/ai-models/translation:latest -o translation
llama-cli -m translation/qwen2.5-1.5b-instruct-q4_k_m.gguf -cnv
# Example prompt: Translate the following text into French. Return only the translation.
```

Runtime projects: [llama.cpp](https://github.com/ggml-org/llama.cpp), [whisper.cpp](https://github.com/ggml-org/whisper.cpp). CLI flags can vary by version. For Swift or other platforms, use an OCI Distribution client or download with ORAS on a supported host, then import the verified original files. No Docker image or container execution is required.
