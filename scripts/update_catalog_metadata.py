"""Refresh source-repository dates and verify explicit Hugging Face file paths.

This is website metadata only; it does not change the mirrored weight manifest.
The HF createdAt field dates the repository, not the model's original release.
"""
import concurrent.futures
import json
import pathlib
import urllib.parse
import urllib.request
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parents[1]
HF = "https://huggingface.co/api/models/"
ALL_OS = ["windows", "macos", "ubuntu"]
TORCH = "https://pytorch.org/get-started/locally/"
LLAMA = "https://github.com/ggml-org/llama.cpp/blob/master/docs/install.md"
WHISPER = "https://github.com/ggml-org/whisper.cpp"
MLX = "https://github.com/ml-explore/mlx"
COMFY = "https://github.com/comfy-org/ComfyUI"
VLLM = "https://docs.vllm.ai/en/latest/getting_started/installation/gpu/"


def platform_profile(m):
    """Platform of the named inference runtime, not a model benchmark."""
    runtime = m["runtime"]
    if runtime.startswith("Apple Core ML"):
        return ["macos"], "https://github.com/apple/ml-stable-diffusion"
    if runtime.startswith("ComfyUI"):
        return ALL_OS, COMFY
    if runtime.startswith("llama.cpp"):
        return ALL_OS, LLAMA
    if runtime == "whisper.cpp":
        return ALL_OS, WHISPER
    if m["hardware"].startswith("Apple") or " MLX" in runtime and m["id"] != "magenta-realtime-3":
        return ["macos"], MLX
    if m["id"] == "framepack-i2v":
        return ["windows", "ubuntu"], "https://github.com/lllyasviel/FramePack"
    if m["id"] == "wan2.2-5b":
        return ["windows", "ubuntu"], COMFY
    if runtime in ("Wan", "LongCat-Video / CUDA", "Diffusers / CUDA"):
        # CUDA pathways documented for Ubuntu/Linux; do not infer macOS support.
        return ["ubuntu"], m.get("memoryProfiles", {}).get("vram", {}).get("source", "https://huggingface.co/" + m["source"])
    if runtime == "Transformers / vLLM":
        return ["ubuntu"], VLLM
    if m["id"] == "ace-step-1.5":
        return ALL_OS, "https://github.com/ACE-Music/ace-step-skills/blob/main/skills/acestep-docs/guides/ENVIRONMENT_SETUP.md"
    if runtime in ("Transformers", "Transformers / sentence-transformers", "Diffusers", "Diffusers / upstream runtime"):
        return ALL_OS, TORCH
    # Other model-specific dependencies have not been verified across platforms.
    return [], None


def read_hf(repo, include_files=True):
    # All siblings are needed to distinguish the exact selected files from
    # the complete upstream repository (which may contain multiple variants).
    url = HF + urllib.parse.quote(repo, safe="/") + "?blobs=true"
    with urllib.request.urlopen(url, timeout=30) as response:
        return json.load(response)


def download_metadata(source, verified, complete):
    siblings = source.get("siblings", [])
    sizes = {x["rfilename"]: x.get("size") for x in siblings}
    names = verified if complete else list(sizes)
    total = sum(sizes[n] for n in names) if names and all(type(sizes.get(n)) is int and sizes[n] >= 0 for n in names) else None
    return {"hfDownloadBytes": total,
            "hfSizeKind": ("selection" if complete else "repository") if total is not None else "unknown",
            "hfFileBytes": {n: sizes[n] for n in verified if type(sizes.get(n)) is int}}


def build(models, sources, checked, inventory=None):
    output = {"checked": checked, "models": {}}
    inventory = (inventory or {}).get("models", {})
    for model in models:
        repo = model["source"]
        source = sources.get(repo, {})
        available = {x["rfilename"] for x in source.get("siblings", [])}
        files = model.get("files", [])
        verified = [name for name in files if name in available]
        if model["id"] == "qwen3-coder-next":
            # Official repository publishes the Q4_K_M weights as four shards.
            shards = sorted(p for p in available if p.startswith("Qwen3-Coder-Next-Q4_K_M/") and p.endswith(".gguf"))
            if len(shards) == 4:
                verified = shards
        platform, evidence = platform_profile(model)
        released = None
        release_source = None
        if model["id"].startswith("whisper-"):
            if model["id"] == "whisper-large-v3-turbo":
                released = "2024-09-30"
                release_source = "https://github.com/openai/whisper/releases/tag/v20240930"
            else:
                released = "2022-09-21"
                release_source = "https://openai.com/index/whisper/"
        complete = bool(files and (len(verified) == len(files) or
                model["id"] == "qwen3-coder-next" and len(verified) == 4))
        mirror = inventory.get(model["id"], {})
        output["models"][model["id"]] = {
            "source": repo,
            "hfCreated": source.get("createdAt"),
            "released": released,
            "releaseSource": release_source,
            "gated": source.get("gated"),
            "hfFiles": verified,
            "hfCompleteSelection": complete,
            **download_metadata(source, verified, complete),
            "registryBytes": mirror.get("bytes"),
            "registryRef": mirror.get("ref"),
            "platforms": platform,
            "platformSource": evidence,
        }
    return output


def main():
    models = json.loads((ROOT / "models.json").read_text(encoding="utf-8"))
    repos = {m["source"]: any(x.get("files") for x in models if x["source"] == m["source"]) for m in models}
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        results = dict(zip(repos, pool.map(lambda repo: read_hf(repo, repos[repo]), repos)))
    inventory_path = ROOT / "docs" / "download-inventory.json"
    inventory = json.loads(inventory_path.read_text()) if inventory_path.exists() else {}
    output = build(models, results, datetime.now(timezone.utc).isoformat(), inventory)
    (ROOT / "docs" / "catalog-meta.json").write_text(json.dumps(output, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Refreshed", len(output["models"]), "catalog entries")


if __name__ == "__main__":
    main()
