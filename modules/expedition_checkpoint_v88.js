'use strict';
/* ANT//ZERO v8.8 — Verified Expedition Route Checkpoints.
 * Scope: map -> chamber entry / failed checkpoint retry ONLY.
 * Do not mutate combat balance, random maps, artwork, settlement or save schema.
 * A route is committed as a restorable ENTRY record BEFORE the UI dismisses
 * the map and the new World replaces the current room. On failure it stays
 * on the map with its old, valid recovery point; selecting again retries.
 */
(()=>{
 const counters={version:'8.8',snapshots:0,snapshotRollbacks:0,routeAttempts:0,
  committed:0,routeWriteFailures:0,routeRejected:0,successfulRetries:0};
 const snap0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(...args){
  // Ordinary snapshots previously left a new in-memory S.run after failed disk
  // writes. This wrapper restores the earlier reference, including brood/danger
  // additions supplied by the existing snapshot wrappers.
  const prior=Save.data?.run,clock=this.autosaveClock;
  let ok=false;
  try{ok=snap0.apply(this,args)===true}catch(err){
   Save.lastOK=false;Save.lastError=String(err?.message||err);ok=false;
  }
  counters.snapshots++;
  if(!ok){if(Save.data)Save.data.run=prior;this.autosaveClock=clock;
   counters.snapshotRollbacks++;}
  return ok;
 };
 function route(scene,node){
  counters.routeAttempts++;
  if(scene.done||scene.training||scene.won||!scene.cleared||
    !scene.node?.next?.includes(node?.id)||
    node.layer!==scene.layer+1||node.visited||
    (node.secret&&scene.secretClues<4)){
   counters.routeRejected++;return false;
  }
  // A failed map snapshot must not silently leave an outdated stage/room.
  const old=Save.data.run;
  if(!old||old.stage!=='map'||old.nodeId!==scene.node.id){
   if(!scene.snapshot('map')){counters.routeWriteFailures++;return false;}
  }
  const saved=Save.data.run;
  if(!saved||!Save.validRun(saved)){counters.routeRejected++;return false;}
  // The checkpoint describes the NEXT room before any side-effects occur.
  // Re-entering an entry checkpoint already uses the same seeded World.
  const proposal={...saved,stage:'entry',nodeId:node.id,rooms:scene.rooms+1,
   layers:saved.layers.map(layer=>layer.map(n=>n.id===node.id?{...n,visited:true}:n)),
   p:{...saved.p,ward:scene.player.m.ward}};
  delete proposal.live;
  if(!Save.validRun(proposal)){counters.routeRejected++;return false;}
  Save.data.run=proposal;
  let ok=false;
  try{ok=Save.save()===true}catch(err){Save.lastOK=false;Save.lastError=String(err?.message||err);}
  if(!ok){Save.data.run=saved;counters.routeWriteFailures++;return false;}
  counters.committed++;
  if(scene.__az88LastRouteFailed)counters.successfulRetries++;
  scene.__az88LastRouteFailed=false;
  return true;
 }
 const open0=RunScene.prototype.openMap;
 RunScene.prototype.openMap=function(...args){
  const result=open0.apply(this,args);
  const modal=UI.modal;
  if(!modal||modal.type!=='map'||modal.__az88VerifiedRoute)return result;
  modal.__az88VerifiedRoute=true;
  const originalPick=modal.onPick,scene=this;
  modal.onPick=function(i,choice){
   const n=choice?.node;
   if(!n||!scene.node?.next?.includes(n.id)||
      (n.secret&&scene.secretClues<4)){counters.routeRejected++;return;}
   if(!route(scene,n)){
    scene.__az88LastRouteFailed=true;
    HUD.say('방 이동 저장 실패','#ff8d9d',
      '경로 지도 유지 · 저장소를 확인하고 같은 방을 다시 선택하세요');
    // In-map feedback remains visible even when the HUD is obscured.
    modal.__az88Error='저장 실패 — 다시 선택하여 재시도';
    return;
   }
   modal.__az88Error='';
   return originalPick.apply(this,arguments);
  };
  return result;
 };
 const draw0=UI.draw_map;
 if(typeof draw0==='function')UI.draw_map=function(x,m){
  const r=draw0.apply(this,arguments);
  if(m?.__az88Error){
   x.save();x.fillStyle='rgba(18,9,13,.92)';x.fillRect(407,106,466,31);
   T(x,m.__az88Error,640,128,{s:17,a:'center',c:'#ff9ca9'});
   x.restore();
  }
  return r;
 };
 window.__AZ_EXPEDITION88={counters,routeCommitted:()=>counters.committed};
})();
