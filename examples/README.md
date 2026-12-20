# Runtime examples

Install ORAS and the relevant runtime from its official project. Pull each model first using the same OCI interface.

```sh
oras pull ghcr.io/danilfg/ai-models/qwen3-1.7b-q8-0:latest -o qwen3-1.7b-q8-0
llama-cli -m qwen3-1.7b-q8-0/Qwen3-1.7B-Q8_0.gguf -cnv
# Example prompt: Summarize the following article in three bullet points.

oras pull ghcr.io/danilfg/ai-models/qwen2.5-coder-1.5b-instruct-q8-0:latest -o qwen2.5-coder-1.5b-instruct-q8-0
llama-cli -m qwen2.5-coder-1.5b-instruct-q8-0/qwen2.5-coder-1.5b-instruct-q8_0.gguf -cnv
# Example prompt: Write a Python unit test for a function that sums integers.

oras pull ghcr.io/danilfg/ai-models/whisper-base-multilingual:latest -o whisper-base-multilingual
whisper-cli -m whisper-base-multilingual/ggml-base.bin -f audio.wav -l auto

oras pull ghcr.io/danilfg/ai-models/qwen2.5-vl-3b-instruct-q4-k-m:latest -o qwen2.5-vl-3b-instruct-q4-k-m
llama-mtmd-cli -m qwen2.5-vl-3b-instruct-q4-k-m/Qwen2.5-VL-3B-Instruct-Q4_K_M.gguf --mmproj qwen2.5-vl-3b-instruct-q4-k-m/mmproj-Qwen2.5-VL-3B-Instruct-Q8_0.gguf --image photo.jpg -p "Describe this image."

oras pull ghcr.io/danilfg/ai-models/qwen2.5-1.5b-instruct-q4-k-m:latest -o qwen2.5-1.5b-instruct-q4-k-m
llama-cli -m qwen2.5-1.5b-instruct-q4-k-m/qwen2.5-1.5b-instruct-q4_k_m.gguf -cnv
# Example prompt: Translate the following text into French. Return only the translation.
```

Runtime projects: [llama.cpp](https://github.com/ggml-org/llama.cpp), [whisper.cpp](https://github.com/ggml-org/whisper.cpp). CLI flags can vary by version. For Swift or other platforms, use an OCI Distribution client or download with ORAS on a supported host, then import the verified original files. No Docker image or container execution is required.
