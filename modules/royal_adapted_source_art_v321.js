'use strict';
/* ANT//ZERO v30.21 — independent source art for the 38 adapted royal slots.
 * 114 transparent phase sprites replace the shared native body only inside a
 * genuine selected royal encounter. Runtime squash, recoil, windup and lunge
 * are presentation transforms. HP, damage, hitboxes, AI, timing, RNG, rewards,
 * saves and all approved legacy art are untouched.
 */
(()=>{
 if(window.__AZ_ROYAL_SOURCE321)return;
 const T=window.__AZ_ROYAL_TACTICS302,R=window.__AZ_ROSTER288,A=window.__AZ_ROYAL_ADAPTED320;
 if(!T||!R||!A||R.live.length!==38||A.profiles.size!==38)throw Error('v30.21 source art requires 38 adapted royals');
 const ROOT='assets/royal_adapted_species_v321/',profiles=new Map(R.live.map(b=>[b.id,Object.freeze({id:b.id,slot:b.slot,type:b.type})]));
 const cache=new Map(),loading=new Set(),missing=new Set(),frames=new Map(),LIMIT=12,FRAME_LIMIT=192;
 const stats={version:'30.21',profiles:38,phases:3,expectedAssets:114,requests:0,loaded:0,failed:0,evicted:0,prepared:0,
  drawn:0,idles:0,walks:0,windups:0,lunges:0,recoils:0,phaseBursts:0,reducedDraws:0,frameEvictions:0,fallbacks:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const path=(slot,phase)=>ROOT+slot+'/phase'+phase+'.png';
 function get(src){
  const hit=cache.get(src);if(hit){cache.delete(src);cache.set(src,hit);return hit}
  if(loading.has(src)||missing.has(src))return null;
  loading.add(src);stats.requests++;const im=new Image();im.decoding='async';
  im.onload=()=>{loading.delete(src);if(im.naturalWidth!==96||im.naturalHeight!==96){missing.add(src);stats.failed++;return}cache.set(src,im);stats.loaded++;while(cache.size>LIMIT){cache.delete(cache.keys().next().value);stats.evicted++}};
  im.onerror=()=>{loading.delete(src);missing.add(src);stats.failed++};im.src=src;return null;
 }
 function warm(slot){if(!A.profiles.has(slot))return false;for(let p=1;p<=3;p++)get(path(slot,p));stats.prepared++;return true}
 function royal(sc,e){const p=T.activeBoss(sc,e);return p&&p.kind!=='independent'&&profiles.has(p.id)?p:null}
 function pose(sc,e){
  if(Save.data?.opt?.reducedMotion)return{name:'reduced',frame:0,x:0,y:0,sx:1,sy:1,rot:0,alpha:1};
  const z=e.__azAdapted320||{},warn=sc.world?.tele?.find(t=>t.owner===e),age=cap(sc.clock||0,0,1e7),speed=Math.hypot(e.vx||0,e.vy||0);
  if(z.phasePulse>0){const k=cap(z.phasePulse/.78,0,1);return{name:'phase',frame:Math.floor((1-k)*4),x:0,y:-2*k,sx:1+.14*k,sy:1+.14*k,rot:0,alpha:1}}
  if(z.hurt>0){const k=cap(z.hurt/.22,0,1);return{name:'hurt',frame:Math.floor((1-k)*3),x:-4*k,y:0,sx:1-.06*k,sy:1+.05*k,rot:-.05*k,alpha:.78+.22*(1-k)}}
  if(warn){const progress=cap((warn.t||0)/Math.max(.01,warn.dur||1),0,1);if(progress<.72){const k=progress/.72;return{name:'windup',frame:Math.floor(k*4),x:-5*k,y:0,sx:1-.08*k,sy:1+.07*k,rot:-.035*k,alpha:1}}
   const k=1-(progress-.72)/.28;return{name:'lunge',frame:Math.floor((1-k)*3),x:7*k,y:0,sx:1+.08*k,sy:1-.05*k,rot:.03*k,alpha:1}}
  if(speed>7){const f=Math.floor(age*11)%6,s=Math.sin(f/6*Math.PI*2);return{name:'walk',frame:f,x:0,y:-Math.abs(s)*2,sx:1+.025*s,sy:1-.025*s,rot:.025*s,alpha:1}}
  const f=Math.floor(age*4)%4,s=Math.sin(age*3.4);return{name:'idle',frame:f,x:0,y:-.5-.8*s,sx:1-.018*s,sy:1+.024*s,rot:.008*s,alpha:1};
 }
 function composed(im,src,angle,m){
  const a=((Math.round(cap(angle,-10000,10000)*16/(Math.PI*2))%16)+16)%16,key=src+'|'+a+'|'+m.name+'|'+m.frame,old=frames.get(key);
  if(old){frames.delete(key);frames.set(key,old);return old}
  const c=mkCanvas(148,148),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(74,74);g.rotate(a*Math.PI/8+m.rot);g.globalAlpha=m.alpha;g.scale(m.sx,m.sy);g.drawImage(im,-48+m.x,-48+m.y,96,96);
  const out={c,ox:74,oy:74};frames.set(key,out);while(frames.size>FRAME_LIMIT){frames.delete(frames.keys().next().value);stats.frameEvictions++}return out;
 }
 let drawing=null;
 const drawEnemy=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const prior=drawing;drawing=this;try{return drawEnemy.apply(this,arguments)}finally{drawing=prior}};
 const oldAnt=Spr.ant;
 Spr.ant=function(name,angle){
  const e=drawing,sc=G.sc,p=e&&sc instanceof RunScene&&sc.bossRef===e&&e.hp>0&&!e.dead&&e.D?.spr===name?royal(sc,e):null;
  if(p){const phase=T.currentPhase(p,e),src=path(p.slot,phase),im=get(src);if(im){const m=pose(sc,e);stats.drawn++;if(m.name==='idle')stats.idles++;else if(m.name==='walk')stats.walks++;else if(m.name==='windup')stats.windups++;else if(m.name==='lunge')stats.lunges++;else if(m.name==='hurt')stats.recoils++;else if(m.name==='phase')stats.phaseBursts++;else stats.reducedDraws++;e.__azSourceArt321=true;return composed(im,src,angle,m)}stats.fallbacks++}
  return oldAnt.apply(this,arguments);
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments),e=this.bossRef,p=e&&royal(this,e);if(p&&!e.__azWarm321){e.__azWarm321=true;warm(p.slot)}return out};
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=enter0.apply(this,arguments);if(this.bossRef){delete this.bossRef.__azWarm321;delete this.bossRef.__azSourceArt321}return out};
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);if(out&&sc.bossRef){delete sc.bossRef.__azWarm321;delete sc.bossRef.__azSourceArt321}return out};
 window.__AZ_ROYAL_SOURCE321=Object.freeze({version:'30.21',ROOT,profiles,stats,path,get,warm,royal,pose,composed,
  inspect:()=>({...stats,cached:cache.size,pending:loading.size,missing:missing.size,frames:frames.size,uniqueSlots:new Set([...profiles.values()].map(x=>x.slot)).size})});
})();
