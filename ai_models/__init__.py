import argparse
import hashlib
import pathlib
import subprocess

IDS = ("qwen3-1.7b-q8-0","qwen2.5-coder-1.5b-instruct-q8-0","whisper-base-multilingual","qwen2.5-vl-3b-instruct-q4-k-m","qwen2.5-1.5b-instruct-q4-k-m","qwen2.5-coder-7b-q4-k-m","qwen2.5-7b-q4-k-m","qwen3-4b-q4-k-m","qwen3-8b-q4-k-m","whisper-tiny","whisper-small","whisper-medium","whisper-large-v3-turbo","qwen3-0.6b","qwen3-14b","qwen3-32b","qwen3-30b-a3b")
REGISTRY = "ghcr.io/danilfg/ai-models"

def pull(model, output=None, version="latest"):
    if model not in IDS:
        raise ValueError("Unknown model ID")
    out = pathlib.Path(output or f"models/{model}").resolve()
    out.mkdir(parents=True, exist_ok=True)
    ref = f"{REGISTRY}/{model}" + ("@" if version.startswith("sha256:") else ":") + version
    subprocess.run(["oras", "pull", ref, "-o", str(out)], check=True)
    for line in (out / "SHA256SUMS").read_text().splitlines():
        expected, filename = line.split("  ", 1)
        if pathlib.Path(filename).name != filename:
            raise ValueError("Unsafe manifest path")
        h = hashlib.sha256()
        with (out / filename).open("rb") as f:
            for chunk in iter(lambda: f.read(1024*1024), b""):
                h.update(chunk)
        if h.hexdigest() != expected:
            raise ValueError(f"Checksum mismatch: {filename}")
    return out

def main():
    parser = argparse.ArgumentParser(description="AI Models Hub OCI client")
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("list")
    p = sub.add_parser("pull")
    p.add_argument("model", choices=IDS)
    p.add_argument("--output")
    p.add_argument("--version", default="latest")
    args = parser.parse_args()
    if args.command == "list":
        print("\n".join(IDS))
    else:
        print(pull(args.model, args.output, args.version))
