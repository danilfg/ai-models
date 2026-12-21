import json
import os
import pathlib
import subprocess
from datetime import datetime, timezone

root=pathlib.Path(__file__).resolve().parents[1]
models=json.loads((root/"models.json").read_text())
status=json.loads((root/"docs/status.json").read_text())["models"]
# Reuse last published statuses if some matrix workers were interrupted.
try:
    latest=subprocess.check_output(["gh","release","view","--json","body","--jq",".body"],text=True)
    marker="<!-- MODEL_STATUS\n"
    if marker in latest:
        status.update(json.loads(latest.split(marker,1)[1].split("\n-->",1)[0])["models"])
except (subprocess.CalledProcessError, ValueError, KeyError):
    pass
for file in pathlib.Path("results").rglob("status.json"):
    record=json.loads(file.read_text())
    previous=status.get(record["id"],{})
    if not record.get("ref") and previous.get("ref"):
        record.update(ref=previous["ref"],state="retained",public=previous.get("public"))
    status[record["id"]]=record
snapshot={"checked":datetime.now(timezone.utc).isoformat(),"models":status}
lines=["# Model registry snapshot","",f"Catalog: https://danilfg.github.io/ai-models/","",
       "Download using the project client (supports large sharded artifacts). Public availability is independently checked.","",
       "See the model source for runtime setup and license. A missing digest means weights are not yet published.",""]
for m in models:
    s=status.get(m["id"],{})
    state=s.get("state","pending") if m["mirror"] else "upstream only"
    lines += [f"### {m['name']} — {state}",f"- Hugging Face: https://huggingface.co/{m['source']}",f"- License: {m['license']} ({m.get('licensePage', 'see upstream')})",f"- License review: {m.get('licenseNote', 'See upstream terms')}"]
    if s.get("ref") and m["mirror"]:
        lines += [f"- Registry: `{s['ref']}`",f"- Download: `ai-models pull {m['id']} --version {s['ref'].split('@')[1]}`",f"- Anonymous access: {s.get('public')}"]
    lines.append("")
lines += ["<!-- MODEL_STATUS",json.dumps(snapshot,separators=(",",":")),"-->"]
pathlib.Path("release-notes.md").write_text("\n".join(lines))
pathlib.Path("status.json").write_text(json.dumps(snapshot,indent=2))
tag="models-"+os.environ["GITHUB_RUN_ID"]+"-"+os.environ["GITHUB_RUN_ATTEMPT"]
subprocess.run(["gh","release","create",tag,"--target",os.environ["GITHUB_SHA"],"--title","Model registry snapshot "+tag,"--notes-file","release-notes.md","status.json"],check=True)
