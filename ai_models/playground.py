"""Local download and inference launcher for the runtime adapters we support.

No cloud inference. The dashboard and runtime servers bind to loopback only.
"""
import json
import pathlib
import re
import secrets
import shutil
import socket
import subprocess
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from importlib.resources import files
from urllib.parse import urlsplit

from . import MODELS, hash_file, pull, target

MODELS_BY_ID = {m["id"]: m for m in MODELS}
DEFAULT_ROOT = pathlib.Path.home() / ".ai-models" / "models"
INSTALL = {
    "oras": "https://oras.land/docs/installation/",
    "llama-server": "https://github.com/ggml-org/llama.cpp/blob/master/docs/install.md",
    "whisper-server": "https://github.com/ggml-org/whisper.cpp",
}
SHARD = re.compile(r"^(.*)-(\d{5})-of-(\d{5})\.gguf$", re.I)


def adapter(model):
    """Only enable an adapter if the catalog describes the exact runtime/format."""
    if model["format"] == "GGUF" and model["runtime"].startswith("llama.cpp"):
        return "chat"
    if model["format"] == "GGML" and model["runtime"] == "whisper.cpp":
        return "transcription"
    return None


def engine(model):
    kind = adapter(model)
    return {"chat": "llama-server", "transcription": "whisper-server"}.get(kind)


def dependency_ids(model, seen=None):
    seen = set() if seen is None else seen
    if model["id"] in seen:
        return
    seen.add(model["id"])
    for dep_id in model.get("dependencies", []):
        yield from dependency_ids(MODELS_BY_ID[dep_id], seen)
    yield model["id"]


def inventory(root, model_id, verify=False):
    """Return paths from a completed OCI download, never arbitrary local files."""
    root = pathlib.Path(root).resolve()
    provenance = root / "provenance.json"
    legacy = root / "SHA256SUMS"
    if provenance.is_file():
        data = json.loads(provenance.read_text(encoding="utf-8"))
        if data.get("model") != model_id or not isinstance(data.get("files"), dict):
            raise ValueError("Invalid cached model provenance")
        records = [(name, info["sha256"], info["size"]) for name, info in data["files"].items()]
    elif legacy.is_file():
        records = []
        for line in legacy.read_text(encoding="utf-8").splitlines():
            if line.strip():
                digest, name = line.split("  ", 1)
                records.append((name, digest, None))
    else:
        raise ValueError("No verified download manifest in cache")
    if not records:
        raise ValueError("Empty cache manifest")
    paths = []
    for name, digest, size in records:
        p = target(root, name)
        if not re.fullmatch(r"[a-f0-9]{64}", digest) or not p.is_file():
            raise ValueError("Cached file missing or checksum malformed: " + name)
        if size is not None and p.stat().st_size != size:
            raise ValueError("Cached file size mismatch: " + name)
        if verify and hash_file(p) != digest:
            raise ValueError("Cached file checksum mismatch: " + name)
        paths.append(p)
    return paths


def cached(root, model_id):
    try:
        inventory(root / model_id, model_id)
        return True
    except (OSError, ValueError, KeyError, TypeError):
        return False


def prepare(model, root, report=print):
    """Reuse a checksum-verified cache; otherwise download from GHCR."""
    for model_id in dependency_ids(model):
        entry = MODELS_BY_ID[model_id]
        if not entry["mirror"]:
            raise ValueError("Upstream-only model: https://huggingface.co/" + entry["source"])
        dest = root / model_id
        report("Checking local files: " + model_id)
        try:
            inventory(dest, model_id, verify=True)
            report("Verified cached files: " + model_id)
            continue
        except (OSError, ValueError, KeyError, TypeError):
            pass
        if not shutil.which("oras"):
            raise RuntimeError("ORAS is required to download weights: " + INSTALL["oras"])
        report("Downloading and verifying: " + model_id)
        pull(model_id, output=dest)
        inventory(dest, model_id)
        report("Download verified: " + model_id)
    return inventory(root / model["id"], model["id"])


def select_weights(model, paths):
    """Choose one checkpoint or a complete shard group, and its vision projector."""
    kind = adapter(model)
    if kind == "transcription":
        matches = [p for p in paths if p.suffix.lower() == ".bin" and p.name.lower().startswith("ggml-")]
        if len(matches) != 1:
            raise ValueError("Expected exactly one Whisper GGML model")
        return matches[0], None
    if kind != "chat":
        raise ValueError("No automatic runtime adapter for " + model["format"])
    ggufs = [p for p in paths if p.suffix.lower() == ".gguf"]
    projectors = [p for p in ggufs if "mmproj" in p.name.lower()]
    main = [p for p in ggufs if not any(k in p.name.lower() for k in ("mmproj", "dflash", "draft", "mtp"))]
    groups = {}
    singles = []
    for p in main:
        match = SHARD.fullmatch(p.name)
        if match:
            name, number, total = match.groups()
            groups.setdefault((p.parent, name, int(total)), []).append((int(number), p))
        else:
            singles.append(p)
    for (_, _, total), pieces in groups.items():
        if sorted(n for n, _ in pieces) != list(range(1, total + 1)):
            raise ValueError("Incomplete GGUF shard set")
        singles.append(min(pieces)[1])
    if len(singles) != 1:
        raise ValueError("Expected one main GGUF checkpoint; found " + str(len(singles)))
    if len(projectors) > 1:
        raise ValueError("Multiple visual projectors; choose manually")
    if "image_in" in model["tasks"] and not projectors:
        raise ValueError("Required vision projector missing")
    return singles[0], projectors[0] if projectors else None


def choose_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def runtime_command(model, paths, port, context=2048):
    executable = engine(model)
    if not executable:
        raise ValueError("Automatic testing not supported for this runtime")
    binary = shutil.which(executable)
    if not binary:
        raise RuntimeError(executable + " is not installed: " + INSTALL[executable])
    weight, projector = select_weights(model, paths)
    args = [binary, "-m", str(weight), "--host", "127.0.0.1", "--port", str(port)]
    if adapter(model) == "chat":
        args += ["-c", str(context), "--jinja"]
        if projector:
            args += ["--mmproj", str(projector)]
    return args


def runtime_ready(process, url, kind, timeout=600):
    """Wait for the actual server, not just for the child process to spawn."""
    deadline = time.monotonic() + timeout
    endpoint = url + ("health" if kind == "chat" else "")
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    while time.monotonic() < deadline:
        if process.poll() is not None:
            raise RuntimeError("Runtime exited with status " + str(process.returncode) + "; see runtime output.")
        try:
            with opener.open(endpoint, timeout=2) as response:
                if response.status == 200:
                    return
        except (OSError, urllib.error.URLError):
            pass
        time.sleep(0.5)
    raise RuntimeError("Runtime did not become ready in 10 minutes; check memory and model compatibility.")


def stop_process(process):
    if process and process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()


def try_model(model_id, directory=None, context=2048, open_browser=True):
    model = MODELS_BY_ID[model_id]
    if not adapter(model):
        raise ValueError("No automatic test adapter for this model. See https://huggingface.co/" + model["source"])
    if not shutil.which(engine(model)):
        raise RuntimeError("Install " + engine(model) + ": " + INSTALL[engine(model)])
    root = pathlib.Path(directory or DEFAULT_ROOT).expanduser().resolve()
    paths = prepare(model, root)
    port = choose_port()
    url = f"http://127.0.0.1:{port}/"
    args = runtime_command(model, paths, port, context)
    process = subprocess.Popen(args)
    try:
        runtime_ready(process, url, adapter(model))
        print("Local test interface: " + url, flush=True)
        if open_browser:
            webbrowser.open(url)
        process.wait()
        if process.returncode:
            raise RuntimeError("Runtime exited with status " + str(process.returncode))
    finally:
        stop_process(process)


class Playground:
    def __init__(self, directory=None, context=2048):
        self.root = pathlib.Path(directory or DEFAULT_ROOT).expanduser().resolve()
        self.context = context
        self.token = secrets.token_urlsafe(32)
        self.lock = threading.RLock()
        self.logs = deque(maxlen=80)
        self.job = {"state": "idle", "model": None, "url": None, "message": ""}
        self.process = None
        self.busy = False
        self.closed = False

    def report(self, line):
        with self.lock:
            self.logs.append(line.rstrip()[:1000])
            self.job["message"] = line.rstrip()[:1000]
        print(line, flush=True)

    def state(self):
        with self.lock:
            if self.process and self.process.poll() is not None and self.job["state"] == "ready":
                self.job.update(state="stopped", url=None, message="Runtime stopped.")
            return {**self.job, "logs": list(self.logs), "busy": self.busy}

    def catalog(self):
        return {
            "models": [{**m, "adapter": adapter(m), "cached": cached(self.root, m["id"])} for m in MODELS],
            "dependencies": {name: bool(shutil.which(name)) for name in INSTALL},
            "directory": str(self.root),
        }

    def start(self, action, model_id):
        model = MODELS_BY_ID.get(model_id)
        if not model or not model["mirror"]:
            raise ValueError("Unknown or upstream-only model")
        if action not in ("download", "launch"):
            raise ValueError("Invalid action")
        if action == "launch" and not adapter(model):
            raise ValueError("No automatic runtime adapter")
        if action == "launch" and not shutil.which(engine(model)):
            raise ValueError("Install " + engine(model) + ": " + INSTALL[engine(model)])
        with self.lock:
            if self.closed or self.busy or (self.process and self.process.poll() is None):
                raise ValueError("A local operation or runtime is already active. Stop it first.")
            self.busy = True
            self.logs.clear()
            self.job = {"state": "checking", "model": model_id, "url": None, "message": ""}
        threading.Thread(target=self.worker, args=(action, model), daemon=True).start()

    def worker(self, action, model):
        try:
            paths = prepare(model, self.root, self.report)
            if action == "download":
                with self.lock:
                    self.job.update(state="downloaded", message="Download verified.")
                return
            port = choose_port()
            url = f"http://127.0.0.1:{port}/"
            args = runtime_command(model, paths, port, self.context)
            # Launch only after the fixed arguments and manifest paths have been validated.
            with self.lock:
                if self.closed:
                    return
                self.job.update(state="starting", message="Loading local runtime…")
                self.process = subprocess.Popen(args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                                text=True, errors="replace", bufsize=1)
                process = self.process
            threading.Thread(target=self.read_output, args=(process,), daemon=True).start()
            runtime_ready(process, url, adapter(model))
            with self.lock:
                if self.closed:
                    return
                self.job.update(state="ready", url=url, message="Local runtime ready.")
        except Exception as error:
            stop_process(self.process)
            with self.lock:
                self.job.update(state="error", url=None, message=str(error))
                self.logs.append(str(error))
        finally:
            with self.lock:
                self.busy = False

    def read_output(self, process):
        if process.stdout:
            for line in process.stdout:
                with self.lock:
                    self.logs.append(line.rstrip()[:1000])

    def stop(self):
        with self.lock:
            if self.busy:
                raise ValueError("Wait for the active download or startup to complete.")
            process = self.process
            self.busy = True
        try:
            stop_process(process)
            with self.lock:
                self.process = None
                self.job.update(state="stopped", url=None, message="Runtime stopped.")
        finally:
            with self.lock:
                self.busy = False

    def close(self):
        with self.lock:
            self.closed = True
        stop_process(self.process)


def handler_for(app):
    html = files("ai_models").joinpath("playground.html").read_text(encoding="utf-8").replace("__PLAYGROUND_TOKEN__", app.token)

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def valid_host(self):
            return self.headers.get("Host") == f"127.0.0.1:{self.server.server_port}"

        def authorized(self):
            return self.valid_host() and secrets.compare_digest(self.headers.get("X-Playground-Token", "").encode("utf-8"), app.token.encode("ascii"))

        def reply(self, status, data, mime="application/json"):
            payload = (json.dumps(data, ensure_ascii=False) if mime == "application/json" else data).encode()
            self.send_response(status)
            self.send_header("Content-Type", mime + "; charset=utf-8")
            self.send_header("Content-Length", str(len(payload)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Content-Security-Policy", "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
            self.end_headers()
            self.wfile.write(payload)

        def do_GET(self):
            if not self.valid_host():
                return self.reply(403, {"error": "Loopback host required"})
            path = urlsplit(self.path).path
            if path == "/":
                return self.reply(200, html, "text/html")
            if not self.authorized():
                return self.reply(403, {"error": "Token required"})
            if path == "/api/catalog":
                return self.reply(200, app.catalog())
            if path == "/api/state":
                return self.reply(200, app.state())
            self.reply(404, {"error": "Not found"})

        def do_POST(self):
            origin = f"http://127.0.0.1:{self.server.server_port}"
            if not self.authorized() or self.headers.get("Origin") != origin:
                return self.reply(403, {"error": "Same-origin token required"})
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 4096 or self.headers.get("Content-Type", "").split(";")[0] != "application/json":
                    return self.reply(400, {"error": "Invalid request"})
                data = json.loads(self.rfile.read(length))
                if not isinstance(data, dict):
                    raise ValueError("Expected JSON object")
                if self.path == "/api/action":
                    app.start(data.get("action"), data.get("model"))
                elif self.path == "/api/stop":
                    app.stop()
                else:
                    return self.reply(404, {"error": "Not found"})
                self.reply(200, app.state())
            except (ValueError, TypeError, KeyError) as error:
                self.reply(400, {"error": str(error)})

    return Handler


def serve(directory=None, context=2048, open_browser=True):
    app = Playground(directory, context)
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler_for(app))
    url = f"http://127.0.0.1:{server.server_port}/"
    print("AI Models Hub Playground: " + url + "\nPress Ctrl+C to stop.", flush=True)
    if open_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        app.close()
