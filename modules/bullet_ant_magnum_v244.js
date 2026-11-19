'use strict';
/* ANT//ZERO v24.4 — PARAPONERA MAGNUM HUNT
 * Paraponera is a real ant with a potent sting. Ranged magnum ballistics are
 * explicitly fantastical gameplay, not a zoological assertion. One independent
 * rare-colony combat system: forecast precision shots, finite magazines,
 * synchronized squad volleys and fair dash/hit/cover counterplay. Original
 * native sprite assets, other units, run save schema and damage API unchanged.
 */
(function(){
 const VERSION='24.4-bullet-magnum',ID='bullet',INK='#ffc36c',COUNTER='#9af1df';
 const RANKS=['scout','specialist','champion'],ids=RANKS.map(r=>`forge_${ID}_${r}`);
 if(!ids.every(id=>ENEMY[id]&&typeof Enemy.prototype['ai_'+id]==='function'))throw Error('MAGNUM requires Colony Forge v16 bullet manifest');
 const originals=new Map(ids.map(id=>[id,Enemy.prototype['ai_'+id]]));
 const CLIP={scout:3,specialist:2,champion:2},RELOAD={scout:1.9,specialist:2.6,champion:3.4};
 const stats={forecasts:0,shots:0,volleys:0,hits:0,evades:0,marks:0,interrupts:0,dashCuts:0,coverStops:0,budgetStops:0,emptyClips:0,reloads:0,restores:0,draws:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const role=e=>e.D.forgeRole;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const rare=e=>e&&!e.dead&&e.D?.forgeColony===ID&&ids.includes(e.type);
 const active=e=>rare(e)&&e.azMGMode===1;
 const valid=(e,w)=>rare(e)&&G.sc instanceof RunScene&&G.sc.world===w&&w.enemies.includes(e)&&!G.sc.done&&!G.sc.training&&!G.sc.cleared;
 const los=(w,e,p)=>typeof w.los!=='function'||w.los(e.x,e.y,p.x,p.y);
 const seg=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/den,0,1);return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
 function init(e){const r=role(e);if(!Number.isFinite(e.azMGAmmo))e.azMGAmmo=CLIP[r];e.azMGAmmo=Math.floor(clamp(e.azMGAmmo,0,CLIP[r]));
  if(!Number.isFinite(e.azMGMode))e.azMGMode=0;
  if(!Number.isFinite(e.azMGCd))e.azMGCd=1.2+(Math.floor(Math.abs(e.x*3+e.y))%7)*.18;
  if(!Number.isFinite(e.azMGClock))e.azMGClock=0;
  if(!Number.isFinite(e.azMGReload))e.azMGReload=0;
  if(!Number.isFinite(e.azMGRepeat))e.azMGRepeat=0;
  if(!Number.isFinite(e.azMGAim))e.azMGAim=0;
 }
 function clean(e,w){if(w?.tele)w.tele=w.tele.filter(t=>t.azMG244!==e)}
 function cancel(e,w,why){if(e.azMGMode!==1)return false;clean(e,w);e.azMGMode=0;e.azMGClock=0;e.azMGRepeat=0;
  e.azMGCd=Math.max(e.azMGCd||0,why==='dash'?2.6:2.1);e.state='chase';e.wind=0;e.st=0;e.stun=Math.max(e.stun||0,why==='dash'?.5:.32);
  FX.ring(e.x,e.y,e.r+11,COUNTER,.25,2);if(why==='dash')stats.dashCuts++;else stats.interrupts++;return true}
 function bound(w){return w.projs.length>=90||w.tele.length>=7||w.enemies.filter(active).length>=2}
 function shoot(e,w,a,secondary=false){if(e.azMGAmmo<=0||w.projs.length>=92){stats.budgetStops++;return false}
  const r=role(e),dmg=r==='scout'?.52:r==='specialist'?1.43:secondary?.73:.88;
  const speed=r==='scout'?250:r==='specialist'?265:240;
  w.projs.push(new Projectile(e.x+Math.cos(a)*(e.r+4),e.y+Math.sin(a)*(e.r+4),a,speed,
   {team:'e',dmg:Math.max(1,e.dmg*dmg),col:INK,r:r==='specialist'?4.2:3.2,life:1.7,big:true,venom:r==='scout'?.22:r==='specialist'?.72:.45,
    azMG244:true,azMGKind:r}));
  e.azMGAmmo--;stats.shots++;FX.dir(e.x,e.y,a,4,[INK,'#fff3ce'],75,.27,.2);FX.shake=Math.max(FX.shake,r==='specialist'?1.55:.85);Sfx.play('spit');
  if(e.azMGAmmo===0){e.azMGReload=RELOAD[r];stats.emptyClips++}
  return true;
 }
 function start(e,p,w,ordered=false){init(e);
  if(!valid(e,w)||e.spawnT>0||e.stun>0||e.wind>0||e.azMGMode!==0||e.azMGReload>0||e.azMGAmmo<=0||e.azMGCd>0||bound(w)){
   stats.budgetStops++;return false;
  }
  const d=dist(e,p);if(d<40||d>265||!los(w,e,p)){stats.coverStops++;return false}
  const r=role(e),duration=r==='scout'?.68:r==='specialist'?.96:1.12;
  e.azMGMode=1;e.azMGClock=duration;e.azMGAim=Math.atan2(p.y-e.y,p.x-e.x);e.azMGX=p.x;e.azMGY=p.y;
  e.azMGRepeat=0;e.azMGOrdered=ordered?1:0;e.azMGCd=r==='scout'?3.3:r==='specialist'?5.0:6.3;
  e.state='chase';e.wind=0;e.st=0;e.face=e.azMGAim;
  w.tele.push({kind:'line',owner:null,x:e.x,y:e.y,a:e.azMGAim,len:Math.min(285,d+25),w:r==='specialist'?13:11,t:0,dur:duration,col:INK,azMG244:e});
  FX.ring(e.x,e.y,e.r+10,INK,.3,1);Sfx.play('warn');stats.forecasts++;return true;
 }
 function tick(e,dt,p,w,base){if(!valid(e,w))return base.call(e,dt,p,w);init(e);
  const step=clamp(dt,0,.05);e.azMGCd=Math.max(0,e.azMGCd-step);
  if(e.azMGReload>0){const before=e.azMGReload;e.azMGReload=Math.max(0,before-step);if(before>0&&e.azMGReload===0){e.azMGAmmo=CLIP[role(e)];stats.reloads++}}
  if(e.state==='forge_warn'){e.state='chase';e.st=0}
  if(e.azMGMode===1){e.azMGClock-=step;e.face+=angDiff(e.face,e.azMGAim)*Math.min(1,step*13);
   if(e.azMGClock<=0){clean(e,w);shoot(e,w,e.azMGAim);if(role(e)==='champion'&&e.azMGAmmo>0){e.azMGMode=3;e.azMGClock=.29;e.azMGRepeat=1;
     if(w.tele.length<7)w.tele.push({kind:'line',owner:null,x:e.x,y:e.y,a:e.azMGAim+.10,len:240,w:10,t:0,dur:.29,col:INK,azMG244:e})}
    else{e.azMGMode=2;e.azMGClock=.46}}return}
  if(e.azMGMode===3){e.azMGClock-=step;if(e.azMGClock<=0){shoot(e,w,e.azMGAim+.10,true);e.azMGMode=2;e.azMGClock=.49;stats.volleys++}return}
  if(e.azMGMode===2){e.azMGClock-=step;if(e.azMGClock<=0){e.azMGMode=0;e.azMGClock=0}return}
  const r=role(e),d=dist(e,p);
  if(r==='champion'&&e.azMGCd<=0&&e.azMGAmmo>=2&&w.tele.length<4){
   const mates=w.enemies.filter(a=>a!==e&&rare(a)&&a.spawnT<=0&&role(a)==='scout'&&a.azMGMode===0&&(a.azMGCd||0)<=0&&dist(a,e)<155&&dist(a,p)<265);
   if(mates.length){const ally=mates.sort((a,b)=>dist(a,p)-dist(b,p))[0];if(start(e,p,w)){if(start(ally,p,w,true))stats.volleys++;return}}
  }
  if(e.azMGCd<=0&&d>=40&&d<=265){if(start(e,p,w))return;e.azMGCd=.6}
  const preferred=r==='scout'?90:r==='specialist'?146:125;
  if(d>preferred+15)e.steer(step,p.x,p.y,e.spd*(r==='scout'?1.1:.85));
  else if(d<preferred-15)e.steer(step,e.x+(e.x-p.x),e.y+(e.y-p.y),e.spd*.72);
  else e.face+=angDiff(e.face,Math.atan2(p.y-e.y,p.x-e.x))*Math.min(1,step*6);
  if(d<e.r+p.r+3)e.melee(step,p,e.r+p.r+3,e.spd*.55);
 }
 for(const id of ids){const old=originals.get(id);Enemy.prototype['ai_'+id]=function(dt,p,w){return tick(this,dt,p,w,old)}}
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,opt){const before=this.hp,result=hurt0.apply(this,arguments);
  if(rare(this)&&before>this.hp&&this.azMGMode===1)cancel(this,G.sc?.world,'hit');return result};
 const die0=Enemy.prototype.die;
 Enemy.prototype.die=function(o){if(this.D?.forgeColony===ID)clean(this,G.sc?.world);return die0.apply(this,arguments)};
 const proj0=Projectile.prototype.update;
 Projectile.prototype.update=function(dt,w){const p=G.sc?.player,tracked=!!this.azMG244&&this.team==='e'&&p&&w===G.sc?.world;
  const hp=tracked?p.hp:0,result=proj0.apply(this,arguments);
  if(tracked&&p.hp<hp){const amt=hp-p.hp;p.azMGMark=Math.max(p.azMGMark||0,1.15);p.vx+=this.vx>0?46:-46;p.vy+=this.vy>0?35:-35;
   p.tangleT=Math.max(p.tangleT||0,.31);stats.hits++;stats.marks++;FX.ring(p.x,p.y,p.r+10,INK,.27,2)}
  else if(tracked&&this.dead)stats.evades++;
  return result};
 const player0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){const result=player0.apply(this,arguments);this.azMGMark=Math.max(0,(this.azMGMark||0)-Math.max(0,dt));return result};
 const upd0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){if(this.world&&this.player?.dashT>0&&!this.training&&!this.done&&!this.cleared){
  const p=this.player,w=this.world;
  for(const e of w.enemies){if(!active(e))continue;
   const target={x:e.azMGX,y:e.azMGY};
   if(seg(p,e,target)<=p.r+11){if(cancel(e,w,'dash'))Sfx.play('dash')}
  }}return upd0.apply(this,arguments)};
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){draw0.apply(this,arguments);if(!rare(this))return;init(this);
  c.save();try{const radius=this.r+6;const fraction=this.azMGAmmo/CLIP[role(this)];c.globalAlpha=.7;c.strokeStyle=INK;c.lineWidth=2;
   c.beginPath();c.arc(this.x,this.y,radius,-Math.PI/2,-Math.PI/2+Math.PI*2*fraction);c.stroke();
   if(this.azMGReload>0){c.globalAlpha=.55;c.strokeStyle=COUNTER;c.beginPath();c.arc(this.x,this.y,radius+3,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-this.azMGReload/RELOAD[role(this)]));c.stroke()}
  }finally{c.restore()}stats.draws++};
 const playerDraw0=Player.prototype.draw;
 Player.prototype.draw=function(c){playerDraw0.apply(this,arguments);if((this.azMGMark||0)<=0)return;
  c.save();try{c.strokeStyle=INK;c.lineWidth=1.5;c.globalAlpha=Math.min(.75,.32+this.azMGMark*.28);
   c.beginPath();c.arc(this.x,this.y,this.r+14,0,Math.PI*2);c.stroke();
  }finally{c.restore()}
 };
 // Save v2 serializes primitive enemy fields. Cancel unresolved forecasts on load:
 // forecasts contain nonserializable callbacks and should never be restored.
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const ok=restore0.apply(this,arguments);if(ok&&sc.world){for(const e of sc.world.enemies){if(!rare(e))continue;init(e);
   if(e.azMGMode===1||e.azMGMode===3)stats.restores++;
   e.azMGMode=0;e.azMGClock=0;e.azMGRepeat=0;e.state='chase';e.wind=0;e.st=0;
   e.azMGCd=Math.max(1.65,clamp(e.azMGCd,0,40));clean(e,sc.world);
  }}return ok};
 window.__AZ_BULLET244={version:VERSION,ID,ids,stats,rare,active,valid,init,CLIP,RELOAD,seg,start,shoot,tick,cancel,bound};
})();
