'use strict';
/* ANT//ZERO v6.1 — Cultivated brood army native pixel visual system.
   A distinct atlas for each of 5 families x 5 ranks x 4 genetic rarities.
   Every atlas has 16 genuine headings, 4 states, 3 frames/state.
   Existing combat stats, hit boxes, movement, AI, breeding, level-up, and saves
   remain owned by the original v6.0 modules. No raster rotations at runtime.
 */
const AZBroodNativeArt=(()=>{
 const FAMILIES=['leaf','weave','jaw','fire','army'];
 const DIRS=16,STATES=['idle','walk','attack','hurt'],FRAMES=3,TILE=96,MAX_SHEETS=4;
 const cache=new Map(),pending=new Map(),errors=new Set();
 const metrics={requested:0,loaded:0,failures:0,evictions:0,nativeFrames:0,fallbackFrames:0,poses:{idle:0,walk:0,attack:0,hurt:0},maxResident:0};
 const cap=(x,n)=>Math.max(0,Math.min(n,Number.isFinite(Number(x))?Math.floor(Number(x)):0));
 function idFor(c){
  if(!c?.broodId||!FAMILIES.includes(c.broodFamily))return null;
  return `${c.broodFamily}_r${cap(c.broodRank,4)}_q${cap(c.broodQuality,3)}`;
 }
 function pathFor(id){return window.__AZ_BROOD_ART_TEST_ASSETS?.[id]||`assets/brood/atlases/${id}.webp`}
 function touch(id,img){cache.delete(id);cache.set(id,img);
  while(cache.size>MAX_SHEETS){const oldest=cache.keys().next().value;cache.delete(oldest);metrics.evictions++}
  metrics.maxResident=Math.max(metrics.maxResident,cache.size);
 }
 function preload(id){
  if(!id||!/^((leaf|weave|jaw|fire|army)_r[0-4]_q[0-3])$/.test(id))return Promise.resolve(false);
  const ready=cache.get(id);if(ready){touch(id,ready);return Promise.resolve(true)}
  if(pending.has(id))return pending.get(id);
  if(errors.has(id))return Promise.resolve(false);
  metrics.requested++;
  const p=new Promise(resolve=>{
   const img=new Image();
   img.onload=()=>{
    pending.delete(id);
    if(img.naturalWidth!==TILE*DIRS||img.naturalHeight!==TILE*FRAMES*STATES.length){
     errors.add(id);metrics.failures++;resolve(false);return;
    }
    touch(id,img);metrics.loaded++;resolve(true);
   };
   img.onerror=()=>{pending.delete(id);errors.add(id);metrics.failures++;resolve(false)};
   img.src=pathFor(id);
  });pending.set(id,p);return p;
 }
 function requestScene(s){
  const ids=[...new Set((s?.comps||[]).map(idFor).filter(Boolean))];
  return Promise.all(ids.map(preload));
 }
 function pose(c){
  if(c.down||(c.inv>0&&c.hp<c.maxHp))return 'hurt';
  if(c.lunge>0.15)return 'attack';
  return c.moving?'walk':'idle';
 }
 function frame(c,state){
  if(state==='attack')return cap(Math.round((1-Math.max(0,Math.min(1,c.lunge)))*2.5),FRAMES-1);
  if(state==='hurt')return (Math.floor(G.time*9)%FRAMES+FRAMES)%FRAMES;
  if(state==='walk')return (Math.floor((c.walk||0)*0.9)%FRAMES+FRAMES)%FRAMES;
  return (Math.floor(G.time*2.8+(c.slot||0))%FRAMES+FRAMES)%FRAMES;
 }
 function draw(c,ctx){
  const id=idFor(c);if(!id)return false;
  const atlas=cache.get(id);
  if(!atlas){preload(id);metrics.fallbackFrames++;return false}
  touch(id,atlas);
  const state=pose(c),ri=STATES.indexOf(state),dr=((Math.round((c.face||0)*DIRS/TAU)%DIRS)+DIRS)%DIRS;
  const fr=frame(c,state);const rank=cap(c.broodRank,4);const quality=cap(c.broodQuality,3);
  // Rank growth does not modify existing physics radius/collision.
  const scale=0.52+rank*0.025,side=TILE*scale,dx=Math.round(c.x-side/2),dy=Math.round(c.y-side/2);
  const thrust=Math.max(0,c.lunge||0)*1.6;
  const color=ANT_COLONIES[c.broodFamily]?.color||'#d8b88d';
  ctx.save();ctx.imageSmoothingEnabled=false;
  Spr.shadow(ctx,c.x,c.y+5,5.8+rank*.8,2.7+rank*.3,.38);
  if(c.down)ctx.globalAlpha=.42;
  else if(c.inv>0&&c.hp<c.maxHp)ctx.globalAlpha=.78;
  ctx.drawImage(atlas,dr*TILE,(ri*FRAMES+fr)*TILE,TILE,TILE,
   dx+Math.round(Math.cos(c.face)*thrust),dy+Math.round(Math.sin(c.face)*thrust),Math.round(side),Math.round(side));
  ctx.globalAlpha=1;
  if(quality>=2){
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=quality===3?.22:.10;
   const gr=11+rank;ctx.drawImage(glow(gr,quality===3?'rgba(255,213,98,0.72)':'rgba(202,160,255,0.57)'),Math.round(c.x-gr),Math.round(c.y-gr));
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  }
  if(c.down){ctx.fillStyle='#f18e9f';ctx.fillRect(Math.round(c.x-4),Math.round(c.y-16-rank),8,2)}
  else if(c.lvl>1){ctx.fillStyle=color;ctx.fillRect(Math.round(c.x-3),Math.round(c.y-17-rank),Math.min(9,c.lvl+2),2)}
  ctx.restore();
  metrics.nativeFrames++;metrics.poses[state]++;return true;
 }
 // Install after brood_cycle.js so brood physical markers are replaced by native,
 // while a missing PNG falls back to the previous fully functioning sprite.
 const legacyDraw=Companion.prototype.draw;
 Companion.prototype.draw=function(ctx){if(!draw(this,ctx))return legacyDraw.call(this,ctx)};
 const runEnter=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const r=runEnter.apply(this,arguments);requestScene(this);return r};
 const hubEnter=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const r=hubEnter.apply(this,arguments);requestScene(this);return r};
 const restore=RunState.restore;
 RunState.restore=function(s,raw){const r=restore.apply(this,arguments);if(r)requestScene(s);return r};
 const api={version:'6.1-native-brood',families:FAMILIES,poses:STATES,atlasCount:100,frameCount:100*16*4*3,tile:TILE,maxSheets:MAX_SHEETS,
  idFor,pathFor,preload,pose,frame,draw,requestScene,metrics,loaded:()=>[...cache.keys()],pending:()=>[...pending.keys()],resident:()=>cache.size,
  isLoaded:id=>cache.has(id),clearFailed:id=>{if(id)errors.delete(id);else errors.clear();}};
 window.__AZ_BROOD_NATIVE=api;
 return api;
})();
