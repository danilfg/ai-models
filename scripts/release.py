"""Publish a versioned registry changelog and machine-readable snapshot (no model weights)."""
import json
import os
import pathlib
import subprocess
from datetime import datetime, timezone

root=pathlib.Path(__file__).resolve().parents[1]
repo="danilfg/ai-models"

def latest_status():
    status=json.loads((root/"docs/status.json").read_text())["models"]
    try:
        # Prefer registry snapshots, not the unrelated Open WebUI or file releases.
        releases=json.loads(subprocess.check_output(
            ["gh","release","list","--limit","100","--json","tagName,isDraft,isPrerelease"],text=True))
        tag=next((r["tagName"] for r in releases if r["tagName"].startswith("models-") and not r["isDraft"] and not r["isPrerelease"]),None)
        if tag:
            body=subprocess.check_output(["gh","release","view",tag,"--json","body","--jq",".body"],text=True)
            marker="<!-- MODEL_STATUS\n"
            if marker in body: status.update(json.loads(body.split(marker,1)[1].split("\n-->",1)[0])["models"])
    except (subprocess.CalledProcessError, ValueError, KeyError, TypeError):
        pass
    return status

def changes(models,previous,current):
    groups={k:[] for k in ("New","Updated","Unchanged","Not available / not verified","Removed from catalog")}
    ids={m["id"] for m in models}
    for m in models:
        if not m.get("mirror"): continue
        model=m["id"];before=previous.get(model,{});after=current.get(model,{})
        old=before.get("ref");new=after.get("ref")
        if not new or after.get("public") is not True: group="Not available / not verified"
        elif not old or before.get("public") is not True: group="New"
        elif old!=new: group="Updated"
        else: group="Unchanged"
        desc=f"- [{m['name']}](https://danilfg.github.io/ai-models/download.html?model={model})"
        if group=="Updated": desc+=f" · `{old.split('@')[-1][7:19]}` → `{new.split('@')[-1][7:19]}`"
        elif new: desc+=f" · `{new.split('@')[-1][7:19]}`"
        if after.get("state") in ("retained","failed","pending"): desc+=f" · {after['state']}"
        groups[group].append(desc)
    groups["Removed from catalog"]=[f"- {i}" for i in sorted(set(previous)-ids)]
    return groups

def main():
    models=json.loads((root/"models.json").read_text())
    previous=latest_status()
    status={k:dict(v) for k,v in previous.items()}
    for file in pathlib.Path("results").rglob("status.json"):
        record=json.loads(file.read_text())
        old=status.get(record["id"],{})
        if not record.get("ref") and old.get("ref"):
            record.update(ref=old["ref"],state="retained",public=old.get("public"))
        status[record["id"]]=record
    current_ids={m["id"] for m in models if m.get("mirror")}
    snapshot={"checked":datetime.now(timezone.utc).isoformat(),"models":{k:v for k,v in status.items() if k in current_ids}}
    groups=changes(models,previous,snapshot["models"])
    lines=["# Registry changelog","",f"Catalog: https://danilfg.github.io/ai-models/","",
           "Model weights remain in GHCR. A registry revision is the immutable manifest digest, not a publisher's semantic version.",
           "This release contains only a metadata snapshot and change history. Unchanged revisions are not re-published.",""]
    lines += [" | ".join(f"**{len(v)} {k.lower()}**" for k,v in groups.items()),""]
    for heading,entries in groups.items():
        lines += [f"## {heading} ({len(entries)})","",*(entries or ["None."]),""]
    lines += ["<!-- MODEL_STATUS",json.dumps(snapshot,separators=(",",":")),"-->"]
    pathlib.Path("release-notes.md").write_text("\n".join(lines))
    pathlib.Path("status.json").write_text(json.dumps(snapshot,indent=2))
    tag="models-"+os.environ["GITHUB_RUN_ID"]+"-"+os.environ["GITHUB_RUN_ATTEMPT"]
    subprocess.run(["gh","release","create",tag,"--target",os.environ["GITHUB_SHA"],"--title","Model registry changelog "+tag,"--notes-file","release-notes.md","status.json","--latest"],check=True)

if __name__=="__main__": main()
