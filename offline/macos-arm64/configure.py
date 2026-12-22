"""Generate Desktop v0.1.4 config for the separate, offline data directory."""
import argparse
import datetime
import json
import os
from pathlib import Path
import tempfile


def config_for(root, llama_version, backend_version):
    root = Path(root).resolve()
    return {
        "version": 1, "automaticUpdates": False, "runInBackground": False,
        "installDir": str(root), "dataDir": str(root / "data"),
        "localServer": {"port": 8080, "serveOnLocalNetwork": False, "autoUpdate": False, "version": backend_version},
        "llamaCpp": {"enabled": True, "port": 18881, "version": llama_version,
                     "variant": "cpu", "extraArgs": []},
        "envVars": {
            "OFFLINE_MODE": "true", "HF_HUB_OFFLINE": "1",
            "EMBEDDING_MODEL_AUTO_UPDATE": "false", "RERANKING_MODEL_AUTO_UPDATE": "false",
            "WHISPER_MODEL_AUTO_UPDATE": "false", "ENABLE_VERSION_UPDATE_CHECK": "false",
            "UV_OFFLINE": "true", "UV_PYTHON_DOWNLOADS": "never",
            "UV_PYTHON": str(root / "python/bin/python"),
            "EMBEDDING_MODEL": str(root / "support/minilm"),
            "EMBEDDING_MODEL_TRUST_REMOTE_CODE": "false",
            "WHISPER_MODEL": str(root / "support/whisper"),
            "WHISPER_MODEL_DIR": str(root / "support/whisper"),
            "TIKTOKEN_CACHE_DIR": str(root / "support/tiktoken"),
            "HF_HOME": str(root / "support/hf"),
            "ENABLE_OLLAMA_API": "false",
            "OPENAI_API_BASE_URLS": "http://127.0.0.1:18881/v1",
            "OPENAI_API_KEYS": "none",
            "ENABLE_OPENAI_API": "true"
        }
    }


def write_config(root, config_dirs, versions):
    config = config_for(root, versions["llama"]["version"], versions["backend"])
    for directory in config_dirs:
        directory = Path(directory)
        directory.mkdir(parents=True, exist_ok=True)
        dest = directory / "config.json"
        if dest.exists():
            stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
            backup = directory / f"config.before-offline-{stamp}.json"
            # preserve mode and never overwrite backups
            with backup.open("xb") as f:
                f.write(dest.read_bytes())
            backup.chmod(0o600)
            print("Previous configuration saved:", backup)
        fd, tmp = tempfile.mkstemp(prefix=".offline-config-", dir=directory)
        try:
            with os.fdopen(fd, "w") as f:
                json.dump(config, f, indent=2)
                f.write("\n")
            os.replace(tmp, dest)
        finally:
            if os.path.exists(tmp):
                os.unlink(tmp)
        print("Configured:", dest)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("root", type=Path)
    p.add_argument("sources", type=Path)
    p.add_argument("config_dirs", nargs="+", type=Path)
    a = p.parse_args()
    write_config(a.root, a.config_dirs, json.loads(a.sources.read_text()))
