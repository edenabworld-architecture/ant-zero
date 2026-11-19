'use strict';
/* ANT//ZERO v26.6 — user-observable continuity, no saved-schema/physics/art changes.
 * Deliberately does not auto-pick upgrades, relaunch after a suspended tab,
 * or silently discard a checkpoint. Overlay explains intentional modal pauses.
 */
(function(){
 const counters={version:'26.6',longFrames:0,cpuStalls:0,longestGapMs:0,longestCpuMs:0,
  autosaveFailures:0,autosaveLast:'',recoveryDegrades:0,intentionalPauses:0,sceneTransitions:0};
 const log=[];let last=0,lastScene=null,recent=[],lastPerfWarning=0,shown=false;
 function add(kind,detail){log.push({ts:new Date().toISOString(),kind,detail});if(log.length>30)log.shift()}
 function reportLong(kind,ms,scene){
  add(kind,`${scene?.constructor?.name||'?'} ${Math.round(ms)}ms`);
  const n=performance.now();recent=recent.filter(t=>n-t<10000);recent.push(n);
  if(recent.length>=3&&n-lastPerfWarning>12000){
   const perf=window.__AZ_JUICE_PERF;
   if(perf&&perf.mode==='auto'&&perf.quality>0){perf.quality--;counters.recoveryDegrades++;
    try{HUD.say('프레임 지연 감지','#ffe3a1','화면 효과 품질을 일시 조정했습니다 · F4 화질 선택')}catch(_){}}
   lastPerfWarning=n;recent=[];
  }
 }
 function sampleStart(ts,scene,paused){
  const d=last?ts-last:0,trans=scene!==lastScene;last=ts;lastScene=scene;
  if(trans){counters.sceneTransitions++;return}
  // Browser background suspension and modal-selection pauses are not game freezes.
  if(paused){counters.intentionalPauses++;return}
  if(document.hidden||!Number.isFinite(d)||d>10000)return;
  if(d>160){counters.longFrames++;counters.longestGapMs=Math.max(counters.longestGapMs,Math.round(d));reportLong('raf-gap',d,scene)}
 }
 function sampleEnd(ms,scene,paused){
  if(!paused&&ms>100){counters.cpuStalls++;counters.longestCpuMs=Math.max(counters.longestCpuMs,Math.round(ms));reportLong('cpu-stall',ms,scene)}
 }
 function autosaveFailure(err,backoff){counters.autosaveFailures++;counters.autosaveLast=String(err||'저장 실패').slice(0,200);add('autosave-failed',`재시도 제한 ${Math.round(backoff/1000)}초 : ${counters.autosaveLast}`)}
 function diagnostics(){return {v:'26.6',at:new Date().toISOString(),scene:window.AZ?.scene?.constructor?.name,
  uiModal:UI.modal?.type||null,uiTitle:UI.modal?.title||null,saveOK:Save.lastOK,saveError:Save.lastError,
  counters,framePacer:window.__AZ_FRAME_PACER?.summary,combatLoad:window.__AZ_PERF268?.summary,
  recentErrors:window.__AZ_STABILITY265?.events?.slice(-8),log:log.slice(-15),
  progression:{campaign:Save.data?.nextCampaign,run:Save.data?.run?.stage,room:window.G?.sc?.node?.layer}}}
 function exportReport(){const data=JSON.stringify(diagnostics(),null,2),blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob);
  try{const a=document.createElement('a');a.href=url;a.download='ANT_ZERO_v266_DIAGNOSTICS.json';document.body.appendChild(a);a.click();a.remove();}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}return data}
 // F2 displays only diagnostics; Shift+F2 writes a small report file.
 addEventListener('keydown',e=>{if(e.code!=='F2')return;e.preventDefault();if(e.shiftKey){exportReport();return}shown=!shown},{capture:true});
 const draw0=UI.draw;
 UI.draw=function(ctx){const r=draw0.apply(this,arguments),m=this.modal;
  if(m&&window.G?.sc instanceof RunScene){
   const title=m.type==='cards'?'형질·보상 선택 중':m.type==='map'?'다음 원정 방 선택 중':m.type==='menu'?'메뉴 이용 중':'선택·확인 대기';
   ctx.save();ctx.fillStyle='rgba(12,24,32,.95)';ctx.fillRect(340,12,600,39);ctx.strokeStyle='#7babb8';ctx.strokeRect(340.5,12.5,599,38);
   ctx.fillStyle='#e8f9ed';ctx.textAlign='center';ctx.font='17px sans-serif';
   ctx.fillText(`전투 일시정지 · ${title}  |  숫자·Enter·클릭으로 진행`,640,38);ctx.restore();
  }
  return r;
 };
 function drawDebug(ctx){
  if(shown){const d=diagnostics();ctx.save();ctx.fillStyle='rgba(5,17,26,.97)';ctx.fillRect(30,350,620,313);
   ctx.strokeStyle='#78c5d2';ctx.strokeRect(30.5,350.5,619,312);ctx.fillStyle='#b4eef9';ctx.font='16px monospace';
   const items=[`ANT//ZERO STABILITY v${d.v} · F2 close / Shift+F2 export`,
    `Scene: ${d.scene}  Modal: ${d.uiModal||'none'} ${String(d.uiTitle||'').slice(0,18)}`,
    `Save: ${d.saveOK?'OK':'FAILED'}  ${String(d.saveError||'').slice(0,38)}`,
    `long gaps: ${counters.longFrames} / max ${counters.longestGapMs}ms`,
    `CPU stalls: ${counters.cpuStalls} / max ${counters.longestCpuMs}ms`,
    `Autosave failures: ${counters.autosaveFailures}, last: ${counters.autosaveLast.slice(0,28)}`,
    `Quality: ${window.__AZ_JUICE_PERF?.quality}  downgrade: ${counters.recoveryDegrades}`,
    `Last JS error: ${String(window.__AZ_STABILITY265?.stats?.lastError||'none').slice(0,57)}`,
    `Combat load: ${window.__AZ_PERF268?.stats?.renderMode||'full'} / skips ${window.__AZ_PERF268?.stats?.skipped||0}`];
   for(let i=0;i<items.length;i++)ctx.fillText(items[i],48,391+i*30);ctx.restore();
  }
 };
 const api={version:'26.6',counters,log,sampleStart,sampleEnd,autosaveFailure,diagnostics,exportReport,drawDebug};
 window.__AZ_STABILITY266=api;
})();
