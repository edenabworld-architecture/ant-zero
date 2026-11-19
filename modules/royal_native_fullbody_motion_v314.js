'use strict';
/* ANT//ZERO v30.14 F10: 38 native royals, live-state complete body motion.
 * Extends native v25.8 attack/hurt ONLY while those animations are inactive.
 * Fully presentation-only (does not mutate hp, physics, AI, rewards or saves).
 * Source pixels stay untouched; the native-pixel motion frames are derivative.
 */
(()=>{
 if(window.__AZ_ROYAL_MOTION314)return;
 const A=window.__AZ_ROYAL258;
 if(!A||A.queens.length!==23||A.mids.length!==15)throw Error('v30.14 needs 38 native animated royals');
 const POSES=Object.freeze({idle:4,walk:6,phase:4,death:6});
 const ROOT='assets/royal_38_complete_motion_v314/';
 const ids=new Set([...A.queens,...A.mids]);
 const cache=new Map(),loading=new Set(),missing=new Set(),rotated=new Map();
 const LIMIT=64,ROTATED=96;
 const stats={version:'30.14',roster:38,expectedFrames:760,requests:0,loaded:0,failed:0,evicted:0,
  prepared:0,drawn:0,walking:0,idling:0,phaseFrames:0,phaseChanges:0,deaths:0,deathFrames:0,
  restores:0,reset:0,fallBack:0,rotEvicted:0,skipReduced:0};
 const bound=(v,l,h)=>Math.min(h,Math.max(l,Number.isFinite(+v)?+v:l));
 const enabled=()=>!Save.data?.opt?.reducedMotion&&window.__AZ_ROYAL314_ENABLED!==false;
 const path=(id,pose,n)=>ROOT+id+'/'+pose+'/'+String(n|0).padStart(2,'0')+'.png';
 function get(p){
  const hit=cache.get(p);if(hit){cache.delete(p);cache.set(p,hit);return hit;}
  if(loading.has(p)||missing.has(p))return null;
  loading.add(p);stats.requests++;
  const im=new Image();im.decoding='async';
  im.onload=()=>{loading.delete(p);
   if(im.naturalWidth!==96||im.naturalHeight!==96){missing.add(p);stats.failed++;return;}
   cache.set(p,im);stats.loaded++;
   while(cache.size>LIMIT){cache.delete(cache.keys().next().value);stats.evicted++;}
  };
  im.onerror=()=>{loading.delete(p);missing.add(p);stats.failed++;};
  im.src=p;return null;
 }
 function warm(id){if(!ids.has(id))return false;
  for(const pose of ['idle','walk'])for(let k=0;k<POSES[pose];k++)get(path(id,pose,k));
  // Prime the first phase/death frames while the encounter loads.
  get(path(id,'phase',0));get(path(id,'death',0));
  stats.prepared++;return true;
 }
 function phaseOf(sc,e){
  const t=window.__AZ_ROYAL_TACTICS302,p=t?.activeBoss?.(sc,e);
  return bound(p?t.currentPhase(p,e):(e.azPhase||e.mbPhase||e.phase||1),1,3)|0;
 }
 function state(e,sc){
  let z=e.__azRoyal314;
  if(!z||z.world!==sc.world||z.room!==sc.node){
   z={world:sc.world,room:sc.node,phase:phaseOf(sc,e),phaseT:0,age:0,speed:0};
   e.__azRoyal314=z;stats.reset++;
  }
  return z;
 }
 function frame(sc,e){
  if(!enabled()){stats.skipReduced++;return null;}
  if(!sc||!e||G.sc!==sc||sc.done||sc.cleared||e.dead||e.hp<=0)return null;
  const id=A.identify(e);if(!id||!ids.has(id))return null;
  // v25.8 remains authoritative for attack/hurt. Never overwrite real hit windups.
  if(A.choice(e))return null;
  const z=state(e,sc);
  const pose=z.phaseT>0?'phase':z.speed>9||e.lunge>.25?'walk':'idle';
  const n=POSES[pose];
  const index=pose==='phase'?Math.min(3,Math.max(0,Math.floor((.68-z.phaseT)/(.68/4)))):
   Math.floor(z.age*(pose==='walk'?11:4.5))%n;
  return{id,pose,index:bound(index,0,n-1)|0,phase:z.phase};
 }
 function composed(im,p,angle){
  const a=((Math.round(bound(angle,-10000,10000)*16/(Math.PI*2))%16)+16)%16;
  const key=p+'|'+a,old=rotated.get(key);
  if(old){rotated.delete(key);rotated.set(key,old);return old;}
  const c=mkCanvas(138,138),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.translate(69,69);g.rotate(a*Math.PI/8);g.drawImage(im,-48,-48);
  const out={c,ox:69,oy:69};rotated.set(key,out);
  while(rotated.size>ROTATED){rotated.delete(rotated.keys().next().value);stats.rotEvicted++;}
  return out;
 }
 let drawing=null;
 const drawEnemy=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const prev=drawing;drawing=this;
  try{return drawEnemy.apply(this,arguments)}finally{drawing=prev;}
 };
 const oldAnt=Spr.ant;
 Spr.ant=function(name,angle){
  const e=drawing,sc=G.sc;
  if(e&&e.D?.spr===name&&sc instanceof RunScene&&sc.bossRef===e){
   const info=frame(sc,e);
   if(info){const p=path(info.id,info.pose,info.index),im=get(p);
    if(im){stats.drawn++;if(info.pose==='walk')stats.walking++;
     else if(info.pose==='phase')stats.phaseFrames++;else stats.idling++;
     return composed(im,p,angle);
    }
    stats.fallBack++;
   }
  }
  return oldAnt.apply(this,arguments);
 };
 const oldUpdate=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const e=this.bossRef,px=e?.x,py=e?.y,before=this.clock||0;
  const out=oldUpdate.apply(this,arguments),now=this.bossRef;
  if(!now||this!==G.sc||!A.identify(now)||UI.active)return out;
  const delta=bound((this.clock||0)-before,0,.12);if(delta<=0)return out;
  const z=state(now,this),phase=phaseOf(this,now);
  if(phase!==z.phase){z.phase=phase;z.phaseT=.68;stats.phaseChanges++;}
  z.phaseT=Math.max(0,z.phaseT-delta);z.age+=delta;
  const speed=now===e&&Number.isFinite(px)&&Number.isFinite(py)?Math.hypot(now.x-px,now.y-py)/Math.max(delta,.012):0;
  z.speed=bound(z.speed*.64+Math.min(140,speed)*.36,0,140);
  return out;
 };
 function encounterId(sc,e){if(!sc||!e||sc.bossRef!==e)return null;
  if(sc.node?.type==='boss'&&e.D?.caste==='queen'&&ids.has(sc.target))return sc.target;
  if(sc.node?.type==='midboss'&&e.D?.rankMidboss&&ids.has(e.type))return e.type;
  return null;
 }
 function deathId(sc,e){return e?.dead?encounterId(sc,e):null;}
 const killOld=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){
  const id=deathId(this,e),origin=this.world,node=this.node;
  const out=killOld.apply(this,arguments);
  if(id&&this.world===origin&&this.node===node&&e.hp<=0){
   this.__azRoyalDeath314={id,x:e.x,y:e.y,angle:e.face,world:origin,node,started:performance.now()};
   stats.deaths++;get(path(id,'death',0));
  }
  return out;
 };
 const oldFront=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(g){
  const out=oldFront.apply(this,arguments),d=this.__azRoyalDeath314;
  if(!g||!d||G.sc!==this||this.world!==d.world||this.node!==d.node)return out;
  const elapsed=bound((performance.now()-d.started)/1000,0,9);
  if(elapsed>=1.05){this.__azRoyalDeath314=null;return out;}
  if(!enabled())return out;
  const idx=Math.min(5,Math.floor(elapsed*6)),p=path(d.id,'death',idx),im=get(p);
  if(!im){stats.fallBack++;return out;}
  const sprite=composed(im,p,d.angle);
  g.save();g.imageSmoothingEnabled=false;
  Spr.draw(g,sprite,d.x,d.y);g.restore();stats.deathFrames++;
  return out;
 };
 const oldEnter=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){this.__azRoyalDeath314=null;
  const out=oldEnter.apply(this,arguments);
  if(this.bossRef){delete this.bossRef.__azRoyal314;
   const id=encounterId(this,this.bossRef);if(id)warm(id);
  }
  return out;
 };
 const oldRestore=RunState.restore;
 RunState.restore=function(sc,q){const out=oldRestore.apply(this,arguments);
  if(out){sc.__azRoyalDeath314=null;
   if(sc.bossRef){delete sc.bossRef.__azRoyal314;
    const id=encounterId(sc,sc.bossRef);if(id)warm(id);
   }
   stats.restores++;
  }
  return out;
 };
 window.__AZ_ROYAL_MOTION314=Object.freeze({version:'30.14',POSES,ids:[...ids],path,warm,frame,state,phaseOf,
  stats,get status(){return{...stats,cache:cache.size,rotated:rotated.size,loading:loading.size,missing:missing.size}}});
})();
