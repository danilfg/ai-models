"""Verify the bundled local models and native services without external network."""
import json
import os
from pathlib import Path
import subprocess
import sys
import time
import urllib.request
import uuid

root = Path(sys.argv[1]).resolve()
config = json.loads(Path(sys.argv[2]).read_text())
env = dict(os.environ, **config["envVars"], DATA_DIR=str(root / "data"),
           WEBUI_SECRET_KEY=uuid.uuid4().hex, PYTHONUNBUFFERED="1")
py = root / "python/bin/python"
subprocess.run([py, "-c", """
import os
from sentence_transformers import SentenceTransformer
from faster_whisper import WhisperModel
import tiktoken
assert SentenceTransformer(os.environ['EMBEDDING_MODEL'], local_files_only=True).encode(['offline test']).shape[1] == 384
WhisperModel(os.environ['WHISPER_MODEL'], device='cpu', compute_type='int8', local_files_only=True)
assert tiktoken.get_encoding('cl100k_base').encode('offline')
"""], env=env, check=True, timeout=180)
llama = next((root / "llama.cpp").rglob("llama-server"))
# Exact same native router and uv-managed backend used by Desktop.
pids = []
try:
    pids.append(subprocess.Popen([llama, "--host", "127.0.0.1", "--port", "18881",
                                  "--models-dir", root / "models"], env=env))
    pids.append(subprocess.Popen([py, "-m", "uv", "run", "open-webui", "serve",
                                  "--host", "127.0.0.1", "--port", "8080"], env=env, cwd=root))
    for url, proc in zip(("http://127.0.0.1:18881/health", "http://127.0.0.1:8080/health"), pids):
        until = time.monotonic() + 180
        while time.monotonic() < until:
            if proc.poll() is not None:
                raise RuntimeError(f"Service exited {proc.returncode}: {url}")
            try:
                with urllib.request.urlopen(url, timeout=2) as res:
                    if res.status == 200:
                        break
            except OSError:
                time.sleep(2)
        else:
            raise RuntimeError(f"Service failed health check: {url}")
    print("Offline support models, llama.cpp router and Open WebUI backend verified.")
finally:
    for proc in pids:
        proc.terminate()
    for proc in pids:
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
