'use strict';
/* ANT//ZERO v27.2 — persistent, bounded crash journal.
 * The first real frame exception is captured even if the game auto-recovers
 * without ever displaying the recovery panel. At most one unique entry is
 * written per error signature/10s, max 8 entries, 18 kB, and no save payload.
 * Shift+F3 downloads the last journal after any later restart.
 */
(()=>{
 const KEY='antzero_error_journal_v272',MAX=8,MAX_BYTES=18000;
 const api=window.__AZ_STAGE_RECOVERY271;
 const stats={version:'27.7',events:0,persisted:0,writeFailures:0,deduplicated:0,batchedWrites:0};
 let log=[],lastPersistAt=0,persistTimer=null;
 const lastPerSignature=new Map();
 function schedulePersist(){
  const now=Date.now();
  if(now-lastPersistAt>=900){lastPersistAt=now;persist();return}
  stats.batchedWrites++;
  if(persistTimer!==null)return;
  persistTimer=setTimeout(()=>{persistTimer=null;lastPersistAt=Date.now();persist()},950);
 }

 try{const raw=localStorage.getItem(KEY);if(raw&&raw.length<MAX_BYTES){const v=JSON.parse(raw);if(Array.isArray(v))log=v.filter(x=>x&&typeof x==='object').slice(-MAX)}}catch(_){stats.writeFailures++}
 const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(log));stats.persisted++}catch(_){stats.writeFailures++}};
 function add(error,phase,scene){
  try{
   const now=Date.now(),source=String(error?.stack||error||'');
   const message=String(error?.message||error||'Unknown exception').slice(0,360);
   const campaign=String(scene?.campaign||''),room=String(scene?.node?.id??'?'),kind=String(scene?.node?.type||'');
   const signature=phase+'|'+campaign+'|'+room+'|'+message;
   if(now-(lastPerSignature.get(signature)||0)<10000){stats.deduplicated++;return}
   lastPerSignature.set(signature,now);
   if(lastPerSignature.size>128){for(const [key,t] of lastPerSignature)if(now-t>10000)lastPerSignature.delete(key);
    if(lastPerSignature.size>128)lastPerSignature.delete(lastPerSignature.keys().next().value)}
   const event={at:new Date(now).toISOString(),phase,campaign,room,kind,layer:(scene?.node?.layer??-1)+1,message,stack:source.slice(0,2000)};
   log.push(event);if(log.length>MAX)log.shift();
   while(JSON.stringify(log).length>MAX_BYTES&&log.length>1)log.shift();
   stats.events++;schedulePersist();
  }catch(_){stats.writeFailures++}
 }
 if(api){
  const orig=api.onFrameError;
  api.onFrameError=function(err,phase,scene){add(err,phase,scene);return orig.call(api,err,phase,scene)};
 }
 // Capture asynchronous failures too. Earlier versions persisted only exceptions
 // thrown directly by the animation loop; a rejected module promise could be
 // missing from the downloadable log even when it affected room progression.
 addEventListener('error',event=>{
  if(event?.error)add(event.error,'window-error',typeof G!=='undefined'?G.sc:null);
 });
 addEventListener('unhandledrejection',event=>{
  if(event?.reason)add(event.reason,'unhandled-promise',typeof G!=='undefined'?G.sc:null);
 });
 function exportJournal(){
  const blob=new Blob([JSON.stringify({version:'27.2',entries:log,stats},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;
  a.download='ANT_ZERO_V272_ERROR_JOURNAL.json';a.style.display='none';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
 }
 addEventListener('keydown',e=>{if(e.shiftKey&&e.code==='F3'&&!e.repeat){e.preventDefault();exportJournal()}});
 window.__AZ_ERROR_JOURNAL272={version:'27.3',stats,get entries(){return log.slice()},exportJournal};
})();
