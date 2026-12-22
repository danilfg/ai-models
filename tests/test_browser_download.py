import hashlib
import pathlib
import tempfile
import unittest
from unittest.mock import patch
from scripts import publish_browser_models as publisher


class Registry:
    def blocks(self, part):
        yield from part["blocks"]


class Release:
    def __init__(self):
        self.data={}
    def upload(self, path, digest):
        content=path.read_bytes()
        assert hashlib.sha256(content).hexdigest()==digest
        self.data[path.name]=content
        return {"name":path.name,"size":len(content),"sha256":digest}


class BrowserDownloadTest(unittest.TestCase):
    def test_exact_bytes_and_parts(self):
        for size in (0, 3, 5, 6, 8, 11, 12, 21):
            data=bytes(range(size))
            blocks=[data[i:i+7] for i in range(0,size,7)]
            info={"size":size,"sha256":hashlib.sha256(data).hexdigest(),"parts":[{"blocks":blocks}]}
            release=Release()
            with tempfile.TemporaryDirectory() as work, patch.object(publisher,"LIMIT",5), patch.object(publisher,"PART",4):
                result=publisher.publish_file(Registry(),release,pathlib.Path(work),1,"test/weight.gguf",info)
            self.assertEqual(b"".join(release.data[p["name"]] for p in result["parts"]),data)
            self.assertEqual(len(result["parts"]),1 if size<=5 else (size+3)//4)
