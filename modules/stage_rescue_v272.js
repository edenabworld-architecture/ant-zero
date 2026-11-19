'use strict';
/* ANT//ZERO v27.2 — broken-room escape and save-safe expedition continuity.
 * Explicit opt-in on the recovery overlay only; NO free loot/XP/room credit.
 * Rebuild map view from the verified room-entry checkpoint. The existing
 * RunScene.enterResume(map) path opens the next-node selector without running
 * the broken enemy/room update. This cannot skip a terminal boss encounter.
 */
(()=>{
 const stats={version:'27.2',skips:0,unavailable:0,failed:0,lastReason:'',lastCampaign:'',lastLayer:0};
 const copy=o=>{try{return JSON.parse(JSON.stringify(o))}catch(_){return null}};
 function inspect(scene,snapshot){
  if(!(scene instanceof RunScene))return '원정 장면 아님';
  const raw=copy(snapshot||Save?.data?.run);
  if(!raw||!Save.validRun(raw))return '유효한 방 저장 없음';
  const node=raw.layers?.flat().find(n=>n.id===raw.nodeId);
  if(!node||!Array.isArray(node.next)||!node.next.length||node.type==='boss')return '다음 지도 없음';
  if(scene.node?.id!==raw.nodeId||scene.campaign!==raw.campaign)return '현재 방과 저장 불일치';
  if(!node.next.some(id=>raw.layers.flat().some(x=>x.id===id&&(!x.secret||raw.secretClues>=4))))return '이동 가능한 출구 없음';
  return '';
 }
 function skip(scene,snapshot){
  const raw=copy(snapshot||Save?.data?.run),reason=inspect(scene,raw);
  if(reason){stats.unavailable++;stats.lastReason=reason;return null}
  const oldRun=Save.data?.run,oldScene=G.sc,oldModal=UI.modal;
  let originalBytes=null;
  try{originalBytes=localStorage.getItem(Save.primary)}catch(_){/* browser may block storage */}
  try{
   raw.stage='map';delete raw.live;
   // Map view has no rewards and never invokes a potentially broken room AI.
   UI.close();const next=new RunScene({resume:raw});next.enter();
   if(next?.constructor!==RunScene||next?.node?.id!==raw.nodeId||
      next?.campaign!==raw.campaign||!UI.modal||UI.modal.type!=='map'||
      !Save.validRun(Save.data?.run)||Save.data.run.stage!=='map'||Save.lastOK===false)
    throw Error('map re-entry/save verification failed');
   stats.skips++;stats.lastCampaign=raw.campaign;stats.lastLayer=next.layer+1;
   stats.lastReason='';return next;
  }catch(error){
   stats.failed++;stats.lastReason=String(error?.message||error).slice(0,240);
   if(Save.data)Save.data.run=oldRun;
   try{if(originalBytes!==null)localStorage.setItem(Save.primary,originalBytes)}catch(_){/* existing backup remains intact */}
   G.sc=oldScene;try{UI.close();if(oldModal)UI.modal=oldModal}catch(_){ }
   window.__AZ_STAGE_RECOVERY271?.report?.(error,'safe-map-recovery',scene);
   return null;
  }
 }
 window.__AZ_STAGE_RESCUE272={version:'27.2',stats,inspect,skip};
})();
