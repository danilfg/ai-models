"use strict";
(() => {
  const Direct=typeof module!=="undefined"?require("./direct-download.js"):window.DirectDownload;
  const hex=/^[a-f0-9]{64}$/,digest=/^sha256:[a-f0-9]{64}$/;
  const pathOK=p=>typeof p==="string"&&p.length>0&&p.split("/").every(x=>x&&x!=="."&&x!==".."&&!/[\\:\x00-\x1f\x7f]/.test(x));
  const sizeOK=n=>Number.isSafeInteger(n)&&n>=0;
  const utf8=new TextEncoder();
  function endpoint(c){try{const u=new URL(c?.endpoint);return c.version===1&&u.protocol==="https:"&&!u.username&&!u.password&&!u.search&&!u.hash&&(u.pathname==="/"||u.pathname==="")?u.origin:null}catch{return null}}
  function url(base,id,kind,d){if(!/^[a-z0-9][a-z0-9_.-]*$/.test(id)||!["blobs","manifests"].includes(kind)||!digest.test(d))throw Error("Invalid registry path");return base+"/v1/"+id+"/"+kind+"/"+d}
  function canceled(signal){if(signal?.aborted)throw signal.reason||new DOMException("Canceled","AbortError")}
  async function response(fetcher,address,signal){canceled(signal);const r=await fetcher(address,{signal,credentials:"omit",cache:"no-store"});if(!r.ok||!r.body)throw Error("Registry HTTP "+r.status);return r}
  async function jsonBlob(fetcher,address,d,signal){
    const r=await response(fetcher,address,signal),reader=r.body.getReader(),hash=new Direct.SHA256(),chunks=[];let total=0;
    try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>32*1024**2)throw Error("Registry metadata too large");hash.update(value);chunks.push(value)}}
    finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
    if("sha256:"+hash.digest()!==d)throw Error("Registry metadata checksum mismatch");
    const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  async function load(base,model,ref,fetcher=fetch,signal){
    Direct.tagFor(model.id,ref);
    const d=ref.split("@")[1],manifest=await jsonBlob(fetcher,url(base,model.id,"manifests",d),d,signal);
    if(manifest.schemaVersion!==2||!Array.isArray(manifest.layers)||!manifest.layers.length)throw Error("Invalid OCI manifest");
    const layers=new Map();
    for(const l of manifest.layers){if(!digest.test(l.digest)||!sizeOK(l.size))throw Error("Invalid OCI layer");if(layers.has(l.digest)&&layers.get(l.digest).size!==l.size)throw Error("Conflicting OCI layer");layers.set(l.digest,l)}
    let raw;
    if(manifest.artifactType==="application/vnd.ai-models.model.v2"){
      const meta=manifest.layers.filter(l=>l.mediaType==="application/vnd.ai-models.provenance.v2+json");
      if(meta.length!==1)throw Error("Missing provenance");
      const p=await jsonBlob(fetcher,url(base,model.id,"blobs",meta[0].digest),meta[0].digest,signal);
      if(p.model!==model.id||p.source!==model.source||p.license!==model.license||!p.files||typeof p.files!=="object"||Array.isArray(p.files))throw Error("Provenance mismatch");
      raw=Object.entries(p.files);
    }else{
      raw=manifest.layers.map(l=>[l.annotations?.["org.opencontainers.image.title"],{size:l.size,sha256:l.digest.slice(7),parts:[{digest:l.digest,size:l.size}]}]);
    }
    const names=new Set(),files=[];let bytes=0;
    for(const [path,f] of raw){
      if(!pathOK(path)||names.has(path)||!sizeOK(f.size)||!hex.test(f.sha256)||!Array.isArray(f.parts)||!f.parts.length)throw Error("Invalid model file metadata");
      let total=0;for(const p of f.parts){if(!digest.test(p.digest)||!sizeOK(p.size)||layers.get(p.digest)?.size!==p.size)throw Error("Invalid model part");total+=p.size}
      if(total!==f.size)throw Error("Incorrect model file size");
      names.add(path);bytes+=f.size;files.push({path,size:f.size,sha256:f.sha256,parts:f.parts});
    }
    if(!files.length||!sizeOK(bytes)||!bytes)throw Error("Empty or oversized model");
    // Prevent file-vs-directory collisions when extracting a ZIP.
    for(const f of files){const segments=f.path.split("/");for(let i=1;i<segments.length;i++)if(names.has(segments.slice(0,i).join("/")))throw Error("Conflicting model paths")}
    const single=files.length===1&&!files[0].path.includes("/");
    return {base,id:model.id,ref,files,bytes,single,name:single?files[0].path:model.id+".zip"};
  }
  const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
  function crcUpdate(crc,data){for(const b of data)crc=crcTable[(crc^b)&255]^(crc>>>8);return crc>>>0}
  // STORE ZIP64: data descriptors avoid buffering or a second disk copy.
  function header(length,fill){const a=new Uint8Array(length),v=new DataView(a.buffer);fill((p,n)=>v.setUint16(p,n,true),(p,n)=>v.setUint32(p,n,true),(p,n)=>v.setBigUint64(p,BigInt(n),true),a);return a}
  class Zip64{
    constructor(writer){this.writer=writer;this.offset=0;this.entries=[];this.current=null}
    async put(a){await this.writer.write(a);this.offset+=a.length}
    async start(path,size){
      const name=utf8.encode(path);if(name.length>65535)throw Error("ZIP path too long");
      this.current={name,size,offset:this.offset,crc:0xffffffff};
      await this.put(header(50+name.length,(u16,u32,u64,a)=>{u32(0,0x04034b50);u16(4,45);u16(6,0x808);u16(12,33);u32(18,0xffffffff);u32(22,0xffffffff);u16(26,name.length);u16(28,20);a.set(name,30);const p=30+name.length;u16(p,1);u16(p+2,16);u64(p+4,size);u64(p+12,size)}));
    }
    async write(a){this.current.crc=crcUpdate(this.current.crc,a);await this.put(a)}
    async end(){const e=this.current;e.crc=(e.crc^0xffffffff)>>>0;await this.put(header(24,(u16,u32,u64)=>{u32(0,0x08074b50);u32(4,e.crc);u64(8,e.size);u64(16,e.size)}));this.entries.push(e);this.current=null}
    async finish(){
      const start=this.offset;
      for(const e of this.entries){await this.put(header(74+e.name.length,(u16,u32,u64,a)=>{u32(0,0x02014b50);u16(4,45);u16(6,45);u16(8,0x808);u16(14,33);u32(16,e.crc);u32(20,0xffffffff);u32(24,0xffffffff);u16(28,e.name.length);u16(30,28);u32(42,0xffffffff);a.set(e.name,46);const p=46+e.name.length;u16(p,1);u16(p+2,24);u64(p+4,e.size);u64(p+12,e.size);u64(p+20,e.offset)}))}
      const end=this.offset, count=this.entries.length;
      await this.put(header(56,(u16,u32,u64)=>{u32(0,0x06064b50);u64(4,44);u16(12,45);u16(14,45);u64(24,count);u64(32,count);u64(40,end-start);u64(48,start)}));
      await this.put(header(20,(u16,u32,u64)=>{u32(0,0x07064b50);u64(8,end);u32(16,1)}));
      await this.put(header(22,(u16,u32)=>{u32(0,0x06054b50);u16(8,65535);u16(10,65535);u32(12,0xffffffff);u32(16,0xffffffff)}));
    }
  }
  async function save(plan,writer,{fetcher=fetch,signal,onProgress=()=>{}}={}){
    const zip=plan.single?null:new Zip64(writer);let done=0;
    try{
      for(const f of plan.files){
        canceled(signal);if(zip)await zip.start(f.path,f.size);
        const whole=new Direct.SHA256();let fileBytes=0;
        for(const p of f.parts){
          const r=await response(fetcher,url(plan.base,plan.id,"blobs",p.digest),signal),reader=r.body.getReader(),part=new Direct.SHA256();let n=0;
          try{while(true){canceled(signal);const {done:finished,value}=await reader.read();if(finished)break;canceled(signal);n+=value.length;fileBytes+=value.length;if(n>p.size||fileBytes>f.size)throw Error("Unexpected model data size");part.update(value);whole.update(value);await (zip||writer).write(value);done+=value.length;onProgress(done,plan.bytes,f.path)}}
          finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
          if(n!==p.size||"sha256:"+part.digest()!==p.digest)throw Error("Registry layer checksum mismatch");
        }
        if(fileBytes!==f.size||whole.digest()!==f.sha256)throw Error("Model file checksum mismatch: "+f.path);
        if(zip)await zip.end();
      }
      canceled(signal);if(zip)await zip.finish();canceled(signal);await writer.close();
    }catch(e){try{await writer.abort()}catch{}throw e}
  }
  async function available(config,fetcher=fetch){const base=endpoint(config);if(!base)return null;try{const r=await fetcher(base+"/health",{credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(6000)});const d=r.ok?await r.json():null;return d?.version===1&&d.registry==="ghcr.io/danilfg/ai-models/"?base:null}catch{return null}}
  function revision(ref){return typeof ref==="string"?ref.match(/@sha256:([a-f0-9]{12})[a-f0-9]{52}$/)?.[1]||null:null}
  const api={endpoint,available,load,save,revision,Zip64};
  if(typeof module!=="undefined")module.exports=api;
  if(typeof window!=="undefined")window.RegistryDownload=api;
})();
