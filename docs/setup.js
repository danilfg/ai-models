"use strict";
(() => {
  const strings={
    en:{interfaceTitle:"Download Open WebUI",interfaceIntro:"Install the official Open WebUI Desktop application. Choose the installer for your operating system.",deviceTitle:"Choose your operating system",otherLinux:"Other Linux",officialRelease:"Official release",interfaceLicense:"Open WebUI license",chooseTitle:"Select a model in Open WebUI",guide1:"Install and open Desktop. Click Get Started and enable llama.cpp in Desktop Settings.",guide2:"Go to the catalog, choose a GGUF model marked Open WebUI, and download it.",guide4:"Quit and reopen Open WebUI Desktop. Start a new chat and select your model.",browseModels:"Browse models",guideNote:"GGUF chat models use llama.cpp. Media generation requires a local service.",readme:"README & advanced setup",licenses:"Licenses",downloadTitle:"Download from GitHub",windowsArm:"On ARM64, Windows x64 emulation is required.",downloadImport:"Click Download & import into Open WebUI. Wait for verification, then restart Desktop and select your model.",downloadUnavailable:"A publicly verified GitHub package is not available for this model. Use Hugging Face instead.",compatible:"Compatible with Open WebUI via llama.cpp; your runtime version and hardware must support this model.",notCompatible:"This model requires its own runtime. Use the publisher's setup instructions; it cannot be automatically imported into Open WebUI.",published:"Latest verified GitHub package",hfDownload:"Download from Hugging Face",hfDescribe:"Description & setup on Hugging Face",githubDownload:"Download from GitHub",useWebUI:"Use in Open WebUI",selectFirst:"Choose a model from the catalog first.",hfFiles:"Download all files of the selected checkpoint together; follow the publisher's terms.",modelName:"Model ID",copy:"Copy model ID",copied:"Copied"},
    ru:{interfaceTitle:"Скачать Open WebUI",interfaceIntro:"Установите официальное приложение Open WebUI Desktop. Выберите установщик для вашей операционной системы.",deviceTitle:"Выберите операционную систему",otherLinux:"Другие Linux",officialRelease:"Официальный релиз",interfaceLicense:"Лицензия Open WebUI",chooseTitle:"Выберите модель в Open WebUI",guide1:"Установите и откройте Desktop. Нажмите Get Started и включите llama.cpp в настройках Desktop.",guide2:"Откройте каталог, найдите GGUF-модель с меткой Open WebUI и скачайте её.",guide4:"Полностью перезапустите Open WebUI Desktop, откройте новый чат и выберите модель.",browseModels:"Выбрать модель",guideNote:"Автоматический импорт поддерживает совместимые GGUF. Для других моделей нужна своя среда запуска.",readme:"README и расширенная настройка",licenses:"Лицензии",downloadTitle:"Скачать с GitHub",windowsArm:"На ARM64 необходим режим эмуляции Windows x64.",downloadImport:"Нажмите Download & import into Open WebUI. Дождитесь проверки, перезапустите Desktop и выберите модель.",downloadUnavailable:"Публично проверенный пакет GitHub для этой модели недоступен. Используйте Hugging Face.",compatible:"Совместимо с Open WebUI через llama.cpp при поддержке архитектуры модели вашей версией среды и оборудованием.",notCompatible:"Для этой модели требуется собственная среда запуска. Используйте инструкцию автора; автоматический импорт в Open WebUI не поддерживается.",published:"Последний проверенный пакет GitHub",hfDownload:"Скачать с Hugging Face",hfDescribe:"Описание и запуск на Hugging Face",githubDownload:"Скачать с GitHub",useWebUI:"Использовать в Open WebUI",selectFirst:"Сначала выберите модель в каталоге.",hfFiles:"Скачайте все части выбранного чекпоинта вместе, соблюдая условия автора.",modelName:"ID модели",copy:"Скопировать ID модели",copied:"Скопировано"}
  };
  Object.assign(strings.en,{"offlineTitle": "Offline kit for Apple Silicon (test release)", "offlineDescription": "Independent companion package with the original signed Desktop DMG, local Python dependencies, llama.cpp, MiniLM and Whisper. Chat models are downloaded separately from our catalog.", "offlineSizeEstimate": "Estimated download: 0.8–1.6 GB. The published release reports the actual size; allow at least 8 GB of free storage during setup, excluding chat models.", "offlineRelease": "Check test release", "offlineBuild": "Build status", "offlinePending": "The download button appears after the tested artifact is published.", "offlineStep1": "Extract the archive and fully quit Desktop (Cmd+Q).", "offlineStep2": "In Terminal, type /bin/bash followed by a space, drag install-offline.sh into Terminal, and press Enter. Confirm the setup.", "offlineStep3": "Open Desktop, then choose a compatible model from this catalog and download it.", "offlineSignature": "The original app’s signature is unchanged; the independent setup script is not notarized. Do not disable macOS security. A clean GUI launch still needs testing on a user’s Mac.", "settingsTitle": "Before the first launch of the official installer", "settingsWarning": "The official Desktop installer needs internet for Python and Open WebUI itself. It may also download MiniLM from Hugging Face before the chat opens, and slow connections can abort startup.", "settings1": "Open Desktop Settings using the gear in the lower-left corner, before clicking Get Started or restarting after an error.", "settings2": "Go to General → Advanced → Environment variables. Add the following key/value pairs.", "key": "Key", "value": "Value", "settings3": "In Settings → Open WebUI, turn off Auto Update. Restart Desktop.", "settingsCaveat": "These settings prevent model-download attempts, not the initial installation of Python/backend or llama.cpp. Without cached embedding and speech models, document and speech features may be unavailable. The offline kit prepares them separately. Remove the offline variables when you want to download missing components from their original source.", "knownIssue": "Known first-start error", "offlineDocs": "Official offline documentation", "offlineDownload": "Download offline kit", "offlineAvailable": "Test archive published. GUI launch on your Mac still needs validation."});
  Object.assign(strings.ru,{"offlineTitle": "Офлайн-комплект для Apple Silicon (тестовый релиз)", "offlineDescription": "Независимый комплект с оригинальным подписанным DMG, локальными зависимостями Python, llama.cpp, MiniLM и Whisper. Чат-модели скачиваются отдельно из нашего каталога.", "offlineSizeEstimate": "Ориентировочный размер: 0,8–1,6 ГБ. Фактический размер указывается в релизе; для установки оставьте минимум 8 ГБ свободного места без учёта чат-моделей.", "offlineRelease": "Проверить тестовый релиз", "offlineBuild": "Статус сборки", "offlinePending": "Кнопка скачивания появится после публикации проверенного архива.", "offlineStep1": "Распакуйте архив и полностью закройте Desktop (Cmd+Q).", "offlineStep2": "В Терминале напишите /bin/bash с пробелом, перетащите install-offline.sh в окно и нажмите Enter. Подтвердите установку.", "offlineStep3": "Откройте Desktop, выберите совместимую модель в нашем каталоге и скачайте её.", "offlineSignature": "Оригинальная подпись приложения сохранена; независимый скрипт установки не нотарифицирован. Не отключайте защиту macOS. Запуск GUI на компьютере пользователя ещё нужно проверить.", "settingsTitle": "Перед первым запуском официального установщика", "settingsWarning": "Официальному Desktop нужен интернет для установки Python и Open WebUI. До открытия чата он может также скачивать MiniLM с Hugging Face; при медленной связи запуск может прерваться.", "settings1": "Откройте настройки Desktop кнопкой внизу слева до нажатия Get Started или повторного запуска после ошибки.", "settings2": "Откройте General → Advanced → Environment variables. Добавьте указанные пары ключ/значение.", "key": "Ключ", "value": "Значение", "settings3": "В Settings → Open WebUI выключите Auto Update. Перезапустите Desktop.", "settingsCaveat": "Настройки запрещают попытки загрузки моделей, но не устанавливают Python, backend или llama.cpp. Без локальных вспомогательных моделей функции документов и речи могут быть недоступны. Офлайн-комплект готовит их отдельно. Удалите переменные офлайн-режима, если хотите скачать недостающие компоненты у автора.", "knownIssue": "Известная ошибка первого запуска", "offlineDocs": "Официальная инструкция для офлайн-режима", "offlineDownload": "Скачать офлайн-комплект", "offlineAvailable": "Тестовый архив опубликован. Запуск GUI на вашем Mac ещё нужно проверить."});
  Object.assign(strings.en,{"directIntro": "Download the actual model files from this repository. No installer or separate download application.", "directFiles": "Model files", "directChecking": "Checking direct downloads…", "directPending": "The public registry has this model, but its browser-download release has not been published yet.", "directApi": "GitHub could not be checked. Open the release to check whether files are published.", "directReady": "Verified original model files. Download every required file or part.", "directRelease": "Download from GitHub", "directBuild": "Check file publication", "directInventory": "Original model files (release is being prepared)", "directPart": "Part", "directDownload": "Download", "assembleTitle": "Assemble downloaded files", "assembleInfo": "If the model has parts or subfolders, download all its files above, then select the folder containing them. Chrome or Edge can check the hashes and restore the original model directory locally. Your files never leave your computer.", "assembleButton": "Assemble downloaded files", "assembleFallback": "For browsers without folder access, see the README for manually joining large file parts.", "assembleWorking": "Checking and writing", "assembleDone": "Verified model folder created: ", "assembleError": "Assembly stopped: ", "indexHelp": "If GitHub's API is unavailable, download download-index.json from the release and open it here.", "guide3": "Put the downloaded model files in a single model folder inside Desktop Settings → Models. If the files are split, assemble them on the download page first.", "compatible": "Compatible with Open WebUI through the indicated runtime; see the setup guide. Hardware and runtime versions must support the model.", "mediaMode": "Compatible through a separate local media runtime or API. This is not a direct GGUF import.", "notCompatible": "This model requires its own runtime; direct Open WebUI integration is not configured.", "directSmall": "GitHub download", "directVersion": "Registry version", "directFolder": "Model folder", "mediaGuide": "Configure photo, video and audio in chat", "mediaGuideText": "Open WebUI uses a local ComfyUI or OpenAI-style image/video server, an audio engine, or an OpenAPI tool server. See the supported model-specific options; install the required runtime separately.", "offlineStep3": "Open Desktop, then choose a compatible model from this catalog and download the files."});
  Object.assign(strings.ru,{"directIntro": "Скачивайте файлы самой модели из этого репозитория. Установщик или отдельный загрузчик не нужны.", "directFiles": "Файлы модели", "directChecking": "Проверяем прямую загрузку…", "directPending": "Модель есть в публичном реестре, но релиз для скачивания в браузере ещё не опубликован.", "directApi": "Не удалось проверить GitHub. Откройте релиз, чтобы проверить наличие файлов.", "directReady": "Проверенные оригинальные файлы модели. Скачайте все необходимые файлы или части.", "directRelease": "Скачать с GitHub", "directBuild": "Статус публикации файлов", "directInventory": "Исходные файлы модели (релиз готовится)", "directPart": "Часть", "directDownload": "Скачать", "assembleTitle": "Собрать скачанные файлы", "assembleInfo": "Если модель разделена на части или папки, скачайте все указанные файлы. Затем выберите папку с загрузками. Chrome или Edge проверят контрольные суммы и восстановят исходную папку модели на вашем компьютере. Файлы никуда не отправляются.", "assembleButton": "Собрать скачанные файлы", "assembleFallback": "Если браузер не поддерживает доступ к папкам, инструкция по объединению частей есть в README.", "assembleWorking": "Проверяем и сохраняем", "assembleDone": "Папка модели проверена и готова: ", "assembleError": "Сборка остановлена: ", "indexHelp": "Если API GitHub недоступен, скачайте download-index.json из релиза и откройте его здесь.", "guide3": "Поместите скачанные файлы в одну папку модели внутри Desktop Settings → Models. Если файлы разделены на части, сначала соберите их на странице скачивания.", "compatible": "Совместимо с Open WebUI через указанную среду запуска. Учитывайте архитектуру и оборудование.", "mediaMode": "Совместимо через отдельную локальную мультимедийную среду или API. Не является прямым импортом GGUF.", "notCompatible": "Модель требует собственной среды запуска; интеграция с Open WebUI не настроена.", "directSmall": "Файл с GitHub", "directVersion": "Версия в реестре", "directFolder": "Папка модели", "mediaGuide": "Настроить фото, видео и аудио в чате", "mediaGuideText": "Open WebUI использует локальный ComfyUI или сервер фото/видео OpenAI-style, аудиосреду либо OpenAPI-сервер инструментов. Для конкретной модели потребуется отдельная среда запуска.", "offlineStep3": "Откройте Desktop, выберите совместимую модель в нашем каталоге и скачайте её файлы."});
  Object.assign(strings.en,{releaseFiles:"All release files",guideNote:"GGUF chat models use llama.cpp. Media generation requires a local service."});
  Object.assign(strings.ru,{releaseFiles:"Все файлы релиза",guideNote:"GGUF-модели чата используют llama.cpp. Для генерации медиа необходим локальный сервер."});
  Object.assign(strings.en,{"mediaTitle": "Create images, video and audio in chat", "mediaIntro": "Open WebUI is the chat interface. A local media server generates the actual files; GGUF chat weights alone cannot do this.", "mediaImages": "Images", "mediaImagesInfo": "Connect our local Image API for supported Diffusers weights, or ComfyUI. Choose the image function and describe the picture.", "mediaVideo": "Video", "mediaVideoInfo": "Connect ComfyUI with a matching video workflow. The installed Open WebUI backend must support video generation.", "mediaAudio": "Audio and music", "mediaAudioInfo": "Speech uses a TTS service; music and sound generation can use OpenAPI tools enabled in a chat.", "mediaCaveat": "Documented integration paths, not tested one-click bundles. ComfyUI may need different checkpoint packaging. Install the runtime and dependencies separately.", "mediaDetails": "Setup instructions", "mediaMode": "Open WebUI via local service — setup required: ", "mediaUpstream": "Runtime / model guide", "image-api": "Run our local Image API on the downloaded Diffusers checkpoint. In Admin Settings → Images, choose OpenAI and point the image base URL to http://127.0.0.1:7865/v1. See setup instructions.", "comfy-image": "Connect ComfyUI (127.0.0.1:8188) in Images settings and load the matching API workflow. The workflow may require repackaged weights.", "comfy-video": "Connect ComfyUI (127.0.0.1:8188) in video settings with a matching API workflow. The workflow may require repackaged weights.", "tts": "Connect the local OpenAI-compatible speech server in Audio settings. Follow the runtime guide to prepare its model files.", "audio-tool": "Run our local audio API on the complete model folder. Add http://127.0.0.1:7865 as an OpenAPI tool server and enable it in chat.", "music-tool": "Run the ACE-Step local API server. Add its OpenAPI endpoint in Open WebUI, enable music generation and result-query tools in chat. A tool-capable chat model is required."});
  Object.assign(strings.ru,{"mediaTitle": "Создание фото, видео и аудио в чате", "mediaIntro": "Open WebUI — интерфейс чата. Файлы создаёт локальный сервер модели; GGUF для чата сам по себе этого не делает.", "mediaImages": "Изображения", "mediaImagesInfo": "Подключите наш локальный Image API для поддерживаемых весов Diffusers или ComfyUI. В чате выберите создание изображения и опишите картинку.", "mediaVideo": "Видео", "mediaVideoInfo": "Подключите ComfyUI с подходящим workflow. Версия Open WebUI должна поддерживать генерацию видео.", "mediaAudio": "Аудио и музыка", "mediaAudioInfo": "Для речи — локальный TTS-сервис; для музыки и звуков — инструменты OpenAPI, включаемые в чате.", "mediaCaveat": "Документированные способы интеграции, не протестированные сборки в один клик. ComfyUI может требовать другие форматы весов. Среду и зависимости нужно установить отдельно.", "mediaDetails": "Инструкция по настройке", "mediaMode": "Open WebUI через локальный сервер — нужна настройка: ", "mediaUpstream": "Инструкция среды / модели", "image-api": "Запустите наш Image API со скачанной папкой Diffusers. В Admin Settings → Images выберите OpenAI и адрес http://127.0.0.1:7865/v1. См. инструкцию.", "comfy-image": "Подключите ComfyUI (127.0.0.1:8188) в настройках изображений и загрузите подходящий API workflow. Могут понадобиться веса другой упаковки.", "comfy-video": "Подключите ComfyUI (127.0.0.1:8188) в настройках видео с подходящим API workflow. Могут понадобиться веса другой упаковки.", "tts": "Подключите локальный OpenAI-совместимый сервер синтеза речи в настройках Audio. Подготовьте веса по инструкции сервера.", "audio-tool": "Запустите наш локальный аудиосервер с полной папкой модели. Добавьте http://127.0.0.1:7865 как сервер OpenAPI и включите инструмент в чате.", "music-tool": "Запустите локальный API ACE-Step. Добавьте его OpenAPI в Open WebUI, включите создание музыки и получение результата в чате. Нужна чат-модель с поддержкой инструментов."});
  Object.assign(strings.en,{
    directIntro:"Download the model here, then follow the instructions for its runtime. No Registry commands or separate downloader required for published files.",
    directFiles:"1. Download the model from GitHub",directChecking:"Checking whether the browser download is ready…",
    directPending:"Not ready for browser download yet. This model is stored in the Registry, but its downloadable release is still being prepared. There is nothing to download from GitHub on this page yet.",
    directApi:"Could not check the download with GitHub. Try again or use Hugging Face.",
    directReady:"Ready to download from GitHub.",
    directRelease:"Download model",releaseFiles:"View release files",retry:"Check again",readyZip:"Download model (ZIP)",readySingle:"Download model file",readyParts:"Start all downloads",
    partsHelp:"Use Chrome or Edge on a computer. Allow multiple downloads if the browser asks. Wait for every file to finish, then use step 2. If a download is blocked or interrupted, open the individual file list and download the missing file. The page cannot see your browser's download completion.",
    zipHelp:"Download the ZIP and extract it into a new folder named after the model. Keep the original file names and subfolders.",
    singleHelp:"Save the file in Downloads. Do not rename it.",
    manualFiles:"Download files individually",starting:"Requested downloads",requested:"Download requests sent. Check your browser's Downloads list; download any missing files from the list below.",
    advancedDownload:"Advanced: registry and release details",registryExplanation:"Registry is a storage service for command-line clients, not a browser download page. The links above download ordinary GitHub Release assets.",
    assembleTitle:"2. Assemble downloaded files",assembleInfo:"When all downloads are complete, click below. Choose the folder containing the downloaded files, then a different destination folder. Chrome or Edge will verify and restore the original model folder locally. Allow enough disk space for a second copy.",
    finishTitle:"Next: open the model",finishGGUF:"Open Open WebUI Desktop. In Desktop Settings → Models, put the GGUF file(s) together in a model folder, then restart Desktop and select the model in a new chat.",
    finishMedia:"This is a media model, not a chat GGUF. Do not put its files into the llama.cpp Models folder. Start its local media runtime with the complete model folder, then connect it in Open WebUI. Setup is separate; not a one-click install.",
    finishOther:"The downloaded model is ready for its own runtime; follow the publisher’s setup instructions.",
    mediaMode:"Works with Open WebUI through a separate local service (not direct import): ",
    directInventory:"Original registry files (not browser downloads yet)"
  });
  Object.assign(strings.ru,{
    directIntro:"Скачайте модель здесь, затем следуйте инструкции для её среды запуска. Для опубликованных файлов не нужен терминал или отдельный загрузчик.",
    directFiles:"1. Скачать модель с GitHub",directChecking:"Проверяем, готова ли загрузка через браузер…",
    directPending:"Пока нельзя скачать через браузер. Модель уже хранится в Registry, но готовый релиз файлов ещё публикуется. Кнопки скачивания с GitHub появятся после публикации.",
    directApi:"Не удалось проверить загрузку на GitHub. Повторите проверку или используйте Hugging Face.",
    directReady:"Модель готова к скачиванию с GitHub.",
    directRelease:"Скачать модель",releaseFiles:"Файлы релиза",retry:"Проверить ещё раз",readyZip:"Скачать модель (ZIP)",readySingle:"Скачать файл модели",readyParts:"Начать скачивание всех файлов",
    partsHelp:"Откройте страницу в Chrome или Edge на компьютере. Если браузер попросит, разрешите несколько загрузок. Дождитесь окончания всех загрузок и перейдите к шагу 2. Пропущенные или прерванные загрузки можно повторить через список отдельных файлов. Страница не видит, когда браузер завершил скачивание.",
    zipHelp:"Скачайте ZIP и распакуйте в новую папку с названием модели. Сохраните исходные имена файлов и вложенные папки.",
    singleHelp:"Сохраните файл в папку загрузок. Не переименовывайте его.",
    manualFiles:"Скачать файлы по отдельности",starting:"Запрошены загрузки",requested:"Запросы на скачивание отправлены. Проверьте раздел загрузок браузера; недостающие файлы скачайте из списка ниже.",
    advancedDownload:"Дополнительно: Registry и сведения о релизе",registryExplanation:"Registry — хранилище для специальных клиентов, а не страница обычной загрузки. Кнопки выше скачивают файлы из GitHub Releases.",
    assembleTitle:"2. Собрать скачанные файлы",assembleInfo:"Когда все загрузки завершатся, нажмите кнопку ниже. Выберите папку со скачанными файлами, затем другую папку для сохранения. Chrome или Edge проверят файлы и восстановят исходную папку модели на вашем компьютере. Оставьте место для второй копии.",
    finishTitle:"Далее: открыть модель",finishGGUF:"Откройте Open WebUI Desktop. В Desktop Settings → Models поместите GGUF-файлы в одну папку модели. Перезапустите Desktop, затем в новом чате выберите модель.",
    finishMedia:"Это мультимедийная модель, а не GGUF для чата. Не помещайте её в папку моделей llama.cpp. Запустите подходящий локальный сервер с полной папкой модели и подключите его к Open WebUI. Среда устанавливается отдельно; запуск в один клик пока не реализован.",
    finishOther:"Скачанная модель требует собственной среды запуска. Следуйте инструкции автора.",
    mediaMode:"Работает с Open WebUI через отдельный локальный сервер (не прямой импорт): ",
    directInventory:"Исходные файлы в Registry (ещё не доступны для загрузки через браузер)"
  });
  Object.assign(strings.en,{registryVerified:"Verified registry",registrySave:"Download model",registryCancel:"Cancel",registryHint:"One file, written directly to disk and verified. Keep this tab open. A ZIP includes the original model and its license; extract it before importing.",registryPreparing:"Checking the registry model…",registryBrowser:"One-file registry downloads require desktop Chrome or Edge. Use the existing downloads below in other browsers.",registryFallback:"Direct registry download is not available yet. Use the existing downloads below.",registryError:"Registry download failed. Try again or use the fallback below: ",registryDone:"Download complete. Checksums verified.",registryCanceled:"Download canceled.",registryChoose:"Choose where to save the model…",registryFallbackLabel:"Other download options",registryRevision:"Registry revision",registryReady:"Download the verified model directly from GitHub Registry."});
  Object.assign(strings.ru,{registryVerified:"Проверенный Registry",registrySave:"Скачать модель",registryCancel:"Отменить",registryHint:"Один файл сохраняется сразу на диск с проверкой целостности. Не закрывайте вкладку. ZIP включает исходные файлы и лицензию; распакуйте его перед подключением.",registryPreparing:"Проверяем модель в Registry…",registryBrowser:"Для скачивания одним файлом из Registry потребуется Chrome или Edge на компьютере. В других браузерах используйте варианты ниже.",registryFallback:"Прямая загрузка из Registry пока недоступна. Используйте существующие варианты ниже.",registryError:"Не удалось скачать модель из Registry. Повторите попытку или используйте вариант ниже: ",registryDone:"Модель скачана. Контрольные суммы проверены.",registryCanceled:"Загрузка отменена.",registryChoose:"Выберите место сохранения модели…",registryFallbackLabel:"Другие способы скачивания",registryRevision:"Версия Registry",registryReady:"Скачайте проверенную модель напрямую из GitHub Registry."});
  let registry={ref:null,state:"idle",plan:null,controller:null,progress:""};
  let offlineAsset=null;
  let direct={ref:null,state:"idle",index:null,inventory:null};
  const id=new URLSearchParams(location.search).get("model"),page=document.body.dataset.page;
  let m=null,meta={},record={},verified=false,loaded=false,browserIndex={models:{}};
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
    const gguf=!!(m&&m.format==="GGUF"&&m.runtime.startsWith("llama.cpp")&&(verified||meta.hfCompleteSelection));
    const media=MediaCompat.profile(m),compatible=gguf||!!media;
    if(page==="interface"){
      const actions=$("guide-actions");actions.replaceChildren(link(t("browseModels"),"./#catalog",false,true));
      $("model-context").hidden=!m;
      $("openwebui-guide").hidden=!!m&&!gguf;
      $("guide-note").hidden=!!m&&!gguf;
      $("media-selected").hidden=!media;
      $("media-readme").href="https://github.com/danilfg/ai-models/blob/main/README"+(Site.lang()==="ru"?".ru":"")+".md#media-generation-in-chat";
      if(media){$("media-name").textContent=m.name+" · "+media.label;$("media-instructions").textContent=t(media.route);$("media-actions").replaceChildren(link(t("mediaUpstream"),media.guide,true,true));if(verified)$("media-actions").append(link(t("directRelease"),"download.html?model="+encodeURIComponent(m.id),false));}
      if(m){
        $("model-name").textContent=m.name;
        $("model-mode").textContent=media?t("mediaMode")+media.label:t(compatible?"compatible":"notCompatible");
      }
    }else{
      $("model-context").hidden=!m;
      $("download").hidden=!m||!verified;
      $("download-unavailable").hidden=!!m&&verified;
      if(!m){$("download-unavailable").querySelector("p").textContent=t("selectFirst");$("unavailable-actions").replaceChildren(link(t("browseModels"),"./#catalog",false,true));return}
      $("model-name").textContent=m.name;
      $("model-mode").textContent=media?t("mediaMode")+media.label:t(compatible?"compatible":"notCompatible");
      $("model-id").textContent=t("modelName")+": "+m.id;
      const version=RegistryDownload.revision(record.ref);
      $("model-version").textContent=version?t("registryRevision")+": "+version:"";
      $("model-version").title=version?record.ref:"";
      const lang=Site.lang(),sizeMeta={...meta};
      if(registry.plan&&registry.ref===record.ref){sizeMeta.registryBytes=registry.plan.bytes;sizeMeta.registryRef=record.ref}
      else if(direct.index&&direct.ref===record.ref){sizeMeta.registryBytes=direct.index.files.reduce((sum,f)=>sum+f.size,0);sizeMeta.registryRef=record.ref}
      const lines=DownloadSize.lines(sizeMeta,record,lang,verified);
      if(direct.index?.archive&&direct.ref===record.ref)lines.unshift("ZIP: "+DownloadSize.format(direct.index.archive.size,lang));
      $("model-size").replaceChildren(node("strong",lang==="ru"?"Объём скачивания":"Download size"),...lines.map(line=>node("span",line)));
      const actions=$("model-actions");
      actions.replaceChildren();
      if(compatible)actions.append(link(Site.lang()==="ru"?"Как подключить к Open WebUI":"How to connect to Open WebUI","openwebui.html?model="+encodeURIComponent(m.id)+(media?"#media-setup":"#choose-model")));
      if(verified){renderDirect(gguf,media);renderRegistry(gguf,media)}
      else actions.append(link(t("hfDownload"),hfUrl(),true));
      $("unavailable-actions").replaceChildren(link(t("hfDownload"),hfUrl(),true,true),link(t("browseModels"),"./#catalog"));
    }
  }
  function size(bytes){return bytes>=1e9?new Intl.NumberFormat(Site.lang(),{maximumFractionDigits:2}).format(bytes/1e9)+" GB":bytes>=1e6?Math.round(bytes/1e6)+" MB":Math.max(1,Math.round(bytes/1024))+" KB"}
  function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
  function renderDirect(gguf,media){
    const ref=record.ref,tag=DirectDownload.tagFor(m.id,ref);
    if(direct.ref!==ref){
      const cached=DirectDownload.cachedIndex(browserIndex,m.id,ref);
      direct={ref,state:cached?"ready":"checking",index:cached,inventory:null};
      get("download-inventory.json").then(data=>{if(direct.ref===ref){direct.inventory=data.models?.[m.id];render()}}).catch(()=>{});
      get(DirectDownload.API+encodeURIComponent(tag)).then(release=>{
        if(direct.ref!==ref)return;
        if(release.draft||release.tag_name!==tag)throw Error("Invalid release");
        const match=release.body?.match(/<!-- FILE_INDEX\n([\s\S]*?)\n-->/);
        if(match){direct.index=DirectDownload.validate(JSON.parse(match[1]),m.id,ref);direct.state="ready"}else if(!direct.index)direct.state="external";
        render()
      }).catch(e=>{if(direct.ref===ref){if(e.status===404){direct.index=null;direct.state="pending"}else if(!direct.index)direct.state="api";render()}});
    }
    const current=direct.index, status=$("direct-status"),actions=$("direct-actions"),list=$("direct-list");
    status.textContent=t(({checking:"directChecking",pending:"directPending",api:"directApi",external:"directApi",ready:"directReady"})[direct.state]||"directChecking");
    actions.replaceChildren();list.replaceChildren();
    const advanced=$("advanced-actions"),manual=$("manual-files"),help=$("download-help"),finish=$("finish-panel");
    advanced.replaceChildren(link("GitHub Registry", "https://github.com/danilfg/ai-models/pkgs/container/"+encodeURIComponent("ai-models/"+m.id),true),link(t("directBuild"),"https://github.com/danilfg/ai-models/actions/workflows/publish-browser-models.yml",true));
    $("assemble-panel").hidden=true;manual.hidden=true;help.hidden=true;finish.hidden=true;
    $("index-fallback").hidden=!(direct.state==="external"||direct.state==="api");
    if(current){
      const plan=DirectDownload.plan(current);
      help.hidden=false;help.textContent=t(plan.kind==="zip"?"zipHelp":plan.kind==="single"?"singleHelp":"partsHelp");
      $("assemble-panel").hidden=plan.kind!=="parts";
      manual.hidden=plan.kind!=="parts";
      if(plan.kind!=="parts"){
        const p=plan.files[0];
        const a=link(t(plan.kind==="zip"?"readyZip":"readySingle")+" · "+size(p.size),DirectDownload.assetUrl(tag,p.name),true,true);
        a.target="_self";a.download=p.name;actions.append(a);
      }else{
        const b=node("button",t("readyParts")+" · "+plan.files.length+" · "+size(plan.bytes));b.type="button";b.className="small-button primary";
        b.onclick=()=>requestDownloads(tag,plan.files,b);actions.append(b);
      }
      advanced.append(link(t("releaseFiles"),DirectDownload.ROOT+"/tag/"+tag,true),link("download-index.json",DirectDownload.assetUrl(tag,"download-index.json"),true));
      for(const f of current.files){
        const row=node("div");row.className="direct-row";
        const title=node("span",f.path+" · "+size(f.size));title.className="file-name";
        const downloads=f.parts.map((p,i)=>{
          const a=link(f.parts.length===1?t("directDownload"):t("directPart")+" "+(i+1)+" · "+size(p.size),DirectDownload.assetUrl(tag,p.name),true);a.target="_self";return a;
        });
        if(f.parts.length===1)row.append(title,downloads[0]);
        else {const details=node("details"),summary=node("summary");summary.append(title,node("span"," · "+f.parts.length+" "+t("directPart").toLowerCase()));details.append(summary);const parts=node("div");parts.className="model-actions";parts.append(...downloads);details.append(parts);row.append(details)}
        list.append(row)
      }
      finish.hidden=false;$("finish-title").textContent=t("finishTitle");$("finish-info").textContent=t(media?"finishMedia":gguf?"finishGGUF":"finishOther");
      $("finish-actions").replaceChildren(media||gguf?link(t("useWebUI"),"openwebui.html?model="+encodeURIComponent(m.id)+(media?"#media-setup":"#choose-model"),false,true):link(t("hfDescribe"),href(),true,true));
    }else{
      $("download-progress").hidden=true;
      if(direct.state!=="checking"){const retry=node("button",t("retry"));retry.type="button";retry.className="small-button";retry.onclick=()=>{direct.ref=null;render()};actions.append(retry)}
      actions.append(link(t("hfDownload"),hfUrl(),true,true));
      if(direct.state==="api"||direct.state==="external")advanced.append(link(t("releaseFiles"),DirectDownload.ROOT+"/tag/"+tag,true));
      if(direct.inventory?.ref===ref){const details=node("details");details.append(node("summary",t("directInventory")+" · "+size(direct.inventory.bytes)));const ul=node("ul");direct.inventory.files.forEach(([name,bytes])=>ul.append(node("li",name+" · "+size(bytes))));details.append(ul);advanced.append(details)}
    }
  }
  function renderRegistry(gguf,media){
    const ref=record.ref;
    // Do not replace the pinned version of a download already in progress.
    if(registry.ref!==ref&&!registry.controller){
      registry={ref,state:"checking",plan:null,controller:null,progress:""};
      const current=registry;
      get("registry-download-config.json").then(c=>RegistryDownload.available(c)).then(async base=>{
        if(!base){current.state="unavailable";return}
        if(typeof window.showSaveFilePicker!=="function"){current.state="browser";return}
        current.plan=await RegistryDownload.load(base,m,ref,fetch,AbortSignal.timeout(30000));current.state="ready";
      }).catch(()=>{current.state="unavailable"}).finally(()=>{if(registry===current)render()});
    }
    const card=$("registry-card"),notice=$("registry-notice"),plan=registry.plan;
    card.hidden=!plan;
    notice.hidden=!!plan;
    notice.textContent=t(registry.state==="checking"?"registryPreparing":registry.state==="browser"?"registryBrowser":"registryFallback");
    if(!plan)return;
    $("direct-status").textContent=t("registryReady");
    $("registry-filename").textContent=plan.name;
    $("registry-size").textContent=size(plan.bytes)+(plan.single?"":" · ZIP");
    $("registry-help").textContent=t("registryHint");
    $("registry-save").disabled=!!registry.controller;
    $("registry-cancel").hidden=!registry.controller;
    $("registry-progress").hidden=!registry.progress;
    $("registry-progress-text").textContent=registry.progress;
    // Preserve all previously published downloads as a collapsed fallback.
    const manual=$("registry-legacy");
    if(manual){manual.querySelector("summary").textContent=t("registryFallbackLabel");if(!manual.dataset.collapsed){manual.open=false;manual.dataset.collapsed="true"}}
    $("finish-panel").hidden=false;
    $("finish-title").textContent=t("finishTitle");
    $("finish-info").textContent=t(media?"finishMedia":gguf?"finishGGUF":"finishOther");
    $("finish-actions").replaceChildren(media||gguf?link(t("useWebUI"),"openwebui.html?model="+encodeURIComponent(m.id)+(media?"#media-setup":"#choose-model"),false,true):link(t("hfDescribe"),href(),true,true));
  }
  async function saveRegistry(){
    const current=registry,plan=current.plan;if(!plan||current.controller)return;
    const controller=new AbortController();current.controller=controller;
    current.progress=t("registryChoose");render();
    const update=(message,percent)=>{current.progress=message;$("registry-progress").hidden=false;$("registry-progress-text").textContent=message;if(percent!==undefined)$("registry-bar").value=percent};
    const started=performance.now();let last=0;
    try{
      // Call the save picker from this click before any network awaits.
      const handle=await window.showSaveFilePicker({suggestedName:plan.name,id:"ai-models-registry"});
      if(controller.signal.aborted)throw new DOMException("Canceled","AbortError");
      const writer=await handle.createWritable();
      await RegistryDownload.save(plan,writer,{signal:controller.signal,onProgress:(done,total)=>{
        const now=performance.now();if(now-last<200&&done!==total)return;last=now;
        const percent=Math.min(100,done/total*100),speed=done/Math.max(1,(now-started)/1000);
        update(percent.toFixed(1)+"% · "+size(done)+" / "+size(total)+" · "+size(speed)+"/s",percent);
      }});
      update(t("registryDone"),100);
    }catch(e){update(e.name==="AbortError"?t("registryCanceled"):t("registryError")+e.message,0)}
    finally{current.controller=null;if(registry===current)render()}
  }
  if(page==="download"){
    $("registry-save").onclick=saveRegistry;
    $("registry-cancel").onclick=()=>registry.controller?.abort();
  }
  let requesting=false;
  async function requestDownloads(tag,files,button){
    if(requesting)return;
    requesting=true;button.disabled=true;
    const status=$("download-progress");status.hidden=false;
    try{
      for(let i=0;i<files.length;i++){
        const a=node("a");a.href=DirectDownload.assetUrl(tag,files[i].name);a.download=files[i].name;a.hidden=true;
        document.body.append(a);a.click();a.remove();
        status.textContent=t("starting")+" "+(i+1)+"/"+files.length;
        if(i+1<files.length)await new Promise(r=>setTimeout(r,500));
      }
      status.textContent=t("requested");
    }finally{requesting=false;button.disabled=false}
  }
  if(page==="download"){
    $("index-file").onchange=async()=>{try{const file=$("index-file").files[0];if(!file||file.size>2e6)throw Error("Invalid index file");direct.index=DirectDownload.validate(JSON.parse(await file.text()),m.id,record.ref);direct.state="ready";render()}catch(e){$("direct-status").textContent=e.message}};
    $("assemble").onclick=async()=>{const b=$("assemble");b.disabled=true;try{const index=direct.index;const result=await DirectDownload.assemble(index,(name,n,total)=>{$("assemble-status").textContent=t("assembleWorking")+" "+n+"/"+total+" · "+name});$("assemble-status").textContent=t("assembleDone")+result}catch(e){$("assemble-status").textContent=t("assembleError")+e.message}finally{b.disabled=false}};
  }
  function setRecord(status){record=status.models?.[id]||{};verified=!!(m.mirror&&record.public===true&&typeof record.ref==="string"&&record.ref.includes("@sha256:"))}
  async function get(url){const r=await fetch(url);if(!r.ok){const e=Error(url);e.status=r.status;throw e}return r.json()}
  if(page==="interface")get("https://api.github.com/repos/danilfg/ai-models/releases/tags/openwebui-offline-v0.1.0").then(release=>{
    if(!release.draft){offlineAsset=release.assets?.find(a=>a.name==="open-webui-offline-v0.1.0-macos-arm64.tar.gz"&&a.state==="uploaded"&&a.size>0)||null;render()}
  }).catch(()=>{});
  document.addEventListener("site:language",render);
  render();
  if(id)Promise.all([get("models.json"),get("catalog-meta.json"),get("status.json"),get("browser-downloads.json").catch(()=>({models:{}}))]).then(([models,metadata,status,downloads])=>{
    browserIndex=downloads;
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
