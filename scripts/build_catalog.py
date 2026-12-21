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
    for kind, profile in m.get("memoryProfiles", {}).items():
        assert kind in {"ram", "vram", "unified"} and type(profile["gb"]) is int and profile["gb"] > 0
        assert profile["evidence"] in {"documented", "experimental", "estimate"}
        assert profile["note"] and profile["noteRu"] and profile["source"].startswith("https://")
    assert set(m.get("dependencies", [])) <= {x["id"] for x in models}
tools_data=(root/"tools.json").read_text()
tools=json.loads(tools_data)
assert len({t["id"] for t in tools})==len(tools)
for t in tools:
    assert t["kind"]=="tool" and t["source"].startswith("https://github.com/")
    assert t["category"] in {"editing","production","animation","promo","analysis"} and t["license"]
for path in ["docs/tools.json","ai_models/tools.json"]:
    f=root/path
    if args.check:
        assert f.read_text()==tools_data, path+" is stale"
    else:
        f.write_text(tools_data)
for path in ["docs/models.json","ai_models/models.json"]:
    f=root/path
    if args.check:
        assert f.read_text()==data, path+" is stale"
    else:
        f.write_text(data)
print(f"Validated {len(models)} models and {len(tools)} tools")
