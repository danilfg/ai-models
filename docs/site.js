"use strict";
(() => {
  const languageText = {
    en: {interface:"Download Open WebUI",releases:"Releases",star:"Star on GitHub",starCount:"GitHub stars"},
    ru: {interface:"Скачать Open WebUI",releases:"Релизы",star:"Поставить звезду",starCount:"Звёзды GitHub"},
  };
  const query = new URLSearchParams(location.search);
  let stored;
  try { stored=localStorage.getItem("lang"); } catch {}
  let lang=["en","ru"].includes(query.get("lang"))?query.get("lang"):stored==="ru"?"ru":"en";
  let stars=null,last=0;
  function local(path) {
    const url=new URL(path,location.href);
    url.searchParams.set("lang",lang);
    return url.href;
  }
  function apply() {
    try { localStorage.setItem("lang",lang); } catch {}
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-site]").forEach(node=>node.textContent=languageText[lang][node.dataset.site]);
    document.querySelectorAll("[data-lang]").forEach(node=>node.setAttribute("aria-pressed",String(node.dataset.lang===lang)));
    document.querySelectorAll("[data-home]").forEach(node=>node.href=local("./"));
    document.querySelectorAll("[data-local]").forEach(node=>{
      if(!node.dataset.path)node.dataset.path=node.getAttribute("href");
      node.href=local(node.dataset.path);
    });
    const badge=document.getElementById("star-count");
    if(badge){badge.hidden=stars===null;if(stars!==null){badge.textContent=stars.toLocaleString(lang);badge.setAttribute("aria-label",languageText[lang].starCount+": "+stars)}}
  }
  async function refreshStars(){
    if(Date.now()-last<10000)return;last=Date.now();
    try{
      const response=await fetch("https://api.github.com/repos/danilfg/ai-models");
      if(!response.ok)return;
      const data=await response.json();
      if(Number.isSafeInteger(data.stargazers_count)&&data.stargazers_count>=0){stars=data.stargazers_count;apply()}
    }catch{}
  }
  document.querySelectorAll("[data-lang]").forEach(button=>button.onclick=()=>{
    lang=button.dataset.lang;
    const url=new URL(location.href);url.searchParams.set("lang",lang);
    history.replaceState(null,"",url);apply();
    document.dispatchEvent(new CustomEvent("site:language",{detail:lang}));
  });
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshStars()});
  window.Site={lang:()=>lang,local,apply};
  apply();refreshStars();
})();
