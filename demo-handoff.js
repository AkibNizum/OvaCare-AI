(()=>{'use strict';
 const KEY='ovacare-demo-snapshots-v1',TYPES=['assessment','report','wellness'];
 function read(){try{const x=JSON.parse(sessionStorage.getItem(KEY)||'{}');if(!x||typeof x!=='object')return {};const safe={};for(const t of TYPES){const r=x[t];if(r?.fictional===true&&typeof r.text==='string'&&r.text.length<=24000&&typeof r.createdAt==='string'&&Number.isFinite(Date.parse(r.createdAt)))safe[t]=r}return safe}catch{return {}}}
 function write(records){sessionStorage.setItem(KEY,JSON.stringify(records))}
 function save(type,text){if(!TYPES.includes(type)||typeof text!=='string'||!text.trim()||text.length>24000)throw Error('No valid summary to save, or summary exceeds the demo limit.');const records=read();records[type]={fictional:true,text:text.trim(),createdAt:new Date().toISOString()};write(records)}
 function remove(type){const records=read();delete records[type];write(records)}
 function clear(){sessionStorage.removeItem(KEY)}
 function bind({type,button,status,link,watch,getText}){const b=document.getElementById(button),s=document.getElementById(status),a=document.getElementById(link),el=document.getElementById(watch);const update=()=>{b.hidden=!getText();};new MutationObserver(update).observe(el,{attributes:true,childList:true,subtree:true,characterData:true});update();b.onclick=()=>{const text=getText();if(!text)return;if(!confirm('Confirm this is entirely fictional test information, with no real medical or identifying details. Save a copy for this browser tab only?'))return;try{save(type,text);s.textContent='Fictional summary saved for this tab. It is not uploaded or synced.';a.hidden=false}catch(e){s.textContent=e.message||'Could not save the summary.'}}}
 window.OvaDemo=Object.freeze({read,save,remove,clear,bind});
})();