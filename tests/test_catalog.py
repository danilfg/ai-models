import unittest
from ai_models import MODELS, TOOLS, matching_memory, memory_options

class CatalogTest(unittest.TestCase):
    def setUp(self):
        self.by_id = {m["id"]: m for m in MODELS}

    def test_memory_types_do_not_mix(self):
        model = self.by_id["cogvideox-2b"]
        self.assertTrue(matching_memory(model, "vram", 8))
        self.assertFalse(matching_memory(model, "ram", 8))
        self.assertFalse(matching_memory(model, "unified", 8))

    def test_experimental_toggle(self):
        m = self.by_id["stable-video-diffusion-i2v"]
        self.assertTrue(matching_memory(m, "unified", 8))
        self.assertFalse(matching_memory(m, "any", 8, False))
        self.assertFalse(matching_memory(m, "unified", 8, False))
        self.assertTrue(matching_memory(self.by_id["fastmetal-5b-qad"], "unified", 16, False))

    def test_legacy_general_estimate(self):
        m = {"memory": 32}
        self.assertTrue(matching_memory(m, "any", 32))
        self.assertFalse(matching_memory(m, "ram", 32))
        self.assertFalse(matching_memory(m, "vram", 32))

    def test_muse_glimmer_files_and_tasks(self):
        m = self.by_id["muse-glimmer"]
        self.assertTrue({"image_in", "video_in", "web", "code"}.issubset(m["tasks"]))
        self.assertTrue(any(f.startswith("mmproj-") for f in m["files"]))
        self.assertIn("USAGE_POLICY.md", m["files"])
        self.assertFalse(matching_memory(m, "unified", 16))

    def test_bilingual_model_details(self):
        for model in MODELS:
            for field in ("use", "examples", "limitations"):
                self.assertTrue(model[field].strip(), model["id"])
                self.assertTrue(model[field+"Ru"].strip(), model["id"])
                self.assertNotEqual(model[field], model[field+"Ru"], model["id"])

    def test_tools_separate_from_weights(self):
        self.assertEqual(len(TOOLS), len({t["id"] for t in TOOLS}))
        self.assertTrue(all(t["kind"] == "tool" for t in TOOLS))
        self.assertTrue(all("mirror" not in t and "memory" not in t for t in TOOLS))
        self.assertEqual(len(TOOLS), 11)

if __name__ == "__main__":
    unittest.main()
