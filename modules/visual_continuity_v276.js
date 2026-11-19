'use strict';
/* ANT//ZERO v27.6 — visual continuity and bounded recovery of invalid actor coordinates.
 * This is a guardrail for corrupted positions, not an enemy-balance or physics
 * modification. Native Claude art, animation assets and saved data are untouched.
 */
(()=>{
 const metrics={version:'27.6',entityErrors:0,playerErrors:0,positionRecoveries:0,
   lastProblem:'',stage4to7Warnings:0};
 const lastGood=new WeakMap();
 function report(err,where){
  metrics.lastProblem=String(err?.stack||err).slice(0,1600);
  try{window.__AZ_STAGE_RECOVERY271?.onFrameError?.(err,'visual-continuity:'+where,G.sc)}catch(_){}
 }
 function entityError(err,e,isPlayer){
  metrics.entityErrors++;
  if(isPlayer)metrics.playerErrors++;
  report(err,(isPlayer?'player':'entity')+'-draw');
 }
 function recoverActor(sc){
  const p=sc?.player;if(!p)return;
  // World canvas is strictly 640×360; all current gameplay rooms live inside
  // the arena. A non-finite or wildly out-of-bounds coordinate cannot draw.
  const valid=Number.isFinite(p.x)&&Number.isFinite(p.y)&&
   p.x>=-32&&p.x<=672&&p.y>=-32&&p.y<=392;
  if(valid){lastGood.set(p,{x:p.x,y:p.y});return}
  const prev=lastGood.get(p);
  const x=prev?.x??(Number.isFinite(sc.world?.B?.cx)?sc.world.B.cx:320);
  const y=prev?.y??(Number.isFinite(sc.world?.B?.cy)?sc.world.B.cy:180);
  p.x=Math.max(12,Math.min(628,x));p.y=Math.max(12,Math.min(348,y));
  if(!Number.isFinite(p.vx)||Math.abs(p.vx)>5000)p.vx=0;
  if(!Number.isFinite(p.vy)||Math.abs(p.vy)>5000)p.vy=0;
  metrics.positionRecoveries++;
  const err=new Error('Non-finite or offscreen player coordinates safely restored');
  report(err,'player-position');
 }
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  recoverActor(this);
  try{return update0.apply(this,arguments)}finally{recoverActor(this)}
 };
 window.__AZ_VISIBILITY276={version:'27.6',metrics,entityError,recoverActor};
})();
