'use strict';
/* ANT//ZERO v24.0 — Tapinoma ghost-ant coordinated ambush.
 * One rare-colony vertical slice. Works with the existing v16 Forge 'ghost'
 * scout/specialist/champion IDs; does not repaint original art or alter saves.
 * Every flank has a visible 0.72s landing telegraph; no invisible attacks.
 */
(function(){
 const VERSION='24.0-ghost-ant-ambush', COL='#dce9ff';
 const ids=['scout','specialist','champion'].map(r=>'forge_ghost_'+r);
 if(!ids.every(id=>ENEMY[id]&&typeof Enemy.prototype['ai_'+id]==='function'))throw Error('Ghost ant v24 requires v16 Colony Forge');
 const old=new Map(ids.map(id=>[id,Enemy.prototype['ai_'+id]]));
 const stats={ambushes:0,flankOrders:0,telegraphs:0,landings:0,evades:0,reveals:0,dashCounters:0,deflections:0,budgetDeferrals:0,restores:0};
 const isGhost=e=>!!e&&e.D?.forgeColony==='ghost'&&ids.includes(e.type);
 const alive=(s,e,w)=>s instanceof RunScene&&!s.done&&!s.cleared&&!s.training&&s.world===w&&w.enemies.includes(e)&&!e.dead;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(x)?x:a));
 const seed=e=>(((Math.round(e.x)*31)^(Math.round(e.y)*97)^(e.__azGhostCount||0)*7919)|0)>>>0;
 const validPos=(w,x,y,e)=>{
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<24||y<32||x>W-24||y>H-25)return false;
  if(typeof w.inside==='function'&&!w.inside(x,y,Math.max(8,e.r)))return false;
  if(w.obstacles?.some(o=>Math.hypot(x-o.x,y-o.y)<(o.r||0)+e.r+8))return false;
  return true;
 };
 function landing(e,p,w,flank){
  // Stable per-unit side preference; do not relocate behind a wall or offscreen.
  const direction=Math.atan2(e.y-p.y,e.x-p.x);
  const side=flank||((seed(e)&1)?1:-1);
  const radii=[60,72,88,102],angles=[.50,.84,1.12];
  for(const r of radii)for(const shift of angles){
   const a=direction+side*shift,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
   if(validPos(w,x,y,e))return {x,y};
  }
  return null;
 }
 function activeCount(w){return w.enemies.reduce((n,e)=>n+(isGhost(e)&&!e.dead&&(e.azGhostMode||0)>0&&e.azGhostMode<3?1:0),0)}
 function start(e,p,w,flank=0){
  const s=G.sc;
  if(!alive(s,e,w)||e.spawnT>0||e.stun>0||e.dead||e.azGhostMode>0||e.state==='forge_warn'||e.wind>0||w.tele.length>=7||activeCount(w)>=2){stats.budgetDeferrals++;return false}
  const side=flank||((seed(e)&1)?1:-1);const to=landing(e,p,w,side);if(!to){stats.deflections++;e.azGhostCd=1.6;return false}
  e.azGhostMode=1;e.azGhostTimer=.34;e.azGhostCd=e.D.forgeRole==='champion'?7.2:8.8;
  e.azGhostX=to.x;e.azGhostY=to.y;e.azGhostSide=side;e.azGhostCount=(e.azGhostCount||0)+1;
  e.state='chase';e.wind=0;e.lunge=.25;
  FX.ring(e.x,e.y,e.r+13,COL,.32,1);Sfx.play('warn');stats.ambushes++;
  return true;
 }
 function fire(e,p,w){
  if(w.projs.length>=114){stats.budgetDeferrals++;return}
  const a=Math.atan2(p.y-e.y,p.x-e.x),n=e.D.forgeRole==='champion'?5:3;
  for(let i=0;i<n&&w.projs.length<114;i++){
   const off=(i-(n-1)/2)*.16;
   w.projs.push(new Projectile(e.x,e.y,a+off,115,{team:'e',dmg:e.dmg*.23,col:COL,life:2.2,r:2.4,tangle:.42}));
  }
 }
 function materialize(e,p,w){
  if(e.dead)return;
  const x=e.azGhostX,y=e.azGhostY;
  e.azGhostMode=3;e.azGhostTimer=.65;e.azGhostCd=Math.max(e.azGhostCd||0,5.5);
  w.tele=w.tele.filter(t=>t.azGhostSource240!==e);
  if(!validPos(w,x,y,e)){stats.deflections++;return}
  // The landing point was visible on the world for the entire hidden phase.
  e.x=x;e.y=y;if(typeof w.constrain==='function')w.constrain(e);
  FX.burst(e.x,e.y,9,[COL,'#a6b6ef','#fff'],56,.3,1);
  FX.ring(e.x,e.y,30,COL,.3,2);Sfx.play('spit');
  if(Math.hypot(p.x-e.x,p.y-e.y)<29+p.r&&p.dashT<=0&&p.inv<=0){
   p.hurt(e.dmg*.65,e.x,e.y);
  }else stats.evades++;
  fire(e,p,w);stats.landings++;
 }
 function tick(e,dt,p,w,base){
  const s=G.sc;
  if(!alive(s,e,w))return base.call(e,dt,p,w);
  e.azGhostCd=Math.max(0,(e.azGhostCd??(1.5+seed(e)%4)) - dt);
  const m=e.azGhostMode||0;
  if(m===1){
   e.azGhostTimer-=dt;e.lunge=.2;
   if(e.azGhostTimer<=0){
    if(w.tele.length>=8){e.azGhostMode=3;e.azGhostTimer=.65;e.azGhostCd=Math.max(e.azGhostCd||0,5);stats.budgetDeferrals++;return}
    e.azGhostMode=2;e.azGhostTimer=.72;
    // Telegraph has no attack callback; save/reload can't create unseen hits.
    w.tele.push({kind:'circle',owner:null,x:e.azGhostX,y:e.azGhostY,r:32,t:0,dur:.72,col:COL,azGhost240:true,azGhostSource240:e});
    FX.ring(e.azGhostX,e.azGhostY,32,COL,.72,1);stats.telegraphs++;
   }
   return;
  }
  if(m===2){e.azGhostTimer-=dt;if(e.azGhostTimer<=0)materialize(e,p,w);return}
  if(m===3){e.azGhostTimer-=dt;if(e.azGhostTimer<=0){e.azGhostMode=0;e.azGhostTimer=0;e.state='chase';e.forgeCD=Math.max(e.forgeCD||0,1)}return}
  if(e.azGhostCd===0&&e.state==='chase'&&Math.hypot(p.x-e.x,p.y-e.y)<175&&w.tele.length<6){
   if(start(e,p,w)){
    // Champion orders one opposite-side flank; never exceeds two hidden threats.
    if(e.D.forgeRole==='champion'){
     const allies=w.enemies.filter(v=>v!==e&&isGhost(v)&&!v.dead&&v.spawnT<=0&&(v.azGhostMode||0)===0&&Math.hypot(v.x-e.x,v.y-e.y)<130);
     const ally=allies[0];if(ally&&start(ally,p,w,-e.azGhostSide)){stats.flankOrders++;}
    }
    return;
   }
  }
  // The v16 blink no longer competes with this complete telegraphed ambush.
  // Retain native steering, collision and melee attack without stacking moves.
  if(e.state==='forge_warn'){e.state='chase';e.st=0}
  const d=Math.hypot(e.x-p.x,e.y-p.y),role=e.D.forgeRole;
  const desired=role==='champion'?63:role==='specialist'?49:43;
  if(d>desired+17)e.steer(dt,p.x,p.y,e.spd*(role==='scout'?1.03:.82));
  else if(d<desired-14)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.61);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,dt*6);
  if(d<e.r+p.r+4)e.melee(dt,p,e.r+p.r+4,e.spd*.7);
 }
 for(const id of ids){const base=old.get(id);Enemy.prototype['ai_'+id]=function(dt,p,w){return tick(this,dt,p,w,base)}}
 // Hitting an elusive target is rewarding; it always exposes the ant,
 // including during fade. Damage is never ignored or postponed.
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){
  if(isGhost(this)&&!this.dead&&(this.azGhostMode===1||this.azGhostMode===2)){
   this.azGhostMode=3;this.azGhostTimer=.8;this.azGhostCd=Math.max(6,this.azGhostCd||0);this.state='chase';
   const w=G.sc?.world;if(w)w.tele=w.tele.filter(t=>t.azGhostSource240!==this);
   stats.reveals++;FX.ring(this.x,this.y,22,'#c3f4ee',.24,2);
  }
  return hurt0.apply(this,arguments);
 };
 // Dashing through the openly marked arrival circle scatters the ambush.
 // This counterplay works for every weapon; no bespoke inventory is required.
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const p=this.player,w=this.world;
  if(w&&p&&p.dashT>0&&!this.done&&!this.cleared&&!this.training){
   for(const e of w.enemies){
    if(!isGhost(e)||e.dead||e.azGhostMode!==2)continue;
    if(Math.hypot(p.x-e.azGhostX,p.y-e.azGhostY)>34+p.r)continue;
    e.azGhostMode=3;e.azGhostTimer=.8;e.azGhostCd=Math.max(6,e.azGhostCd||0);
    e.stun=Math.max(e.stun||0,.5);w.tele=w.tele.filter(t=>t.azGhostSource240!==e);stats.dashCounters++;
    FX.ring(e.azGhostX,e.azGhostY,34,'#b7ffef',.35,2);Sfx.play('dash');
   }
  }
  return update0.apply(this,arguments);
 };
 // Keep the body readable: a pale outline persists while partially hidden.
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){
  if(!isGhost(this)||this.dead||!this.azGhostMode)return draw0.apply(this,arguments);
  c.save();try{c.globalAlpha*=this.azGhostMode===2?.28:this.azGhostMode===1?.6:1;draw0.apply(this,arguments)}finally{c.restore()}
  if(this.azGhostMode===2){
   c.save();try{
    c.strokeStyle=COL;c.globalAlpha=.58;c.lineWidth=1;
    c.beginPath();c.ellipse(this.x,this.y,this.r+3,(this.r+3)*.72,0,0,TAU);c.stroke();
    c.globalAlpha=.65;c.strokeStyle='#b4ffff';c.beginPath();c.arc(this.azGhostX,this.azGhostY,32,0,TAU);c.stroke();
   }finally{c.restore()}
  }
 };
 // Lost telegraphs are never silently executed after load. The ant returns
 // visible and waits before its next attempt; old saves need no migration.
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok)return ok;
  for(const e of s.world.enemies)if(isGhost(e)){
   if((e.azGhostMode||0)>0)stats.restores++;
   e.azGhostMode=0;e.azGhostTimer=0;e.azGhostCd=Math.max(1.5,clamp(e.azGhostCd||0,0,20));
   e.azGhostX=e.x;e.azGhostY=e.y;
  }
  return ok;
 };
 window.__AZ_GHOST240={version:VERSION,stats,ids,isGhost,landing,start,tick,activeCount};
})();
