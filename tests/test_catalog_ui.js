"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const docs=path.join(__dirname,"../docs");
const data=n=>JSON.parse(fs.readFileSync(path.join(docs,n+".json"),"utf8"));
const read=n=>fs.readFileSync(path.join(docs,n),"utf8");
const {ghAvailable,metaFor,isWebUI,hfPath,matchesModel,toolMatches}=require("../docs/catalog.js");
const models=data("models"),meta=data("catalog-meta"),status=data("status"),tools=data("tools"),tasks=data("tasks");
const base={task:"",source:"",kind:"any",os:"",format:"",gui:false,experimental:true,ram:Infinity,q:""};
const select=filters=>models.filter(m=>matchesModel(m,{...base,...filters},meta,status,tasks));
assert.equal(select({}).length,models.length);
assert.equal(select({source:"github"}).length,models.filter(m=>ghAvailable(m,status)).length);
assert(select({source:"github"}).every(m=>status.models[m.id].public===true));
assert.equal(select({source:"hf"}).length,models.length);
assert(select({gui:true}).length>0);
assert(select({gui:true}).every(m=>isWebUI(m,meta,status)));
for(const [task,min] of [["image_out",3],["video_out",4],["audio_out",3],["speech_out",2],["music_out",2]])assert(select({gui:true,task}).length>=min,task);
assert(!select({gui:true,task:"audio_out"}).some(m=>m.id==="ltx-2"));
assert(!read("download.html").includes("Download the model downloader"));
assert.equal(select({task:"video_out",kind:"ram",ram:8}).length,0);
assert.equal(select({task:"video_out",kind:"ram",ram:16}).length,0);
assert(select({task:"video_out",kind:"vram",ram:8}).length>=4);
assert(select({task:"video_out",kind:"unified",ram:8}).some(m=>m.id==="stable-video-diffusion-i2v"));
assert.equal(select({kind:"unified",os:"windows"}).length,0);
assert(models.every(m=>metaFor(m,meta).hfCreated));
const m=models.find(m=>m.id==="qwen3-coder-next");
assert.match(hfPath(m,metaFor(m,meta)),/\/tree\/main\/Qwen3-Coder-Next-Q4_K_M$/);
const small=models.find(m=>m.id==="qwen3-1.7b-q8-0");
assert.match(hfPath(small,metaFor(small,meta)),/\/resolve\/main\/.*\.gguf\?download=true$/);
assert.equal(tools.filter(v=>toolMatches(v,{...base,task:"video_tools"})).length,tools.length);
assert(!tools.some(v=>toolMatches(v,{...base,source:"github"})));
const header=read("index.html").match(/<header>[\s\S]*?<\/header>/)[0];
for(const file of ["openwebui.html","download.html","tools.html"]){assert.equal(read(file).match(/<header>[\s\S]*?<\/header>/)[0],header,file)}
assert(!fs.existsSync(path.join(docs,"playground.html")));
assert(!/Download models from our registry|Alternative: download directly in Open WebUI/.test(read("openwebui.html")));
assert(!header.includes("Playground")&&!header.includes("Video Tools"));
console.log("Catalog UI regression checks passed");

const Size=require("../docs/download-size.js");
const smallImages=select({task:"image_out",kind:"unified",ram:8,os:"macos"});
assert(smallImages.length>=4);
assert(smallImages.some(m=>m.id==="stable-diffusion-1.5-fp16"));
assert(select({task:"image_out",kind:"unified",ram:8,os:"macos",gui:true}).some(m=>m.id==="stable-diffusion-1.5-fp16"));
assert(select({task:"image_out",kind:"unified",ram:8,os:"macos",experimental:false}).length>=3);
assert(!select({task:"image_out",kind:"unified",ram:8,source:"github"}).some(m=>m.id==="stable-diffusion-1.5-fp16"));
assert(models.every(m=>Size.valid(metaFor(m,meta).hfDownloadBytes)));
assert.equal(models.filter(m=>Size.registry(metaFor(m,meta),status.models[m.id])!==null).length,models.filter(m=>data("download-inventory").models[m.id]?.ref===status.models[m.id]?.ref && status.models[m.id]?.public===true && data("download-inventory").models[m.id]).length);
assert.equal(Size.registry({registryRef:"old",registryBytes:123},{ref:"new",public:true}),null);
for(const m of smallImages.filter(m=>["stable-diffusion-1.5-fp16","stable-diffusion-1.5-coreml-6bit","stable-diffusion-2.1-coreml-6bit","bk-sdm-tiny-coreml"].includes(m.id))){assert.equal(metaFor(m,meta).hfSizeKind,"selection"); assert.match(hfPath(m,metaFor(m,meta)),/resolve\/main\//);}
console.log("8 GB image and download-size regression checks passed");

// Both views use the same catalog and the dialog has a native close control.
const index=read("index.html");
assert.match(index,/id="view-switch"[^>]*role="group"/);
assert.match(index,/data-view="list" aria-pressed="true"/);
assert.match(index,/data-view="cards" aria-pressed="false"/);
assert.match(index,/<dialog id="detail-dialog"/);
assert.match(index,/id="detail-close"[^>]*aria-label=/);
assert.match(index,/id="grid" class="model-grid compact-list"/);
console.log("Compact-view controls and dialog checks passed");

// Browser-ready releases must be pinned to the current mirror digest.
// Registry-only models are never returned by the browser-download filter.
const Direct=require("../docs/direct-download.js");
const downloadIndex=data("browser-downloads");
const ready=new Set();
for(const [id,index] of Object.entries(downloadIndex.models)){
  const model=models.find(m=>m.id===id);
  assert(model&&ghAvailable(model,status),id);
  const validated=Direct.cachedIndex(downloadIndex,id,status.models[id].ref);
  assert(validated,id);
  const plan=Direct.plan(validated);
  assert(plan.files.length>0&&plan.bytes>0);
  assert(plan.files.every(p=>p.size<2147483648&&Direct.assetUrl(index.tag,p.name).startsWith("https://github.com/danilfg/ai-models/releases/download/")));
  assert.equal(Direct.cachedIndex(downloadIndex,id,"ghcr.io/danilfg/ai-models/"+id+"@sha256:"+"f".repeat(64)),null);
  ready.add(id);
}
assert(ready.size>0);
assert.deepEqual(select({source:"github",browserReady:ready}).map(m=>m.id).sort(),[...ready].sort());
assert.equal(select({source:"github",browserReady:new Set()}).length,0);
const p=Direct.plan({files:[{path:"test.gguf",parts:[{name:"test.gguf",size:5}]}]});
assert.equal(p.kind,"single");
assert.equal(Direct.plan({files:[{path:"folder/test.gguf",parts:[{name:"test.gguf",size:5}]}]}).kind,"parts");
assert.equal(Direct.plan({archive:{name:"model.zip",size:2},files:[{parts:[{name:"file",size:3}]}]}).kind,"zip");
assert(read("download.html").includes('class="advanced-download"'));
assert(read("download.html").includes('id="manual-files"'));
console.log("Verified release download plans and real availability checks passed");
