'use strict';
/* ANT//ZERO v24.2 — MYRMECIA BULLDOG PACK DUEL
 * Integrates the existing Forge bulldog colony. A three-role rare encounter:
 * scout = leaping fang; specialist = needle sting; champion = pack captain
 * with a stronger aimed sting and one visible wingman lunge.
 * Strong eyesight / long jaws are inspired by Myrmecia; this coordinated
 * ranged 'marksman' fantasy is deliberately fictional gameplay.
 * No new texture or art rewrite; all combat warnings can be evaded/cancelled.
 */
(function(){
 const VERSION='24.2-bulldog-duel',ID='bulldog',COL='#f9ad6b',DANGER='#ff684d';
 const ids=['scout','specialist','champion'].map(r=>'forge_'+ID+'_'+r);
 if(!ids.every(id=>ENEMY[id]&&typeof Enemy.prototype['ai_'+id]==='function'))throw Error('Bulldog v24.2 requires colony forge v16');
 const previous=new Map(ids.map(id=>[id,Enemy.prototype['ai_'+id]]));
 const stats={warns:0,pounces:0,stings:0,contacts:0,evades:0,counters:0,flankOrders:0,interrupted:0,limits:0,blocked:0,restored:0,visuals:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a));
 const isBulldog=e=>!!e&&!e.dead&&e.D?.forgeColony===ID&&ids.includes(e.type);
 const valid=(e,w)=>isBulldog(e)&&G.sc instanceof RunScene&&G.sc.world===w&&!G.sc.training&&!G.sc.done&&!G.sc.cleared&&w.enemies.includes(e);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const role=e=>e.D.forgeRole;
 const clock=e=>e.azBDClock||0;
 const busy=e=>(e.azBDMode||0)!==0;
 const nextCd=e=>role(e)==='champion'?6.8:role(e)==='specialist'?5.3:4.3;
 function initialize(e){if(!Number.isFinite(e.azBDCd)){e.azBDCd=1+(Math.abs(Math.floor(e.x*3+e.y))%7)*.22;e.azBDMode=0;e.azBDClock=0;e.azBDHit=0;e.azBDOrder=0;}}
 function aliveThreatCount(w){return w.enemies.reduce((n,e)=>n+(isBulldog(e)&&[1,2].includes(e.azBDMode)?1:0),0)}
 const segDist=(x,y,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,d=dx*dx+dy*dy||1,t=clamp(((x-ax)*dx+(y-ay)*dy)/d,0,1);return Math.hypot(x-ax-dx*t,y-ay-dy*t)};
 function clearWarn(e,w){if(w?.tele)w.tele=w.tele.filter(t=>t.azBD242!==e)}
 function cancel(e,w,why='interrupt'){
  if(!busy(e))return false;
  clearWarn(e,w);e.azBDMode=0;e.azBDClock=0;e.azBDHit=0;e.azBDCd=Math.max(nextCd(e)*.65,e.azBDCd||0);
  e.state='chase';e.wind=0;e.st=0;e.stun=Math.max(e.stun||0,why==='counter'?.52:.27);
  if(why==='counter')stats.counters++;else stats.interrupted++;
  FX.ring(e.x,e.y,e.r+12,'#c5fbda',.26,2);
  return true;
 }
 function start(e,p,w,kind=role(e)==='scout'?'pounce':'sting',ordered=false){
  if(!valid(e,w)||e.spawnT>0||e.stun>0||e.wind>0||busy(e)||e.state==='forge_warn'||
     w.tele.length>=7||w.projs.length>=92||aliveThreatCount(w)>=2){stats.limits++;return false}
  const d=dist(e,p);if(d<27||d>280||(kind==='pounce'&&d>135)){stats.limits++;return false}
  const a=Math.atan2(p.y-e.y,p.x-e.x),locked={x:p.x,y:p.y};
  // No zero-warning leap through a solid wall. Projectile will also use swept collision.
  if(kind==='pounce'&&typeof w.los==='function'&&!w.los(e.x,e.y,locked.x,locked.y)){stats.blocked++;return false}
  const duration=kind==='pounce'?.68:role(e)==='champion'?1.02:.84;
  e.state='chase';e.wind=0;e.azBDMode=1;e.azBDKind=kind;e.azBDClock=duration;
  e.azBDTargetX=locked.x;e.azBDTargetY=locked.y;e.azBDFace=a;e.azBDHit=0;e.azBDOrdered=ordered?1:0;e.face=a;
  e.azBDCd=nextCd(e);e.lunge=.35;
  w.tele.push({kind:'line',owner:null,x:e.x,y:e.y,a,len:Math.min(300,d+40),w:kind==='pounce'?17:12,t:0,dur:duration,col:kind==='pounce'?DANGER:COL,azBD242:e});
  FX.ring(e.x,e.y,e.r+12,COL,.4,1);Sfx.play('warn');stats.warns++;
  return true;
 }
 function sting(e,p,w){
  if(w.projs.length>=94){stats.limits++;return}
  const aim=e.azBDFace||0,n=role(e)==='champion'?3:1,damage=role(e)==='champion'?.32:.73;
  for(let i=0;i<n&&w.projs.length<94;i++){
   const a=aim+(i-(n-1)/2)*.105;
   w.projs.push(new Projectile(e.x+Math.cos(a)*(e.r+4),e.y+Math.sin(a)*(e.r+4),a,210,
    {team:'e',dmg:Math.max(1,e.dmg*damage),col:COL,life:1.7,r:role(e)==='champion'?3.1:2.9,venom:role(e)==='champion'?1.3:.8,big:true}));
  }
  FX.dir(e.x,e.y,aim,5,[COL,'#fff'],72,.3,.2);Sfx.play('spit');stats.stings++;
 }
 function safeMove(e,w,x,y){
  if(x<24||y<28||x>W-24||y>H-28)return false;
  if(typeof w.inside==='function'&&!w.inside(x,y,e.r))return false;
  if(w.obstacles?.some(o=>Math.hypot(x-o.x,y-o.y)<(o.r||0)+e.r+2))return false;
  return true;
 }
 function pounce(e,p,w,dt){
  // No teleport. Advance in short swept steps and stop before collision.
  const speed=role(e)==='champion'?310:role(e)==='specialist'?278:258;
  const step=speed*dt,dx=Math.cos(e.azBDFace)*step,dy=Math.sin(e.azBDFace)*step;
  const n=Math.max(1,Math.ceil(step/6));
  for(let i=0;i<n;i++){
   const nx=e.x+dx/n,ny=e.y+dy/n;if(!safeMove(e,w,nx,ny)){e.azBDClock=0;stats.blocked++;break}
   e.x=nx;e.y=ny;
   if(!e.azBDHit&&dist(e,p)<e.r+p.r+5){
    e.azBDHit=1;const applied=p.hurt(e.dmg*1.03,e.x,e.y);
    if(applied){p.venomT=Math.max(p.venomT||0,.7);stats.contacts++}else stats.evades++;
    e.azBDClock=0;break;
   }
  }
  e.walk+=dt*25;
 }
 function finish(e,w){clearWarn(e,w);e.azBDMode=3;e.azBDClock=.65;e.azBDHit=0;e.azBDCd=Math.max(nextCd(e),e.azBDCd||0);e.state='chase'}
 function tick(e,dt,p,w,base){
  if(!valid(e,w))return base.call(e,dt,p,w);
  initialize(e);const step=clamp(dt,0,.05);e.azBDCd=Math.max(0,e.azBDCd-step);
  if(e.state==='forge_warn'){e.state='chase';e.st=0}
  if(e.azBDMode===1){
   e.azBDClock-=step;e.face+=angDiff(e.face,e.azBDFace)*Math.min(1,step*15);
   if(e.azBDClock<=0){
    clearWarn(e,w);
    if(e.azBDKind==='sting'){sting(e,p,w);finish(e,w)}
    else{e.azBDMode=2;e.azBDClock=.36;stats.pounces++;}
   }
   return;
  }
  if(e.azBDMode===2){pounce(e,p,w,step);e.azBDClock-=step;if(e.azBDClock<=0)finish(e,w);return}
  if(e.azBDMode===3){e.azBDClock-=step;if(e.azBDClock<=0){e.azBDMode=0;e.azBDClock=0}return}
  // Champion coordinates a single visible wingman leap; squad threat budget applies.
  if(role(e)==='champion'&&e.azBDCd<=0&&dist(e,p)<235&&w.tele.length<=4){
   const mates=w.enemies.filter(a=>a!==e&&isBulldog(a)&&a.spawnT<=0&&a.stun<=0&&!busy(a)&&role(a)==='scout'&&(a.azBDCd||0)<=0&&dist(a,e)<150&&dist(a,p)<135);
   if(mates.length){
    const a=mates.sort((a,b)=>dist(a,p)-dist(b,p))[0];
    if(start(e,p,w,'sting')&&start(a,p,w,'pounce',true))stats.flankOrders++;
    return;
   }
  }
  if(e.azBDCd<=0&&dist(e,p)>35&&dist(e,p)<(role(e)==='scout'?135:250)){
   if(start(e,p,w,role(e)==='scout'?'pounce':'sting'))return;
   e.azBDCd=.65;
  }
  const ideal=role(e)==='champion'?130:role(e)==='specialist'?107:55,d=dist(e,p);
  if(d>ideal+15)e.steer(step,p.x,p.y,e.spd*(role(e)==='scout'?1.12:.87));
  else if(d<ideal-16)e.steer(step,e.x+(e.x-p.x),e.y+(e.y-p.y),e.spd*.79);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,step*7);
  if(d<e.r+p.r+3)e.melee(step,p,e.r+p.r+3,e.spd*.6);
 }
 for(const id of ids){const base=previous.get(id);Enemy.prototype['ai_'+id]=function(dt,p,w){return tick(this,dt,p,w,base)}}
 // Only genuinely damaging hits interrupt the aimed windup.
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){const oldHp=this.hp;const out=hurt0.apply(this,arguments);
  if(isBulldog(this)&&this.hp<oldHp&&this.azBDMode===1)cancel(this,G.sc?.world,'interrupt');
  return out;
 };
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){if(isBulldog(this))clearWarn(this,G.sc?.world);return die0.apply(this,arguments)};
 // Player dash through a visible attack lane cuts the windup and opens a punish.
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  if(!this.done&&!this.cleared&&!this.training&&this.world&&this.player?.dashT>0){
   const p=this.player,w=this.world;
   for(const e of w.enemies){if(!isBulldog(e)||e.azBDMode!==1)continue;
    const x=e.x,y=e.y,bx=e.azBDTargetX,by=e.azBDTargetY;
    if(segDist(p.x,p.y,x,y,bx,by)<=p.r+12){
     if(cancel(e,w,'counter')){Sfx.play('dash');FX.ring(p.x,p.y,25,'#b8fff5',.35,2)}
    }
   }
  }
  return update0.apply(this,arguments);
 };
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){draw0.apply(this,arguments);
  if(!isBulldog(this)||!busy(this))return;
  c.save();try{
   const k=this.azBDMode===1?.62:this.azBDMode===2?.45:.22;
   c.strokeStyle=this.azBDKind==='pounce'?DANGER:COL;c.globalAlpha=k;c.lineWidth=1.6;
   c.beginPath();c.arc(this.x,this.y,this.r+6,0,TAU);c.stroke();
   if(this.azBDMode===1){c.beginPath();c.moveTo(this.x,this.y);c.lineTo(this.azBDTargetX,this.azBDTargetY);c.stroke();}
  }finally{c.restore()}stats.visuals++;
 };
 // Telegraph closures are not persisted. Resume visible, with a fair re-warning.
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);if(!ok||!s.world)return ok;
  for(const e of s.world.enemies){if(!isBulldog(e))continue;
   initialize(e);if(busy(e))stats.restored++;
   e.azBDMode=0;e.azBDClock=0;e.azBDHit=0;e.azBDKind='';e.state='chase';e.wind=0;e.st=0;
   e.azBDCd=Math.max(1.7,clamp(e.azBDCd,0,18));clearWarn(e,s.world);
  }
  return ok;
 };
 window.__AZ_BULLDOG242={version:VERSION,ids,stats,isBulldog,initialize,dist,segDist,start,tick,sting,pounce,cancel,clearWarn,aliveThreatCount};
})();
