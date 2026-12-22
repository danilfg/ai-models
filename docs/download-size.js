"use strict";
(() => {
  function valid(bytes){return Number.isSafeInteger(bytes)&&bytes>0}
  function format(bytes,lang="en"){
    if(!valid(bytes))return null;
    const divisor=bytes>=1e9?1e9:bytes>=1e6?1e6:bytes>=1e3?1e3:1;
    const units=lang==="ru"?["","КБ","МБ","ГБ"]:["","KB","MB","GB"];
    const unit=divisor===1e9?units[3]:divisor===1e6?units[2]:divisor===1e3?units[1]:(lang==="ru"?"байт":"B");
    return new Intl.NumberFormat(lang,{maximumFractionDigits:2}).format(bytes/divisor)+" "+unit;
  }
  function registry(meta,record){
    return record?.public===true && typeof record.ref==="string" && meta.registryRef===record.ref && valid(meta.registryBytes)?meta.registryBytes:null;
  }
  function lines(meta,record,lang="en",showGitHub=true){
    const ru=lang==="ru",out=[];
    if(showGitHub&&record?.public===true){
      const size=format(registry(meta,record),lang);
      out.push("GitHub: "+(size|| (ru?"размер этой версии ещё не проверен":"size of this revision not yet verified")));
    }
    const size=format(meta.hfDownloadBytes,lang);
    if(size){
      const scope=meta.hfSizeKind==="selection"?(ru?"выбранные файлы":"selected files"):(ru?"весь репозиторий; отдельные варианты меньше":"whole repository; individual variants may be smaller");
      out.push("Hugging Face: "+size+" ("+scope+")");
    }else out.push("Hugging Face: "+(ru?"размер не указан":"size unavailable"));
    return out;
  }
  const api={valid,format,registry,lines};
  if(typeof module!=="undefined")module.exports=api;
  if(typeof window!=="undefined")window.DownloadSize=api;
})();
