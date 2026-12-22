"""Install registry checkpoints into Open WebUI Desktop's existing llama.cpp router.

Open WebUI itself is not modified or redistributed. Only model files are imported.
"""
import json
import os
import pathlib
import shutil
import sys
import tempfile

from . import hash_file
from .playground import DEFAULT_ROOT, MODELS_BY_ID, SHARD, adapter, inventory, prepare, select_weights


def desktop_model_directory():
    """Find an initialized Desktop install, respecting its custom installDir."""
    home = pathlib.Path.home()
    if sys.platform == "darwin":
        base = home / "Library" / "Application Support"
    elif sys.platform == "win32":
        base = pathlib.Path(os.environ.get("APPDATA", home / "AppData" / "Roaming"))
    else:
        base = pathlib.Path(os.environ.get("XDG_CONFIG_HOME", home / ".config"))
    for name in ("open-webui", "Open WebUI"):
        config = base / name / "config.json"
        if config.is_file():
            try:
                directory = json.loads(config.read_text(encoding="utf-8")).get("installDir")
                models = (pathlib.Path(directory).expanduser() if directory else config.parent) / "models"
                if models.is_dir():
                    return models.resolve()
            except (OSError, ValueError, TypeError):
                continue
    return None


def supported(model):
    return model["mirror"] and adapter(model) == "chat"


def router_files(model, paths):
    """Use one main checkpoint group plus projector; never expose optional drafters."""
    weight, projector = select_weights(model, paths)
    match = SHARD.fullmatch(weight.name)
    selected = [weight]
    if match:
        prefix, _, total = match.groups()
        selected = sorted(p for p in paths if p.parent == weight.parent and
                          (m := SHARD.fullmatch(p.name)) and
                          (m.group(1), m.group(3)) == (prefix, total))
    if projector:
        selected.append(projector)
    assert len({p.name for p in selected}) == len(selected)
    return selected


def import_model(model_id, models_dir, cache_dir=DEFAULT_ROOT, report=print):
    """Download from GHCR, verify, then atomically expose the files to Desktop."""
    model = MODELS_BY_ID[model_id]
    if not supported(model):
        raise ValueError("This checkpoint does not use a supported llama.cpp GGUF runtime.")
    root = pathlib.Path(models_dir).expanduser().resolve()
    if not root.is_dir():
        raise ValueError("Choose the existing model folder from Open WebUI Desktop > Settings > Models.")
    cache = pathlib.Path(cache_dir).expanduser().resolve()
    if cache == root or cache.is_relative_to(root):
        raise ValueError("Choose a separate download cache outside the Open WebUI model folder.")
    dest = root / ("ai-models-" + model_id)
    if dest.exists() or dest.is_symlink():
        raise ValueError("This model folder already exists: " + str(dest) +
                         ". Restart Desktop and select it, or remove that folder before re-importing.")
    paths = prepare(model, cache, report)
    selected = router_files(model, paths)
    # Keep the license, attribution, and complete downloaded package in the cache.
    # Also copy upstream notices/documentation alongside the imported checkpoint.
    notices = [p for p in paths if p.suffix.lower() != ".gguf" and
               any(k in p.name.lower() for k in ("license", "notice", "attribution", "readme", "policy", "copying"))]
    report("Importing model into Open WebUI…")
    with tempfile.TemporaryDirectory(prefix=".ai-models-import-", dir=root.parent) as temp:
        stage = pathlib.Path(temp) / "model"
        stage.mkdir()
        for source in selected:
            out = stage / source.name
            try:
                os.link(source, out)
            except OSError:
                shutil.copy2(source, out)
                if hash_file(source) != hash_file(out):
                    raise ValueError("Imported file checksum mismatch: " + source.name)
        for source in notices:
            relative = source.relative_to((cache / model_id).resolve())
            out = stage / relative
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, out)
        if dest.exists() or dest.is_symlink():
            raise ValueError("The destination appeared during import. No files replaced.")
        stage.rename(dest)
    report("Imported. Quit and reopen Open WebUI Desktop, then select the model in chat.")
    return dest
