'use strict';
/* v8.1 — Expedition settlement transaction safety.
   Installed after all Claude/brood/danger wrappers. A failed mandatory save
   must not announce a completed run or silently discard the pending rewards.
   Never touches art, AI, spawn tables or the success-path award equations. */
(()=>{
 const previous=RunScene.prototype.finish;
 const metrics={attempts:0,committed:0,rolledBack:0,retries:0,saveCalls:0};
 RunScene.prototype.finish=function(win,quit){
  if(this.done||this.training)return previous.apply(this,arguments);
  const restarting=!!this.__az81SettlementPending;
  metrics.attempts++;if(restarting)metrics.retries++;
  const before=JSON.stringify(Save.data),firstClear=this.firstClearShards;
  const oldSave=Save.save;
  let failed=false,failReason='',saves=0,result;
  Save.save=function(){
   if(failed)return false;
   let ok=false;
   try{ok=oldSave.apply(this,arguments)===true}catch(err){
    Save.lastOK=false;Save.lastError=String(err&&err.message||err);ok=false;
   }
   saves++;metrics.saveCalls++;
   if(!ok){failed=true;failReason=Save.lastError||'브라우저 저장 확인 실패'}
   return ok;
  };
  try{result=previous.apply(this,arguments)}catch(err){
   failed=true;failReason=String(err&&err.message||err);
  }finally{Save.save=oldSave}
  if(!failed&&saves>0){
   metrics.committed++;this.__az81SettlementPending=false;
   return result;
  }
  // All game-side settlement wrappers are restored as a single transaction.
  // The player's previous live checkpoint remains on disk if storage is full.
  try{Save.data=JSON.parse(before)}catch(_){/* snapshot was produced by JSON.stringify */}
  this.done=false;this.firstClearShards=firstClear;
  this.__az81SettlementPending=true;metrics.rolledBack++;
  Save.lastOK=false;
  Save.lastError=failReason||'원정 보상 저장이 완료되지 않았습니다';
  if(typeof UI!=='undefined'){
   UI.close();
   UI.open({type:'info',title:'원정 정산 저장 실패',
    lines:['보상·원정 기록을 저장하지 못했습니다.',
           '보상은 아직 확정되지 않았고, 원정 종료도 보류했습니다.',
           '브라우저의 저장공간을 확인한 뒤 다시 시도해 주세요.',
           '원인: '+Save.lastError.slice(0,150)],
    btn:'저장 다시 시도',count:()=>1,
    onPick:()=>{UI.close();this.finish(win,quit)},
    esc:()=>{/* Prevent exiting an unsettled, otherwise won run. */}});
  }
  return false;
 };
 window.__AZ_SETTLEMENT81={version:'8.1',metrics};
})();
