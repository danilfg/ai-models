"""Mirror approved model checkpoints as OCI artifacts; one model per worker."""
import argparse
import hashlib
import json
import pathlib
import re
import subprocess
import tempfile
import time
from datetime import datetime, timezone

import requests
from huggingface_hub import HfApi, hf_hub_url

ROOT = pathlib.Path(__file__).resolve().parents[1]
REGISTRY = "ghcr.io/danilfg/ai-models"
CHUNK = 1024**3  # safely below GHCR's per-layer limit
ARTIFACT = "application/vnd.ai-models.model.v2"
api = HfApi()

def run(*args):
    return subprocess.check_output(args, text=True, stderr=subprocess.PIPE).strip()

def remote(ref, *flags):
    return json.loads(run("oras", "manifest", "fetch", "--descriptor", *flags, ref))["digest"]

def maybe_remote(ref, *flags):
    try:
        return remote(ref, *flags)
    except subprocess.CalledProcessError:
        return None

def safe_name(name):
    p = pathlib.PurePosixPath(name)
    if not name or p.is_absolute() or "\\" in name or ".." in p.parts or name == ".":
        raise ValueError("Unsafe upstream path")
    return name

def selected(model, entries):
    names = set(entries)
    if model.get("files"):
        chosen = []
        for wanted in model["files"]:
            if wanted in names:
                chosen.append(wanted)
                continue
            stem = wanted.removesuffix(".gguf")
            # Only exact case-insensitive names or explicitly numbered shards.
            match = sorted(n for n in names if re.fullmatch(re.escape(stem) +
                r"(?:-\d{5}-of-\d{5})?\.gguf", n, re.I))
            if not match:
                raise ValueError("Missing selected file: " + wanted)
            chosen.extend(match)
    elif model.get("quant"):
        chosen = sorted(n for n in names if n.lower().endswith(".gguf")
                        and model["quant"].lower() in n.lower()
                        and "mtp" not in n.lower() and "mmproj" not in n.lower())
    else:
        chosen = sorted(n for n in names if pathlib.PurePosixPath(n).suffix.lower() in {
            ".safetensors", ".bin", ".pt", ".pth", ".ckpt", ".gguf", ".onnx", ".onnx_data",
            ".pdparams", ".npz", ".msgpack", ".model", ".tiktoken", ".json", ".txt",
            ".yaml", ".yml", ".py", ".md", ".jinja", ".vocab", ".merges", ".bpe", ".spm"
        } and not any(part.startswith(".") for part in pathlib.PurePosixPath(n).parts)
        and not pathlib.PurePosixPath(n).name.startswith(("optimizer", "training_args", "trainer_state")))
        # Prefer safetensors over duplicate root-level pytorch_model weights.
        if any(n.startswith("model") and n.endswith(".safetensors") for n in chosen):
            chosen = [n for n in chosen if not re.fullmatch(r"pytorch_model(?:-\d+-of-\d+)?\.bin", n)]
    if not any(pathlib.PurePosixPath(n).suffix.lower() in {
        ".safetensors", ".bin", ".pt", ".pth", ".ckpt", ".gguf", ".onnx", ".pdparams", ".npz", ".msgpack"
    } for n in chosen):
        raise ValueError("No checkpoint files selected")
    extras = [n for n in names if pathlib.PurePosixPath(n).name.upper().startswith(
        ("LICENSE", "LICENCE", "NOTICE", "COPYING", "README", "TERMS"))]
    return sorted(set(safe_name(n) for n in chosen + extras))

def blob(base, file, media="application/octet-stream"):
    # Specify the digest so retries skip already uploaded blobs.
    with file.open("rb") as f:
        digest = "sha256:" + hashlib.file_digest(f, "sha256").hexdigest()
    for attempt in range(3):
        try:
            desc = json.loads(run("oras", "blob", "push", "--descriptor",
                                  "--media-type", media, base+"@"+digest, str(file)))
            if desc["digest"] != digest or desc["size"] != file.stat().st_size:
                raise ValueError("OCI descriptor mismatch")
            return desc
        except subprocess.CalledProcessError:
            if attempt == 2:
                raise
            time.sleep(2**attempt)

def upload_file(base, directory, name, url, expected_size=None, expected_hash=None):
    """Range-download one bounded chunk at a time; hash the complete original bytes."""
    total = 0
    full = hashlib.sha256()
    layers = []
    part = directory / "part"
    while expected_size is None or total < expected_size:
        # Metadata/license URLs may not support byte ranges; keep that request bounded.
        end = min(total + CHUNK, expected_size) - 1 if expected_size is not None else CHUNK - 1
        for attempt in range(3):
            try:
                local = hashlib.sha256()
                count = 0
                headers = {"Range": f"bytes={total}-{end}", "Accept-Encoding":"identity"} if expected_size is not None else {"Accept-Encoding":"identity"}
                with requests.get(url, headers=headers, stream=True, timeout=(30, 180)) as response:
                    response.raise_for_status()
                    if response.status_code == 206:
                        if not response.headers.get("Content-Range", "").startswith(f"bytes {total}-"):
                            raise ValueError("Unexpected content range")
                    elif total or (expected_size is not None and expected_size > CHUNK):
                        raise ValueError("Server ignored required range")
                    with part.open("wb") as out:
                        for data in response.iter_content(8*1024**2):
                            count += len(data)
                            if count > CHUNK:
                                raise ValueError("Chunk exceeds limit")
                            out.write(data)
                            local.update(data)
                if expected_size is not None and count != end - total + 1:
                    raise ValueError("Truncated chunk")
                break
            except (requests.RequestException, ValueError):
                if attempt == 2:
                    raise
                time.sleep(2**attempt)
        with part.open("rb") as f:
            for data in iter(lambda: f.read(8*1024**2), b""):
                full.update(data)
        desc = blob(base, part)
        desc["annotations"] = {"org.opencontainers.image.title": f"parts/{name}/{len(layers):06d}"}
        layers.append(desc)
        total += count
        if expected_size is None or not count:
            break
    if expected_size == 0:
        part.write_bytes(b"")
        desc = blob(base, part)
        desc["annotations"] = {"org.opencontainers.image.title": f"parts/{name}/000000"}
        layers.append(desc)
    if expected_size is not None and total != expected_size:
        raise ValueError("File size mismatch")
    if expected_hash and full.hexdigest() != expected_hash:
        raise ValueError("Upstream SHA-256 mismatch")
    return {"size":total,"sha256":full.hexdigest(),"parts":[{"digest":x["digest"],"size":x["size"]} for x in layers]}, layers

def sync(model):
    if not model["mirror"] or model["license"] not in {"apache-2.0", "mit"}:
        raise ValueError("Model not approved for redistribution")
    info = api.model_info(model["source"], files_metadata=True)
    license_id = getattr(info.card_data, "license", None)
    if model.get("licenseSource"):
        official = api.model_info(model["licenseSource"], files_metadata=True)
        if getattr(official.card_data, "license", None) != model["license"] or license_id not in (None, model["license"]):
            raise ValueError("Unexpected source license")
    elif license_id != model["license"]:
        raise ValueError("Unexpected upstream license")
    if info.private or info.gated:
        raise ValueError("Private or gated source; not mirrored automatically")
    entries = {s.rfilename: s for s in info.siblings}
    files = selected(model, entries)
    base = f'{REGISTRY}/{model["id"]}'
    fingerprint = hashlib.sha256(json.dumps(files).encode()).hexdigest()[:12]
    version = base + ":v2-" + info.sha + "-" + fingerprint
    # Retain previously mirrored v1 checkpoints without downloading them again.
    digest = maybe_remote(base + ":" + info.sha) if model.get("legacy") else None
    if not digest:
        digest = maybe_remote(version)
    if not digest:
        with tempfile.TemporaryDirectory() as tmp:
            directory = pathlib.Path(tmp)
            provenance = {"schema":2,"model":model["id"],"source":model["source"],
                          "revision":info.sha,"license":model["license"],"files":{}}
            layers = []
            for name in files:
                entry = entries[name]
                expected_hash = getattr(entry.lfs, "sha256", None)
                record, parts = upload_file(base, directory, name,
                    hf_hub_url(model["source"], name, revision=info.sha), entry.size, expected_hash)
                provenance["files"][name] = record
                layers.extend(parts)
                print(f"Mirrored {name} ({record['size']} bytes)", flush=True)
            if not any(pathlib.PurePosixPath(n).name.upper().startswith(("LICENSE","LICENCE","COPYING")) for n in files):
                url = model.get("licenseUrl")
                if model.get("licenseSource"):
                    lic = next((s for s in official.siblings if s.rfilename.upper() in ("LICENSE","LICENSE.TXT","LICENSE.MD")), None)
                    if lic:
                        url = hf_hub_url(model["licenseSource"], lic.rfilename, revision=official.sha)
                if not url:
                    raise ValueError("Missing upstream license text")
                record, parts = upload_file(base, directory, "LICENSE", url)
                provenance["files"]["LICENSE"] = record
                provenance["license_url"] = url
                layers.extend(parts)
            metadata = directory / "provenance.json"
            metadata.write_text(json.dumps(provenance, indent=2))
            desc = blob(base, metadata, "application/vnd.ai-models.provenance.v2+json")
            desc["annotations"] = {"org.opencontainers.image.title":"provenance.json"}
            layers.append(desc)
            config = directory / "config.json"
            config.write_text("{}")
            manifest = {
                "schemaVersion":2, "mediaType":"application/vnd.oci.image.manifest.v1+json",
                "artifactType":ARTIFACT, "config":blob(base, config, "application/vnd.oci.empty.v1+json"),
                "layers":layers, "annotations":{"org.opencontainers.image.source":"https://github.com/danilfg/ai-models",
                "org.opencontainers.image.revision":info.sha, "org.opencontainers.image.title":model["name"]}
            }
            path = directory / "manifest.json"
            path.write_text(json.dumps(manifest))
            run("oras","manifest","push",version,str(path))
            digest = remote(version)
    if maybe_remote(base+":latest") != digest:
        run("oras","tag",base+"@"+digest,"latest")
    return base+"@"+digest

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", required=True)
    parser.add_argument("--status-file", type=pathlib.Path, default=pathlib.Path("status.json"))
    args = parser.parse_args()
    model = next(m for m in json.loads((ROOT/"models.json").read_text()) if m["id"] == args.model)
    base = REGISTRY + "/" + model["id"]
    result = {"id":model["id"],"checked":datetime.now(timezone.utc).isoformat(),"state":"pending","public":None}
    failed = False
    try:
        result["ref"] = sync(model)
        result["state"] = "mirrored"
    except Exception as error:
        failed = True
        print(f"::warning::{model['id']}: {type(error).__name__}: {str(error).splitlines()[0][:200] if not isinstance(error, requests.RequestException) else 'HTTP request failed'}", flush=True)
        result["state"] = "failed"
        previous = maybe_remote(base+":latest")
        if previous:
            result.update(ref=base+"@"+previous, state="retained")
    if result.get("ref"):
        with tempfile.TemporaryDirectory() as tmp:
            empty = pathlib.Path(tmp)/"auth.json"
            empty.write_text('{"auths":{}}')
            result["public"] = bool(maybe_remote(result["ref"], "--registry-config", str(empty)))
    args.status_file.write_text(json.dumps(result, indent=2))
    print(json.dumps(result), flush=True)
    if failed:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
