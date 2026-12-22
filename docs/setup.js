"use strict";
(() => {
  const strings={
    en:{interfaceTitle:"Download Open WebUI",interfaceIntro:"Install the official Open WebUI Desktop application. Choose the installer for your operating system.",deviceTitle:"Choose your operating system",otherLinux:"Other Linux",officialRelease:"Official release",interfaceLicense:"Open WebUI license",chooseTitle:"Select a model in Open WebUI",guide1:"Install and open Desktop. Click Get Started and enable llama.cpp in Desktop Settings.",guide2:"Go to the catalog, choose a GGUF model marked Open WebUI, and download it.",guide3:"Import it with the model downloader, or place the downloaded GGUF files together in the folder shown in Desktop Settings → Models.",guide4:"Quit and reopen Open WebUI Desktop. Start a new chat and select your model.",browseModels:"Browse models",guideNote:"Only compatible GGUF models are imported automatically. Other models require their own runtime.",readme:"README & advanced setup",licenses:"Licenses",downloadTitle:"Download from GitHub",downloadIntro:"The model downloader saves verified weights from GitHub Registry. Choose your operating system and open the downloader.",downloaderTitle:"Download the model downloader",windowsArm:"On ARM64, Windows x64 emulation is required.",downloadStep1:"Extract the archive and open Model Downloader.",downloadStep2:"Search for the selected model by name.",downloadStep3:"Click Download model and wait for verification.",downloadImport:"Click Download & import into Open WebUI. Wait for verification, then restart Desktop and select your model.",unsigned:"These independent downloader builds are unsigned. The model weights are verified on download. No separate Python or ORAS installation is required.",downloadUnavailable:"A publicly verified GitHub package is not available for this model. Use Hugging Face instead.",compatible:"Compatible with Open WebUI via llama.cpp; your runtime version and hardware must support this model.",notCompatible:"This model requires its own runtime. Use the publisher's setup instructions; it cannot be automatically imported into Open WebUI.",published:"Latest verified GitHub package",hfDownload:"Download from Hugging Face",hfDescribe:"Description & setup on Hugging Face",githubDownload:"Download from GitHub",useWebUI:"Use in Open WebUI",selectFirst:"Choose a model from the catalog first.",hfFiles:"Download all files of the selected checkpoint together; follow the publisher's terms.",modelName:"Model ID",copy:"Copy model ID",copied:"Copied"},
    ru:{interfaceTitle:"Скачать Open WebUI",interfaceIntro:"Установите официальное приложение Open WebUI Desktop. Выберите установщик для вашей операционной системы.",deviceTitle:"Выберите операционную систему",otherLinux:"Другие Linux",officialRelease:"Официальный релиз",interfaceLicense:"Лицензия Open WebUI",chooseTitle:"Выберите модель в Open WebUI",guide1:"Установите и откройте Desktop. Нажмите Get Started и включите llama.cpp в настройках Desktop.",guide2:"Откройте каталог, найдите GGUF-модель с меткой Open WebUI и скачайте её.",guide3:"Импортируйте модель через загрузчик или положите все скачанные GGUF-файлы в папку из Desktop Settings → Models.",guide4:"Полностью перезапустите Open WebUI Desktop, откройте новый чат и выберите модель.",browseModels:"Выбрать модель",guideNote:"Автоматический импорт поддерживает совместимые GGUF. Для других моделей нужна своя среда запуска.",readme:"README и расширенная настройка",licenses:"Лицензии",downloadTitle:"Скачать с GitHub",downloadIntro:"Загрузчик моделей сохраняет проверенные веса из GitHub Registry. Выберите свою операционную систему и откройте загрузчик.",downloaderTitle:"Скачайте загрузчик моделей",windowsArm:"На ARM64 необходим режим эмуляции Windows x64.",downloadStep1:"Распакуйте архив и откройте Model Downloader.",downloadStep2:"Найдите выбранную модель по названию.",downloadStep3:"Нажмите Download model и дождитесь проверки.",downloadImport:"Нажмите Download & import into Open WebUI. Дождитесь проверки, перезапустите Desktop и выберите модель.",unsigned:"Независимые сборки загрузчика не подписаны издателем. Контрольные суммы весов проверяются при скачивании. Отдельно устанавливать Python или ORAS не нужно.",downloadUnavailable:"Публично проверенный пакет GitHub для этой модели недоступен. Используйте Hugging Face.",compatible:"Совместимо с Open WebUI через llama.cpp при поддержке архитектуры модели вашей версией среды и оборудованием.",notCompatible:"Для этой модели требуется собственная среда запуска. Используйте инструкцию автора; автоматический импорт в Open WebUI не поддерживается.",published:"Последний проверенный пакет GitHub",hfDownload:"Скачать с Hugging Face",hfDescribe:"Описание и запуск на Hugging Face",githubDownload:"Скачать с GitHub",useWebUI:"Использовать в Open WebUI",selectFirst:"Сначала выберите модель в каталоге.",hfFiles:"Скачайте все части выбранного чекпоинта вместе, соблюдая условия автора.",modelName:"ID модели",copy:"Скопировать ID модели",copied:"Скопировано"}
  };
  const id=new URLSearchParams(location.search).get("model"),page=document.body.dataset.page;
  let m=null,meta={},record={},verified=false,loaded=false;
  const $=id=>document.getElementById(id);
  const t=k=>strings[Site.lang()][k]||k;
  function link(label,path,external=false,primary=false){const a=document.createElement("a");a.textContent=label;a.href=external?path:Site.local(path);a.className="small-button"+(primary?" primary":"");if(external){a.target="_blank";a.rel="noopener noreferrer"}return a}
  const href=()=> "https://huggingface.co/"+m.source;
  const enc=p=>p.split("/").map(encodeURIComponent).join("/");
  function hfUrl(){if(meta.hfCompleteSelection&&meta.hfFiles?.length===1)return href()+"/resolve/main/"+enc(meta.hfFiles[0])+"?download=true";if(meta.hfCompleteSelection&&meta.hfFiles?.length>1){const parents=meta.hfFiles.map(f=>f.includes("/")?f.slice(0,f.lastIndexOf("/")):"");if(parents[0]&&parents.every(p=>p===parents[0]))return href()+"/tree/main/"+enc(parents[0])}return href()+"/tree/main"}
  function render(){
    document.querySelectorAll("[data-i]").forEach(n=>n.textContent=t(n.dataset.i));
    Site.apply();
    document.title="AI Models Hub — "+t(page==="download"?"downloadTitle":"interfaceTitle");
    if(!loaded)return;
    const compatible=!!(m&&m.format==="GGUF"&&m.runtime.startsWith("llama.cpp")&&(verified||meta.hfCompleteSelection));
    if(page==="interface"){
      const actions=$("guide-actions");actions.replaceChildren(link(t("browseModels"),"./#catalog",false,true));
      $("model-context").hidden=!m;
      $("openwebui-guide").hidden=!!m&&!compatible;
      $("guide-note").hidden=!!m&&!compatible;
      if(m){
        $("model-name").textContent=m.name;
        $("model-mode").textContent=t(compatible?"compatible":"notCompatible");
      }
    }else{
      $("model-context").hidden=!m;
      $("download").hidden=!m||!verified;
      $("download-unavailable").hidden=!!m&&verified;
      if(!m){$("download-unavailable").querySelector("p").textContent=t("selectFirst");$("unavailable-actions").replaceChildren(link(t("browseModels"),"./#catalog",false,true));return}
      $("model-name").textContent=m.name;
      $("model-mode").textContent=t(compatible?"compatible":"notCompatible");
      $("model-id").textContent=t("modelName")+": "+m.id;
      const actions=$("model-actions");
      const copy=document.createElement("button");copy.type="button";copy.className="small-button";copy.textContent=t("copy");copy.onclick=async()=>{try{await navigator.clipboard.writeText(m.id);copy.textContent=t("copied")}catch{prompt(t("copy"),m.id)}};
      actions.replaceChildren(copy,link(t("hfDownload"),hfUrl(),true));
      if(compatible)actions.append(link(t("useWebUI"),"openwebui.html?model="+encodeURIComponent(m.id)+"#choose-model"));
      $("download-step3").textContent=t(compatible?"downloadImport":"downloadStep3");
      $("unavailable-actions").replaceChildren(link(t("hfDownload"),hfUrl(),true,true),link(t("browseModels"),"./#catalog"));
    }
  }
  function setRecord(status){record=status.models?.[id]||{};verified=!!(m.mirror&&record.public===true&&typeof record.ref==="string"&&record.ref.includes("@sha256:"))}
  async function get(url){const r=await fetch(url);if(!r.ok)throw Error(url);return r.json()}
  document.addEventListener("site:language",render);
  render();
  if(id)Promise.all([get("models.json"),get("catalog-meta.json"),get("status.json")]).then(([models,metadata,status])=>{
    m=models.find(x=>x.id===id)||null;
    if(m){meta=metadata.models?.[id]||{};if(meta.source!==m.source)meta={};setRecord(status)}
    loaded=true;render();
    if(m)get("https://api.github.com/repos/danilfg/ai-models/releases/latest").then(release=>{
      const match=release.body?.match(/<!-- MODEL_STATUS\n([\s\S]*?)\n-->/);
      if(match){const fresh=JSON.parse(match[1]);if(fresh.checked>=status.checked&&fresh.models?.[id]){setRecord(fresh);render()}}
    }).catch(()=>{});

  }).catch(()=>{loaded=true;render()});
  else{loaded=true;render()}
})();
