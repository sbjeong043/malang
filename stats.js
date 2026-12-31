(function(){
"use strict";
const ids=["attachment","language","spark","narcissism"], pending=new Set(),done=new Set();
let counts=null,visitor=null;
const fmt=new Intl.NumberFormat("ko-KR");
function browserId(){if(visitor)return visitor;try{visitor=localStorage.getItem("malang-anonymous-visitor");if(!/^[0-9a-f-]{36}$/i.test(visitor||"")){visitor=crypto.randomUUID();localStorage.setItem("malang-anonymous-visitor",visitor)}}catch{visitor=crypto.randomUUID()}return visitor}
function update(){document.querySelectorAll("[data-test-count]").forEach(node=>{const id=node.dataset.testCount;const val=counts?.[id];const label=Number.isSafeInteger(val)&&val>=0?fmt.format(val)+"명 참여":"참여자 집계 준비 중";if(node.textContent!==label)node.textContent=label;node.classList.toggle("count-unavailable",!Number.isSafeInteger(val))})}
function setCounts(data){if(data?.ok&&ids.every(id=>Number.isSafeInteger(data.counts?.[id])&&data.counts[id]>=0)){counts=data.counts;update();return true}return false}
async function load(){try{const r=await fetch("/api/test-stats",{cache:"no-store",headers:{Accept:"application/json"}});if(r.ok)setCounts(await r.json())}catch{} update()}
async function record(id){if(!ids.includes(id)||pending.has(id)||done.has(id))return;pending.add(id);try{const r=await fetch("/api/test-stats",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({test:id,visitor:browserId()}),keepalive:true});if(r.ok&&setCounts(await r.json()))done.add(id)}catch{}finally{pending.delete(id)}}
window.MalangStats={record,update};
document.addEventListener("DOMContentLoaded",()=>{new MutationObserver(update).observe(document.querySelector("#screen")||document.body,{childList:true,subtree:true});load()});
})();
