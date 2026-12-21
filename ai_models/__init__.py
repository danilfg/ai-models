"""Public AI Models Hub downloader."""
import argparse
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import tempfile
from importlib.resources import files

MODELS = json.loads(files("ai_models").joinpath("models.json").read_text(encoding="utf-8"))
TOOLS = json.loads(files("ai_models").joinpath("tools.json").read_text(encoding="utf-8"))
IDS = tuple(m["id"] for m in MODELS)
REGISTRY = "ghcr.io/danilfg/ai-models"

def target(root, name):
    p = pathlib.PurePosixPath(name)
    if not name or p.is_absolute() or "\\" in name or ".." in p.parts or name == ".":
        raise ValueError("Unsafe path in manifest")
    dest = (root / name).resolve()
    if not dest.is_relative_to(root.resolve()):
        raise ValueError("Path escapes destination")
    return dest

def run(*args):
    return subprocess.check_output(args, text=True).strip()

def hash_file(path):
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(8*1024**2), b""):
            h.update(chunk)
    return h.hexdigest()

def pull(model, output=None, version="latest"):
    entry = next((m for m in MODELS if m["id"] == model), None)
    if not entry:
        raise ValueError("Unknown model ID")
    if not entry["mirror"]:
        raise ValueError("Upstream only: https://huggingface.co/" + entry["source"])
    if not re.fullmatch(r"(?:[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,127}|sha256:[a-f0-9]{64})", version):
        raise ValueError("Invalid version")
    out = pathlib.Path(output or f"models/{model}").resolve()
    out.mkdir(parents=True, exist_ok=True)
    base = f"{REGISTRY}/{model}"
    ref = base + ("@" if version.startswith("sha256:") else ":") + version
    # Resolve mutable tag before downloading, preventing cross-version races.
    desc = json.loads(run("oras","manifest","fetch","--descriptor",ref))
    ref = base + "@" + desc["digest"]
    manifest = json.loads(run("oras","manifest","fetch",ref))
    if manifest.get("artifactType") != "application/vnd.ai-models.model.v2":
        # Existing v1 packages retain the direct ORAS pull interface.
        with tempfile.TemporaryDirectory(dir=out) as tmp:
            root = pathlib.Path(tmp)
            subprocess.run(["oras","pull",ref,"-o",tmp],check=True)
            for line in (root/"SHA256SUMS").read_text(encoding="utf-8").splitlines():
                expected, name = line.split("  ",1)
                src = target(root,name)
                if hash_file(src)!=expected:
                    raise ValueError("Checksum mismatch: "+name)
            for src in root.rglob("*"):
                if src.is_file():
                    dest = target(out,src.relative_to(root).as_posix())
                    dest.parent.mkdir(parents=True,exist_ok=True)
                    src.replace(dest)
        return out
    by_digest = {layer["digest"]:layer for layer in manifest["layers"]}
    meta = next(layer for layer in manifest["layers"] if layer["mediaType"]=="application/vnd.ai-models.provenance.v2+json")
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        temp = pathlib.Path(tmp)
        local = temp/"provenance.json"
        subprocess.run(["oras","blob","fetch",base+"@"+meta["digest"],"-o",str(local)],check=True)
        if "sha256:"+hash_file(local)!=meta["digest"]:
            raise ValueError("Provenance checksum mismatch")
        provenance = json.loads(local.read_text(encoding="utf-8"))
        if provenance["model"]!=model:
            raise ValueError("Unexpected model in manifest")
        for name, info in provenance["files"].items():
            dest=target(out,name)
            if dest.is_file() and dest.stat().st_size==info["size"] and hash_file(dest)==info["sha256"]:
                continue
            dest.parent.mkdir(parents=True,exist_ok=True)
            partial=temp/"file"
            with partial.open("wb") as file:
                for part in info["parts"]:
                    if part["digest"] not in by_digest or by_digest[part["digest"]]["size"]!=part["size"]:
                        raise ValueError("Invalid part descriptor")
                    chunk=temp/"part"
                    subprocess.run(["oras","blob","fetch",base+"@"+part["digest"],"-o",str(chunk)],check=True)
                    if chunk.stat().st_size!=part["size"] or "sha256:"+hash_file(chunk)!=part["digest"]:
                        raise ValueError("Part checksum mismatch")
                    with chunk.open("rb") as data:
                        shutil.copyfileobj(data,file,8*1024**2)
                    chunk.unlink()
            if partial.stat().st_size!=info["size"] or hash_file(partial)!=info["sha256"]:
                raise ValueError("File checksum mismatch: "+name)
            partial.replace(dest)
        local.replace(out/"provenance.json")
    return out

def memory_options(model, kind="any", include_experimental=True):
    profiles = model.get("memoryProfiles", {})
    if not profiles and kind == "any":
        return [("general estimate", model["memory"], "estimate")]
    return [(k, p["gb"], p["evidence"]) for k, p in profiles.items()
            if (kind == "any" or kind == k)
            and (include_experimental or p["evidence"] != "experimental")]

def matching_memory(model, kind="any", limit=None, include_experimental=True):
    return any(limit is None or gb <= limit for _, gb, _ in memory_options(model, kind, include_experimental))

def main():
    parser = argparse.ArgumentParser(description="AI Models Hub OCI client")
    sub = parser.add_subparsers(dest="command", required=True)
    ls = sub.add_parser("list")
    memory = ls.add_mutually_exclusive_group()
    memory.add_argument("--memory", type=int, help="Any documented profile or general planning estimate")
    memory.add_argument("--ram", type=int, help="System RAM only")
    memory.add_argument("--vram", type=int, help="Dedicated video memory only")
    memory.add_argument("--unified", type=int, help="Apple unified memory only")
    ls.add_argument("--no-experimental", action="store_true")
    ls.add_argument("--task")
    ls.add_argument("--json", action="store_true")
    tl = sub.add_parser("tools", help="List video production software (not model weights)")
    tl.add_argument("--category", choices=["editing", "production", "animation", "promo", "analysis"])
    tl.add_argument("--search")
    tl.add_argument("--json", action="store_true")
    p = sub.add_parser("pull")
    p.add_argument("model", choices=IDS)
    p.add_argument("--output")
    p.add_argument("--version", default="latest")
    imp = sub.add_parser("import-webui", help="Download and import a GGUF checkpoint into Open WebUI Desktop")
    imp.add_argument("model", choices=IDS)
    imp.add_argument("--models-dir", help="Existing Desktop Settings > Models folder (auto-detected if possible)")
    imp.add_argument("--directory", help="Download cache (default: ~/.ai-models/models)")
    tr = sub.add_parser("try", help="Download or reuse a model and open its local chat/transcription interface")
    tr.add_argument("model", choices=IDS)
    pg = sub.add_parser("playground", help="Open the local model download and test dashboard")
    for command in (tr, pg):
        command.add_argument("--directory", help="Model storage directory (default: ~/.ai-models/models)")
        command.add_argument("--context", type=int, default=2048, help="Local chat context size (default: 2048)")
        command.add_argument("--no-browser", action="store_true", help="Print the local URL without opening a browser")
    args = parser.parse_args()
    if args.command == "import-webui":
        from .openwebui import desktop_model_directory, import_model
        from .playground import DEFAULT_ROOT
        try:
            models_dir = args.models_dir or desktop_model_directory()
            if not models_dir:
                raise ValueError("Choose the folder shown in Desktop Settings > Models via --models-dir.")
            print(import_model(args.model, models_dir, args.directory or DEFAULT_ROOT))
        except (RuntimeError, ValueError, OSError, subprocess.CalledProcessError) as error:
            parser.exit(1, str(error) + "\n")
        return
    if args.command in {"try", "playground"}:
        if not 128 <= args.context <= 131072:
            parser.error("Context must be between 128 and 131072 tokens")
        from .playground import try_model, serve
        try:
            if args.command == "try":
                try_model(args.model, args.directory, args.context, not args.no_browser)
            else:
                serve(args.directory, args.context, not args.no_browser)
        except KeyboardInterrupt:
            pass
        except (RuntimeError, ValueError, OSError, subprocess.CalledProcessError) as error:
            parser.exit(1, str(error) + "\n")
        return
    if args.command=="list":
        kind, limit = next(((k, v) for k, v in (("ram", args.ram), ("vram", args.vram), ("unified", args.unified), ("any", args.memory)) if v is not None), ("any", None))
        if limit is not None and limit <= 0:
            parser.error("Memory must be positive")
        results=[m for m in MODELS if matching_memory(m, kind, limit, not args.no_experimental) and (not args.task or args.task in m["tasks"])]
        if args.json:
            print(json.dumps(results,indent=2,ensure_ascii=False))
        else:
            for m in results:
                options = "; ".join(f"{k}: {gb} GB ({evidence})" for k, gb, evidence in memory_options(m, kind, not args.no_experimental) if limit is None or gb <= limit)
                print(f"{m['id']}  |  {options}  |  {m['format']}  |  {'mirror eligible' if m['mirror'] else 'upstream only'}")
    elif args.command=="tools":
        results=[t for t in TOOLS if (not args.category or t["category"]==args.category) and (not args.search or args.search.casefold() in " ".join((t["name"],t["use"],t["useRu"],t["source"])).casefold())]
        print(json.dumps(results,indent=2,ensure_ascii=False) if args.json else "\n".join(f"{t['name']}  |  {t['category']}  |  {t['license']}  |  {t['source']}" for t in results))
    else:
        print(pull(args.model,args.output,args.version))

if __name__=="__main__":
    main()
