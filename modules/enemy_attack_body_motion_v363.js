'use strict';
/* ANT//ZERO v36.3 — body poses follow the authoritative attack clocks.
 * Presentation only: warnings, damage and projectile counts stay in the
 * existing Enemy AI. Thorn workers use their actual melee bite; spitters use
 * their existing aimed acid shot. No independent animation timer fires hits.
 */
(function(){
 const stats={jawWind:0,jawSnap:0,acidAim:0,acidShot:0,transforms:0};
 const spawn0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){
  const e=spawn0.apply(this,arguments);
  if(e?.D?.targetColony==='thorn_savanna'&&e.D.caste==='commander')e.azLeanCommander=Math.random()<.25;
  return e;
 };
 const cache=new WeakMap();let drawing=null;
 const isThorn=e=>e?.D?.targetColony==='thorn_savanna';
 const bite0=Enemy.prototype.melee;
 Enemy.prototype.melee=function(dt,p,reach,spd){
  const before=this.wind||0,beforeHp=p?.hp,out=bite0.apply(this,arguments);
  if(isThorn(this)&&!this.dead&&this.spawnT<=0){
   if(before<=0&&this.wind>0){this.__azBiteWindMax=this.wind;stats.jawWind++}
   if(before>0&&this.wind<=0){
    this.__azAttackRelease={kind:'jaw',t:.14};stats.jawSnap++;
    if(this.D.caste==='worker'&&Number.isFinite(beforeHp)&&p.hp<beforeHp)p.tangleT=Math.max(p.tangleT||0,.4);
   }
  }
  return out;
 };
 const spit0=Enemy.prototype.ai_spitter;
 Enemy.prototype.ai_spitter=function(dt,p,w){
  const before=this.state,n=w?.projs?.length||0,out=spit0.apply(this,arguments);
  if(before==='aim'&&this.state==='chase'&&(w?.projs?.length||0)>n){this.__azAttackRelease={kind:'acid',t:.16};stats.acidShot++}
  return out;
 };
 const update0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  const prior=this.__azAttackRelease?.t||0;
  const out=update0.apply(this,arguments);
  if(this.dead||this.spawnT>0||this.stun>0){this.__azAttackRelease=null;return out}
  if(prior>0&&this.__azAttackRelease?.t===prior){this.__azAttackRelease.t=Math.max(0,prior-Math.max(0,dt||0))}
  return out;
 };
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){
  const old=drawing;drawing=this;
  try{return draw0.apply(this,arguments)}finally{drawing=old}
 };
 const ant0=Spr.ant;
 function motion(e){
  if(e?.dead||e?.spawnT>0||e?.stun>0)return null;
  const release=e?.__azAttackRelease;
  if(release?.t>0)return {kind:release.kind,phase:'release'};
  if(isThorn(e)&&e.wind>0)return {kind:'jaw',phase:'wind'};
  if(isThorn(e)&&e.state==='colony_wind')return {kind:e.__azThornPattern||'spear',phase:'wind'};
  if(e?.type==='spitter'&&e.state==='aim'){stats.acidAim++;return {kind:'acid',phase:'wind'}}
  return null;
 }
 function transform(s,a,kind,phase){
  if(!s?.c||!Number.isFinite(s.ox)||!Number.isFinite(s.oy))return s;
  const dir=((Math.round((Number.isFinite(a)?a:0)*8/Math.PI)%16)+16)%16,key=kind+'|'+phase+'|'+dir;
  let variants=cache.get(s);if(!variants){variants=new Map();cache.set(s,variants)}
  if(variants.has(key))return variants.get(key);
  const sizeX=s.c.width+16,sizeY=s.c.height+16,cv=document.createElement('canvas');cv.width=sizeX;cv.height=sizeY;
  const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  const cx=s.ox+8,cy=s.oy+8,rad=dir*Math.PI/8;
  const acid=kind==='acid',wind=phase==='wind';
  const form={
   jaw:[-2,.86,1.04,3,1.08,.98],acid:[-1,.95,1,2,1.03,.98],
   spear:[-2,.89,1.06,4,1.13,.95],command:[-2,.91,1.12,4,1.09,.92],
   dash:[-3,.78,.92,6,1.18,.88],crush:[-2,.90,1.15,2,1.10,.87],
   royal:[-3,.82,1.12,3,1.15,.90]
  }[kind]||[-2,.88,1.05,3,1.08,.96];
  const pull=wind?form[0]:form[3],sx=wind?form[1]:form[4],sy=wind?form[2]:form[5];
  c.translate(cx+Math.cos(rad)*pull,cy+Math.sin(rad)*pull);
  c.rotate(rad);c.scale(sx,sy);c.rotate(-rad);
  c.drawImage(s.c,-s.ox,-s.oy);
  c.setTransform(1,0,0,1,0,0);
  if(acid){
   // Two small pixel clusters make the charge and mouth discharge legible.
   c.fillStyle=wind?'#426c38':'#d9f5a4';
   const d=wind?-9:13,x=Math.round(cx+Math.cos(rad)*d),y=Math.round(cy+Math.sin(rad)*d);
   c.fillRect(x-2,y-2,4,4);c.fillStyle=wind?'#a5df85':'#efffc3';c.fillRect(x-1,y-1,2,2);
  }
  const out={c:cv,ox:cx,oy:cy};variants.set(key,out);stats.transforms++;return out;
 }
 Spr.ant=function(name,angle,frame,open,moving){
  const s=ant0.apply(this,arguments),e=drawing,m=motion(e);
  if(!m||!e||name!==e.D?.spr)return s;
  return transform(s,angle,m.kind,m.phase);
 };
 window.__AZ_ATTACK_MOTION363={version:'36.3',stats,motion};
})();
