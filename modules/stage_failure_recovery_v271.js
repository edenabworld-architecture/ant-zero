'use strict';
/* ANT//ZERO v27.1 — expedition-preserving frame failure recovery.
 * Never turn three intermittent frame exceptions into an involuntary TitleScene.
 * First repeated failure: restore the most recent valid room-entry checkpoint.
 * Repeated failure in that same room: PAUSE safely, show the actual exception,
 * and offer retry/diagnostic export/voluntary title. No auto overwrite of saved runs.
 */
(()=>{
 const VERSION='29.6-A07', HISTORY=40;
 const errors=[],attempts=new Map();let recovery=null,pausePanel=null;
 const stats={version:VERSION,frameErrors:0,roomRestarts:0,paused:0,downloads:0,retryFailures:0,saveChanges:0,savePreservations:0,rollbackFailures:0,lastPhase:'',lastError:'',lastRoom:''};
 const clock=()=>typeof performance!=='undefined'?performance.now():0;
 function locate(sc){const n=sc?.node;return {scene:sc?.constructor?.name||'unknown',campaign:sc?.campaign||'',layer:Number.isInteger(n?.layer)?n.layer+1:null,roomId:n?.id??null,nodeType:n?.type||'',rooms:sc?.rooms||0,elapsed:Math.round(sc?.elapsed||0),saveOK:Save?.lastOK,saveError:Save?.lastError||''}}
 function clone(v){try{return JSON.parse(JSON.stringify(v))}catch(_){return null}}
 function valid(v){try{return !!v&&Save.validRun(v)}catch(_){return false}}
 function fingerprint(sc){return `${sc?.campaign||'unknown'}:${sc?.node?.id??'?'}:${sc?.node?.seed??'?'}:${sc?.rooms??'?'}`}
 function report(err,phase='frame',sc=null){const e={when:new Date().toISOString(),phase,...locate(sc),message:String(err?.message||err||'Unknown error').slice(0,450),stack:String(err?.stack||err||'').slice(0,3500)};
  errors.push(e);if(errors.length>HISTORY)errors.shift();stats.frameErrors++;stats.lastPhase=phase;stats.lastError=e.message;stats.lastRoom=fingerprint(sc);return e}
 function checkpoint(sc){
  // The original room-entry checkpoint is stored OUTSIDE Save.data. Nothing
  // in this recovery feature mutates the last durable committed save.
  const r=sc?.__az271RoomEntry;
  if(r&&valid(r)&&r.nodeId===sc.node?.id)return clone(r);
  const current=Save?.data?.run;
  if(valid(current)&&current.nodeId===sc?.node?.id)return clone(current);
  return null;
 }
 const oldEnter=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){
  const result=oldEnter.apply(this,arguments),r=Save?.data?.run;
  if(valid(r)&&r.nodeId===this.node?.id){
   const snapshot=clone(r);
   if(snapshot){snapshot.stage='entry';delete snapshot.live;this.__az271RoomEntry=snapshot}
  }
  return result;
 };
 // v29.6: room reconstruction is a transaction, NOT a save operation.
 // The old restart path restored only Save.data.run, while RunScene.enter()
 // could also rewrite the primary/backup/stage keys, permanent progression,
 // UI modal and G.sc BEFORE throwing. The user could then resume corrupted
 // bytes even though the visible recovery panel said the save was preserved.
 function captureDurable(){
  const keys=[Save.primary,Save.backup,Save.staging],bytes=Object.create(null);
  for(const key of keys)bytes[key]=localStorage.getItem(key);
  const profile=clone(Save.data);
  if(!profile)throw Error('Cannot capture current save profile for recovery');
  return{keys,bytes,profile,profileRef:Save.data,scene:G.sc,modal:UI.modal,
   saveOK:Save.lastOK,saveError:Save.lastError,savedAt:Save.lastSavedAt};
 }
 function rollbackDurable(tx,restoreScene=true){
  if(!tx)return false;
  // Restore the entire in-memory profile, not just the run pointer.
  // Preserve the identity of the authoritative in-memory Save.data object;
  // other game systems may hold a reference to that profile.
  const original=tx.profileRef;
  if(original&&typeof original==='object'){
   for(const key of Object.keys(original))if(!Object.prototype.hasOwnProperty.call(tx.profile,key))delete original[key];
   for(const [key,value] of Object.entries(tx.profile))original[key]=value;
   Save.data=original;
  }else Save.data=tx.profile;
  Save.lastOK=tx.saveOK;
  Save.lastError=tx.saveError;Save.lastSavedAt=tx.savedAt;
  if(restoreScene){G.sc=tx.scene;
   try{UI.close();if(tx.modal)UI.modal=tx.modal}catch(_){}}
  let ok=true;
  for(const key of tx.keys){
   try{
    const old=tx.bytes[key],current=localStorage.getItem(key);
    if(old!==current){if(old===null)localStorage.removeItem(key);
     else localStorage.setItem(key,old)}
    if(localStorage.getItem(key)!==old)ok=false;
   }catch(_){ok=false}
  }
  if(!ok){stats.rollbackFailures++;stats.lastError='Recovery storage rollback failed';}
  else stats.savePreservations++;
  return ok;
 }
 function restore(sc,source,force=false){
  const raw=source||checkpoint(sc);if(!valid(raw))return null;
  const data=clone(raw);data.stage='entry';delete data.live;
  let tx=null,renewed=null;
  try{
   tx=captureDurable();
   UI.close();renewed=new RunScene({resume:data});renewed.enter();
   if(!(renewed.world&&renewed.player&&renewed.node))throw Error('room restart incomplete');
   // A successful scene reconstruction does not authorize a new committed
   // checkpoint or permanent upgrade. Restore exactly the pre-restart bytes.
   const after=renewed;
   if(!rollbackDurable(tx,false))throw Error('Restart save-byte rollback failed');
   G.sc=after;
   window.__AZ_STABILITY265?.notice?.('현재 방을 안전 복구했습니다. 저장·진척도는 변경되지 않았습니다.');
   stats.roomRestarts++;return after;
  }catch(err){
   stats.retryFailures++;report(err,'room-restart',sc);
   if(tx&&!rollbackDurable(tx))report(Error('Storage rollback verification failed'),'room-save-rollback',sc);
   return null;
  }
 }

 function removePanel(){if(pausePanel){pausePanel.remove();pausePanel=null}}
 function exportReport(){
  const saved={game:VERSION,generatedAt:new Date().toISOString(),stats,errors,scene:recovery?.location||null,
   continuity:window.__AZ_CONTINUITY267?.summary||null,performance:window.__AZ_PERF268?.summary||null,
   imageStream:window.__AZ_IMAGE_STREAM269?.summary||null,stability:window.__AZ_STABILITY265?.events||[],
   note:'Read-only diagnostic; no save data, personal identifiers, or file paths included.'};
  const blob=new Blob([JSON.stringify(saved,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='ANT_ZERO_v271_ERROR_DIAGNOSTIC.json';a.style.display='none';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3500);stats.downloads++;return saved;
 }
 function makePanel(){removePanel();const root=document.createElement('div');root.id='az-v271-error-recovery';root.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#08121ce8;z-index:100000;color:#f1e4ca;font:16px system-ui';
  const card=document.createElement('div');card.style.cssText='background:#122335;border:2px solid #e4bd78;border-radius:12px;padding:24px;max-width:610px;width:calc(100vw - 45px);box-shadow:0 20px 65px #000c';
  const h=document.createElement('h2');h.textContent='원정을 보존하고 일시정지했습니다';h.style.cssText='margin:0 0 8px;font-size:23px;color:#ffe4a4';
  const desc=document.createElement('p');desc.textContent=`현재 방: ${recovery.location.campaign} / ${recovery.location.layer||'?'}번째 방. 타이틀로 자동 이동하지 않습니다. 해당 방을 다시 시작하거나 오류 기록을 저장할 수 있습니다.`;desc.style.cssText='line-height:1.6';
  const err=document.createElement('pre');err.textContent=String(errors.at(-1)?.message||'unknown').slice(0,350);err.style.cssText='background:#07121e;border:1px solid #526474;border-radius:4px;padding:10px;font:12px monospace;white-space:pre-wrap;word-break:break-word';
  const buttons=document.createElement('div');buttons.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:16px';
  const button=(title,fn)=>{const e=document.createElement('button');e.type='button';e.textContent=title;e.style.cssText='cursor:pointer;background:#28445a;color:#fff0c6;border:1px solid #8aa6b2;border-radius:5px;padding:10px 13px;font:14px system-ui';e.onclick=fn;buttons.appendChild(e)};
  button('이 방에서 재시도',()=>{const s=restore(recovery.scene,recovery.checkpoint,true);if(s){recovery.next=s;removePanel()}else{err.textContent='복구에 실패했습니다. 진단 기록을 저장하고 저장된 원정에서 이어하기를 이용하세요.'}});
  button('현재 방 건너뛰고 다음 지도 (보상 없음)',()=>{
   const v=window.__AZ_STAGE_RESCUE272;const next=v?.skip(recovery.scene,recovery.checkpoint);
   if(next){recovery.next=next;removePanel()}
   else err.textContent='다음 지도로 이동할 수 없습니다: '+String(v?.stats?.lastReason||'복구 불가')+' · 오류 진단을 저장하세요.'
  });
  button('오류 진단 다운로드',()=>exportReport());
  button('타이틀로 이동 (선택)',()=>{recovery.next=new TitleScene();removePanel()});
  card.append(h,desc,err,buttons);root.append(card);document.body.append(root);pausePanel=root;
 }
 function pause(sc,err,phase){stats.paused++;recovery={scene:sc,location:locate(sc),checkpoint:checkpoint(sc),next:null};makePanel();
  return{enter(){},update(){},render(ctx){ctx.save();ctx.fillStyle='#0a1521';ctx.fillRect(0,0,640,360);ctx.textAlign='center';ctx.fillStyle='#ffdfae';ctx.font='18px sans-serif';ctx.fillText('원정이 안전하게 일시정지되었습니다',320,160);ctx.fillStyle='#adcbd3';ctx.font='12px sans-serif';ctx.fillText('위의 복구 창에서 다시 시도 또는 진단 기록 저장',320,188);ctx.restore()},hud(){} ,get __az271Paused(){return true},get next(){return recovery?.next||null}};
 }
 function onRepeated(sc,err,phase){report(err,phase,sc);if(sc instanceof RunScene){
   const key=fingerprint(sc),n=attempts.get(key)||0;
   if(n<1){attempts.set(key,n+1);const restarted=restore(sc);if(restarted)return {scene:restarted,restarted:true}}
  }
  return{scene:pause(sc,err,phase),paused:true};
 }
 function onFrameError(err,phase,sc){report(err,phase,sc)}
 function pollPaused(sc){const next=sc?.__az271Paused&&sc.next;if(next){recovery=null;return next}return null}
 window.__AZ_STAGE_RECOVERY271={version:VERSION,stats,errors,report,onFrameError,onRepeated,pollPaused,exportReport,get paused(){return !!pausePanel}};
})();
