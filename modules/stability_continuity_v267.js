'use strict';
/* ANT//ZERO 26.7 — frame-safe autosave and recoverable runtime.
 * All changes are runtime-only; official save codec, old saves, hitboxes,
 * spawning, damage, and the entire art registry stay unchanged.
 * The storage transaction executes during a browser idle window, never
 * synchronously inside a RunScene simulation frame.
 */
(function(){
 const VERSION='26.7',SAVE_IDLE_MS=3500,MIN_IDLE=10,MAX_DELAY=10500;
 const stats={version:VERSION,requested:0,committed:0,failed:0,cancelled:0,
   idleDeferrals:0,saveMsMax:0,saveMsTotal:0,slowSaves:0,prewarmTimeouts:0,
   watchdogWarnings:0,watchdogRecoveries:0,snapshots:0,
   snapshotWrites:0,savesCoalesced:0,snapshotRollbacks:0,lastScene:'',lastSaveError:''};
 let pending=null,lastHeartbeat=performance.now(),warning=null,visibleAt=0;
 const trace=[];
 function note(kind,detail){trace.push({at:new Date().toISOString(),kind,detail:String(detail||'').slice(0,240)});if(trace.length>50)trace.shift()}
 const save0=Save.save;
 // Profiling wrapper doesn't alter the verified v2/staging/backup transaction.
 Save.save=function(){const began=performance.now();const ok=save0.apply(this,arguments),ms=performance.now()-began;
  stats.saveMsTotal+=ms;stats.saveMsMax=Math.max(stats.saveMsMax,ms);
  if(ms>45){stats.slowSaves++;note('slow-storage',`${Math.round(ms)}ms ${this.lastError||''}`)}
  return ok};
 // The legacy checkpoint is extended by 11 different modules. Until v26.6,
 // each nested decorator wrote the whole JSON/localStorage transaction again.
 // Capture all the updates and commit once, after the OUTERMOST decorator.
 // Critical: any failed final write rolls the run state back to the earlier
 // committed reference. UI and enemy simulation are never altered.
 const snapshot0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(){
  const oldRun=Save.data?.run,oldClock=this.autosaveClock,actual=Save.save;
  let calls=0,ok=false,error='';
  Save.save=function(){calls++;return true};
  try{ok=snapshot0.apply(this,arguments)===true}
  catch(e){error=String(e?.message||e);ok=false}
  finally{Save.save=actual}
  stats.snapshots++;
  if(ok){
   try{
    if(Save.data?.run&&!Save.validRun(Save.data.run))throw Error('체크포인트 최종 유효성 검사 실패');
    ok=actual.call(Save)===true;stats.snapshotWrites++;
   }catch(e){error=String(e?.message||e);ok=false}
  }
  if(!ok){if(Save.data)Save.data.run=oldRun;this.autosaveClock=oldClock;
   stats.snapshotRollbacks++;Save.lastOK=false;
   if(error)Save.lastError=error;
   note('checkpoint-rollback',error||Save.lastError||'저장 실패');return false}
  stats.savesCoalesced+=Math.max(0,calls-1);
  return true;
 };
 const originalAuto=SaveUX.auto;
 function queue(scene){
  if(!scene||pending||Save.data?.opt?.autoSave===false)return false;
  const created=performance.now(),job={scene,created,tries:0,cancel:null};
  pending=job;stats.requested++;
  const invoke=(deadline)=>{
   if(pending!==job)return;
   // Entry/map/exit has its own checkpoint transaction. Do not write the
   // old room state after the player leaves or a boss finishes.
   if(G.sc!==scene||scene.done||scene.won||scene.training||Save.data?.opt?.autoSave===false){
    pending=null;stats.cancelled++;return;
   }
   const age=performance.now()-created;
   if((UI.active||document.hidden||(!deadline?.didTimeout&&deadline?.timeRemaining?.()<MIN_IDLE))&&age<MAX_DELAY){
    stats.idleDeferrals++;job.tries++;return schedule(job);
   }
   if(UI.active||document.hidden){ // wait for an appropriate gameplay moment
    stats.idleDeferrals++;return schedule(job);
   }
   pending=null;
   const began=performance.now();let ok=false;
   try{ok=originalAuto.call(SaveUX)===true}catch(e){Save.lastOK=false;Save.lastError=String(e?.message||e)}
   const spent=performance.now()-began;
   if(ok){scene.__az266RetryAt=0;scene.__az266SaveFails=0;stats.committed++}
   else{
    stats.failed++;stats.lastSaveError=String(Save.lastError||'저장 실패').slice(0,180);
    const failures=scene.__az266SaveFails=Math.min(6,(scene.__az266SaveFails||0)+1);
    const backoff=Math.min(180000,15000*2**(failures-1));
    scene.__az266RetryAt=performance.now()+backoff;
    window.__AZ_STABILITY266?.autosaveFailure?.(Save.lastError,backoff);
    note('autosave-failed',stats.lastSaveError);
   }
   if(spent>45)note('autosave-slow',Math.round(spent)+'ms');
  };
  function schedule(j){
   if(pending!==j)return;
   if(typeof requestIdleCallback==='function')j.cancel=requestIdleCallback(invoke,{timeout:SAVE_IDLE_MS});
   else j.cancel=setTimeout(()=>invoke({didTimeout:true,timeRemaining:()=>0}),200);
  }
  schedule(job);return true;
 }
 // v26.6's due-clock invokes SaveUX.auto. Returning true means *enqueued*,
 // not persisted; actual outcome is recorded by the idle callback above.
 SaveUX.auto=function(){const scene=this.currentRun();return queue(scene)};
 function buildWarning(){
  const div=document.createElement('div');div.id='az-freeze-watchdog';
  div.style.cssText='position:fixed;z-index:99999;top:12px;left:50%;transform:translateX(-50%);background:#131a25ee;border:2px solid #f5bd76;border-radius:10px;padding:16px 24px;color:#ffe9ce;font:16px system-ui;text-align:center;max-width:calc(100vw - 30px);box-shadow:0 7px 40px #0009;display:none';
  const heading=document.createElement('div');heading.textContent='ANT//ZERO · 화면 응답 지연이 감지되었습니다';heading.style.fontWeight='bold';
  const line=document.createElement('div');line.textContent='진단을 저장하거나 게임을 다시 시작할 수 있습니다. 기존 저장 데이터는 유지됩니다.';line.style.cssText='margin:9px 0;font-size:13px';
  const button=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.style.cssText='padding:6px 13px;margin:4px;color:#f6ecd9;background:#36454f;border:1px solid #76939e;border-radius:5px;cursor:pointer';b.onclick=fn;return b};
  div.append(heading,line,
   button('진단 파일 저장',()=>{try{window.__AZ_STABILITY266?.exportReport?.()}catch(_){};try{exportSupplement()}catch(_){}}),
   button('화면 계속 보기',()=>{div.style.display='none';visibleAt=0}),
   button('게임 재시작',()=>location.reload()));
  document.body.appendChild(div);return div;
 }
 function exportSupplement(){
  const d={...stats,trace,heartbeatAgeMs:performance.now()-lastHeartbeat,
   scene:window.G?.sc?.constructor?.name,pendingSave:!!pending,
   perf:window.__AZ_FRAME_PACER?.summary,combatLoad:window.__AZ_PERF268?.summary};
  const blob=new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='ANT_ZERO_v267_FRAME_DIAGNOSTICS.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);
  return d;
 }
 let lastReport=0;
 function heartbeat(){lastHeartbeat=performance.now();if(warning&&warning.style.display!=='none'){warning.style.display='none';stats.watchdogRecoveries++;visibleAt=0}}
 // This timer is intentionally separate from the game render loop. When a
 // long synchronous operation returns, it reports the gap instead of silently
 // treating the application as idle. Never resets the player's game automatically.
 const watchdog=typeof setInterval==='function'?setInterval(()=>{
  if(document.hidden||!window.AZ||!G.sc)return;
  const age=performance.now()-lastHeartbeat;
  if(age<6500||performance.now()-lastReport<9000)return;
  lastReport=performance.now();stats.watchdogWarnings++;
  note('render-heartbeat-missing',Math.round(age)+'ms');
  if(!warning)warning=buildWarning();warning.style.display='block';visibleAt=performance.now();
 },1800):null;
 function prewarmDeadline(){
  const original=AZArtLock68.prewarmHub;
  if(!original)return;
  AZArtLock68.prewarmHub=function(){
   let timer=null;
   const pendingAsset=Promise.resolve().then(()=>original.apply(this,arguments)).catch(e=>{note('art-prewarm',e.message||e);return false});
   const timed=new Promise(resolve=>{timer=setTimeout(()=>{timer=null;stats.prewarmTimeouts++;note('art-prewarm-timeout','4000ms');resolve(false)},4000)});
   return Promise.race([pendingAsset,timed]).finally(()=>{if(timer!==null)clearTimeout(timer)});
  };
 }
 prewarmDeadline();
 // A slow native sprite precomposition is cosmetic. A repeated >35ms batch
 // disables further idle prewarm while keeping exact on-demand PNG drawing.
 const perfMonitor=typeof setInterval==='function'?setInterval(()=>{
  if(!window.AZ)return;
  const q=window.__AZ_COMBAT_PREWARM?.stats;
  if(q&&q.peakBatchMs>35&&window.__AZ_PREWARM86_ENABLED!==false){
   window.__AZ_PREWARM86_ENABLED=false;note('prewarm-disabled',Math.round(q.peakBatchMs)+'ms batch');
  }
 },2700):null;
 const api={version:VERSION,stats,trace,queue,heartbeat,exportSupplement,
  get pendingSave(){return !!pending},get heartbeatAgeMs(){return performance.now()-lastHeartbeat},
  get summary(){return{...stats,pendingSave:!!pending,heartbeatAgeMs:Math.round(performance.now()-lastHeartbeat)}}};
 window.__AZ_CONTINUITY267=api;
})();
