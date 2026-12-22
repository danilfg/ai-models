"use strict";
(() => {
  const ROOT="https://github.com/danilfg/ai-models/releases";
  const API="https://api.github.com/repos/danilfg/ai-models/releases/tags/";
  const hex=/^[a-f0-9]{64}$/;
  function tagFor(id,ref){
    const base="ghcr.io/danilfg/ai-models/"+id+"@sha256:";
    if(!/^[a-z0-9][a-z0-9_.-]*$/.test(id)||typeof ref!=="string"||!ref.startsWith(base)||!hex.test(ref.slice(base.length)))throw Error("Invalid registry reference");
    return "model-files-"+id+"-"+ref.slice(base.length,base.length+12);
  }
  function safePath(path){
    return typeof path==="string"&&path.length>0&&path.split("/").every(p=>p&&p!=="."&&p!==".."&&!/[\\:\x00-\x1f]/.test(p));
  }
  function validate(index,id,ref){
    if(index?.version!==1||index.model!==id||index.ref!==ref||index.tag!==tagFor(id,ref)||!Array.isArray(index.files)||!index.files.length)throw Error("Invalid release index");
    const names=new Set(),paths=new Set();
    for(const f of index.files){
      if(!safePath(f.path)||paths.has(f.path)||!Number.isSafeInteger(f.size)||f.size<0||!hex.test(f.sha256)||!Array.isArray(f.parts)||!f.parts.length)throw Error("Invalid original file");
      paths.add(f.path);let size=0;
      for(const p of f.parts){
        if(!/^[a-zA-Z0-9._-]+$/.test(p.name)||p.name==="."||p.name===".."||names.has(p.name)||!Number.isSafeInteger(p.size)||p.size<0||p.size>=2147483648||!hex.test(p.sha256))throw Error("Invalid release part");
        names.add(p.name);size+=p.size;
      }
      if(size!==f.size)throw Error("Incorrect file size");
    }
    if(index.archive){const a=index.archive;if(!/^[a-zA-Z0-9._-]+\.zip$/.test(a.name)||names.has(a.name)||!Number.isSafeInteger(a.size)||a.size<=0||a.size>=2147483648||!hex.test(a.sha256))throw Error("Invalid archive")}
    return index;
  }
  const assetUrl=(tag,name)=>ROOT+"/download/"+encodeURIComponent(tag)+"/"+encodeURIComponent(name);
  function plan(index){
    if(index.archive)return {kind:"zip",files:[index.archive],bytes:index.archive.size};
    const files=index.files.flatMap(f=>f.parts);
    const kind=index.files.length===1&&files.length===1&&index.files[0].path===files[0].name?"single":"parts";
    return {kind,files,bytes:files.reduce((sum,f)=>sum+f.size,0)};
  }
  function cachedIndex(data,id,ref){
    try{return validate(data?.models?.[id],id,ref)}catch{return null}
  }
  // Incremental SHA-256; bounded memory even for multi-gigabyte weights.
  const K=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const rot=(x,n)=>(x>>>n)|(x<<(32-n));
  class SHA256{
    constructor(){this.h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);this.buf=new Uint8Array(64);this.w=new Uint32Array(64);this.pos=0;this.length=0;this.done=false}
    block(bytes,off){const w=this.w,h=this.h;for(let i=0;i<16;i++){const j=off+4*i;w[i]=(bytes[j]<<24)|(bytes[j+1]<<16)|(bytes[j+2]<<8)|bytes[j+3]}for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[i-7]+(rot(b,17)^rot(b,19)^(b>>>10)))>>>0}let [a,b,c,d,e,f,g,j]=h;for(let i=0;i<64;i++){const t1=(j+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))>>>0;j=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0}h[0]+=a;h[1]+=b;h[2]+=c;h[3]+=d;h[4]+=e;h[5]+=f;h[6]+=g;h[7]+=j}
    update(bytes){if(this.done)throw Error("Finalized");this.length+=bytes.length;let i=0;if(this.pos){const n=Math.min(64-this.pos,bytes.length);this.buf.set(bytes.subarray(0,n),this.pos);this.pos+=n;i=n;if(this.pos===64){this.block(this.buf,0);this.pos=0}}while(i+64<=bytes.length){this.block(bytes,i);i+=64}if(i<bytes.length){this.buf.set(bytes.subarray(i),0);this.pos=bytes.length-i}}
    digest(){if(this.done)throw Error("Finalized");const bits=this.length*8,hi=Math.floor(bits/4294967296),lo=bits>>>0;const pad=new Uint8Array((this.pos<56?64:128)-this.pos);pad[0]=0x80;const v=new DataView(pad.buffer);v.setUint32(pad.length-8,hi);v.setUint32(pad.length-4,lo);this.update(pad);this.done=true;return Array.from(this.h,x=>x.toString(16).padStart(8,"0")).join("")}
  }
  async function assemble(index,onProgress){
    if(typeof window.showDirectoryPicker!=="function")throw Error("Use Chrome or Edge with folder access.");
    const source=await window.showDirectoryPicker({id:"model-download-source",mode:"read"});
    // Verify names and bytes before creating any output.
    const all=new Map();
    for(const file of index.files)for(const p of file.parts){const f=await (await source.getFileHandle(p.name)).getFile();if(f.size!==p.size)throw Error("Wrong size: "+p.name);all.set(p.name,f)}
    const output=await window.showDirectoryPicker({id:"model-download-output",mode:"readwrite"});
    if(await source.isSameEntry(output))throw Error("Choose a different destination folder.");
    // Refuse to overwrite an existing model directory.
    try{await output.getDirectoryHandle(index.model);throw Error("Destination model directory already exists. Choose another folder.");}catch(e){if(e.name!=="NotFoundError")throw e}
    const root=await output.getDirectoryHandle(index.model,{create:true});
    let finished=0;
    for(const f of index.files){
      onProgress(f.path,finished,index.files.length);
      const path=f.path.split("/");let dir=root;for(const seg of path.slice(0,-1))dir=await dir.getDirectoryHandle(seg,{create:true});
      const handle=await dir.getFileHandle(path.at(-1),{create:true});const writer=await handle.createWritable();const full=new SHA256();let size=0;
      try{
        for(const p of f.parts){const hash=new SHA256();for await(const chunk of all.get(p.name).stream()){hash.update(chunk);full.update(chunk);size+=chunk.length;await writer.write(chunk)}if(hash.digest()!==p.sha256)throw Error("Checksum mismatch: "+p.name)}
        if(size!==f.size||full.digest()!==f.sha256)throw Error("Checksum mismatch: "+f.path);
        await writer.close();finished++;
      }catch(e){await writer.abort();throw e}
    }
    return index.model;
  }
  const exported={tagFor,validate,assetUrl,plan,cachedIndex,SHA256,assemble,ROOT,API};
  if(typeof module!=="undefined")module.exports=exported;
  if(typeof window!=="undefined")window.DirectDownload=exported;
})();
