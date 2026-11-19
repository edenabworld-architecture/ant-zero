'use strict';
/* ANT//ZERO v23.8 — TRAPJAW PACK HUNT
 * Completes v23.7 snap-trap mechanics without replacing authored art.
 * Deliberate counterplay: dash clears traps; a committed melee swing can break
 * traps, champions need two hits; patrols coordinate without a damage buff.
 */
(function(){
 const v237=window.__AZ_TRAP237;
 if(!v237||window.__AZ_TRAP238)return;
 const VERSION='23.8-trapjaw-pack-hunt';
 const COLORS={safe:'#80dfd3',arming:'#f4d4a0',armed:'#ffbe7a',elite:'#ff836d'};
 const stats={struck:0,broken:0,eliteCracked:0,rallies:0,routeHints:0};
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const valid=sc=>sc instanceof RunScene&&sc.world&&sc.player&&!sc.done&&!sc.cleared&&!sc.training;
 const same=(e,w)=>e&&!e.dead&&e.spawnT<=0&&e.D?.forgeColony==='trapjaw'&&w.enemies.includes(e);
 const live=w=>w?.__azJawTraps237||[];
 const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)/.76);
 const passage=(w,x,y,r=12)=>w.inside(x,y,r)&&!w.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+r+6)&&
  !(w.hazards||[]).some(h=>Math.hypot(x-h.x,y-h.y)<h.r+r*.5);
 function safeExit(sc,range=83){
  if(!valid(sc))return null;
  const w=sc.world,p=sc.player,active=live(w).filter(t=>t.life>0);
  if(!active.length)return null;
  const cache=sc.__azTrap238Path;
  if(cache?.w===w&&cache.count===active.length&&(sc.clock||0)<cache.until&&Math.hypot(cache.px-p.x,cache.py-p.y)<12)return cache.path;
  let best=null;
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,off=range*(i%2?1:.8),x=p.x+Math.cos(a)*off,y=p.y+Math.sin(a)*off*.82;
   if(!passage(w,x,y,11)||!w.los(p.x,p.y,x,y))continue;
   const clearance=Math.min(...active.map(t=>dist({x,y},t)-t.r));
   if(clearance<17)continue;
   // A suggested escape must not pass through a second armed trap.
   const crossing=active.some(t=>[.4,.65,.9].some(step=>Math.hypot(p.x+(x-p.x)*step-t.x,(p.y+(y-p.y)*step-t.y)/.76)<t.r+9&&
     Math.hypot(p.x-t.x,(p.y-t.y)/.76)>t.r+10));
   if(crossing)continue;
   const score=clearance*.6+off*.12-(w.projs||[]).filter(pr=>Math.hypot(pr.x-x,pr.y-y)<23).length*12;
   if(!best||score>best.score)best={x,y,score,clearance};
  }
  sc.__azTrap238Path={w,count:active.length,px:p.x,py:p.y,until:(sc.clock||0)+.18,path:best};
  return best;
 }
 function disarm(sc,t,reason){
  const a=live(sc.world),idx=a.indexOf(t);if(idx<0)return false;
  a.splice(idx,1);stats.broken++;v237.stats.disarmed++;
  FX.ring(t.x,t.y,t.r+6,COLORS.safe,.33,2);FX.burst(t.x,t.y,5,[COLORS.safe,'#eaffec','#9c7b4d'],48,.28,2);
  if(reason==='swing')Sfx.play('pick');return true;
 }
 function meleeSweep(p,w){
  const sc=G.sc;if(!valid(sc)||sc.world!==w||p.dashT>0)return 0;
  const reach=(30+(p.m?.range||0))*(p.weapon==='lance'?2.2:p.weapon==='ram'?1.3:1),arc=p.weapon==='lance'?.5+.25*((p.m?.arc||1)-1):(p.m?.arc||1)*2*(p.weapon==='ram'?1.45:1),swung=p.atkT>0;
  if(!swung||p.weapon==='spit')return 0;
  let count=0;
  for(const t of live(w).slice()){
   if(t.life<=0||t.arm>0)continue;
   const distance=Math.hypot(p.x-t.x,p.y-t.y);
   if(distance>reach+t.r*.27||!w.los(p.x,p.y,t.x,t.y))continue;
   const angle=Math.atan2(t.y-p.y,t.x-p.x),diff=Math.atan2(Math.sin(angle-p.face),Math.cos(angle-p.face));
   if(Math.abs(diff)>arc/2)continue;
   if(count>=2)break;stats.struck++;count++;
   if(t.elite&&(t.integrity??2)>1){t.integrity=(t.integrity??2)-1;stats.eliteCracked++;FX.ring(t.x,t.y,16,COLORS.armed,.24,2)}
   else disarm(sc,t,'swing');
  }
  return count;
 }
 const attack0=Player.prototype.attack;
 Player.prototype.attack=function(w){const started=this.atkT<=0,out=attack0.apply(this,arguments);
  if(started&&this.atkT>0&&w===G.sc?.world)meleeSweep(this,w);return out};
 const plant0=v237.plant;
 v237.plant=function(owner,w,x,y,elite){const prior=live(w).length,ok=plant0.apply(this,arguments);
  if(!ok)return ok;
  const now=live(w);if(now.length<=prior)return ok;
  const t=now[now.length-1];t.arm=Math.max(t.arm,.72);t.integrity=elite?2:1;t.__azHunt238=true;
  // Champion rally: exactly one short pursuit window; same-colony patrol only.
  if(elite&&owner?.D?.forgeRole==='champion'){
   const allies=w.enemies.filter(e=>e!==owner&&same(e,w)&&dist(e,owner)<115).slice(0,3);
   if(allies.length){for(const e of allies)e.__azJawRush238=Math.max(e.__azJawRush238||0,1.8);
    stats.rallies++;FX.ring(owner.x,owner.y,32,COLORS.armed,.3,2)}
  }
  return ok};
 const steer0=Enemy.prototype.steer;
 Enemy.prototype.steer=function(dt,tx,ty,spd){
  if(this.__azJawRush238>0&&same(this,G.sc?.world)){
   this.__azJawRush238=Math.max(0,this.__azJawRush238-dt);
   spd*=1.13; // no damage/HP/loot change
  }
  return steer0.call(this,dt,tx,ty,spd)};
 // Keep new rally state ephemeral on load: never let unsupported AI counters
 // resurrect a stale timed charge through a legacy checkpoint.
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const ok=restore0.apply(this,arguments);if(ok&&sc.world){
   for(const e of sc.world.enemies)e.__azJawRush238=0;
  }return ok};
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){const result=back0&&back0.apply(this,arguments);
  if(!valid(this)||!live(this.world).length)return result;
  const p=this.player,list=live(this.world),time=this.clock||0;
  c.save();
  for(const t of list){
   if(dist(t,p)>170)continue;
   const x=Math.round(t.x),y=Math.round(t.y),k=t.arm>0?1-clamp(t.arm/.72,0,1):1;
   c.globalAlpha=t.arm>0?.52+.22*k:.52+.21*Math.sin(time*7+t.x*.1);
   c.strokeStyle=t.arm>0?COLORS.arming:t.elite?COLORS.elite:COLORS.armed;c.lineWidth=t.elite?2:1;
   c.beginPath();c.ellipse(x,y,t.r+3,(t.r+3)*.76,0,0,Math.PI*2);c.stroke();
   // Jaw teeth and a small segmented timing bar, not a screen-filling VFX.
   for(let side of [-1,1])for(let q=-1;q<=1;q++){
    c.fillRect(Math.round(x+side*(t.r*.6+2)),Math.round(y+q*5),side*2,2);
   }
   if(t.arm>0){c.globalAlpha=.88;c.fillStyle=COLORS.arming;
    c.fillRect(x-10,y+t.r*.76+4,Math.round(20*k),2)}
   if(t.elite&&t.integrity===1){c.globalAlpha=.83;c.fillStyle=COLORS.elite;c.fillRect(x-2,y-2,4,4)}
  }
  const closest=Math.min(...list.map(t=>dist(t,p)-t.r));
  if(closest<70&&p.dashT<=0){const q=safeExit(this);
   if(q){stats.routeHints++;const a=Math.atan2(q.y-p.y,q.x-p.x),x=p.x+Math.cos(a)*22,y=p.y+Math.sin(a)*22;
    c.globalAlpha=.66;c.strokeStyle=COLORS.safe;c.lineWidth=1;
    c.beginPath();c.moveTo(Math.round(p.x),Math.round(p.y));c.lineTo(Math.round(x),Math.round(y));c.stroke();
    c.beginPath();c.moveTo(Math.round(x+Math.cos(a)*4),Math.round(y+Math.sin(a)*4));
    c.lineTo(Math.round(x+Math.cos(a+2.45)*5),Math.round(y+Math.sin(a+2.45)*5));
    c.lineTo(Math.round(x+Math.cos(a-2.45)*5),Math.round(y+Math.sin(a-2.45)*5));c.closePath();c.fillStyle=COLORS.safe;c.fill();
   }
  }
  c.restore();return result};
 const boot0=boot;
 boot=async function(){const r=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return r};
 window.__AZ_TRAP238={version:VERSION,stats,safeExit,disarm,meleeSweep,passage};
})();
