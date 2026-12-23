"use strict";
const Media=typeof module!=="undefined"?require("./media-compat.js"):window.MediaCompat;
const Size=typeof module!=="undefined"?require("./download-size.js"):window.DownloadSize;
const ROOT = "https://github.com/danilfg/ai-models";
const HF = "https://huggingface.co/";
const TITLES = {
  en:{viewList:"List",viewCards:"Cards",viewLabel:"Catalog view",closeDetails:"Close details",sizeUnknown:"Size not verified",hfRepo:"HF repo",downloadLabel:"Download size",hero:"Find your local AI model",intro:"Choose a task, select your memory and download a model that fits your computer.",interface:"Download Open WebUI",releases:"Releases",star:"Star on GitHub",models:"models",githubAvailable:"ready to download from GitHub",tools:"tools",step1:"Download the interface",step1Text:"Get Open WebUI Desktop for your operating system.",step2:"Download a model",step2Text:"Find a model below and select a download source.",step3:"Select it in Open WebUI",step3Text:"Select a GGUF chat model, or connect a local media service.",browse:"Browse models",guide:"View instructions",filters:"Filters",task:"Task",memoryType:"Memory type",source:"Download source",availableMemory:"Available memory",custom:"Custom memory (GB)",os:"Operating system",format:"Format",guiOnly:"Compatible with Open WebUI (incl. local services)",experimental:"Include experimental configurations",memoryHint:"Memory estimates are not guarantees. GPU VRAM and system RAM are separate; Apple Silicon uses unified memory.",reset:"Reset filters",footer:"OS tags describe runtime support, not a guarantee of inference. Model size, GPU and dependencies matter. Repository publication dates may differ from original model release dates.",readme:"README & advanced setup",licenses:"Licenses",all:"All",any:"Any",ram:"System RAM (CPU)",vram:"GPU VRAM",unified:"Apple unified memory",general:"General estimate",newest:"Newest first",smallest:"Lowest memory",name:"Name A–Z",search:"Search models and tools…",loading:"Loading catalog…",error:"Could not load catalog data. Reload the page or open GitHub.",no:"No matches. Try changing the filters.",cpuVideo:"No documented CPU-only system-RAM profile matches this video-generation selection. An 8 GB VRAM result does not mean an 8 GB RAM computer can run it. Try GPU VRAM or Apple unified memory.",sourceGithub:"GitHub (ready to download)",sourceHF:"Hugging Face",fromGithub:"Download from GitHub",checkGithub:"Check GitHub download",fromHF:"Download from Hugging Face",describeHF:"Description on Hugging Face",useWebUI:"Use in Open WebUI",howToTest:"How to test",howToRun:"How to run",desc:"Description, use cases & limitations",technical:"Technical details",runtime:"Runtime",license:"License",hardware:"Hardware",dependencies:"Required models",examples:"Example uses",limitations:"Limitations",documented:"Documented",estimate:"Estimate",exp:"Experimental",dateHF:"HF repository date",dateRelease:"Released",dateYear:"Catalog year",osUnknown:"OS not verified",osTitle:"Runtime support only; model/hardware compatibility is not guaranteed.",hfMulti:"Multi-file checkpoint — download all required files. Individual links are below.",hfTree:"Download the checkpoint files from the publisher’s latest file list.",hfGated:"Publisher may require sign-in and acceptance of its terms.",files:"Required download files",toolTag:"Software tool",videoTools:"Video editing & production tools",toolOpen:"Open project on GitHub",toolNeeds:"Requirements",toolNote:"Software, not downloadable model weights.",publicAsOf:"GitHub availability checked",openRepo:"Open GitHub repository",osMac:"macOS",osWin:"Windows",osUbuntu:"Ubuntu",starCount:"GitHub stars"},
  ru:{viewList:"Список",viewCards:"Карточки",viewLabel:"Вид каталога",closeDetails:"Закрыть подробности",sizeUnknown:"Размер не проверен",hfRepo:"Репозиторий HF",downloadLabel:"Объём скачивания",hero:"Выберите локальную AI-модель",intro:"Укажите задачу и память, затем скачайте модель, подходящую для вашего компьютера.",interface:"Скачать Open WebUI",releases:"Релизы",star:"Поставить звезду",models:"моделей",githubAvailable:"готово к скачиванию с GitHub",tools:"инструментов",step1:"Скачайте интерфейс",step1Text:"Установите Open WebUI Desktop для вашей операционной системы.",step2:"Скачайте модель",step2Text:"Выберите модель ниже и источник загрузки.",step3:"Выберите модель в Open WebUI",step3Text:"Выберите GGUF для чата или подключите локальный сервер медиа.",browse:"Выбрать модель",guide:"Открыть инструкцию",filters:"Фильтры",task:"Задача",memoryType:"Тип памяти",source:"Откуда скачать",availableMemory:"Доступная память",custom:"Своя память (ГБ)",os:"Операционная система",format:"Формат",guiOnly:"Совместимо с Open WebUI (включая локальные серверы)",experimental:"Включать экспериментальные конфигурации",memoryHint:"Объём памяти — ориентир. VRAM видеокарты и системная RAM — разные вещи; Apple Silicon использует общую память.",reset:"Сбросить фильтры",footer:"Метки ОС относятся к поддержке среды запуска, а не гарантии работы модели. Важны размер, GPU и зависимости. Дата репозитория может отличаться от даты первоначального выпуска модели.",readme:"README и расширенная настройка",licenses:"Лицензии",all:"Все",any:"Любая",ram:"Системная RAM (CPU)",vram:"VRAM видеокарты",unified:"Общая память Apple",general:"Общий ориентир",newest:"Сначала новые",smallest:"Меньше памяти",name:"По названию",search:"Поиск моделей и инструментов…",loading:"Загрузка каталога…",error:"Не удалось загрузить каталог. Обновите страницу или откройте GitHub.",no:"Нет совпадений. Попробуйте изменить фильтры.",cpuVideo:"Для выбранного объёма системной RAM нет подтверждённого профиля генерации видео только на CPU. 8 ГБ VRAM не означают, что хватит 8 ГБ RAM. Попробуйте VRAM или общую память Apple.",sourceGithub:"GitHub (готово к скачиванию)",sourceHF:"Hugging Face",fromGithub:"Скачать с GitHub",checkGithub:"Проверить загрузку с GitHub",fromHF:"Скачать с Hugging Face",describeHF:"Описание на Hugging Face",useWebUI:"Использовать в Open WebUI",howToTest:"Как протестировать",howToRun:"Как запустить",desc:"Описание, сценарии и ограничения",technical:"Технические подробности",runtime:"Среда запуска",license:"Лицензия",hardware:"Оборудование",dependencies:"Необходимые модели",examples:"Примеры применения",limitations:"Ограничения",documented:"Подтверждено",estimate:"Ориентир",exp:"Экспериментально",dateHF:"Дата репозитория HF",dateRelease:"Выпуск",dateYear:"Год по каталогу",osUnknown:"ОС не проверена",osTitle:"Поддержка среды запуска; работа конкретной модели зависит от оборудования.",hfMulti:"Модель из нескольких файлов — скачайте все необходимые части. Прямые ссылки ниже.",hfTree:"Откройте актуальный список файлов модели у автора.",hfGated:"Автор может потребовать вход и принятие условий.",files:"Необходимые файлы для скачивания",toolTag:"Программный инструмент",videoTools:"Монтаж и видеоинструменты",toolOpen:"Открыть проект на GitHub",toolNeeds:"Требования",toolNote:"Программа, а не веса модели.",publicAsOf:"Доступность GitHub проверена",openRepo:"Открыть GitHub-репозиторий",osMac:"macOS",osWin:"Windows",osUbuntu:"Ubuntu",starCount:"Звёзды GitHub"},
};
const TASK_RU={text:"Текст и рассуждения",code:"Программирование",translate:"Переводы",image_in:"Анализ фото",image_out:"Создание фото",image_edit:"Редактирование фото",video_in:"Анализ видео",video_out:"Создание видео",audio_in:"Анализ аудио",audio_out:"Создание аудио",speech_in:"Распознавание голоса",speech_out:"Синтез голоса",music_in:"Анализ музыки",music_out:"Создание музыки",web:"Браузер и веб-агенты",scrape:"Парсинг и извлечение данных",search:"Поиск, эмбеддинги и ранжирование",ocr:"OCR и документы"};
const OS_LABELS={windows:"osWin",macos:"osMac",ubuntu:"osUbuntu"};
function ghAvailable(m,snapshot){const record=snapshot?.models?.[m.id];return !!(m.mirror&&record?.public===true&&typeof record.ref==="string"&&record.ref.includes("@sha256:"))}
function metaFor(m,metadata){const item=metadata?.models?.[m.id];return item?.source===m.source?item:{}}
function isWebUI(m,metadata,snapshot,task=""){const meta=metaFor(m,metadata);return !!Media.profile(m,task)||((!task||m.tasks.includes(task))&&m.format==="GGUF"&&m.runtime.startsWith("llama.cpp")&&(ghAvailable(m,snapshot)||meta.hfCompleteSelection===true))}
function profiles(m,kind="any",experimental=true){
  const list=Object.entries(m.memoryProfiles||{});
  if(!list.length)return kind==="any"?[["general",{gb:m.memory,evidence:"estimate"}]]:[];
  return list.filter(([type,p])=>(kind==="any"||type===kind)&&(experimental||p.evidence!=="experimental"));
}
function hfPath(m,meta){
  const base=HF+m.source,files=meta.hfFiles||[];
  if(meta.hfCompleteSelection&&files.length===1)return base+"/resolve/main/"+encodePath(files[0])+"?download=true";
  if(meta.hfCompleteSelection&&files.length>1){
    const parents=files.map(f=>f.includes("/")?f.slice(0,f.lastIndexOf("/")):"");
    if(parents[0]&&parents.every(p=>p===parents[0]))return base+"/tree/main/"+encodePath(parents[0]);
  }
  return base+"/tree/main";
}
function encodePath(s){return s.split("/").map(encodeURIComponent).join("/")}
function modelDate(m,meta){return meta.released||meta.hfCreated?.slice(0,10)||String(m.year||"")}
function matchesModel(m,f,metadata,snapshot,tasks={}){
  const meta=metaFor(m,metadata);
  if(f.task==="video_tools" || f.task&&!m.tasks.includes(f.task))return false;
  if(f.source==="github"&&(!ghAvailable(m,snapshot)||(f.browserReady&&!f.browserReady.has(m.id))))return false;
  if(f.format&&m.format!==f.format)return false;
  if(f.os&&!(meta.platforms||[]).includes(f.os))return false;
  if(f.os&&f.kind==="unified"&&f.os!=="macos")return false;
  if(f.gui&&!isWebUI(m,metadata,snapshot,f.task))return false;
  if(!profiles(m,f.kind,f.experimental).some(([,p])=>p.gb<=f.ram))return false;
  const hay=[m.name,m.id,m.source,m.use,m.useRu,m.examples,m.examplesRu,m.format,m.runtime,...m.tasks.map(k=>TASK_RU[k]),...m.tasks.map(k=>tasks[k])].join(" ").toLowerCase();
  return !f.q||f.q.split(/\s+/).every(word=>hay.includes(word));
}
function toolMatches(t,f){
  // Tools do not have a model-memory profile or an authenticated mirror.
  if(f.source||f.gui||f.format||f.os||f.kind!=="any"||Number.isFinite(f.ram))return false;
  if(f.task&&f.task!=="video_tools"&&!(f.task==="video_in"&&t.category==="analysis")&&!(f.task==="video_out"&&["production","animation","promo","editing"].includes(t.category)))return false;
  return !f.q||f.q.split(/\s+/).every(word=>[t.name,t.use,t.useRu,t.requirements,t.requirementsRu].join(" ").toLowerCase().includes(word));
}
if(typeof module!=="undefined")module.exports={ghAvailable,metaFor,isWebUI,profiles,hfPath,modelDate,matchesModel,toolMatches};
if(typeof document!=="undefined")startCatalog();

function startCatalog(){
  const $=id=>document.getElementById(id);
  const params=new URLSearchParams(location.search);
  let lang=Site.lang();
  let models=[],tools=[],tasks={},metadata={models:{}},snapshot={models:{}},ram=Infinity,loaded=false;
  const viewKey="ai-models-view";
  let view="list",activeDetail=null;
  const readyTags=new Set();
  let registryBase=null;
  const revision=m=>RegistryDownload.revision(snapshot.models?.[m.id]?.ref);
  const revisionBadge=m=>{const r=revision(m);if(!r)return null;const b=tag((lang==="ru"?"Версия: ":"Revision: ")+r);b.title=snapshot.models[m.id].ref;return b};
  function releaseTag(m){
    const ref=snapshot.models?.[m.id]?.ref;
    const digest=ref?.match(/@sha256:([a-f0-9]{64})$/)?.[1];
    return digest?"model-files-"+m.id+"-"+digest.slice(0,12):"";
  }
  function browserReady(m){return ghAvailable(m,snapshot)&&(readyTags.has(releaseTag(m))||!!registryBase)}
  function ingestDownloads(data){for(const [id,index] of Object.entries(data?.models||{})){const m=models.find(x=>x.id===id);if(m&&index.ref===snapshot.models?.[id]?.ref&&index.tag===releaseTag(m)&&Array.isArray(index.files)&&index.files.length)readyTags.add(index.tag)}}
  try{if(localStorage.getItem(viewKey)==="cards")view="cards"}catch{/* Private browsing or disabled storage. */}
  const dialog=$("detail-dialog");
  const t=k=>TITLES[lang][k]||k,taskLabel=k=>k==="video_tools"?t("videoTools"):(lang==="ru"?TASK_RU[k]:tasks[k])||k;
  const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!=null)a.textContent=txt;return a};
  const link=(text,url,cls="",external=false)=>{const a=el("a",cls,text);a.href=url;if(external){a.target="_blank";a.rel="noopener noreferrer"}return a};
  const local=Site.local;
  const entryUrl=(m,source="",fragment="")=>local("openwebui.html?model="+encodeURIComponent(m.id)+(source?"&source="+source:"")+fragment);
  const tag=(txt,cls="")=>el("span","tag "+cls,txt);
  function opt(id,list){const s=$(id),old=s.value;s.replaceChildren(...list.map(([v,label])=>{const o=el("option",null,label);o.value=v;return o}));if([...s.options].some(o=>o.value===old))s.value=old}
  function language(){
    lang=Site.lang();
    document.documentElement.lang=lang;
    document.title=lang==="ru"?"AI Models Hub — Каталог моделей":"AI Models Hub — Local model catalog";
    document.querySelectorAll("[data-i]").forEach(n=>n.textContent=t(n.dataset.i));
    Site.apply();
    $("search").placeholder=t("search");
    $("search").setAttribute("aria-label",t("search"));
    $("sort").setAttribute("aria-label",lang==="ru"?"Сортировка":"Sort models");
    opt("task",[["",t("all")],...Object.keys(tasks).map(k=>[k,taskLabel(k)]),["video_tools",t("videoTools")]]);
    opt("memory-type",[["any",t("any")],["ram",t("ram")],["vram",t("vram")],["unified",t("unified")]]);
    opt("source",[["",t("any")],["github",t("sourceGithub")],["hf",t("sourceHF")]]);
    opt("os",[["",t("any")],...Object.entries(OS_LABELS).map(([v,k])=>[v,t(k)])]);
    opt("format",[["",t("all")],...[...new Set(models.map(m=>m.format))].sort().map(v=>[v,v])]);
    opt("sort",[["newest",t("newest")],["memory",t("smallest")],["name",t("name")]]);
    if(!loaded&&params.get("task")&&[...$("task").options].some(o=>o.value===params.get("task")))$("task").value=params.get("task");
    $("view-switch").setAttribute("aria-label",t("viewLabel"));
    $("detail-close").setAttribute("aria-label",t("closeDetails"));
    memoryButtons();updateView();if(loaded){render();if(dialog.open)updateDetail();}
  }
  function memoryButtons(){
    $("memory").replaceChildren(...[Infinity,8,16,24,32,64,96,128,256].map(n=>{
      const b=el("button",null,n===Infinity?t("any"):n+" GB");b.type="button";b.setAttribute("aria-pressed",String(n===ram));b.onclick=()=>{ram=n;$("custom").value="";memoryButtons();render()};return b
    }));
  }
  function filters(){return {q:$("search").value.trim().toLowerCase(),task:$("task").value,kind:$("memory-type").value,source:$("source").value,os:$("os").value,format:$("format").value,gui:$("openwebui-only").checked,experimental:$("experimental").checked,ram,browserReady:new Set(models.filter(browserReady).map(m=>m.id))}}
  function dateString(date){if(!date)return "";if(/^\d{4}$/.test(date))return date;const d=new Date(date.slice(0,10)+"T00:00:00Z");return Number.isNaN(d.valueOf())?date:new Intl.DateTimeFormat(lang==="ru"?"ru-RU":"en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(d)}
  const evidence=p=>t(p.evidence==="experimental"?"exp":p.evidence==="documented"?"documented":"estimate");
  const memType=k=>k==="unified"?(lang==="ru"?"Общая Apple":"Apple unified"):k==="general"?t("general"):k.toUpperCase();
  function sectionText(parent,heading,txt){if(!txt)return;parent.append(el("strong",null,heading),el("p",null,txt))}
  function details(title){const a=el("details");a.append(el("summary",null,title));return a}
  function makeCard(m,f){
    const meta=metaFor(m,metadata),gh=ghAvailable(m,snapshot),webui=isWebUI(m,metadata,snapshot,f.task),media=Media.profile(m,f.task),hf=HF+m.source;
    const a=el("article","model");a.dataset.model=m.id;
    const head=el("div");head.append(el("h2",null,m.name));
    const date=meta.released||meta.hfCreated||String(m.year||"");
    const dateLabel=meta.released?t("dateRelease"):meta.hfCreated?t("dateHF"):t("dateYear");
    const sub=el("div","meta");sub.append(el("span",null,dateLabel+": "+dateString(date)),tag(m.format));const version=revisionBadge(m);if(version)sub.append(version);head.append(sub);a.append(head);
    const categories=el("div","tags");m.tasks.forEach(k=>categories.append(tag(taskLabel(k))));a.append(categories);
    const platforms=el("div","platforms");
    if(meta.platforms?.length){for(const x of meta.platforms){const badge=tag(t(OS_LABELS[x]));badge.title=t("osTitle");platforms.append(badge)}}else platforms.append(tag(t("osUnknown")));
    if(webui)platforms.append(tag("✓ Open WebUI"+(media?" · "+media.label:""),"accent"));
    a.append(platforms);
    if(media)a.append(el("p","notice",lang==="ru"?"Через локальный сервер, нужна настройка.":"Via a local service; setup required."));
    const mem=el("div","memory-line");
    // When a type is selected show only that profile. Otherwise show each type once.
    for(const [kind,p] of profiles(m,f.kind,f.experimental)){
      const badge=tag(memType(kind)+" "+p.gb+" GB"+(p.evidence==="experimental"?" · "+t("exp"):""),p.evidence==="experimental"?"warn":"");
      badge.title=evidence(p);mem.append(badge);
    }a.append(mem);
    const sizes=el("div","download-size");
    sizes.append(el("strong",null,lang==="ru"?"Объём скачивания":"Download size"));
    for(const line of Size.lines(meta,snapshot.models?.[m.id],lang,gh))sizes.append(el("span",null,browserReady(m)?line:line.replace(/^GitHub:/,"Registry:")));
    a.append(sizes,el("hr"));
    const actions=el("div","download-actions"+(gh?"":" single-source"));
    if(gh)actions.append(link(t(browserReady(m)?"fromGithub":"checkGithub"),local("download.html?model="+encodeURIComponent(m.id)),browserReady(m)?"primary":""));
    actions.append(link(t("fromHF"),hfPath(m,meta),browserReady(m)?"":"primary",true),link(t("describeHF"),hf,"hf-description",true));
    a.append(actions);
    const notes=[];
    if(meta.hfCompleteSelection&&meta.hfFiles?.length>1)notes.push(t("hfMulti"));
    else if(!meta.hfCompleteSelection)notes.push(t("hfTree"));
    if(meta.gated)notes.push(t("hfGated"));
    if(notes.length)a.append(el("p","notice",notes.join(" ")));
    if(meta.hfCompleteSelection&&meta.hfFiles?.length>1){
      const files=details(t("files")),ul=el("ul");
      for(const path of meta.hfFiles){const li=el("li");const size=Size.format(meta.hfFileBytes?.[path],lang);li.append(link(path+(size?" · "+size:""),hf+"/resolve/main/"+encodePath(path)+"?download=true","",true));ul.append(li)}files.append(ul);a.append(files);
    }
    const helpers=el("div","helpers");
    if(webui){helpers.append(link(t("useWebUI"),entryUrl(m,gh?"github":"hf",media?"#media-setup":"#choose-model")),link(t("howToTest"),ROOT+(lang==="ru"?"/blob/main/README.ru.md":"/blob/main/README.md")+"#"+(lang==="ru"?"локальная-песочница--скачать-и-попробовать-модель":"local-playground--download-and-try-a-model"),"",true))}
    else helpers.append(link(t("howToRun"),m.runtime.startsWith("Apple Core ML")?"https://github.com/MochiDiffusion/MochiDiffusion":hf,"",true));
    a.append(helpers);
    const info=details(t("desc"));
    sectionText(info,t("desc"),lang==="ru"?m.useRu:m.use);
    sectionText(info,t("examples"),lang==="ru"?m.examplesRu:m.examples);
    sectionText(info,t("limitations"),lang==="ru"?m.limitationsRu:m.limitations);
    a.append(info);
    const tech=details(t("technical"));
    sectionText(tech,t("runtime"),m.runtime);sectionText(tech,t("hardware"),m.hardware);
    tech.append(el("strong",null,t("license")));
    const lic=el("p");if(m.licensePage)lic.append(link(m.license,m.licensePage,"",true));else lic.textContent=m.license;tech.append(lic);
    if(m.licenseNote)tech.append(el("p",null,lang==="ru"?m.licenseNoteRu||m.licenseNote:m.licenseNote));
    for(const [k,p] of Object.entries(m.memoryProfiles||{})){
      sectionText(tech,memType(k)+" "+p.gb+" GB · "+evidence(p),lang==="ru"?p.noteRu:p.note);
      if(p.source)tech.append(link(lang==="ru"?"Источник требований":"Memory source",p.source,"",true));
    }
    if(meta.platformSource)tech.append(el("p",null,t("osTitle")),link(lang==="ru"?"Поддержка платформ":"Platform support",meta.platformSource,"",true));
    if(meta.releaseSource)tech.append(el("p",null,dateLabel+": "+dateString(date)),link(lang==="ru"?"Источник даты выпуска":"Release date source",meta.releaseSource,"",true));
    if(meta.hfCreated)tech.append(el("p",null,t("dateHF")+": "+dateString(meta.hfCreated)),link("Hugging Face API",HF+"api/models/"+m.source,"",true));
    if(m.dependencies?.length){tech.append(el("strong",null,t("dependencies")));const ul=el("ul");for(const id of m.dependencies){const dep=models.find(x=>x.id===id);if(dep){const li=el("li");li.append(link(dep.name,HF+dep.source,"",true));ul.append(li)}}tech.append(ul)}
    a.append(tech);return a;
  }
  function makeTool(m){
    const a=el("article","model");a.dataset.tool=m.id;
    a.append(el("h2",null,m.name));const tags=el("div","tags");tags.append(tag(t("toolTag"),"accent"),tag(t("videoTools")));a.append(tags,el("p","notice",t("toolNote")));
    const actions=el("div","download-actions");actions.append(link(t("toolOpen"),m.source,"primary",true));a.append(actions);
    const d=details(t("desc"));sectionText(d,t("desc"),lang==="ru"?m.useRu:m.use);sectionText(d,t("toolNeeds"),lang==="ru"?m.requirementsRu:m.requirements);sectionText(d,t("license"),m.license);a.append(d);return a;
  }
  function updateView(){
    $("grid").classList.toggle("compact-list",view==="list");
    $("view-switch").querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===view)));
  }
  function compactSizes(m,f,meta,gh){
    const box=el("span","compact-sizes");
    box.setAttribute("aria-label",t("downloadLabel"));
    const record=snapshot.models?.[m.id];
    if(gh&&f.source!=="hf"){
      box.append(el("span",null,(browserReady(m)?"GitHub":"Registry")+" · "+(Size.format(Size.registry(meta,record),lang)||t("sizeUnknown"))));
    }
    if(f.source!=="github"){
      const size=Size.format(meta.hfDownloadBytes,lang);
      const label=meta.hfSizeKind==="selection"?"HF":t("hfRepo");
      box.append(el("span",null,label+" · "+(size||t("sizeUnknown"))));
    }
    return box;
  }
  function makeCompact(m,f,isTool=false){
    const row=el("button","compact-row");row.type="button";
    row.dataset.entry=(isTool?"tool:":"model:")+m.id;
    row.setAttribute("aria-haspopup","dialog");row.setAttribute("aria-controls","detail-dialog");
    const main=el("span","compact-main"),title=el("span","compact-name",m.name);
    const tags=el("span","compact-tags");
    if(isTool){
      tags.append(tag(t("toolTag"),"accent"),tag(t("videoTools")));
    }else{
      const meta=metaFor(m,metadata),gh=ghAvailable(m,snapshot);
      tags.append(tag(m.format));const version=revisionBadge(m);if(version)tags.append(version);
      for(const k of m.tasks)tags.append(tag(taskLabel(k)));
      for(const x of meta.platforms||[])tags.append(tag(t(OS_LABELS[x]),"platform-tag"));
      if(isWebUI(m,metadata,snapshot,f.task))tags.append(tag("✓ Open WebUI","accent"));
      const facts=el("span","compact-facts"),mem=el("span","compact-memory");
      for(const [kind,p] of profiles(m,f.kind,f.experimental)){
        const badge=tag(memType(kind)+" "+p.gb+" GB"+(p.evidence==="experimental"?" · "+t("exp"):""),p.evidence==="experimental"?"warn":"");
        badge.title=evidence(p);mem.append(badge);
      }
      facts.append(mem,compactSizes(m,f,meta,gh));row.append(facts);
    }
    main.append(title,tags);row.prepend(main);
    const arrow=el("span","compact-chevron");arrow.setAttribute("aria-hidden","true");row.append(arrow);
    row.onclick=()=>openDetail(m,f,isTool,row);
    return row;
  }
  function updateDetail(){
    if(!activeDetail)return;
    const {m,f,isTool}=activeDetail;
    const content=$("detail-content");
    const expanded=[...content.querySelectorAll("details")].map(d=>d.open);
    const card=isTool?makeTool(m):makeCard(m,f);
    card.querySelectorAll("details").forEach((d,i)=>{if(expanded[i])d.open=true});
    const heading=card.querySelector("h2");heading.id="detail-title";
    content.replaceChildren(card);
    dialog.setAttribute("aria-labelledby","detail-title");
  }
  function openDetail(m,f,isTool,row){
    activeDetail={m,f,isTool,entry:row.dataset.entry};
    $("detail-content").replaceChildren();
    updateDetail();dialog.showModal();document.body.classList.add("modal-open");
    dialog.scrollTop=0;$("detail-close").focus({preventScroll:true});
  }
  $("detail-close").onclick=()=>dialog.close();
  dialog.addEventListener("click",event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener("close",()=>{
    document.body.classList.remove("modal-open");
    const entry=activeDetail?.entry;activeDetail=null;
    $("detail-content").replaceChildren();dialog.removeAttribute("aria-labelledby");
    const opener=[...$("grid").querySelectorAll("[data-entry]")].find(b=>b.dataset.entry===entry);
    (opener||$("view-switch").querySelector('[aria-pressed="true"]'))?.focus({preventScroll:true});
  });
  $("view-switch").querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{
    if(view===b.dataset.view)return;
    view=b.dataset.view;try{localStorage.setItem(viewKey,view)}catch{/* Preference is optional. */}
    updateView();render();
  });
  function render(){
    if(!loaded)return;
    const f=filters(),order=$("sort").value;
    const list=models.filter(m=>matchesModel(m,f,metadata,snapshot,tasks));
    const min=m=>Math.min(...profiles(m,f.kind,f.experimental).map(([,p])=>p.gb));
    const newer=(a,b)=>modelDate(b,metaFor(b,metadata)).localeCompare(modelDate(a,metaFor(a,metadata)));
    list.sort((a,b)=>order==="name"?a.name.localeCompare(b.name):order==="memory"?min(a)-min(b)||newer(a,b):newer(a,b)||a.name.localeCompare(b.name));
    const toolList=tools.filter(m=>toolMatches(m,f)).sort((a,b)=>a.name.localeCompare(b.name));
    const nodes=view==="list"?[...list.map(m=>makeCompact(m,f)),...toolList.map(m=>makeCompact(m,f,true))]:[...list.map(m=>makeCard(m,f)),...toolList.map(makeTool)];
    const focusedEntry=document.activeElement?.dataset?.entry;
    $("grid").replaceChildren(...(nodes.length?nodes:[el("p","empty",t("no"))]));
    if(focusedEntry&&!dialog.open)nodes.find(n=>n.dataset.entry===focusedEntry)?.focus({preventScroll:true});
    const cpuWarn=f.task==="video_out"&&f.kind==="ram"&&list.length===0;
    const smallImage=f.task==="image_out"&&f.kind==="unified"&&f.ram<=8&&list.length===0;
    $("filter-note").hidden=!cpuWarn&&!smallImage;
    $("filter-note").textContent=cpuWarn?t("cpuVideo"):smallImage?(lang==="ru"?"Для Mac с 8 ГБ доступны компактные варианты Stable Diffusion и Core ML на Hugging Face. Для Open WebUI включите экспериментальные конфигурации (SD 1.5 через ComfyUI). Проверьте также источник, формат и ОС.":"Compact Stable Diffusion and Core ML builds for 8 GB Macs are available on Hugging Face. For Open WebUI, include experimental configurations (SD 1.5 via ComfyUI). Also check source, format and OS."):"";
    $("count").textContent=lang==="ru"?("Модели: "+list.length+" из "+models.length+(toolList.length?" · Инструменты: "+toolList.length:"")):(list.length+" of "+models.length+" models"+(toolList.length?" · "+toolList.length+" tools":""));
    $("total").textContent=models.length;
    $("tool-count").textContent=tools.length;
    $("public-count").textContent=models.filter(browserReady).length;
    $("updated").textContent=snapshot.checked?t("publicAsOf")+": "+dateString(snapshot.checked):"";
  }
  async function fetchJSON(url){const response=await fetch(url);if(!response.ok)throw Error(url);return response.json()}
  async function refreshDownloads(){
    try{
      const releases=await fetchJSON("https://api.github.com/repos/danilfg/ai-models/releases?per_page=100");
      for(const release of releases){
        if(!release.draft&&typeof release.tag_name==="string"&&release.tag_name.startsWith("model-files-")&&release.body?.includes("<!-- FILE_INDEX\n"))readyTags.add(release.tag_name);
      }
      render();if(dialog.open)updateDetail();
    }catch{/* Bundled verified release indices are used if GitHub's API is unavailable. */}
  }
  async function refreshSnapshot(){try{const release=await fetchJSON("https://api.github.com/repos/danilfg/ai-models/releases/latest");const match=release.body?.match(/<!-- MODEL_STATUS\n([\s\S]*?)\n-->/);if(match){const fresh=JSON.parse(match[1]);if(fresh.checked>=snapshot.checked&&fresh.models){snapshot={...fresh,models:{...snapshot.models,...fresh.models}};render();if(dialog.open)updateDetail()}}}catch{/* Fresh, bundled snapshot stays available offline. */}}
  document.addEventListener("site:language",language);
  for(const id of ["search","task","memory-type","source","os","format","openwebui-only","experimental","sort"])$(id).addEventListener(id==="search"?"input":"change",render);
  $("custom").addEventListener("input",()=>{ram=Number($("custom").value)>0?Number($("custom").value):Infinity;memoryButtons();render()});
  $("reset").onclick=()=>{ram=Infinity;for(const id of ["task","source","os","format","search","custom"])$(id).value="";$("memory-type").value="any";$("openwebui-only").checked=false;$("experimental").checked=true;$("sort").value="newest";memoryButtons();render()};
  language();
  (async()=>{try{[models,tasks,tools,metadata,snapshot]=await Promise.all(["models.json","tasks.json","tools.json","catalog-meta.json","status.json"].map(fetchJSON));ingestDownloads(await fetchJSON("browser-downloads.json").catch(()=>({models:{}})));language();loaded=true;render();refreshSnapshot();refreshDownloads();fetchJSON("registry-download-config.json").then(c=>RegistryDownload.available(c)).then(base=>{registryBase=typeof window.showSaveFilePicker==="function"?base:null;render();if(dialog.open)updateDetail()}).catch(()=>{})}catch{$("grid").replaceChildren(el("p","empty",t("error")))}})();
}
