"""Publish public GHCR model snapshots as ordinary GitHub Release files.

No model is re-quantized or fetched from Hugging Face. Drafts are not exposed
until every byte and asset has been checked. One model per worker, bounded disk.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import tempfile
import time
import urllib.parse
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
GITHUB_REPO = "danilfg/ai-models"
LIMIT = 1900 * 1024**2  # strictly less than 2 GiB
PART = 1024**3
BUF = 8 * 1024**2
DIGEST = re.compile(r"sha256:[0-9a-f]{64}")
ID = re.compile(r"[a-z0-9][a-z0-9_.-]*")


def safe_path(name):
    if not isinstance(name, str) or not name or "\\" in name or ":" in name or any(ord(c)<32 for c in name):
        raise ValueError(f"Unsafe file path: {name!r}")
    p = PurePosixPath(name)
    if p.is_absolute() or any(x in (".","..") for x in name.split("/")) or "//" in name:
        raise ValueError(f"Unsafe file path: {name!r}")
    return name


def tag_for(model, ref):
    if not ID.fullmatch(model) or not ref.startswith(f"ghcr.io/{GITHUB_REPO}/{model}@"):
        raise ValueError("Invalid registry reference")
    digest = ref.rsplit("@", 1)[1]
    if not DIGEST.fullmatch(digest):
        raise ValueError("Invalid registry digest")
    return "model-files-" + model + "-" + digest[7:19]


def asset_name(name, ordinal, split=False, part=0):
    base = PurePosixPath(safe_path(name)).name
    clean = re.sub(r"[^a-zA-Z0-9._-]", "_", base)[:140].strip(".") or "file"
    # Preserve the original filename for ordinary root files. Prefix all other
    # paths, so GitHub's flat release assets cannot collide across subdirectories.
    if name != clean or split or clean.startswith("file-") or clean in ("download-index.json",):
        clean = f"file-{ordinal:05d}-{clean}"
    return clean + (f".part{part:04d}" if split else "")


def gh(*args, json_result=False, allow_error=False):
    for attempt in range(3 if not allow_error else 1):
        p = subprocess.run(["gh", *args], text=True, capture_output=True)
        if p.returncode == 0:
            return json.loads(p.stdout) if json_result else p.stdout
        if allow_error:
            return None
        if attempt < 2:
            time.sleep(2**attempt)
    raise RuntimeError(f"gh {' '.join(args[:3])}: {p.stderr.strip()}")


class Registry:
    def __init__(self, model, ref):
        tag_for(model, ref)
        self.repo, self.digest = ref.removeprefix("ghcr.io/").split("@")
        self.token = None

    def authenticate(self):
        params = urllib.parse.urlencode({"service":"ghcr.io","scope":f"repository:{self.repo}:pull"})
        with urllib.request.urlopen("https://ghcr.io/token?" + params, timeout=30) as resp:
            self.token=json.load(resp)["token"]

    def open(self, kind, digest):
        if not DIGEST.fullmatch(digest):
            raise ValueError("Invalid OCI descriptor")
        self.authenticate()  # short-lived public pull token; never printed or published
        url=f"https://ghcr.io/v2/{self.repo}/{kind}/{digest}"
        return urllib.request.urlopen(urllib.request.Request(url, headers={
            "Authorization":"Bearer "+self.token,
            "Accept":"application/vnd.oci.image.manifest.v1+json",
            "Accept-Encoding":"identity",
        }), timeout=180)

    def json_blob(self, kind, digest):
        with self.open(kind,digest) as r:
            data=r.read(32*1024**2+1)
        if len(data)>32*1024**2 or "sha256:"+hashlib.sha256(data).hexdigest()!=digest:
            raise ValueError("Manifest/provenance checksum mismatch")
        return json.loads(data)

    def files(self, model):
        manifest=self.json_blob("manifests",self.digest)
        layers={x["digest"]:x for x in manifest["layers"]}
        if manifest.get("artifactType")=="application/vnd.ai-models.model.v2":
            meta=next(x for x in manifest["layers"] if x["mediaType"]=="application/vnd.ai-models.provenance.v2+json")
            provenance=self.json_blob("blobs",meta["digest"])
            if provenance["model"]!=model["id"] or provenance["source"]!=model["source"] or provenance["license"]!=model["license"]:
                raise ValueError("Provenance mismatch")
            files=provenance["files"]
        else:
            files={}
            for layer in manifest["layers"]:
                name=layer.get("annotations",{}).get("org.opencontainers.image.title")
                safe_path(name)
                if name in files: raise ValueError("Duplicate legacy path")
                files[name]={"size":layer["size"],"sha256":layer["digest"][7:],
                             "parts":[{"digest":layer["digest"],"size":layer["size"]}]}
        for name, info in files.items():
            safe_path(name)
            if not re.fullmatch(r"[a-f0-9]{64}",info["sha256"]) or sum(p["size"] for p in info["parts"])!=info["size"]:
                raise ValueError("Invalid original file metadata")
            if any(not DIGEST.fullmatch(p["digest"]) or layers[p["digest"]]["size"]!=p["size"] for p in info["parts"]):
                raise ValueError("Invalid layer metadata")
        return files

    def blocks(self, part):
        digest=hashlib.sha256(); size=0
        with self.open("blobs",part["digest"]) as r:
            while data:=r.read(BUF):
                digest.update(data);size+=len(data)
                yield data
        if size!=part["size"] or "sha256:"+digest.hexdigest()!=part["digest"]:
            raise ValueError("OCI layer corrupted")


class Release:
    def __init__(self, tag, model, ref):
        self.tag=tag;self.model=model;self.ref=ref
        existing=gh("release","view",tag,"--repo",GITHUB_REPO,"--json","databaseId,isDraft,body",json_result=True,allow_error=True)
        if existing and not existing["isDraft"]:
            if "<!-- FILE_INDEX" not in existing["body"]:
                raise ValueError("Published tag exists without verified index")
            self.complete=True
            return
        self.complete=False
        if not existing:
            gh("release","create",tag,"--repo",GITHUB_REPO,"--target",os.environ["GITHUB_SHA"],
               "--draft","--prerelease","--latest=false","--title",model["name"]+" — model files",
               "--notes","Preparing verified browser-download files.")
            existing=gh("release","view",tag,"--repo",GITHUB_REPO,"--json","databaseId,isDraft",json_result=True)
        self.id=existing["databaseId"];self.assets=self.list_assets()

    def list_assets(self):
        pages=gh("api",f"repos/{GITHUB_REPO}/releases/{self.id}/assets?per_page=100","--paginate","--slurp",json_result=True)
        return {a["name"]:a for page in pages for a in page}

    def upload(self, path, digest):
        name=path.name;size=path.stat().st_size
        old=self.assets.get(name)
        if not old or old.get("digest")!="sha256:"+digest or old["size"]!=size or old["state"]!="uploaded":
            gh("release","upload",self.tag,str(path),"--repo",GITHUB_REPO,"--clobber")
            self.assets=self.list_assets()
        a=self.assets.get(name)
        if not a or a.get("digest")!="sha256:"+digest or a["size"]!=size or a["state"]!="uploaded":
            raise ValueError(f"Release asset verification failed: {name}")
        print(f"Verified asset: {name} ({size} bytes)",flush=True)
        return {"name":name,"size":size,"sha256":digest}

    def publish(self,index,folder):
        content=json.dumps(index,separators=(",",":"),ensure_ascii=False)
        path=folder/"download-index.json"
        path.write_text(content,encoding="utf-8")
        self.upload(path,hashlib.sha256(path.read_bytes()).hexdigest())
        # Release assets are also listed by API; original path metadata lives here.
        body=(f"Verified original weights from {self.ref}. No separate downloader needed. "
              f"License: {self.model['license']}. Upstream: https://huggingface.co/{self.model['source']}. "
              f"Registry: https://github.com/danilfg/ai-models/pkgs/container/{urllib.parse.quote('ai-models/'+self.model['id'],safe='')}. "
              "Download original files or all listed parts. Large files can be assembled locally on the catalog page.\n\n"
              "<!-- FILE_INDEX\n"+content+"\n-->")
        if len(body.encode("utf-8"))>120000:
            # GitHub truncates very long release notes. The page accepts the official
            # index asset from the browser as a fallback.
            body=body.split("<!-- FILE_INDEX\n")[0]+"<!-- FILE_INDEX_EXTERNAL -->"
        notes=folder/"notes.md";notes.write_text(body,encoding="utf-8")
        gh("release","edit",self.tag,"--repo",GITHUB_REPO,"--draft=false","--prerelease","--latest=false","--notes-file",str(notes))


def publish_file(registry, release, folder, n, name, info, archive=None):
    split=info["size"]>LIMIT
    target=PART if split else max(info["size"],1)
    full=hashlib.sha256();count=0;part_index=0;parts=[];out=None;chunk_hash=None;chunk_size=0
    file_path=None
    def open_part():
        nonlocal part_index,out,chunk_hash,chunk_size,file_path
        part_index+=1
        file_path=folder/asset_name(name,n,split,part_index)
        out=file_path.open("wb");chunk_hash=hashlib.sha256();chunk_size=0
    def close_part():
        nonlocal out
        out.close();out=None
        if archive is not None:
            if split: raise ValueError("Cannot archive a split file")
            archive.write(file_path, arcname=name)
        parts.append(release.upload(file_path,chunk_hash.hexdigest()))
        file_path.unlink()
    open_part()
    try:
        for original in info["parts"]:
            for block in registry.blocks(original):
                full.update(block);count+=len(block)
                pos=0
                while pos<len(block):
                    if out is None: open_part()
                    take=min(len(block)-pos,target-chunk_size)
                    chunk=block[pos:pos+take];out.write(chunk);chunk_hash.update(chunk)
                    pos+=take;chunk_size+=take
                    if chunk_size==target and count<info["size"]:
                        close_part()
                    elif chunk_size==target and pos<len(block):
                        close_part()
        if count!=info["size"] or full.hexdigest()!=info["sha256"]:
            raise ValueError("Original model file checksum mismatch")
        if out is not None: close_part()
    finally:
        if out is not None:out.close()
    if sum(p["size"] for p in parts)!=count:raise ValueError("Release part sizes do not match")
    return {"path":name,"size":info["size"],"sha256":info["sha256"],"parts":parts}


def main():
    parser=argparse.ArgumentParser();parser.add_argument("--model",required=True);a=parser.parse_args()
    model=next(m for m in json.loads((ROOT/"models.json").read_text()) if m["id"]==a.model)
    rec=json.loads((ROOT/"docs/status.json").read_text())["models"][a.model]
    if not model["mirror"] or rec.get("public") is not True:raise SystemExit("Not a public mirror")
    ref=rec["ref"];tag=tag_for(a.model,ref);registry=Registry(a.model,ref)
    release=Release(tag,model,ref)
    if release.complete:
        print("Already published:",tag);return
    files=registry.files(model)
    asset_count=sum(1 if i["size"]<=LIMIT else (i["size"]+PART-1)//PART for i in files.values())+1
    if asset_count>1000:raise ValueError("GitHub release asset count limit exceeded")
    index={"version":1,"model":a.model,"ref":ref,"tag":tag,"files":[]}
    with tempfile.TemporaryDirectory() as temp:
        folder=Path(temp)
        # Small multi-file packages get an additional single-click ZIP with original paths.
        archive_path=folder/(a.model+".zip")
        use_zip=len(files)>1 and sum(i["size"] for i in files.values())+len(files)*4096<LIMIT and asset_count<1000
        if use_zip:
            with zipfile.ZipFile(archive_path,"w",compression=zipfile.ZIP_STORED) as archive:
                for n,(name,info) in enumerate(sorted(files.items()),1):
                    index["files"].append(publish_file(registry,release,folder,n,name,info,archive))
            if archive_path.stat().st_size>LIMIT: raise ValueError("ZIP exceeds GitHub asset limit")
            with archive_path.open("rb") as f: checksum=hashlib.file_digest(f,"sha256").hexdigest()
            index["archive"]=release.upload(archive_path,checksum)
            archive_path.unlink()
        else:
            for n,(name,info) in enumerate(sorted(files.items()),1):
                index["files"].append(publish_file(registry,release,folder,n,name,info))
        release.publish(index,folder)
    print("Published:",tag)

if __name__=="__main__":main()
