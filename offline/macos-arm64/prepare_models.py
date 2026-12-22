"""Run only on the connected build machine; fetch exact licensed support files."""
import json
from pathlib import Path
import os
import sys
from huggingface_hub import snapshot_download

root = Path(sys.argv[1]).resolve()
sources = json.loads((root / "sources.json").read_text())
for source, dest in (("embedding", "minilm"), ("whisper", "whisper")):
    meta = sources[source]
    target = root / "support" / dest
    snapshot_download(repo_id=meta["repo"], revision=meta["revision"],
                      local_dir=target, allow_patterns=meta["files"])
    for name in meta["files"]:
        if not (target / name).is_file():
            raise RuntimeError(f"Missing support file: {dest}/{name}")
os.environ["TIKTOKEN_CACHE_DIR"] = str(root / "support/tiktoken")
import tiktoken
for name in ("cl100k_base", "o200k_base", "p50k_base", "p50k_edit", "r50k_base"):
    tiktoken.get_encoding(name)
