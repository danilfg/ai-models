"use strict";
(() => {
  const strings={
    en:{interfaceTitle:"Download Open WebUI",interfaceIntro:"Install the official Open WebUI Desktop application. Choose the installer for your operating system.",deviceTitle:"Choose your operating system",otherLinux:"Other Linux",officialRelease:"Official release",interfaceLicense:"Open WebUI license",chooseTitle:"Select a model in Open WebUI",guide1:"Install and open Desktop. Click Get Started and enable llama.cpp in Desktop Settings.",guide2:"Go to the catalog, choose a GGUF model marked Open WebUI, and download it.",guide3:"Import it with the model downloader, or place the downloaded GGUF files together in the folder shown in Desktop Settings → Models.",guide4:"Quit and reopen Open WebUI Desktop. Start a new chat and select your model.",browseModels:"Browse models",guideNote:"Only compatible GGUF models are imported automatically. Other models require their own runtime.",readme:"README & advanced setup",licenses:"Licenses",downloadTitle:"Download from GitHub",downloadIntro:"The model downloader saves verified weights from GitHub Registry. Choose your operating system and open the downloader.",downloaderTitle:"Download the model downloader",windowsArm:"On ARM64, Windows x64 emulation is required.",downloadStep1:"Extract the archive and open Model Downloader.",downloadStep2:"Search for the selected model by name.",downloadStep3:"Click Download model and wait for verification.",downloadImport:"Click Download & import into Open WebUI. Wait for verification, then restart Desktop and select your model.",unsigned:"These independent downloader builds are unsigned. The model weights are verified on download. No separate Python or ORAS installation is required.",downloadUnavailable:"A publicly verified GitHub package is not available for this model. Use Hugging Face instead.",compatible:"Compatible with Open WebUI via llama.cpp; your runtime version and hardware must support this model.",notCompatible:"This model requires its own runtime. Use the publisher's setup instructions; it cannot be automatically imported into Open WebUI.",published:"Latest verified GitHub package",hfDownload:"Download from Hugging Face",hfDescribe:"Description & setup on Hugging Face",githubDownload:"Download from GitHub",useWebUI:"Use in Open WebUI",selectFirst:"Choose a model from the catalog first.",hfFiles:"Download all files of the selected checkpoint together; follow the publisher's terms.",modelName:"Model ID",copy:"Copy model ID",copied:"Copied"},
    ru:{interfaceTitle:"Скачать Open WebUI",interfaceIntro:"Установите официальное приложение Open WebUI Desktop. Выберите установщик для вашей операционной системы.",deviceTitle:"Выберите операционную систему",otherLinux:"Другие Linux",officialRelease:"Официальный релиз",interfaceLicense:"Лицензия Open WebUI",chooseTitle:"Выберите модель в Open WebUI",guide1:"Установите и откройте Desktop. Нажмите Get Started и включите llama.cpp в настройках Desktop.",guide2:"Откройте каталог, найдите GGUF-модель с меткой Open WebUI и скачайте её.",guide3:"Импортируйте модель через загрузчик или положите все скачанные GGUF-файлы в папку из Desktop Settings → Models.",guide4:"Полностью перезапустите Open WebUI Desktop, откройте новый чат и выберите модель.",browseModels:"Выбрать модель",guideNote:"Автоматический импорт поддерживает совместимые GGUF. Для других моделей нужна своя среда запуска.",readme:"README и расширенная настройка",licenses:"Лицензии",downloadTitle:"Скачать с GitHub",downloadIntro:"Загрузчик моделей сохраняет проверенные веса из GitHub Registry. Выберите свою операционную систему и откройте загрузчик.",downloaderTitle:"Скачайте загрузчик моделей",windowsArm:"На ARM64 необходим режим эмуляции Windows x64.",downloadStep1:"Распакуйте архив и откройте Model Downloader.",downloadStep2:"Найдите выбранную модель по названию.",downloadStep3:"Нажмите Download model и дождитесь проверки.",downloadImport:"Нажмите Download & import into Open WebUI. Дождитесь проверки, перезапустите Desktop и выберите модель.",unsigned:"Независимые сборки загрузчика не подписаны издателем. Контрольные суммы весов проверяются при скачивании. Отдельно устанавливать Python или ORAS не нужно.",downloadUnavailable:"Публично проверенный пакет GitHub для этой модели недоступен. Используйте Hugging Face.",compatible:"Совместимо с Open WebUI через llama.cpp при поддержке архитектуры модели вашей версией среды и оборудованием.",notCompatible:"Для этой модели требуется собственная среда запуска. Используйте инструкцию автора; автоматический импорт в Open WebUI не поддерживается.",published:"Последний проверенный пакет GitHub",hfDownload:"Скачать с Hugging Face",hfDescribe:"Описание и запуск на Hugging Face",githubDownload:"Скачать с GitHub",useWebUI:"Использовать в Open WebUI",selectFirst:"Сначала выберите модель в каталоге.",hfFiles:"Скачайте все части выбранного чекпоинта вместе, соблюдая условия автора.",modelName:"ID модели",copy:"Скопировать ID модели",copied:"Скопировано"}
  };
  Object.assign(strings.en,{"offlineTitle": "Offline kit for Apple Silicon (test release)", "offlineDescription": "Independent companion package with the original signed Desktop DMG, local Python dependencies, llama.cpp, MiniLM and Whisper. Chat models are downloaded separately from our catalog.", "offlineSizeEstimate": "Estimated download: 0.8–1.6 GB. The published release reports the actual size; allow at least 8 GB of free storage during setup, excluding chat models.", "offlineRelease": "Check test release", "offlineBuild": "Build status", "offlinePending": "The download button appears after the tested artifact is published.", "offlineStep1": "Extract the archive and fully quit Desktop (Cmd+Q).", "offlineStep2": "In Terminal, type /bin/bash followed by a space, drag install-offline.sh into Terminal, and press Enter. Confirm the setup.", "offlineStep3": "Open Desktop, then choose a compatible model from this catalog and download it.", "offlineSignature": "The original app’s signature is unchanged; the independent setup script is not notarized. Do not disable macOS security. A clean GUI launch still needs testing on a user’s Mac.", "settingsTitle": "Before the first launch of the official installer", "settingsWarning": "The official Desktop installer needs internet for Python and Open WebUI itself. It may also download MiniLM from Hugging Face before the chat opens, and slow connections can abort startup.", "settings1": "Open Desktop Settings using the gear in the lower-left corner, before clicking Get Started or restarting after an error.", "settings2": "Go to General → Advanced → Environment variables. Add the following key/value pairs.", "key": "Key", "value": "Value", "settings3": "In Settings → Open WebUI, turn off Auto Update. Restart Desktop.", "settingsCaveat": "These settings prevent model-download attempts, not the initial installation of Python/backend or llama.cpp. Without cached embedding and speech models, document and speech features may be unavailable. The offline kit prepares them separately. Remove the offline variables when you want to download missing components from their original source.", "knownIssue": "Known first-start error", "offlineDocs": "Official offline documentation", "offlineDownload": "Download offline kit", "offlineAvailable": "Test archive published. GUI launch on your Mac still needs validation."});
  Object.assign(strings.ru,{"offlineTitle": "Офлайн-комплект для Apple Silicon (тестовый релиз)", "offlineDescription": "Независимый комплект с оригинальным подписанным DMG, локальными зависимостями Python, llama.cpp, MiniLM и Whisper. Чат-модели скачиваются отдельно из нашего каталога.", "offlineSizeEstimate": "Ориентировочный размер: 0,8–1,6 ГБ. Фактический размер указывается в релизе; для установки оставьте минимум 8 ГБ свободного места без учёта чат-моделей.", "offlineRelease": "Проверить тестовый релиз", "offlineBuild": "Статус сборки", "offlinePending": "Кнопка скачивания появится после публикации проверенного архива.", "offlineStep1": "Распакуйте архив и полностью закройте Desktop (Cmd+Q).", "offlineStep2": "В Терминале напишите /bin/bash с пробелом, перетащите install-offline.sh в окно и нажмите Enter. Подтвердите установку.", "offlineStep3": "Откройте Desktop, выберите совместимую модель в нашем каталоге и скачайте её.", "offlineSignature": "Оригинальная подпись приложения сохранена; независимый скрипт установки не нотарифицирован. Не отключайте защиту macOS. Запуск GUI на компьютере пользователя ещё нужно проверить.", "settingsTitle": "Перед первым запуском официального установщика", "settingsWarning": "Официальному Desktop нужен интернет для установки Python и Open WebUI. До открытия чата он может также скачивать MiniLM с Hugging Face; при медленной связи запуск может прерваться.", "settings1": "Откройте настройки Desktop кнопкой внизу слева до нажатия Get Started или повторного запуска после ошибки.", "settings2": "Откройте General → Advanced → Environment variables. Добавьте указанные пары ключ/значение.", "key": "Ключ", "value": "Значение", "settings3": "В Settings → Open WebUI выключите Auto Update. Перезапустите Desktop.", "settingsCaveat": "Настройки запрещают попытки загрузки моделей, но не устанавливают Python, backend или llama.cpp. Без локальных вспомогательных моделей функции документов и речи могут быть недоступны. Офлайн-комплект готовит их отдельно. Удалите переменные офлайн-режима, если хотите скачать недостающие компоненты у автора.", "knownIssue": "Известная ошибка первого запуска", "offlineDocs": "Официальная инструкция для офлайн-режима", "offlineDownload": "Скачать офлайн-комплект", "offlineAvailable": "Тестовый архив опубликован. Запуск GUI на вашем Mac ещё нужно проверить."});
  let offlineAsset=null;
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
    if(page==="interface"&&offlineAsset){
      const button=$("offline-download");
      button.hidden=false;button.href=offlineAsset.browser_download_url;
      button.textContent=t("offlineDownload")+" · "+new Intl.NumberFormat(Site.lang(),{maximumFractionDigits:2}).format(offlineAsset.size/1e9)+" GB";
      $("offline-availability").textContent=t("offlineAvailable");
    }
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
  if(page==="interface")get("https://api.github.com/repos/danilfg/ai-models/releases/tags/openwebui-offline-v0.1.0").then(release=>{
    if(!release.draft){offlineAsset=release.assets?.find(a=>a.name==="open-webui-offline-v0.1.0-macos-arm64.tar.gz"&&a.state==="uploaded"&&a.size>0)||null;render()}
  }).catch(()=>{});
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
