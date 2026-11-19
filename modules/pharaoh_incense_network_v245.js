'use strict';
/* ANT//ZERO v24.5 — Pharaoh ant pheromone command network.
 * Fictional battlefield interpretation of Monomorium scent trails: 3 caste
 * tactics, finite reinforcement budget, breakable incense relays, fair tells,
 * real-hit scent tags, synchronized command flank and safe save continuation.
 * Original Claude native sprites / colony-forge metadata remain untouched.
 */
(function(){
 const VERSION='24.5-pharaoh-command-network',ID='pharaoh',GOLD='#f0d47e',CUT='#8cffdf';
 const names=['scout','specialist','champion'].map(r=>`forge_${ID}_${r}`);
 if(!names.every(id=>ENEMY[id]&&typeof Enemy.prototype['ai_'+id]==='function'))throw Error('Pharaoh v24.5 needs Colony Forge v16 manifest');
 const original=new Map(names.map(id=>[id,Enemy.prototype['ai_'+id]]));
 const stats={marks:0,projectiles:0,failedHits:0,scoutWarnings:0,relaysDeployed:0,relayTicks:0,relayCuts:0,relayExpired:0,relayInterrupted:0,orders:0,reinforcements:0,interrupted:0,budgetBlocks:0,restores:0,draws:0};
 const MAX_RELAY=2,MAX_UNITS=37,MAX_TELE=7,MAX_PROJ=93;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:a));
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const role=e=>e?.D?.forgeRole;
 const isPh=e=>!!e&&!e.dead&&e.D?.forgeColony===ID&&names.includes(e.type);
 const valid=(e,w)=>isPh(e)&&G.sc instanceof RunScene&&G.sc.world===w&&!G.sc.done&&!G.sc.cleared&&!G.sc.training&&w.enemies.includes(e);
 const nodes=w=>{if(!w)return [];return w.azPhNodes245||(w.azPhNodes245=[])};
 const within=(w,x,y,r=16)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=30&&y>=34&&x<=W-30&&y<=H-26&&
  (typeof w.inside!=='function'||w.inside(x,y,r))&&!(w.obstacles||[]).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||0)+r+3);
 const worldAlive=w=>G.sc instanceof RunScene&&G.sc.world===w&&!G.sc.done&&!G.sc.cleared;
 function init(e){if(!isPh(e))return;
  if(!Number.isFinite(e.azPHMode))e.azPHMode=0;
  if(!Number.isFinite(e.azPHTime))e.azPHTime=0;
  if(!Number.isFinite(e.azPHCd))e.azPHCd=1.2+(Math.floor(Math.abs(e.x+e.y))%7)*.2;
  if(!Number.isFinite(e.azPHOrderT))e.azPHOrderT=0;
  if(!Number.isFinite(e.azPHStock))e.azPHStock=role(e)==='champion'?3:0;
  if(!Number.isFinite(e.azPHFlank))e.azPHFlank=0;
 }
 function removeTell(e,w){if(w?.tele)w.tele=w.tele.filter(t=>t.azPh245!==e)}
 function breakMode(e,w,reason='hit'){
  if(!isPh(e)||e.azPHMode!==1)return false;
  removeTell(e,w);e.azPHMode=0;e.azPHTime=0;e.azPHCd=Math.max(e.azPHCd||0,reason==='dash'?4.6:3.4);
  e.stun=Math.max(e.stun||0,reason==='dash'?.65:.35);e.state='chase';e.st=0;e.wind=0;
  FX.ring(e.x,e.y,e.r+12,CUT,.3,2);stats.interrupted++;return true;
 }
 function clearNode(n,w,why){
  if(!w||!n||!nodes(w).includes(n))return false;
  const ix=nodes(w).indexOf(n);nodes(w).splice(ix,1);
  if(why==='dash'){stats.relayCuts++;if(isPh(n.owner)){n.owner.azPHCd=Math.max(n.owner.azPHCd||0,6.5);n.owner.stun=Math.max(n.owner.stun||0,.55)}}
  else stats.relayExpired++;
  FX.ring(n.x,n.y,n.r+4,why==='dash'?CUT:GOLD,.35,2);return true;
 }
 function relayPoint(e,p,w){
  // Place behind the defender, but never inside an obstacle or under the player.
  const a=Math.atan2(e.y-p.y,e.x-p.x),list=[
   {x:e.x+Math.cos(a)*28,y:e.y+Math.sin(a)*20},
   {x:e.x+Math.cos(a+1.05)*31,y:e.y+Math.sin(a+1.05)*27},
   {x:e.x+Math.cos(a-1.05)*31,y:e.y+Math.sin(a-1.05)*27},
   {x:e.x,y:e.y}];
  return list.find(v=>within(w,v.x,v.y,18)&&distance(v,p)>33)||null;
 }
 function budget(e,w){return valid(e,w)&&e.spawnT<=0&&e.stun<=0&&e.wind<=0&&e.azPHMode===0&&
  w.tele.length<MAX_TELE&&w.projs.length<MAX_PROJ;}
 function tell(e,w,kind,param,duration){
  if(w.tele.length>=MAX_TELE)return false;
  const t={kind,owner:null,x:param.x,y:param.y,t:0,dur:duration,col:GOLD,azPh245:e};
  if(kind==='circle')t.r=param.r;
  if(kind==='line')Object.assign(t,{a:param.a,w:param.w,len:param.len});
  w.tele.push(t);Sfx.play('warn');return true;
 }
 function startScout(e,p,w,ordered=false){
  init(e);if(!budget(e,w)||role(e)!=='scout'){stats.budgetBlocks++;return false}
  const d=distance(e,p);if(d<37||d>218||(w.los&&!w.los(e.x,e.y,p.x,p.y)))return false;
  const a=Math.atan2(p.y-e.y,p.x-e.x),duration=ordered?.56:.78;
  if(!tell(e,w,'line',{x:e.x,y:e.y,a,w:11,len:Math.min(240,d+18)},duration))return false;
  e.azPHMode=1;e.azPHTime=duration;e.azPHShotA=a;e.azPHCd=ordered?3.1:4.1;
  stats.scoutWarnings++;return true;
 }
 function fireScout(e,w){
  if(!valid(e,w)||w.projs.length>=MAX_PROJ){stats.budgetBlocks++;return false}
  const a=e.azPHShotA;
  w.projs.push(new Projectile(e.x+Math.cos(a)*(e.r+3),e.y+Math.sin(a)*(e.r+3),a,166,
   {team:'e',dmg:Math.max(1,e.dmg*.48),r:3,life:1.8,col:GOLD,big:true,azPh245:true}));
  stats.projectiles++;FX.dir(e.x,e.y,a,5,[GOLD,'#fff1bc'],60,.25,.2);Sfx.play('spit');return true;
 }
 function startSpecialist(e,p,w){
  init(e);if(!budget(e,w)||role(e)!=='specialist'||nodes(w).length>=MAX_RELAY){stats.budgetBlocks++;return false}
  const point=relayPoint(e,p,w);if(!point)return false;
  if(!tell(e,w,'circle',{x:point.x,y:point.y,r:23},.98))return false;
  e.azPHMode=1;e.azPHTime=.98;e.azPHNodeX=point.x;e.azPHNodeY=point.y;e.azPHCd=8.0;return true;
 }
 function deploy(e,w){
  if(!valid(e,w)||nodes(w).length>=MAX_RELAY||!within(w,e.azPHNodeX,e.azPHNodeY,18))return false;
  const n={x:e.azPHNodeX,y:e.azPHNodeY,r:25,owner:e,life:6.5,pulse:.3};nodes(w).push(n);
  stats.relaysDeployed++;FX.ring(n.x,n.y,n.r,GOLD,.45,2);Sfx.play('egg');return true;
 }
 function startChampion(e,p,w){
  init(e);if(!budget(e,w)||role(e)!=='champion'){stats.budgetBlocks++;return false}
  const d=distance(e,p);if(d>255||d<40)return false;
  if(!tell(e,w,'circle',{x:e.x,y:e.y,r:45},1.12))return false;
  e.azPHMode=1;e.azPHTime=1.12;e.azPHCd=8.8;return true;
 }
 function summon(e,w,p){
  if(!valid(e,w))return 0;
  const candidates=w.enemies.filter(v=>isPh(v)&&v!==e&&distance(v,e)<160&&v.spawnT<=0);
  candidates.slice(0,5).forEach((v,i)=>{init(v);v.azPHOrderT=Math.max(v.azPHOrderT,3.5);v.azPHFlank=(i%2===0?1:-1);v.azPHCd=Math.min(v.azPHCd||0,.65+i*.15)});
  stats.orders++;
  // Finite reinforcements (3 total), no nested champion summoning, obey room cap.
  const capacity=Math.max(0,Math.min(2,w.enemies.length<MAX_UNITS?MAX_UNITS-w.enemies.length:0,G.sc.cap?G.sc.cap-w.enemies.length:2,e.azPHStock));
  let made=0;
  for(let i=0;i<capacity;i++){
   const a=Math.atan2(p.y-e.y,p.x-e.x)+(i===0?-.8:.8),x=e.x+Math.cos(a)*28,y=e.y+Math.sin(a)*22;
   if(!within(w,x,y,8))continue;
   const scout=G.sc.spawnEnemy(names[0],x,y);if(!scout)continue;
   scout.azPHReinforced=1;scout.spawnT=Math.max(.7,scout.spawnT||0);scout.azPHCd=1.3;
   scout.azPHOrderT=3;scout.azPHFlank=i===0?-1:1;
   e.azPHStock--;made++;stats.reinforcements++;
  }
  FX.ring(e.x,e.y,42,GOLD,.4,2);Sfx.play('egg');return made;
 }
 function tick(e,dt,p,w,base){
  if(!valid(e,w))return base.call(e,dt,p,w);
  init(e);const step=clamp(dt,0,.05),r=role(e);
  e.azPHCd=Math.max(0,e.azPHCd-step);e.azPHOrderT=Math.max(0,e.azPHOrderT-step);
  if(e.state==='forge_warn'){e.state='chase';e.st=0}
  if(e.azPHMode===1){e.azPHTime-=step;
   if(e.azPHTime<=0){removeTell(e,w);e.azPHMode=2;e.azPHTime=.42;
    if(r==='scout')fireScout(e,w);
    else if(r==='specialist')deploy(e,w);
    else summon(e,w,p);
   }return;
  }
  if(e.azPHMode===2){e.azPHTime-=step;if(e.azPHTime<=0){e.azPHMode=0;e.azPHTime=0}return}
  if(e.spawnT>0||e.stun>0)return;
  if(e.azPHCd<=0){let fired=false;
   if(r==='scout')fired=startScout(e,p,w,e.azPHOrderT>0);
   else if(r==='specialist')fired=startSpecialist(e,p,w);
   else fired=startChampion(e,p,w);
   if(fired)return;
   e.azPHCd=.65;
  }
  const marked=(p.azPhScent245||0)>0,ordered=e.azPHOrderT>0;
  const d=distance(e,p),desired=r==='scout'?82:r==='specialist'?106:108;
  let tx=p.x,ty=p.y;
  if(r==='scout'&&ordered){
   const a=Math.atan2(p.y-e.y,p.x-e.x)+e.azPHFlank*1.1;
   tx=p.x-Math.cos(a)*56;ty=p.y-Math.sin(a)*56;
   if(!within(w,tx,ty,9)){tx=p.x;ty=p.y}
  }
  const speed=e.spd*(ordered?1.22:marked?1.08:1);
  if(d>desired+18)e.steer(step,tx,ty,speed);
  else if(d<desired-16)e.steer(step,e.x+(e.x-p.x),e.y+(e.y-p.y),speed*.64);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,step*6);
  if(d<e.r+p.r+3)e.melee(step,p,e.r+p.r+3,e.spd*.65);
 }
 for(const id of names){const base=original.get(id);Enemy.prototype['ai_'+id]=function(dt,p,w){return tick(this,dt,p,w,base)}}
 // Real hit only: hitting an invulnerable player must never set a pheromone mark.
 const proj0=Projectile.prototype.update;
 Projectile.prototype.update=function(dt,w){const p=G.sc?.player,track=this.azPh245&&this.team==='e'&&w===G.sc?.world&&p;
  const hp=track?p.hp:0;const result=proj0.apply(this,arguments);
  if(track&&p.hp<hp){p.azPhScent245=Math.max(p.azPhScent245||0,3.2);stats.marks++;FX.ring(p.x,p.y,p.r+13,GOLD,.3,2)}
  else if(track&&this.dead)stats.failedHits++;
  return result};
 const pUpdate0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){const result=pUpdate0.apply(this,arguments);
  this.azPhScent245=Math.max(0,(this.azPhScent245||0)-clamp(dt,0,.1));return result};
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){
  const before=this.hp,result=hurt0.apply(this,arguments);
  if(isPh(this)&&before>this.hp&&this.azPHMode===1){breakMode(this,G.sc?.world,'hit')}
  return result;
 };
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){if(this.D?.forgeColony===ID){const w=G.sc?.world;
  if(w){removeTell(this,w);for(const n of [...nodes(w)])if(n.owner===this)clearNode(n,w,'death')}
  this.azPHMode=0;
 }return die0.apply(this,arguments)};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const w=this.world,p=this.player;
  if(w&&p&&!this.done&&!this.cleared&&!this.training){
   const step=clamp(dt,0,.1);
   for(const n of [...nodes(w)]){
    if(!isPh(n.owner)||!w.enemies.includes(n.owner)){clearNode(n,w,'owner');continue}
    n.life-=step;n.pulse-=step;
    if(n.life<=0){clearNode(n,w,'expiry');continue}
    // Damage-free relay aura; it accelerates coordination, not unavoidable HP drain.
    if(n.pulse<=0){n.pulse+=.5;stats.relayTicks++;
     for(const e of w.enemies)if(isPh(e)&&e!==n.owner&&distance(e,n)<105){init(e);
      e.azPHOrderT=Math.max(e.azPHOrderT,.8);e.azPHCd=Math.max(0,(e.azPHCd||0)-.12)}
    }
    if(p.dashT>0&&distance(p,n)<n.r+p.r+4){clearNode(n,w,'dash');Sfx.play('dash');continue}
   }
   if(p.dashT>0){for(const e of w.enemies){if(!isPh(e)||e.azPHMode!==1)continue;
    // Every caste can be countered with direct dash interception.
    if(distance(p,e)<p.r+e.r+17){if(breakMode(e,w,'dash'))Sfx.play('dash')}}}
  }
  return update0.apply(this,arguments)
 };
 // Native canvas VFX using the exact current renderer palette; no sprite sheet or artificial art.
 const tele0=drawTele;
 drawTele=function(c,w){tele0(c,w);if(!w?.azPhNodes245?.length)return;
  c.save();try{for(const n of nodes(w)){
   const f=clamp(n.life/6.5,0,1),radius=n.r*(.90+.1*Math.sin((w.t||0)*5));
   c.strokeStyle=GOLD;c.lineWidth=1.5;c.globalAlpha=.35+.35*f;
   c.beginPath();c.ellipse(n.x,n.y,radius,radius*.72,0,0,TAU);c.stroke();
   c.setLineDash([3,4]);c.globalAlpha=.3+.3*f;c.beginPath();c.ellipse(n.x,n.y,radius+8,(radius+8)*.72,0,0,TAU);c.stroke();c.setLineDash([]);
   c.globalAlpha=.62;c.fillStyle=GOLD;c.fillRect(Math.round(n.x)-2,Math.round(n.y)-2,4,4);
   const owner=n.owner;if(owner&&!owner.dead){c.strokeStyle=GOLD;c.globalAlpha=.27;c.beginPath();c.moveTo(n.x,n.y);c.lineTo(owner.x,owner.y);c.stroke()}
   stats.draws++;
  }}finally{c.restore()}
 };
 const pDraw0=Player.prototype.draw;
 Player.prototype.draw=function(c){pDraw0.apply(this,arguments);
  if((this.azPhScent245||0)<=0)return;
  c.save();try{c.strokeStyle=GOLD;c.lineWidth=1.1;c.globalAlpha=clamp(this.azPhScent245/3.2*.8,.2,.8);
   c.setLineDash([2,3]);c.beginPath();c.arc(this.x,this.y,this.r+15,0,TAU);c.stroke();c.setLineDash([])
  }finally{c.restore()}
 };
 // Enemy primitive timer/stock fields persist, ephemeral node references do not.
 // On reentry pending orders/warnings are disarmed and a new fair tell is required.
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const ok=restore0.apply(this,arguments);if(ok&&sc.world){
  sc.world.azPhNodes245=[];if(sc.player)sc.player.azPhScent245=0;
  sc.world.tele=sc.world.tele.filter(t=>!t.azPh245);
  for(const e of sc.world.enemies)if(isPh(e)){
   init(e);if(e.azPHMode)stats.restores++;
   e.azPHMode=0;e.azPHTime=0;e.azPHOrderT=0;e.azPHCd=Math.max(1.8,clamp(e.azPHCd,0,50));
   e.azPHStock=Math.floor(clamp(e.azPHStock,0,role(e)==='champion'?3:0));
   e.state='chase';e.st=0;e.wind=0;
  }
 }return ok};
 window.__AZ_PHARAOH245={version:VERSION,ID,names,stats,init,isPh,valid,nodes,relayPoint,budget,
  startScout,startSpecialist,startChampion,fireScout,deploy,summon,tick,breakMode,clearNode,MAX_RELAY,MAX_UNITS,MAX_TELE,MAX_PROJ};
})();
