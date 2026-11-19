'use strict';
/* ANT//ZERO v25.8 — 38 ROYAL NATIVE-PIXEL ATTACK / HURT ANIMATION
 * Original source PNGs, v22.1 queen phases, v7.x native midboss sprites,
 * damage, collisions, phase gates, rewards and saves are preserved.
 * 23 campaign queens + 15 native midbosses = 38 distinct characters.
 * New 96px transparent single-frame PNGs; 6 attack + 5 hurt frames each.
 * All 22 preexisting phase-2/3 queen ornaments have matched 11-frame cycles.
 * Presentation-only event timing, no combat RNG and no gameplay mutations.
 */
(function(){
 const t=window.__AZ_TARGET200,mid=window.__AZ_MIDBOSS_ART,royal=window.__AZ_ROYAL248;
 if(!t||!mid||!royal)throw Error('v25.7 requires native target/midboss/royal renderer');
 const queens=Object.keys(t.COLONIES),mids=[...mid.known];
 if(queens.length!==23||mids.length!==15)throw Error(`v25.7 23+15 roster mismatch: ${queens.length}+${mids.length}`);
 const queenSet=new Set(queens),midSet=new Set(mids);
 const base='assets/royal_animations_v258/';
 const frames=Object.freeze({attack:6,hurt:5}),dur=Object.freeze({wind:.28,release:.39,hurt:.32});
 const cache=new Map(),loading=new Set(),missed=new Set(),rotated=new Map();
 const MAX_IMAGES=48,MAX_ROTATED=96;
 const stats={version:'25.8',roster:38,queenTargets:23,midbosses:15,sourceFrames:418,phaseFrames:484,
  requests:0,loaded:0,failed:0,drawQueen:0,drawMid:0,drawPhase:0,attackFrames:0,hurtFrames:0,
  damagedActors:0,releases:0,casts:0,resets:0,misses:0,evictions:0,rotEvictions:0,reducedMotionSkips:0};
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+n)?+n:a));
 const reduced=()=>!!Save.data?.opt?.reducedMotion;
 const enabled=()=>window.__AZ_ROYAL257_ENABLED!==false&&!/[?&]royalArt=off(?:&|$)/.test(location.search||'')&&!reduced();
 const windy=e=>!!(e&&((e.state||'').includes('wind')||['aim','slam','call','roar'].includes(e.state)||e.wind>.05));
 const releaseState=e=>!!(e&&(e.state==='mb_charge'||e.state==='mb_lunge'||e.state==='charge'||e.state==='dash'||e.lunge>.52));
 const scene=()=>G.sc instanceof RunScene?G.sc:null;
 function identify(e){const s=scene();if(!s||s.bossRef!==e||s.done||s.cleared||e.dead||e.hp<=0||e.spawnT>0)return null;
  if(s.node?.type==='midboss'&&midSet.has(e.type)&&e.D?.rankMidboss)return e.type;
  if(s.node?.type==='boss'&&e.D?.caste==='queen'&&queenSet.has(s.target))return s.target;
  return null;}
 function ensure(e){return e.__azRoyal257||(e.__azRoyal257={state:String(e.state||''),wind:windy(e),chargeAge:0,
   releaseT:0,hitT:0,episode:0,clock:0,lunge:releaseState(e)})}
 function path(id,pose,index,phase){const f=String(index|0).padStart(2,'0');
  return base+id+'/'+(phase?'phase'+phase+'/':'')+pose+'/'+f+'.png';}
 function get(pathname){let im=cache.get(pathname);
  if(im){cache.delete(pathname);cache.set(pathname,im);return im}
  if(loading.has(pathname)||missed.has(pathname))return null;
  loading.add(pathname);stats.requests++;
  im=new Image();im.decoding='async';
  im.onload=()=>{loading.delete(pathname);
   if(im.naturalWidth!==96||im.naturalHeight!==96){missed.add(pathname);stats.failed++;return}
   cache.set(pathname,im);stats.loaded++;
   while(cache.size>MAX_IMAGES){const oldest=cache.keys().next().value;cache.delete(oldest);stats.evictions++}
  };
  im.onerror=()=>{loading.delete(pathname);missed.add(pathname);stats.failed++};
  im.src=pathname;return null;
 }
 function preload(id){if(!queenSet.has(id)&&!midSet.has(id))return false;
  for(const pose of ['attack','hurt'])for(let f=0;f<frames[pose];f++)get(path(id,pose,f));
  if(queenSet.has(id)&&id!=='little_fire')for(const phase of [2,3])for(const pose of ['attack','hurt'])
   for(let f=0;f<frames[pose];f++)get(path(id,pose,f,phase));
  return true;}
 function choice(e){if(!enabled())return null;
  const id=identify(e);if(!id)return null;
  const z=ensure(e);
  if(z.hitT>0){return{id,pose:'hurt',index:clamp(Math.floor((1-z.hitT/dur.hurt)*frames.hurt),0,frames.hurt-1)|0}}
  if(windy(e))return{id,pose:'attack',index:z.chargeAge>=.15?1:0};
  if(z.releaseT>0)return{id,pose:'attack',index:clamp(2+Math.floor((1-z.releaseT/dur.release)*4),2,5)|0};
  if(releaseState(e))return{id,pose:'attack',index:4};
  return null;
 }
 function angleOf(e){return ((Math.round((Number(e.face)||0)*16/(Math.PI*2))%16)+16)%16;}
 function composition(im,pathname,dir){const key=pathname+'|'+dir;let v=rotated.get(key);
  if(v){rotated.delete(key);rotated.set(key,v);return v}
  const c=mkCanvas(138,138),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.translate(69,69);ctx.rotate(dir*Math.PI/8);ctx.drawImage(im,-48,-48,96,96);
  v={c,ox:69,oy:69};rotated.set(key,v);
  while(rotated.size>MAX_ROTATED){rotated.delete(rotated.keys().next().value);stats.rotEvictions++}
  return v;
 }
 function frameFor(e){const v=choice(e);if(!v)return null;
  const pathName=path(v.id,v.pose,v.index),im=get(pathName);
  if(!im){stats.misses++;return null}
  const composed=composition(im,pathName,angleOf(e));
  if(v.pose==='attack')stats.attackFrames++;else stats.hurtFrames++;
  return {...composed,pose:v.pose,index:v.index,id:v.id,im};
 }
 let drawing=null;
 const drawOld=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const prior=drawing;drawing=this;try{return drawOld.apply(this,arguments)}finally{drawing=prior}};
 const nativeOld=Spr.ant;
 Spr.ant=function(name,angle,frame,open,moving){
  if(drawing&&identify(drawing)&&name===drawing.D?.spr){const f=frameFor(drawing);
   if(f){stats.drawQueen++;return f}}
  return nativeOld.apply(this,arguments);
 };
 function midFrame(e){if(!midSet.has(e.type))return null;const out=frameFor(e);if(out)stats.drawMid++;return out;}
 function phaseFrameFor(e,id,phase){const v=choice(e);
  if(!v||v.id!==id||!queenSet.has(id)||id==='little_fire'||![2,3].includes(phase))return null;
  const im=get(path(id,v.pose,v.index,phase));if(!im)return null;
  stats.drawPhase++;return{im,phase,pose:v.pose,index:v.index};
 }
 const hurtOld=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(){const id=identify(this),before=this.hp,out=hurtOld.apply(this,arguments);
  if(id&&this.hp<before&&!this.dead){const z=ensure(this);z.hitT=dur.hurt;z.episode++;stats.damagedActors++;}
  return out;
 };
 // Ticks only when combat actually advances. The animation is intentionally
 // transient (not saved); restoring a live boss re-arms neutral pose, avoiding
 // replayed SFX, duplicate telegraphs and phase/save mutations.
 const updateOld=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const clock=this.clock||0,out=updateOld.apply(this,arguments),e=this.bossRef;
  if(this!==G.sc||!e||!identify(e)||UI.active)return out;
  const delta=clamp((this.clock||0)-clock,0,.06);if(delta<=0)return out;
  const z=ensure(e),state=String(e.state||''),wind=windy(e),lunge=releaseState(e);
  if(wind&&!z.wind){z.chargeAge=0;z.releaseT=0;stats.casts++}
  if((z.wind&&!wind&&!['mb_recover','recover'].includes(state))||(!z.lunge&&lunge&&!wind)){
   z.releaseT=dur.release;stats.releases++;
  }
  if(wind)z.chargeAge=Math.min(.4,z.chargeAge+delta);
  else z.chargeAge=0;
  z.wind=wind;z.state=state;z.lunge=lunge;
  z.hitT=Math.max(0,z.hitT-delta);z.releaseT=Math.max(0,z.releaseT-delta);z.clock+=delta;
  return out;
 };
 const enterOld=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=enterOld.apply(this,arguments);
  if(n?.type==='midboss'||n?.type==='boss'){
   const id=n.type==='midboss'?this.bossRef?.type:this.target;
   if(id)preload(id);
   if(this.bossRef){delete this.bossRef.__azRoyal257;stats.resets++}
  }
  return out;
 };
 const restoreOld=RunState.restore;
 RunState.restore=function(s,snapshot){const ok=restoreOld.apply(this,arguments);
  if(ok&&(s.node?.type==='boss'||s.node?.type==='midboss')){
   const id=s.node.type==='midboss'?s.bossRef?.type:s.target;
   if(id)preload(id);
   if(s.bossRef){delete s.bossRef.__azRoyal257;stats.resets++}
  }
  return ok;
 };
 window.__AZ_ROYAL257={version:'25.8',queens,mids,preload,choice,frameFor,midFrame,phaseFrameFor,
  ensure,identify,path,stats,get status(){return{...stats,cached:cache.size,rotated:rotated.size,pending:loading.size,missing:missed.size}}};
 window.__AZ_ROYAL258=window.__AZ_ROYAL257;
})();
