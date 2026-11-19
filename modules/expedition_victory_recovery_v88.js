'use strict';
/* ANT//ZERO v8.8 — recoverable boss victory before reward settlement.
 * Reuses existing RunState, persisted save envelope and v8.1 transactional
 * settlement. The only new stage is 'pending_victory', which cannot be
 * mistaken for a route-map save. No rewards are paid until finish() commits.
 */
(()=>{
 const stats={version:'8.8',pendingWritten:0,pendingWriteFailed:0,resumed:0,rejected:0};
 const valid0=Save.validRun;
 Save.validRun=function(r){
  if(r?.stage!=='pending_victory')return valid0.call(this,r);
  const node=r?.layers?.flat().find(n=>n.id===r.nodeId);
  const ok=!!node&&node.type==='boss'&&node.layer===6&&r.rooms===7&&
   r.live?.globals?.cleared===true&&r.victory?.version===1&&
   Number.isFinite(r.victory.winT)&&r.victory.winT>=0&&
   valid0.call(this,{...r,stage:'live'});
  if(!ok)stats.rejected++;
  return !!ok;
 };
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(...args){
  const was=this.cleared,result=clear0.apply(this,args);
  if(was||this.node?.type!=='boss'||!this.won||this.training||this.done)return result;
  // Capture the won scene atomically in ONE wrapped snapshot Save.save call.
  // The save wrappers for cargo, danger samples, HQ etc. remain active.
  const old=Save.save,win=this.won,scene=this;
  this.won=false;
  Save.save=function(){
   if(Save.data?.run){Save.data.run.stage='pending_victory';
    Save.data.run.victory={version:1,winT:Math.max(0,Math.min(15,scene.winT||0))};}
   return old.apply(this,arguments);
  };
  try{
   if(this.snapshot('live'))stats.pendingWritten++;
   else{stats.pendingWriteFailed++;
    HUD.say('승리 임시 저장 실패','#ff8d9d','정산 저장은 다시 시도할 수 있습니다');}
  }finally{Save.save=old;this.won=win;}
  return result;
 };
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){
  if(r.stage!=='pending_victory')return resume0.apply(this,arguments);
  if(!Save.validRun(r))return resume0.apply(this,arguments);
  // Preserve the serialized pending record in Save.data.run while the original
  // loader takes the full live-room restoration path.
  const live={...r,stage:'live'};
  const result=resume0.call(this,live);
  if(this.node?.type==='boss'&&this.cleared){
   this.won=true;this.done=false;this.timeScale=0.3;
   this.winT=Math.max(0.05,Math.min(1,r.victory.winT));
   this.pendingLv=0;this.pendingEquip=[];
   UI.close();
   stats.resumed++;
   HUD.say('모후 처치 기록 복원','#a9f5d1','승리 확정 · 정산으로 이어집니다');
  }
  return result;
 };
 window.__AZ_VICTORY88={stats};
})();
