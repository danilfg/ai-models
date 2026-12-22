import pathlib
import tempfile
import unittest
from unittest.mock import patch

from ai_models.openwebui import import_model, router_files, supported
from ai_models.playground import MODELS_BY_ID


class OpenWebUITest(unittest.TestCase):
    def test_selected_router_files(self):
        for model in MODELS_BY_ID.values():
            if supported(model):
                with self.subTest(model=model["id"]):
                    files = router_files(model, list(map(pathlib.Path, model["files"])))
                    self.assertTrue(files)
                    self.assertTrue(all(p.suffix == ".gguf" for p in files))
                    self.assertFalse(any("dflash" in p.name.lower() for p in files))
                    if "image_in" in model["tasks"]:
                        self.assertTrue(any("mmproj" in p.name.lower() for p in files))
        self.assertFalse(supported(MODELS_BY_ID["whisper-base-multilingual"]))

    def test_import_uses_verified_cache_and_preserves_notices(self):
        model = MODELS_BY_ID["qwen2.5-vl-3b-instruct-q4-k-m"]
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp).resolve()
            models = root / "models"
            models.mkdir()
            cache = root / "cache"
            entry = cache / model["id"]
            entry.mkdir(parents=True)
            files = [entry / name for name in ("model.gguf", "mmproj-f16.gguf", "DFlash.gguf", "LICENSE")]
            for p in files:
                p.write_bytes(p.name.encode())
            with patch("ai_models.openwebui.prepare", return_value=files) as prepare:
                destination = import_model(model["id"], models, cache, lambda _: None)
                prepare.assert_called_once()
            self.assertEqual(destination.parent, models)
            self.assertEqual({p.name for p in destination.iterdir()}, {"model.gguf", "mmproj-f16.gguf", "LICENSE"})
            self.assertEqual((destination / "model.gguf").read_bytes(), files[0].read_bytes())
            with self.assertRaisesRegex(ValueError, "already exists"):
                import_model(model["id"], models, cache)

    def test_unsupported_and_invalid_folder(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp).resolve()
            with self.assertRaisesRegex(ValueError, "supported"):
                import_model("whisper-base-multilingual", root)
            with self.assertRaisesRegex(ValueError, "existing model folder"):
                import_model("qwen3-1.7b-q8-0", root / "missing")
            with self.assertRaisesRegex(ValueError, "separate"):
                import_model("qwen3-1.7b-q8-0", root, root / "cache")

if __name__ == "__main__":
    unittest.main()
