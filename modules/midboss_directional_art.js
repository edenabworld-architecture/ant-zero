'use strict';
/* ANT//ZERO — Directional midboss atlas renderer.
 * Fifteen original code-generated (not individually hand-painted) 16x12 atlases.
 * v7.4 supports three independent jaw-colony vector-derived candidates.
 * These are never auto-approved GOLD artwork or claimed to be per-frame hand painting.
 * Boss AI, hitboxes, loot and save schemas are not changed by the renderer.
 */
const AZMidbossArt=(()=>{
 const DIRS=16, FRAMES=3, TILE=96, MAX_LOADED=3;
 const kinds=['princess','winged_royal','war_captain'];
 const families=['leaf','jaw','weave','fire','army'];
 const known=new Set(families.flatMap(f=>kinds.map(k=>`mid_${f}_${k}`)));
 const cache=new Map();const pending=new Map();const failed=new Set();let generation=0;
 const metrics={requested:0,loaded:0,failed:0,drawCalls:0,fallbackDraws:0,evictions:0,poseChanges:0,viewLoaded:0,legacyLoaded:0,legacyFallbacks:0,approvedLoaded:0,approvedFallbacks:0,candidateLoaded:0,candidateFallbacks:0,selected:{idle:0,wind:0,attack:0,hurt:0}};
 function preferView(){return window.__AZ_V67_VISUAL_ENABLED!==false&&!/[?&]art=legacy(?:&|$)/.test(location.search||'')}
 const JAW_V74=new Set(['mid_jaw_princess','mid_jaw_winged_royal','mid_jaw_war_captain']);
 function candidateWanted(id){return JAW_V74.has(id)&&window.__AZ_BOSS_CANDIDATE_V74===true&&preferView()&&!window.__AZ_MIDBOSS_TEST_ASSETS?.[id]}
 function pathFor(id){
  if(candidateWanted(id))return window.__AZ_V74_TEST_URLS?.[id]||`assets/midboss_candidate_v74/${id}.png`;
  return window.__AZ_MIDBOSS_TEST_ASSETS?.[id]||(preferView()?(window.__AZ_V74_TEST_VIEW_URLS?.[id]||`assets/midboss_view67/${id}.png`):`assets/midboss/${id}.png`);
 }
 function enforceLimit(){
  while(cache.size>MAX_LOADED){const first=cache.keys().next().value;cache.delete(first);metrics.evictions++}
 }
 function preload(id){
  if(!known.has(id))return Promise.resolve(false);
  if(cache.has(id))return Promise.resolve(true);
  if(pending.has(id))return pending.get(id);
  if(failed.has(id))return Promise.resolve(false);
  metrics.requested++;
  const localGeneration=generation;
  const req=new Promise(resolve=>{
   const img=new Image();let source='view';
   function fallback(){
    if(localGeneration!==generation){resolve(false);return}
    if(source==='approved'&&!window.__AZ_MIDBOSS_TEST_ASSETS?.[id]){
     source='view';metrics.approvedFallbacks++;
     img.src=window.__AZ_V74_TEST_VIEW_URLS?.[id]||`assets/midboss_view67/${id}.png`;return;
    }
    if(source==='candidate'){
     source='view';metrics.candidateFallbacks++;
     img.src=window.__AZ_V74_TEST_VIEW_URLS?.[id]||`assets/midboss_view67/${id}.png`;return;
    }
    if(source==='view'&&preferView()&&!window.__AZ_MIDBOSS_TEST_ASSETS?.[id]){
     source='legacy';metrics.legacyFallbacks++;
     img.src=window.__AZ_V74_TEST_LEGACY_URLS?.[id]||`assets/midboss/${id}.png`;return;
    }
    pending.delete(id);failed.add(id);metrics.failed++;resolve(false);
   }
   img.onload=()=>{
    if(localGeneration!==generation){resolve(false);return}
    // A valid PNG with a wrong atlas size is also untrusted; do not silently
    // draw the wrong tiles or mark the corrupted candidate as failed forever.
    if(img.naturalWidth!==DIRS*TILE||img.naturalHeight!==FRAMES*4*TILE){fallback();return}
    pending.delete(id);
    cache.delete(id);cache.set(id,img);enforceLimit();metrics.loaded++;
    if(source==='legacy')metrics.legacyLoaded++;else if(source==='approved')metrics.approvedLoaded++;else if(source==='candidate')metrics.candidateLoaded++;else metrics.viewLoaded++;
    resolve(true);
   };
   img.onerror=fallback;
   (async()=>{
    // Only byte-verified approved artwork is eligible. Never trust a bare filename/list.
    if(preferView()&&!window.__AZ_MIDBOSS_TEST_ASSETS?.[id]){
     const approved=await window.__AZ_ART_LOCK?.urlForBoss(id);
     if(approved){source='approved';img.src=approved;return}
    }
    if(candidateWanted(id)){source='candidate';img.src=pathFor(id);return}
    source=preferView()?'view':'legacy';img.src=pathFor(id);
   })().catch(()=>{source=preferView()?'view':'legacy';img.src=pathFor(id)});
  });
  pending.set(id,req);return req;
 }
 function selectPose(e){
  if((e._mbHurtT||0)>0||e.flash>0)return 'hurt';
  const state=e.state||'';
  if(state.startsWith('mb_wind')||e.wind>0)return 'wind';
  if(state==='mb_charge'||state==='mb_lunge'||e.lunge>.75)return 'attack';
  return 'idle';
 }
 function frameOf(e,pose){
  const t=Number.isFinite(e.walk)?e.walk:0;
  if(pose==='idle')return ((Math.floor(G.time*2.6+t*.6)%FRAMES)+FRAMES)%FRAMES;
  if(pose==='wind')return ((Math.floor(G.time*9)%FRAMES)+FRAMES)%FRAMES;
  if(pose==='attack')return ((Math.floor(G.time*16)%FRAMES)+FRAMES)%FRAMES;
  return ((Math.floor(G.time*12)%FRAMES)+FRAMES)%FRAMES;
 }
 function draw(e,c){
  const royalFrame=window.__AZ_ROYAL257?.midFrame(e);
  const im=cache.get(e.type);if(!im&&!royalFrame){metrics.fallbackDraws++;preload(e.type);return false}
  // LRU: boss room usually contains only one sheet; menu preview can load others.
  if(im){cache.delete(e.type);cache.set(e.type,im);}
  const pose=selectPose(e),states=['idle','wind','attack','hurt'];
  const row=states.indexOf(pose)*FRAMES+frameOf(e,pose);
  const dir=((Math.round((Number(e.face)||0)*DIRS/TAU)%DIRS)+DIRS)%DIRS;
  const appear=e.spawnT>0?Math.max(.65,Math.min(1,1-e.spawnT/.55)):1;
  const bob=pose==='idle'?Math.sin(G.time*3+e.x*.01)*.45:0;
  const push=e.lunge*(pose==='attack'?4:2.5),xp=e.x+Math.cos(e.face)*push,yp=e.y+Math.sin(e.face)*push+bob;
  const size=(e.type.endsWith('winged_royal')?93:e.type.endsWith('princess')?89:87)+(pose==='attack'?3:0),half=size/2;
  c.save();c.globalAlpha=appear;
  Spr.shadow(c,e.x,e.y+e.r*.88,e.r*1.6,e.r*.6,.46);
  if(e.spawnT<=0){
   const cc=ANT_COLONIES[e.D.family]?.color||'#ffdbac';
   c.globalCompositeOperation='lighter';
   c.globalAlpha=.4*appear;c.drawImage(glow(32,pose==='wind'?'rgba(255,128,82,.43)':hexA(cc,.21)),Math.round(e.x-32),Math.round(e.y-32));
   c.globalCompositeOperation='source-over';
  }
  if(e.invul>0)c.globalAlpha=appear*(.55+.4*Math.sin(G.time*35));
  else c.globalAlpha=appear;
  c.imageSmoothingEnabled=false;
  if(royalFrame){const nativeSize=size*royalFrame.c.width/TILE;
    c.drawImage(royalFrame.c,Math.round(xp-nativeSize/2),Math.round(yp-nativeSize/2),nativeSize,nativeSize);
  }else c.drawImage(im,dir*TILE,row*TILE,TILE,TILE,Math.round(xp-half),Math.round(yp-half),size,size);
  if(pose==='hurt'&&e.flash>0){
   c.globalCompositeOperation='lighter';c.globalAlpha=appear*.22;
   if(royalFrame){const nativeSize=size*royalFrame.c.width/TILE;
    c.drawImage(royalFrame.c,Math.round(xp-nativeSize/2),Math.round(yp-nativeSize/2),nativeSize,nativeSize);
  }else c.drawImage(im,dir*TILE,row*TILE,TILE,TILE,Math.round(xp-half),Math.round(yp-half),size,size);
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=appear;
  if(e.pois>0){c.fillStyle='rgba(145,235,90,.65)';c.fillRect(Math.round(e.x-2),Math.round(e.y-4),4,3)}
  // Original old-render boss-level indicators, but no duplicate ant bitmap.
  const cc=ANT_COLONIES[e.D.family]?.color||'#e6c38c';
  c.strokeStyle=cc;c.lineWidth=1;c.globalAlpha=.2+.14*Math.sin(G.time*3+e.x*.02);
  c.beginPath();c.ellipse(Math.round(e.x),Math.round(e.y+5),26,18,0,0,TAU);c.stroke();
  if(e.mbPhase===2){c.strokeStyle='#ffad70';c.globalAlpha=.44;c.beginPath();c.ellipse(e.x,e.y+4,30,21,0,0,TAU);c.stroke()}
  c.globalAlpha=1;
  if(e.stun>0){for(let i=0;i<3;i++){const a=G.time*6+i*TAU/3;P(c,e.x+Math.cos(a)*9,e.y-e.r-7+Math.sin(a)*3,'#fff3a6',2,2)}}
  if(e.spawnT<=0){
   const w=54,x=Math.round(e.x-w/2),y=Math.round(Math.min(e.y-e.r-19,e.y-half-10)),ratio=Math.min(1,Math.max(0,e.hp/e.maxhp));
   P(c,x-2,y-2,w+4,6,'#100e16');P(c,x,y,w,3,'#51323d');P(c,x,y,Math.max(1,Math.round(w*ratio)),3,e.mbPhase===2?'#ffaf6c':cc);
   P(c,x+w/2-2,y-8,4,4,e.mbPhase===2?'#ffca7b':'#ffe3ad');
  }
  c.restore();
  metrics.drawCalls++;metrics.selected[pose]++;return true;
 }
 const oldDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){
  if(!this.D?.rankMidboss||!draw(this,c))return oldDraw.call(this,c);
 };
 const oldUpdate=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){
  if(this.D?.rankMidboss)this._mbHurtT=Math.max(0,(this._mbHurtT||0)-dt);
  return oldUpdate.call(this,dt,w,p);
 };
 const oldHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){
  const before=this.hp;const ret=oldHurt.call(this,d,a,k,o);
  if(this.D?.rankMidboss&&this.hp<before)this._mbHurtT=.2;
  return ret;
 };
 const oldSpawn=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){
  if(known.has(type))preload(type);
  return oldSpawn.call(this,type,x,y);
 };
 const oldRestore=RunState.restore;
 RunState.restore=function(s,data){
  const ok=oldRestore.call(this,s,data);
  if(ok)for(const e of s.world?.enemies||[])if(known.has(e.type))preload(e.type);
  return ok;
 };
 function invalidate(){generation++;cache.clear();pending.clear();failed.clear();return generation}
 const api={version:'midboss-native-v1',preload,invalidate,selectPose,frameOf,draw,metrics,known,loaded:()=>[...cache.keys()],isLoaded:id=>cache.has(id),pending:()=>[...pending.keys()],maxSheets:MAX_LOADED};
 window.__AZ_MIDBOSS_ART=api;return api;
})();
