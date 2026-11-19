'use strict';
/* ANT//ZERO v24.6 — Acacia ant living-thorn fortifications.
 * One previously generic forge lineage gains an actual three-caste defensive
 * encounter: piercing scouts, breakable planted hedge, champion rally/volley.
 * Direct melee and dash dismantle the hedge; losing stakes opens a real guard
 * break punish window. All combat uses the shipped Enemy/Projectile/Player API.
 * No native art assets are generated or changed.
 */
(function(){
 const ID='acacia',VERSION='24.6-acacia-thorn-fortification',GREEN='#b7e35e',PALE='#f2ffb5',BREAK='#76f4e0';
 const names=['scout','specialist','champion'].map(r=>`forge_${ID}_${r}`);
 if(!names.every(k=>ENEMY[k]&&typeof Enemy.prototype[`ai_${k}`]==='function'))throw Error('Acacia v24.6 requires registered forge castes');
 const originals=new Map(names.map(k=>[k,Enemy.prototype[`ai_${k}`]]));
 const stats={lances:0,lanceHits:0,lanceMisses:0,planted:0,contactHits:0,contactAvoids:0,cutMelee:0,cutDash:0,expired:0,breaches:0,guarded:0,orders:0,flankMoves:0,volleys:0,interrupts:0,restores:0,draws:0,refused:0};
 const MAX_STAKES=3,MAX_TELE=7,MAX_PROJECTILES=90,MAX_ACTORS=45;
 const num=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:a));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const role=e=>e?.D?.forgeRole;
 const isAc=e=>!!e&&!e.dead&&e.D?.forgeColony===ID&&names.includes(e.type);
 const live=(e,w)=>isAc(e)&&G.sc instanceof RunScene&&G.sc.world===w&&!G.sc.done&&!G.sc.cleared&&!G.sc.training&&w.enemies.includes(e);
 const activeWorld=w=>!!w&&G.sc instanceof RunScene&&G.sc.world===w&&!G.sc.done&&!G.sc.cleared&&!G.sc.training;
 const stakes=w=>w?(w.azACStakes246||(w.azACStakes246=[])):[];
 function init(e){if(!isAc(e))return;
  if(!Number.isFinite(e.azACMode))e.azACMode=0;
  if(!Number.isFinite(e.azACTime))e.azACTime=0;
  if(!Number.isFinite(e.azACCd))e.azACCd=1.1+(Math.floor(Math.abs(e.x*3+e.y))%8)*.16;
  if(!Number.isFinite(e.azACOpenT))e.azACOpenT=0;
  if(!Number.isFinite(e.azACOrderT))e.azACOrderT=0;
  if(!Number.isFinite(e.azACFlank))e.azACFlank=0;
 }
 function inside(w,x,y,r=14){return Number.isFinite(x)&&Number.isFinite(y)&&x>=31&&y>=39&&x<=W-31&&y<=H-29&&
  (typeof w.inside!=='function'||w.inside(x,y,r))&&!(w.obstacles||[]).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||0)+r+3)}
 function removeTell(e,w){if(w?.tele)w.tele=w.tele.filter(t=>t.azAC246!==e)}
 function cancel(e,w,why='hit'){
  if(!isAc(e)||e.azACMode!==1)return false;
  removeTell(e,w);e.azACMode=0;e.azACTime=0;e.azACCd=Math.max(e.azACCd||0,why==='dash'?4.8:3.4);
  e.stun=Math.max(e.stun||0,why==='dash'?.66:.38);e.state='chase';e.st=0;e.wind=0;
  FX.ring(e.x,e.y,e.r+13,BREAK,.28,2);stats.interrupts++;return true;
 }
 function breach(n,w,why){
  const a=stakes(w),i=a.indexOf(n);if(i<0)return false;a.splice(i,1);
  if(why==='dash')stats.cutDash++;else if(why==='melee')stats.cutMelee++;else stats.expired++;
  if(why==='dash'||why==='melee'){
   stats.breaches++;
   for(const e of w.enemies)if(isAc(e)&&dist(e,n)<130){init(e);e.azACOpenT=Math.max(e.azACOpenT,2.6);e.azACOrderT=0;
    if(role(e)==='champion'){e.stun=Math.max(e.stun||0,.42);e.azACCd=Math.max(e.azACCd||0,3.2)}
   }
  }
  FX.ring(n.x,n.y,n.r+10,(why==='dash'||why==='melee')?BREAK:GREEN,.3,2);
  if(why==='dash'||why==='melee')Sfx.play('hit');return true;
 }
 function spot(e,p,w,offset=0){
  // Behind the front line and away from the player's immediate hitbox.
  const a=Math.atan2(p.y-e.y,p.x-e.x),opts=[
   {x:e.x+Math.cos(a)*33+Math.cos(a+Math.PI/2)*offset,y:e.y+Math.sin(a)*33+Math.sin(a+Math.PI/2)*offset},
   {x:e.x+Math.cos(a+.8)*32,y:e.y+Math.sin(a+.8)*29},
   {x:e.x+Math.cos(a-.8)*32,y:e.y+Math.sin(a-.8)*29},
   {x:e.x,y:e.y}];
  return opts.find(q=>inside(w,q.x,q.y,16)&&dist(q,p)>=45&&stakes(w).every(n=>dist(n,q)>n.r+31))||null;
 }
 function resources(e,w){return live(e,w)&&e.spawnT<=0&&e.stun<=0&&e.wind<=0&&e.azACMode===0&&w.tele.length<MAX_TELE&&w.projs.length<MAX_PROJECTILES&&w.enemies.length<MAX_ACTORS}
 function tell(e,w,kind,param,dur){if(w.tele.length>=MAX_TELE)return false;
  const t={kind,x:param.x,y:param.y,t:0,dur,col:GREEN,owner:null,azAC246:e};
  if(kind==='line')Object.assign(t,{a:param.a,w:param.w,len:param.len});else t.r=param.r;
  w.tele.push(t);Sfx.play('warn');return true;
 }
 function startScout(e,p,w,ordered=false){init(e);if(role(e)!=='scout'||!resources(e,w)){stats.refused++;return false}
  const d=dist(e,p);if(d<37||d>215||(w.los&&!w.los(e.x,e.y,p.x,p.y)))return false;
  const a=Math.atan2(p.y-e.y,p.x-e.x),dur=ordered?.54:.74;
  if(!tell(e,w,'line',{x:e.x,y:e.y,a,w:14,len:Math.min(230,d+20)},dur))return false;
  e.azACMode=1;e.azACTime=dur;e.azACAim=a;e.azACCd=ordered?3.3:4.3;return true;
 }
 function fireLance(e,w){if(!live(e,w)||w.projs.length>=MAX_PROJECTILES){stats.refused++;return false}
  const a=e.azACAim;
  w.projs.push(new Projectile(e.x+Math.cos(a)*(e.r+4),e.y+Math.sin(a)*(e.r+4),a,188,
   {team:'e',dmg:Math.max(2,e.dmg*.68),r:2.7,life:1.5,col:GREEN,big:true,tangle:.95,azAC246:true}));
  stats.lances++;FX.dir(e.x,e.y,a,7,[GREEN,PALE],73,.28,.23);Sfx.play('spit');return true;
 }
 function startSpecialist(e,p,w){init(e);if(role(e)!=='specialist'||!resources(e,w)||stakes(w).length>=MAX_STAKES){stats.refused++;return false}
  const q=spot(e,p,w);if(!q)return false;
  if(!tell(e,w,'circle',{x:q.x,y:q.y,r:27},.95))return false;
  e.azACMode=1;e.azACTime=.95;e.azACX=q.x;e.azACY=q.y;e.azACCd=7.6;return true;
 }
 function plant(e,w,royal=false){if(!live(e,w)||stakes(w).length>=MAX_STAKES||!inside(w,e.azACX,e.azACY,16))return false;
  const q={x:e.azACX,y:e.azACY,r:20,owner:e,life:royal?9:7.5,arm:.55,hitCd:.35,hp:royal?2:1,maxhp:royal?2:1,royal:!!royal};
  if(stakes(w).some(n=>dist(n,q)<n.r+31))return false;
  stakes(w).push(q);stats.planted++;FX.ring(q.x,q.y,q.r+7,GREEN,.42,2);Sfx.play('egg');return true;
 }
 function startChampion(e,p,w){init(e);if(role(e)!=='champion'||!resources(e,w)){stats.refused++;return false}
  const d=dist(e,p);if(d<40||d>250)return false;
  if(!tell(e,w,'circle',{x:e.x,y:e.y,r:51},1.12))return false;
  e.azACMode=1;e.azACTime=1.12;e.azACAim=Math.atan2(p.y-e.y,p.x-e.x);e.azACCd=8.7;return true;
 }
 function order(e,p,w){if(!live(e,w))return false;
  const group=w.enemies.filter(v=>isAc(v)&&v!==e&&v.spawnT<=0&&dist(v,e)<160);
  group.slice(0,6).forEach((v,i)=>{init(v);v.azACOrderT=Math.max(v.azACOrderT,3.7);v.azACFlank=(i%2===0?1:-1);v.azACCd=Math.min(v.azACCd||0,.55+i*.15)});
  e.azACOrderT=3.2;stats.orders++;
  // A commander can erect one reinforced anchoring stake; no free summons.
  if(stakes(w).length<MAX_STAKES){const q=spot(e,p,w,20);if(q){e.azACX=q.x;e.azACY=q.y;plant(e,w,true)}}
  // A guarded frontal lance fan: predictable, limited and projectile-collision based.
  if(w.projs.length+5<=MAX_PROJECTILES){for(let i=-2;i<=2;i++){
   const a=e.azACAim+i*.13;
   w.projs.push(new Projectile(e.x+Math.cos(a)*(e.r+3),e.y+Math.sin(a)*(e.r+3),a,142,{team:'e',dmg:Math.max(1,e.dmg*.34),r:2.5,life:1.6,col:PALE,big:false,azACRoyal246:true}));
  }stats.volleys++}
  FX.ring(e.x,e.y,48,GREEN,.42,2);Sfx.play('spit');return true;
 }
 function guard(e,w){if(!isAc(e)||e.azACOpenT>0)return 0;
  const anchors=stakes(w).filter(n=>n.arm<=0&&n.life>0&&isAc(n.owner)&&dist(e,n)<104);
  if(!anchors.length)return 0;return role(e)==='champion'?.26:role(e)==='specialist'?.22:.16;
 }
 function tick(e,dt,p,w,base){if(!live(e,w))return base.call(e,dt,p,w);
  init(e);const step=num(dt,0,.05),r=role(e);
  e.azACCd=Math.max(0,e.azACCd-step);e.azACOrderT=Math.max(0,e.azACOrderT-step);e.azACOpenT=Math.max(0,e.azACOpenT-step);
  if(e.state==='forge_warn'){e.state='chase';e.st=0}
  if(e.azACMode===1){e.azACTime-=step;if(e.azACTime<=0){removeTell(e,w);e.azACMode=2;e.azACTime=.38;
    if(r==='scout')fireLance(e,w);else if(r==='specialist')plant(e,w);else order(e,p,w);
   }return}
  if(e.azACMode===2){e.azACTime-=step;if(e.azACTime<=0){e.azACMode=0;e.azACTime=0}return}
  if(e.spawnT>0||e.stun>0)return;
  if(e.azACCd<=0){const started=r==='scout'?startScout(e,p,w,e.azACOrderT>0):r==='specialist'?startSpecialist(e,p,w):startChampion(e,p,w);
   if(started)return;e.azACCd=.65}
  const d=dist(e,p),ideal=r==='scout'?68:r==='specialist'?103:111;
  let tx=p.x,ty=p.y;
  if(r==='scout'&&e.azACOrderT>0){const a=Math.atan2(p.y-e.y,p.x-e.x)+e.azACFlank*1.05;tx=p.x-Math.cos(a)*67;ty=p.y-Math.sin(a)*67;
   if(!inside(w,tx,ty,8)){tx=p.x;ty=p.y}stats.flankMoves++}
  if(d>ideal+17)e.steer(step,tx,ty,e.spd*(e.azACOrderT>0?1.16:1));
  else if(d<ideal-17)e.steer(step,e.x+(e.x-p.x),e.y+(e.y-p.y),e.spd*.69);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,step*7);
  if(d<e.r+p.r+3)e.melee(step,p,e.r+p.r+3,e.spd*.62);
 }
 for(const id of names){const orig=originals.get(id);Enemy.prototype[`ai_${id}`]=function(dt,p,w){return tick(this,dt,p,w,orig)}}
 const originalProjectile=Projectile.prototype.update;
 Projectile.prototype.update=function(dt,w){const p=G.sc?.player,track=this.azAC246&&this.team==='e'&&w===G.sc?.world&&p;const before=track?p.hp:0;
  const result=originalProjectile.apply(this,arguments);
  if(track&&p.hp<before)stats.lanceHits++;else if(track&&this.dead)stats.lanceMisses++;
  return result};
 const originalHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,ang,kb,opt={}){const w=G.sc?.world,eligible=isAc(this)&&w&&w.enemies.includes(this)&&this.spawnT<=0&&!this.dead;
  const shield=eligible&&opt?.src!=='poison'?guard(this,w):0;
  if(shield>0&&d>0){d*=1-shield;stats.guarded++}
  if(eligible&&this.azACOpenT>0&&d>0&&opt?.src!=='poison')d*=1.22;
  const old=this.hp,out=originalHurt.call(this,d,ang,kb,opt);
  if(eligible&&this.hp<old&&this.azACMode===1)cancel(this,w,'hit');return out;
 };
 const originalDie=Enemy.prototype.die;
 Enemy.prototype.die=function(o){if(this.D?.forgeColony===ID){const w=G.sc?.world;
  if(w){removeTell(this,w);for(const n of [...stakes(w)])if(n.owner===this)breach(n,w,'death')}
  this.azACMode=0;
 }return originalDie.apply(this,arguments)};
 const originalAttack=Player.prototype.attack;
 Player.prototype.attack=function(w){if(activeWorld(w)&&stakes(w).length){const reach=30+(this.m?.range||0),near=stakes(w)
   .filter(n=>n.arm<=0&&n.life>0&&dist(this,n)<n.r+reach&&(!w.los||w.los(this.x,this.y,n.x,n.y)))
   .sort((a,b)=>dist(this,a)-dist(this,b));
   if(near.length){const n=near[0],a=Math.atan2(n.y-this.y,n.x-this.x);
    // Respect a closer living enemy instead of always stealing every swing.
    const stakeDistance=dist(this,n)-n.r;
    const closerEnemy=w.enemies.some(e=>!e.dead&&e.spawnT<=0&&dist(this,e)-e.r<stakeDistance-2&&dist(this,e)-e.r<reach);
    if(closerEnemy)return originalAttack.apply(this,arguments);
    this.atkT=this.atkInt;this.openT=.14;this.lunge=1;this.face=a;this.atkFace=.25;this.combo++;
    n.hp--;FX.dir(n.x,n.y,a,8,[GREEN,PALE,BREAK],94,.33,.25);Sfx.play('bite');
    if(n.hp<=0)breach(n,w,'melee');else FX.ring(n.x,n.y,n.r+3,GREEN,.24,1);
    return;
   }
  }return originalAttack.apply(this,arguments)};
 const originalUpdate=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const w=this.world,p=this.player;
  if(activeWorld(w)&&p){const step=num(dt,0,.1);
   // A stunned caster must not finish its strike after the telegraph expires.
   for(const e of w.enemies)if(isAc(e)&&e.azACMode===1&&e.stun>0)cancel(e,w,'stun');
   for(const n of [...stakes(w)]){
    if(!isAc(n.owner)||!w.enemies.includes(n.owner)){breach(n,w,'owner');continue}
    n.life-=step;n.arm=Math.max(0,n.arm-step);n.hitCd-=step;
    if(n.life<=0){breach(n,w,'expiry');continue}
    if(p.dashT>0&&dist(p,n)<n.r+p.r+6){breach(n,w,'dash');continue}
    if(n.arm<=0&&n.hitCd<=0&&dist(p,n)<n.r+p.r){n.hitCd=1.7;
     const hp=p.hp,hit=p.hurt(Math.max(2,n.owner.dmg*.48),n.x,n.y);
     if(hit&&p.hp<hp){p.tangleT=Math.max(p.tangleT||0,.8);stats.contactHits++;FX.ring(p.x,p.y,p.r+12,GREEN,.24,1)}
     else stats.contactAvoids++;
    }
   }
   if(p.dashT>0){for(const e of w.enemies)if(isAc(e)&&e.azACMode===1&&dist(e,p)<e.r+p.r+16)cancel(e,w,'dash')}
  }return originalUpdate.apply(this,arguments)};
 const oldDrawTele=drawTele;
 drawTele=function(c,w){oldDrawTele(c,w);if(!w?.azACStakes246?.length)return;
  c.save();try{for(const n of stakes(w)){
   const arm=num(1-n.arm/.55,0,1),fade=num(n.life/7.5,.13,1);
   c.globalAlpha=.42*fade+.32*arm;c.strokeStyle=n.royal?PALE:GREEN;c.lineWidth=n.royal?2:1;
   c.beginPath();c.ellipse(n.x,n.y,n.r+2,(n.r+2)*.72,0,0,TAU);c.stroke();
   const a=(w.t||0)*1.4;for(let i=0;i<5;i++){const th=i*TAU/5+a,ex=n.x+Math.cos(th)*(n.r-2),ey=n.y+Math.sin(th)*(n.r-2);
    c.beginPath();c.moveTo(ex,ey);c.lineTo(ex+Math.cos(th)*7,ey+Math.sin(th)*7);c.stroke()}
   c.fillStyle=n.royal?PALE:GREEN;c.fillRect(Math.round(n.x-2),Math.round(n.y-2),4,4);
   c.globalAlpha=.75;for(let i=0;i<n.hp;i++)c.fillRect(Math.round(n.x-4+i*5),Math.round(n.y-n.r-7),3,2);
   const owner=n.owner;if(isAc(owner)){c.globalAlpha=.28;c.beginPath();c.moveTo(n.x,n.y);c.lineTo(owner.x,owner.y);c.stroke()}
   stats.draws++;
  }}finally{c.restore()}
 };
 const oldRestore=RunState.restore;
 RunState.restore=function(sc,snap){const ok=oldRestore.apply(this,arguments);if(ok&&sc.world){sc.world.azACStakes246=[];
  sc.world.tele=sc.world.tele.filter(t=>!t.azAC246);
  for(const e of sc.world.enemies)if(isAc(e)){
   init(e);if(e.azACMode)stats.restores++;
   e.azACMode=0;e.azACTime=0;e.azACOrderT=0;e.azACOpenT=0;e.azACCd=Math.max(1.9,num(e.azACCd,0,50));e.state='chase';e.st=0;e.wind=0;
  }
 }return ok};
 window.__AZ_ACACIA246={version:VERSION,ID,names,stats,isAc,live,init,stakes,inside,spot,guard,tell,resources,
  startScout,startSpecialist,startChampion,fireLance,plant,order,cancel,breach,tick,MAX_STAKES,MAX_TELE,MAX_PROJECTILES,MAX_ACTORS};
})();
