"""Verify deployed gateway metadata and one small real OCI blob before enabling Pages."""
import argparse
import hashlib
import json
import pathlib
import urllib.request
from urllib.parse import urlparse

ROOT=pathlib.Path(__file__).resolve().parents[1]
ORIGIN="https://danilfg.github.io"

def verify(endpoint):
    u=urlparse(endpoint)
    if u.scheme!="https" or not u.hostname or u.username or u.password or u.path not in ("","/") or u.query or u.fragment:
        raise ValueError("Expected HTTPS gateway origin")
    endpoint=endpoint.rstrip("/")
    def get(path,max_bytes=32*1024**2):
        req=urllib.request.Request(endpoint+path,headers={"Origin":ORIGIN})
        with urllib.request.urlopen(req,timeout=60) as r:
            if r.headers.get("Access-Control-Allow-Origin")!=ORIGIN: raise ValueError("Missing CORS header")
            data=r.read(max_bytes+1)
            if len(data)>max_bytes: raise ValueError("Unexpected response size")
            return data
    assert json.loads(get("/health"))=={"version":1,"registry":"ghcr.io/danilfg/ai-models/"}
    records=json.loads((ROOT/"docs/status.json").read_text())["models"]
    # A real public FLUX model exercises the v2 manifest and redirected CDN blob.
    model="flux2-klein-4b"
    record=records[model]
    assert record["public"] is True
    digest=record["ref"].split("@")[1]
    prefix="/v1/"+model
    manifest=get(prefix+"/manifests/"+digest)
    assert "sha256:"+hashlib.sha256(manifest).hexdigest()==digest
    layers=json.loads(manifest)["layers"]
    layer=next(l for l in layers if 0<l["size"]<=1024**2)
    blob=get(prefix+"/blobs/"+layer["digest"],1024**2)
    assert len(blob)==layer["size"]
    assert "sha256:"+hashlib.sha256(blob).hexdigest()==layer["digest"]
    print("Verified live CORS, manifest and blob checksums for",model)
    return endpoint

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("endpoint")
    p.add_argument("--enable",action="store_true")
    args=p.parse_args()
    endpoint=verify(args.endpoint)
    if args.enable: (ROOT/"docs/registry-download-config.json").write_text(json.dumps({"version":1,"endpoint":endpoint},indent=2)+"\n")
