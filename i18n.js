(function(){
"use strict";
const data=window.MalangTranslations||{},select=document.querySelector("#site-language");
let lang="ko";try{lang=localStorage.getItem("malang-language")||"ko"}catch{}
if(!["ko","en","zh","ja"].includes(lang))lang="ko";
const strings=new WeakMap(),attrs=new WeakMap();
const keys=Object.keys(data).sort((a,b)=>b.length-a.length);
const re=keys.length?new RegExp(keys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|"),"g"):null;
function t(value){if(typeof value!=="string"||lang==="ko")return value;const idx=["en","zh","ja"].indexOf(lang);return re?value.replace(re,k=>data[k]?.[idx]||k):value}
function visit(root){if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
 while(n=walker.nextNode()){if(n.parentElement?.closest("script,style,select,textarea"))continue;let st=strings.get(n);if(!st||n.nodeValue!==st.last)st={original:n.nodeValue,last:n.nodeValue};const v=t(st.original);st.last=v;strings.set(n,st);if(v!==n.nodeValue)n.nodeValue=v}
 for(const el of root.querySelectorAll?.("[aria-label],[alt],[title],[placeholder]")||[]){if(el===select)continue;let map=attrs.get(el)||{};for(const k of ["aria-label","alt","title","placeholder"]){if(!el.hasAttribute(k))continue;const value=el.getAttribute(k);let st=map[k];if(!st||value!==st.last)st={original:value,last:value};const v=t(st.original);st.last=v;map[k]=st;if(value!==v)el.setAttribute(k,v)}attrs.set(el,map)}
}
let timer=false;
function refresh(){document.documentElement.lang=lang==="zh"?"zh-Hans":lang;visit(document.documentElement);const target=document.querySelector(".personality-result,.book-panel");let notice=document.querySelector("#locale-notice");if(target&&lang!=="ko"){const message={en:"Some extended explanations are currently available in Korean only.",zh:"部分详细解读目前仅提供韩语。",ja:"一部の詳しい解説は現在韓国語のみです。"}[lang];if(!notice){notice=document.createElement("p");notice.id="locale-notice";notice.className="note locale-notice";target.append(notice)}if(notice.textContent!==message)notice.textContent=message}else if(notice)notice.remove()}
function schedule(){if(timer)return;timer=true;queueMicrotask(()=>{timer=false;refresh()})}
window.MalangI18n={t,get lang(){return lang}};
if(select){select.value=lang;select.addEventListener("change",()=>{lang=select.value;try{localStorage.setItem("malang-language",lang)}catch{}refresh();window.dispatchEvent(new Event("malang-language-change"))})}
new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["aria-label","alt","title","placeholder"]});
refresh();
})();
