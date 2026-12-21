import hashlib
import http.client
import json
import pathlib
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from unittest.mock import patch

from ai_models.playground import (
    MODELS_BY_ID, Playground, adapter, cached, handler_for, inventory,
    prepare, runtime_command, select_weights,
)


class PlaygroundTest(unittest.TestCase):
    def setUp(self):
        self.text = MODELS_BY_ID["qwen3-1.7b-q8-0"]
        self.vision = MODELS_BY_ID["qwen2.5-vl-3b-instruct-q4-k-m"]
        self.audio = MODELS_BY_ID["whisper-base-multilingual"]

    def test_adapter_eligibility(self):
        self.assertEqual(adapter(self.text), "chat")
        self.assertEqual(adapter(self.vision), "chat")
        self.assertEqual(adapter(self.audio), "transcription")
        self.assertIsNone(adapter(MODELS_BY_ID["cogvideox-2b"]))
        self.assertEqual(sum(bool(adapter(m)) for m in MODELS_BY_ID.values()), 21)

    def test_weight_selection(self):
        paths = list(map(pathlib.Path, [
            "model-00002-of-00002.gguf", "model-00001-of-00002.gguf",
            "mmproj-f16.gguf", "DFlash.gguf", "LICENSE",
        ]))
        self.assertEqual(select_weights(self.vision, paths), (paths[1], paths[2]))
        with self.assertRaisesRegex(ValueError, "Incomplete"):
            select_weights(self.vision, paths[:1] + paths[2:])
        with self.assertRaisesRegex(ValueError, "projector"):
            select_weights(self.vision, paths[:2])
        audio = pathlib.Path("ggml-base.bin")
        self.assertEqual(select_weights(self.audio, [audio, pathlib.Path("README.md")]), (audio, None))

    @patch("ai_models.playground.shutil.which", return_value="/mock/llama-server")
    def test_runtime_arguments(self, _):
        args = runtime_command(self.vision, [pathlib.Path("model.gguf"), pathlib.Path("mmproj.gguf")], 12345)
        self.assertEqual(args, ["/mock/llama-server", "-m", "model.gguf", "--host",
                               "127.0.0.1", "--port", "12345", "-c", "2048",
                               "--jinja", "--mmproj", "mmproj.gguf"])

    def test_cached_checksum_and_offline_reuse(self):
        with tempfile.TemporaryDirectory() as temp:
            root = pathlib.Path(temp)
            dest = root / self.text["id"]
            dest.mkdir()
            path = dest / "model.gguf"
            path.write_bytes(b"test")
            manifest = {"model": self.text["id"], "files": {"model.gguf": {
                "sha256": hashlib.sha256(b"test").hexdigest(), "size": 4
            }}}
            (dest / "provenance.json").write_text(json.dumps(manifest), encoding="utf-8")
            self.assertTrue(cached(root, self.text["id"]))
            with patch("ai_models.playground.pull") as pull:
                self.assertEqual(prepare(self.text, root, lambda _: None), [path.resolve()])
                pull.assert_not_called()
            path.write_bytes(b"fail")
            with self.assertRaisesRegex(ValueError, "checksum mismatch"):
                inventory(dest, self.text["id"], verify=True)

    def test_legacy_and_unsafe_manifest(self):
        with tempfile.TemporaryDirectory() as temp:
            root = pathlib.Path(temp)
            (root / "ggml-base.bin").write_bytes(b"sample")
            digest = hashlib.sha256(b"sample").hexdigest()
            manifest = root / "SHA256SUMS"
            manifest.write_text(digest + "  ggml-base.bin\n", encoding="utf-8")
            self.assertEqual(inventory(root, self.audio["id"], verify=True), [(root / "ggml-base.bin").resolve()])
            manifest.write_text(digest + "  ../outside.bin\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "Unsafe"):
                inventory(root, self.audio["id"])

    def test_loopback_api(self):
        with tempfile.TemporaryDirectory() as temp:
            app = Playground(temp)
            server = ThreadingHTTPServer(("127.0.0.1", 0), handler_for(app))
            worker = threading.Thread(target=server.serve_forever, daemon=True)
            worker.start()
            port = server.server_port
            origin = f"http://127.0.0.1:{port}"
            def request(method, path, headers=None, body=None):
                connection = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
                try:
                    connection.request(method, path, body=body, headers=headers or {})
                    response = connection.getresponse()
                    return response.status, response.read()
                finally:
                    connection.close()
            try:
                status, html = request("GET", "/")
                self.assertEqual(status, 200)
                self.assertIn(app.token.encode(), html)
                self.assertEqual(request("GET", "/", {"Host": "evil.example"})[0], 403)
                self.assertEqual(request("GET", "/api/catalog")[0], 403)
                headers = {"X-Playground-Token": app.token}
                status, data = request("GET", "/api/catalog", headers)
                self.assertEqual(status, 200)
                self.assertEqual(len(json.loads(data)["models"]), len(MODELS_BY_ID))
                headers["Content-Type"] = "application/json"
                headers["Origin"] = "https://evil.example"
                self.assertEqual(request("POST", "/api/stop", headers, "{}")[0], 403)
                headers["Origin"] = origin
                self.assertEqual(request("POST", "/api/action", headers, '{"action":"launch","model":"invalid"}')[0], 400)
                with patch.object(app, "start") as start:
                    self.assertEqual(request("POST", "/api/action", headers,
                                             json.dumps({"action": "launch", "model": self.text["id"]}))[0], 200)
                    start.assert_called_once_with("launch", self.text["id"])
                self.assertEqual(request("POST", "/api/stop", headers, "{}")[0], 200)
            finally:
                server.shutdown()
                server.server_close()
                worker.join(timeout=5)
                app.close()


if __name__ == "__main__":
    unittest.main()
