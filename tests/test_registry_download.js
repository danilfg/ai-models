"use strict";
const assert=require("node:assert/strict");
const crypto=require("node:crypto");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const cp=require("node:child_process");
const R=require("../docs/registry-download.js");
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const digest=b=>"sha256:"+sha(b);
(async()=>{
 const model={id:"test-model",source:"owner/model",license:"apache-2.0"};
 const data=new Map(),add=b=>{b=Buffer.from(b);data.set(digest(b),b);return {digest:digest(b),size:b.length}};
 const first=add("hello "),second=add("world"),license=add("license"),all=Buffer.from("hello world");
 const make=files=>{
   const meta=add(JSON.stringify({...model,model:model.id,files}));
   const manifest=add(JSON.stringify({schemaVersion:2,artifactType:"application/vnd.ai-models.model.v2",layers:[first,second,license,{...meta,mediaType:"application/vnd.ai-models.provenance.v2+json"}]}));
   return "ghcr.io/danilfg/ai-models/"+model.id+"@"+manifest.digest;
 };
 const info={size:all.length,sha256:sha(all),parts:[first,second]};
 const files={"model.gguf":info,"docs/LICENSE":{size:7,sha256:sha(Buffer.from("license")),parts:[license]}};
 const ref=make(files);
 const fake=async url=>{
   const d=url.split("/").pop(),b=data.get(d);if(!b)return new Response("Not found",{status:404});
   return new Response(new ReadableStream({start(c){for(let i=0;i<b.length;i+=3)c.enqueue(new Uint8Array(b.subarray(i,i+3)));c.close()}}));
 };
 const writer=()=>({chunks:[],closed:false,aborted:false,async write(x){this.chunks.push(Buffer.from(x))},async close(){this.closed=true},async abort(){this.aborted=true}});
 const plan=await R.load("https://gateway.test",model,ref,fake);
 assert.equal(plan.name,"test-model.zip");assert.equal(plan.bytes,18);
 const out=writer();await R.save(plan,out,{fetcher:fake});assert(out.closed&&!out.aborted);
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"registry-zip-"));
 try{const zip=path.join(dir,"test.zip");fs.writeFileSync(zip,Buffer.concat(out.chunks));
 cp.execFileSync("python3",["-c","import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; assert z.read('model.gguf') == b'hello world'; assert z.read('docs/LICENSE') == b'license'",zip]);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
 const single=await R.load("https://gateway.test",model,make({"model.gguf":info}),fake);
 assert(single.single);const one=writer();await R.save(single,one,{fetcher:fake});assert.deepEqual(Buffer.concat(one.chunks),all);
 const bad=writer();await assert.rejects(R.save(single,bad,{fetcher:async()=>new Response("bad")}),/checksum|size/i);assert(bad.aborted&&!bad.closed);
 const controller=new AbortController(),cancel=writer();await assert.rejects(R.save(single,cancel,{fetcher:fake,signal:controller.signal,onProgress:()=>controller.abort()}),{name:"AbortError"});assert(cancel.aborted&&!cancel.closed);
 await assert.rejects(R.load("https://gateway.test",model,make({"../bad":info}),fake),/Invalid model file/);
 await assert.rejects(R.load("https://gateway.test",{...model,license:"wrong"},ref,fake),/Provenance/);
 assert.equal(R.endpoint({version:1,endpoint:"http://gateway.test"}),null);
 assert.equal(R.revision(ref),ref.split("sha256:")[1].slice(0,12));
 const {handle}=await import("../registry-gateway/worker.mjs");
 const base="https://gateway.test/v1/test-model/blobs/"+first.digest;
 const mocked=async (u,opts)=>{
   const target=new URL(u);
   if(target.pathname==="/token"){assert.equal(target.searchParams.get("scope"),"repository:danilfg/ai-models/test-model:pull");return Response.json({token:"public-token"})}
   if(target.hostname==="ghcr.io"){assert.equal(opts.headers.Authorization,"Bearer public-token");return new Response(null,{status:307,headers:{Location:"https://pkg-containers.githubusercontent.com/signed"}})}
   assert.equal(target.hostname,"pkg-containers.githubusercontent.com");assert(!opts.headers.Authorization);return new Response("hello ");
 };
 const res=await handle(new Request(base,{headers:{Origin:"https://danilfg.github.io"}}),mocked);
 assert.equal(res.headers.get("Access-Control-Allow-Origin"),"https://danilfg.github.io");assert.equal(await res.text(),"hello ");
 assert.equal((await handle(new Request(base,{headers:{Origin:"https://evil.test"}}),mocked)).status,403);
 assert.equal((await handle(new Request("https://gateway.test/v1/../../anything"),mocked)).status,404);
 assert.equal((await handle(new Request(base,{method:"POST"}),mocked)).status,405);
 const untrusted=await handle(new Request(base),async u=>new URL(u).pathname==="/token"?Response.json({token:"public"}):new Response(null,{status:307,headers:{Location:"https://evil.test/"}}));assert.equal(untrusted.status,502);
 console.log("Registry streaming, ZIP64 extraction, integrity, cancellation and gateway tests passed");
})().catch(e=>{console.error(e);process.exitCode=1});
