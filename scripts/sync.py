import hashlib
import json
import os
import pathlib
import subprocess
import tempfile
import urllib.request
from huggingface_hub import HfApi, hf_hub_download

ROOT = pathlib.Path(__file__).resolve().parents[1]
REGISTRY = "ghcr.io/danilfg/ai-models"
api = HfApi()

def run(*args, cwd=None):
    return subprocess.check_output(args, cwd=cwd, text=True).strip()

def digest(path):
    with open(path, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def remote(ref):
    return json.loads(run("oras", "manifest", "fetch", "--descriptor", ref))["digest"]

def sync(model):
    info = api.model_info(model["source"], files_metadata=True)
    license_id = getattr(info.card_data, "license", None)
    if license_id != model["license"]:
        raise ValueError(f"Unexpected upstream license: {license_id}")
    revision = info.sha
    entries = {s.rfilename: s for s in info.siblings}
    model = dict(model)
    resolved = []
    for filename in model["files"]:
        if filename in entries:
            resolved.append(filename)
            continue
        stem = filename.removesuffix(".gguf").lower()
        matches = sorted(n for n in entries if n.lower().startswith(stem + "-") and n.lower().endswith(".gguf"))
        if not matches:
            raise ValueError(f"Missing upstream file: {filename}")
        resolved.extend(matches)
    model["files"] = resolved
    base = f'{REGISTRY}/{model["id"]}'
    version = base + ":" + revision
    try:
        version_digest = remote(version)
    except subprocess.CalledProcessError:
        with tempfile.TemporaryDirectory() as tmp:
            directory = pathlib.Path(tmp)
            for filename in model["files"] + ["README.md"]:
                entry = entries[filename]
                path = pathlib.Path(hf_hub_download(model["source"], filename, revision=revision, local_dir=tmp))
                if entry.size is not None and path.stat().st_size != entry.size:
                    raise ValueError(f"Size mismatch: {filename}")
                if entry.lfs and digest(path) != entry.lfs.sha256:
                    raise ValueError(f"Upstream hash mismatch: {filename}")
            if "LICENSE" in entries:
                hf_hub_download(model["source"], "LICENSE", revision=revision, local_dir=tmp)
            elif model["licenseUrl"]:
                urllib.request.urlretrieve(model["licenseUrl"], directory / "LICENSE")
            else:
                raise ValueError("Missing upstream license")
            names = model["files"] + ["README.md", "LICENSE"]
            (directory / "provenance.json").write_text(json.dumps({"model":model, "revision":revision, "files":{n:{"bytes":(directory/n).stat().st_size,"sha256":digest(directory/n)} for n in names}}, indent=2))
            names.append("provenance.json")
            (directory / "SHA256SUMS").write_text("".join(f"{digest(directory/n)}  {n}\n" for n in names))
            names.append("SHA256SUMS")
            run("oras","push",version,"--artifact-type","application/vnd.ai-models.model.v1",
                "--annotation","org.opencontainers.image.source=https://github.com/danilfg/ai-models",
                "--annotation","org.opencontainers.image.revision="+revision,
                *[n+":application/octet-stream" for n in names],cwd=tmp)
            version_digest = remote(version)
    try:
        old = remote(base+":latest")
    except subprocess.CalledProcessError:
        old = None
    if old != version_digest:
        run("oras","tag",base+"@"+version_digest,"latest")
    return base+"@"+version_digest, old != version_digest

def main():
    models = json.loads((ROOT/"models.json").read_text())
    lines = ["# Model registry snapshot", "", "Weights are stored in GHCR only. Pull with ORAS.", ""]
    changed = False
    failures = 0
    for model in models:
        try:
            ref, updated = sync(model)
            changed |= updated
            status = "updated" if updated else "unchanged"
        except Exception as error:
            failures += 1
            print(f'::warning::{model["id"]}: {error}', flush=True)
            base = f'{REGISTRY}/{model["id"]}'
            try:
                ref = base+"@"+remote(base+":latest")
                status = "retained previous version"
            except Exception:
                ref, status = None, "not yet available"
        lines.append(f'## {model["name"]} ({status})')
        if ref:
            lines.extend([f'- Registry: `{ref}`', f'- Install: `oras pull {ref} -o ./models/{model["id"]}`'])
        lines.extend([f'- Source: https://huggingface.co/{model["source"]}', ""])
    notes = "\n".join(lines)
    print(notes)
    pathlib.Path("release-notes.md").write_text(notes)
    if changed:
        tag = "models-"+os.environ["GITHUB_RUN_ID"]+"-"+os.environ["GITHUB_RUN_ATTEMPT"]
        run("gh","release","create",tag,"--target",os.environ["GITHUB_SHA"],"--title","Model registry snapshot "+tag,"--notes-file","release-notes.md")
    if failures:
        raise SystemExit(f"{failures} model(s) failed; successful updates were retained")

if __name__ == "__main__":
    main()
