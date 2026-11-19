'use strict';
/* ANT//ZERO v27.4: non-destructive combat fault containment.
 * This is a *last resort* for a single corrupt NPC AI / projectile, not a
 * substitution for finding the original exception. Exact stacks are retained.
 * Normal AI, combat, loot, map selection, art and save payloads are untouched.
 */
(()=>{
 const VERSION='27.4',MAX=32;
 const log=[];
 const stats={version:VERSION,telegraphFaults:0,enemyFaults:0,projectileFaults:0,companionFaults:0,
  enemyFallbacks:0,companionFallbacks:0,quarantinedProjectiles:0,healthyEnemyTicks:0};
 function record(err,phase,entity){
  try{
   const sc=G.sc,type=String(entity?.type||entity?.role||entity?.kind||'unknown');
   const e={phase,type,layer:Number.isInteger(sc?.node?.layer)?sc.node.layer+1:null,
    campaign:String(sc?.campaign||''),message:String(err?.message||err||'Error').slice(0,340),
    stack:String(err?.stack||err||'').slice(0,2400)};
   log.push(e);if(log.length>MAX)log.shift();
   const cause=new Error(`[${phase}/${type}] ${e.message}`);cause.stack=e.stack;
   window.__AZ_STAGE_RECOVERY271?.onFrameError?.(cause,`v274-${phase}-${type}`,sc);
  }catch(_){/* telemetry must never terminate the simulation */}
 }
 function finite(v,d){return Number.isFinite(v)?v:d}
 // Rare entity failures must not destroy all ongoing simulation. If an
 // individual AI throws twice, retain its hitbox/hp/loot but substitute a
 // deliberately simple, bounded telegraphed chase until that room is over.
 function safeChase(e,dt,w,p){
  const step=Math.min(.05,Math.max(0,finite(dt,0)));
  e.spawnT=Math.max(0,finite(e.spawnT,0)-step);
  e.invul=Math.max(0,finite(e.invul,0)-step);
  e.flash=Math.max(0,finite(e.flash,0)-step);
  e.stun=0;
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.max(0.0001,Math.hypot(dx,dy));
  const a=Math.atan2(dy,dx);e.face=a;
  if(d>Math.max(25,finite(e.r,10)+finite(p.r,10)+5)){
   const v=Math.min(85,Math.max(14,finite(e.spd,35)))*step;
   e.x+=dx/d*Math.min(v,Math.max(0,d-22));
   e.y+=dy/d*Math.min(v,Math.max(0,d-22));
   e.walk=finite(e.walk,0)+step*5;
  }
  e.__az274Atk=Math.max(0,finite(e.__az274Atk,1.1)-step);
  if(d<finite(e.r,10)+finite(p.r,10)+5&&e.__az274Atk<=0){
   e.__az274Atk=1.6;
   try{p.hurt(Math.max(1,Math.min(20,finite(e.dmg,4)*.65)),e.x,e.y)}catch(ex){record(ex,'fallback-hit',e)}
  }
  try{w.constrain(e)}catch(ex){record(ex,'fallback-constrain',e)}
 }
 const enemy0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  if(this.__az274SafeAI){safeChase(this,dt,w,p);return}
  try{const result=enemy0.apply(this,arguments);stats.healthyEnemyTicks++;return result}
  catch(err){
   stats.enemyFaults++;this.__az274Faults=(this.__az274Faults||0)+1;
   record(err,'enemy-update',this);
   if(this.__az274Faults>=2){this.__az274SafeAI=true;stats.enemyFallbacks++;
    try{HUD.say('개체 AI 오류 복구','#ffd49e',`해당 개체만 기본 전투 행동으로 전환 · Shift+F3`)}catch(_){}}
   return; // original error is retained, the room continues normally
  }
 };
 const projectile0=Projectile.prototype.update;
 Projectile.prototype.update=function(dt,w){
  try{return projectile0.apply(this,arguments)}
  catch(err){stats.projectileFaults++;record(err,'projectile-update',this);
   this.dead=true;stats.quarantinedProjectiles++;return}
 };
 const companion0=Companion.prototype.update;
 Companion.prototype.update=function(dt,w,p,mode){
  if(this.__az274SafeComp){
   const step=Math.min(.05,Math.max(0,finite(dt,0)));
   this.x+=Math.max(-1,Math.min(1,p.x-this.x))*Math.min(42*step,Math.abs(p.x-this.x));
   this.y+=Math.max(-1,Math.min(1,p.y-this.y))*Math.min(42*step,Math.abs(p.y-this.y));
   return;
  }
  try{return companion0.apply(this,arguments)}
  catch(err){stats.companionFaults++;record(err,'companion-update',this);
   this.__az274Faults=(this.__az274Faults||0)+1;
   if(this.__az274Faults>=2){this.__az274SafeComp=true;stats.companionFallbacks++}
  }
 };
 // updateTele() in core removes the expired marker before calling its fn,
 // so a malformed boss callback cannot run forever on subsequent frames.
 function fault(err,t){stats.telegraphFaults++;record(err,'telegraph-callback',t)}
 window.__AZ_TELEGRAPH_GUARD274={version:VERSION,stats,log,fault,safeChase};
})();
