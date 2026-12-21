import argparse
import json
import pathlib
root=pathlib.Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument("--check",action="store_true")
args=p.parse_args()
data=(root/"models.json").read_text()
models=json.loads(data)
tasks=json.loads((root/"docs/tasks.json").read_text())
assert len({m["id"] for m in models})==len(models)
for m in models:
    assert m["memory"]>0 and set(m["tasks"])<=set(tasks) and "/" in m["source"]
    assert isinstance(m["mirror"],bool)
for path in ["docs/models.json","ai_models/models.json"]:
    f=root/path
    if args.check:
        assert f.read_text()==data, path+" is stale"
    else:
        f.write_text(data)
print(f"Validated {len(models)} models")
