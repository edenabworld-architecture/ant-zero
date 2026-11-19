'use strict';
/* ANT//ZERO v27.0 — chamber progression continuity.
 * Regression fix: non-combat chamber choice cards were opened without an
 * Escape callback. If the player dismissed the card (or another UI replaced
 * it), eventT was already <= 0 and no completion callback could ever run.
 * The room stayed uncleared and no exit was generated. The behaviour is
 * especially visible after the guardian in chambers 4–5.
 *
 * No changed loot tables, combat damage, save schema, art, or stage graph.
 */
(()=>{
 const version='27.0';
 const stats={version,escRecovered:0,orphanRecovered:0};
 const eventKinds=new Set(['rest','relic','event','secret','shop']);
 let trace=[];
 function note(kind,sc){trace.push({kind,room:sc?.rooms,layer:sc?.layer,at:Date.now()});if(trace.length>30)trace.shift()}
 const modes=['openRelic','openRest','openEvent','openSecretVault','openShopRoom'];
 for(const method of modes){
  const orig=RunScene.prototype[method];
  if(typeof orig!=='function')continue;
  RunScene.prototype[method]=function(cb){
   const sc=this;
   const result=orig.apply(this,arguments);
   const m=UI.modal;
   if(!m||m.type!=='cards')return result;
   const id=sc.node?.id, originalEsc=m.esc;
   if(!m.footer)m.footer='Esc · 보상 건너뛰고 다음 방으로';
   m.esc=()=>{
    if(UI.modal!==m)return;
    if(typeof originalEsc==='function')originalEsc.call(m);
    // Existing branch can legitimately replace this modal with another one.
    if(UI.modal!==m)return;
    UI.close();
    stats.escRecovered++;note('choice-skip-'+method,sc);
    // Skip means no loot; still finish this room and preserve its earned state.
    if(!sc.cleared&&typeof cb==='function')cb();
    else if(sc.node?.id===id&&!sc.cleared){sc.clearRoom();if(!sc.training)sc.snapshot('live')}
    try{HUD.say('다음 방 진행 가능','#b6e6c7','선택을 건너뛰었습니다 · 이동 통로로 진행')}catch(_){ }
   };
   return result;
  };
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const out=update0.apply(this,arguments),kind=this.node?.type;
  // A modal can disappear without onPick/esc (other menus, focus changes,
  // overlapping layer decorators). Such an orphan must not brick the run.
  if(eventKinds.has(kind)&&!this.cleared&&this.eventT<=0&&!UI.active&&
     !this.done&&!this.won&&this.player&&this.world){
   this.__az270OrphanFrames=(this.__az270OrphanFrames||0)+1;
   if(this.__az270OrphanFrames>=2){
    this.__az270OrphanFrames=0;
    this.clearRoom();
    stats.orphanRecovered++;note('orphan-event-'+kind,this);
    if(!this.training)this.snapshot('live');
    try{HUD.say('이동 통로 복구','#b6e6c7','완료 처리가 누락된 방을 복구했습니다')}catch(_){ }
   }
  }else this.__az270OrphanFrames=0;
  return out;
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){this.__az270OrphanFrames=0;return enter0.apply(this,arguments)};
 window.__AZ_ROOMFLOW270={version,stats,get trace(){return trace.slice()}};
})();
