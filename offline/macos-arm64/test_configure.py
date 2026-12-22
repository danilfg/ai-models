import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

here=Path(__file__).parent
spec=importlib.util.spec_from_file_location("offline_config",here/"configure.py")
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class OfflineConfig(unittest.TestCase):
    def test_isolated_and_offline(self):
        with tempfile.TemporaryDirectory() as t:
            root=Path(t).resolve()/"separate runtime"
            versions=json.loads((here/"sources.json").read_text())
            c=m.config_for(root,versions["llama"]["version"],versions["backend"])
            self.assertFalse(c["automaticUpdates"])
            self.assertFalse(c["localServer"]["autoUpdate"])
            self.assertFalse(c["localServer"]["serveOnLocalNetwork"])
            self.assertTrue(c["llamaCpp"]["enabled"])
            self.assertEqual(c["envVars"]["HF_HUB_OFFLINE"], "1")
            self.assertEqual(c["envVars"]["OFFLINE_MODE"], "true")
            self.assertEqual(c["envVars"]["EMBEDDING_MODEL"],str(root/"support/minilm"))
    def test_backup(self):
        with tempfile.TemporaryDirectory() as t:
            d=Path(t)/"existing"
            d.mkdir()
            (d/"config.json").write_text('{"existing":"preserve"}')
            versions=json.loads((here/"sources.json").read_text())
            m.write_config(Path(t)/"offline", [d], versions)
            self.assertEqual(json.loads(next(d.glob("config.before-offline-*.json")).read_text()),{"existing":"preserve"})
            self.assertEqual(json.loads((d/"config.json").read_text())["installDir"],str(Path(t).resolve()/"offline"))

    def test_symlink_root_matches_real_path(self):
        with tempfile.TemporaryDirectory() as t:
            root=Path(t)/"actual"
            root.mkdir()
            alias=Path(t)/"alias"
            alias.symlink_to(root,target_is_directory=True)
            versions=json.loads((here/"sources.json").read_text())
            c=m.config_for(alias,versions["llama"]["version"],versions["backend"])
            self.assertEqual(c["installDir"],str(root.resolve()))
            self.assertEqual(c["envVars"]["EMBEDDING_MODEL"],str(root.resolve()/"support/minilm"))
