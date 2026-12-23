import unittest
from scripts.release import changes

class ChangelogTests(unittest.TestCase):
    def test_revision_groups(self):
        models=[{"id":i,"name":i,"mirror":True} for i in ("new","updated","same","pending")]
        def rec(d):
            return {"ref":"ghcr.io/danilfg/ai-models/test@sha256:"+d*64,"public":True}
        previous={"updated":rec("a"),"same":rec("b"),"removed":rec("c")}
        current={"new":rec("d"),"updated":rec("e"),"same":rec("b")}
        groups=changes(models,previous,current)
        self.assertEqual([len(g) for g in groups.values()],[1,1,1,1,1])
        self.assertIn("aaaaaaaaaaaa",groups["Updated"][0])
        self.assertIn("eeeeeeeeeeee",groups["Updated"][0])
