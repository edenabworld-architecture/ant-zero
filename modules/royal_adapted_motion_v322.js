'use strict';
/* ANT//ZERO v30.22 — 38 adapted royals, dedicated pre-rendered motion.
 * 2,508 transparent 96px frames: 38 profiles x 3 phases x 22 frames.
 * Real telegraphs and real HP phase gates select windup, attack, hurt and
 * metamorphosis poses. Presentation only: damage, hitboxes, AI, timing, RNG,
 * rewards, saves, source sprites and approved fallback art never change.
 */
(()=>{
 if(window.__AZ_ROYAL_MOTION322)return;
 const T=window.__AZ_ROYAL_TACTICS302,R=window.__AZ_ROSTER288,S=window.__AZ_ROYAL_SOURCE321;
 if(!T||!R||!S||R.live.length!==38||S.profiles.size!==38)throw Error('v30.22 motion requires 38 source-art royals');
 const ROOT='assets/royal_adapted_species_motion_v322/',POSES=Object.freeze({idle:4,windup:4,attack:6,hurt:4,phase:4}),FPS=12;
 const CACHE=new Map(),LOADING=new Set(),MISSING=new Set(),ROTATED=new Map(),LIMIT=80,ROT_LIMIT=192;
 const profiles=S.profiles;
 const stats={version:'30.22',profiles:38,phases:3,framesPerPhase:22,expectedFrames:2508,requests:0,ready:0,failed:0,evicted:0,
  prepared:0,drawn:0,idles:0,windups:0,attacks:0,hits:0,phaseFrames:0,phaseChanges:0,reducedDraws:0,directionalDraws:0,
  resets:0,restores:0,fallbacks:0,directFallbacks:0,rotEvictions:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const path=(slot,phase,pose,index)=>ROOT+slot+'/phase'+phase+'/'+pose+'/'+String(index|0).padStart(2,'0')+'.png';
 function image(src){const hit=CACHE.get(src);if(hit){CACHE.delete(src);CACHE.set(src,hit);return hit}if(LOADING.has(src)||MISSING.has(src))return null;
  LOADING.add(src);stats.requests++;const im=new Image();im.decoding='async';im.onload=()=>{LOADING.delete(src);if(im.naturalWidth!==96||im.naturalHeight!==96){MISSING.add(src);stats.failed++;return}CACHE.set(src,im);stats.ready++;while(CACHE.size>LIMIT){CACHE.delete(CACHE.keys().next().value);stats.evicted++}};im.onerror=()=>{LOADING.delete(src);MISSING.add(src);stats.failed++};im.src=src;return null}
 function royal(sc,e){const p=T.activeBoss(sc,e);return p&&p.kind!=='independent'&&profiles.has(p.id)?p:null}
 function state(e,p,sc){const phase=T.currentPhase(p,e);let z=e.__azMotion322;if(!z||z.id!==p.id)z=e.__azMotion322={id:p.id,phase,clock:0,hit:0,phasePulse:0,attack:0,wasWarning:false,world:sc.world,room:sc.node};return z}
 function warnings(sc,e){return sc.world?.tele?.filter(t=>t.owner===e&&Number(t.dur)>0)||[]}
 function pose(sc,e,p){const z=state(e,p,sc);if(Save.data?.opt?.reducedMotion)return{pose:'idle',index:0,reduced:true};
  if(z.phasePulse>0)return{pose:'phase',index:Math.min(3,Math.floor((.66-z.phasePulse)/.165))};
  if(z.hit>0)return{pose:'hurt',index:Math.min(3,Math.floor((.38-z.hit)/.095))};
  const danger=warnings(sc,e);if(danger.length){let remaining=Infinity,total=1;for(const tele of danger){remaining=Math.min(remaining,Math.max(0,(tele.dur||1)-(tele.t||0)));total=Math.max(total,tele.dur||1)}const q=cap(1-remaining/total,0,.999);return{pose:'windup',index:Math.min(3,Math.floor(q*4))}}
  if(z.attack>0)return{pose:'attack',index:Math.min(5,Math.floor((.5-z.attack)/(.5/6)))};
  return{pose:'idle',index:Math.floor(z.clock*FPS/3)%4};
 }
 function frame(sc,e,load=true){const p=royal(sc,e);if(!p)return null;const z=state(e,p,sc),sel=pose(sc,e,p),src=path(p.slot,z.phase,sel.pose,sel.index),im=load?image(src):CACHE.get(src);return im?{im,src,phase:z.phase,p,...sel}:null}
 function warm(slot,phase){if(![...profiles.values()].some(x=>x.slot===slot))return false;for(const [pose,n] of Object.entries(POSES))for(let i=0;i<n;i++)image(path(slot,phase,pose,i));stats.prepared++;return true}
 function composed(im,src,angle){const a=((Math.round(cap(angle,-10000,10000)*16/(Math.PI*2))%16)+16)%16,key=src+'|'+a,old=ROTATED.get(key);if(old){ROTATED.delete(key);ROTATED.set(key,old);return old}const c=mkCanvas(148,148),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(74,74);g.rotate(a*Math.PI/8);g.drawImage(im,-48,-48);const out={c,ox:74,oy:74};ROTATED.set(key,out);while(ROTATED.size>ROT_LIMIT){ROTATED.delete(ROTATED.keys().next().value);stats.rotEvictions++}return out}
 function advance(sc,e,p,dt){const z=state(e,p,sc),phase=T.currentPhase(p,e);if(z.world!==sc.world||z.room!==sc.node){z.world=sc.world;z.room=sc.node;z.hit=0;z.phasePulse=0;z.attack=0;z.wasWarning=false;stats.resets++}
  if(phase!==z.phase){z.phase=phase;z.phasePulse=.66;z.hit=0;z.attack=0;z.wasWarning=false;stats.phaseChanges++;warm(p.slot,phase)}
  const delta=cap(dt,0,.12);z.clock+=delta;z.hit=Math.max(0,z.hit-delta);z.phasePulse=Math.max(0,z.phasePulse-delta);z.attack=Math.max(0,z.attack-delta);const pending=warnings(sc,e).length>0;if(z.wasWarning&&!pending){z.attack=.5;z.wasWarning=false}else if(pending){z.wasWarning=true;z.attack=0}return z}
 function account(e,f){stats.drawn++;stats.directionalDraws++;if(f.reduced)stats.reducedDraws++;else if(f.pose==='idle')stats.idles++;else if(f.pose==='windup')stats.windups++;else if(f.pose==='attack')stats.attacks++;else if(f.pose==='hurt')stats.hits++;else stats.phaseFrames++;e.__azMotionFrame322=f.src;e.__azMotionDrawn322=true}
 function paintDirect(g,sc,e){const f=frame(sc,e,true);if(!f)return false;g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.translate(Math.round(e.x),Math.round(e.y-5));g.rotate(Number.isFinite(e.face)?e.face:0);g.drawImage(f.im,-24,-24,48,48);g.restore();account(e,f);stats.directFallbacks++;return true}
 let drawing=null;
 const drawEnemy=Enemy.prototype.draw;Enemy.prototype.draw=function(c){const prior=drawing,sc=G.sc,eligible=!!(c&&sc instanceof RunScene&&sc.bossRef===this&&this.hp>0&&!this.dead&&royal(sc,this));drawing=this;if(eligible)this.__azMotionDrawn322=false;
  try{const out=drawEnemy.apply(this,arguments);if(eligible&&!this.__azMotionDrawn322)paintDirect(c,sc,this);return out}finally{drawing=prior}};
 const oldAnt=Spr.ant;Spr.ant=function(name,angle){const e=drawing,sc=G.sc,f=e&&sc instanceof RunScene&&sc.bossRef===e&&e.hp>0&&!e.dead&&e.D?.spr===name?frame(sc,e,true):null;if(f){account(e,f);return composed(f.im,f.src,angle)}if(e&&sc instanceof RunScene&&royal(sc,e))stats.fallbacks++;return oldAnt.apply(this,arguments)};
 const update0=RunScene.prototype.update;RunScene.prototype.update=function(dt){const before=this.clock||0,out=update0.apply(this,arguments),e=this.bossRef,p=e&&royal(this,e);if(p&&!UI.active){const z=state(e,p,this);if(!e.__azWarm322){e.__azWarm322=true;warm(p.slot,z.phase)}const delta=cap((this.clock||0)-before,0,.12);if(delta)advance(this,e,p,delta)}return out};
 const hurt0=Enemy.prototype.hurt;Enemy.prototype.hurt=function(){const before=this.hp,out=hurt0.apply(this,arguments),sc=G.sc,p=sc&&royal(sc,this);if(p&&this.hp<before&&this.hp>0)state(this,p,sc).hit=.38;return out};
 const enter0=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(){const out=enter0.apply(this,arguments);if(this.bossRef){delete this.bossRef.__azMotion322;delete this.bossRef.__azWarm322;delete this.bossRef.__azMotionFrame322}return out};
 const restore0=RunState.restore;RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);if(out&&sc.bossRef){delete sc.bossRef.__azMotion322;delete sc.bossRef.__azWarm322;delete sc.bossRef.__azMotionFrame322;stats.restores++}return out};
 window.__AZ_ROYAL_MOTION322=Object.freeze({version:'30.22',ROOT,POSES,FPS,profiles,stats,path,image,royal,state,pose,frame,warm,composed,advance,paintDirect,
  inspect:()=>({...stats,cached:CACHE.size,pending:LOADING.size,missing:MISSING.size,rotated:ROTATED.size,uniqueSlots:new Set([...profiles.values()].map(x=>x.slot)).size})});
})();
