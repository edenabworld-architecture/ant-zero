'use strict';
/* ANT//ZERO v9.0 — 20 late-royal/super actor art variants + 12 midboss atlases.
 * Presentation-only isolated artwork integration. NO enemy AI, collisions,
 * stats, loot, upgrades, save schema, or existing pixels are changed.
 * Provenance: native-pixel-compatible variants of existing v6.7 drawings,
 * independently generated per faction/role/pose; NOT hand-painted approval.
 * Disable with ?art90=off. Original art remains the no-error fallback.
 */
(function(){
 const enabled=!/[?&]art90=off(?:&|$)/.test(location.search||'');
 const FAMILIES=['leaf','jaw','weave','fire','army'];
 const ROLES=['drone','princess','consort','super'];
 const POSES=['idle','walk','attack','hurt'];
 const base='assets/ant_art_v90/';
 const ids=FAMILIES.flatMap(f=>ROLES.map(role=>f+'_'+role));
 const known=new Set(ids), pending=new Map(), loaded=new Map(), failed=new Set();
 const stats={requested:0,loaded:0,failed:0,drawn:0,fallback:0,pose:{idle:0,walk:0,attack:0,hurt:0},midboss:12};
 const midbossIds=[];
 for(const f of FAMILIES){if(f==='jaw')continue;
  for(const kind of ['princess','winged_royal','war_captain'])midbossIds.push('mid_'+f+'_'+kind);
 }
 // Existing midboss renderer always verifies exact 1536x1152 atlas dimensions.
 // This map is a candidate URL override, not an approval bypass.
 if(enabled){
  const urls=window.__AZ_V74_TEST_VIEW_URLS||{};
  for(const id of midbossIds)urls[id]=base+'midboss/'+id+'.png';
  window.__AZ_V74_TEST_VIEW_URLS=urls;
  window.__AZ_MIDBOSS_ART?.invalidate?.();
 }
 function preload(id){
  if(!enabled||!known.has(id))return Promise.resolve(false);
  if(loaded.has(id))return Promise.resolve(true);
  if(failed.has(id))return Promise.resolve(false);
  if(pending.has(id))return pending.get(id);
  stats.requested++;
  const job=Promise.all(POSES.map(pose=>new Promise(resolve=>{
   const img=new Image();img.decoding='async';
   img.onload=()=>resolve(img.naturalWidth===96&&img.naturalHeight===96?img:null);
   img.onerror=()=>resolve(null);
   img.src=base+id+'/'+pose+'.png';
  }))).then(images=>{
   pending.delete(id);
   if(images.some(im=>!im)){failed.add(id);stats.failed++;return false;}
   loaded.set(id,Object.fromEntries(POSES.map((p,i)=>[p,images[i]])));
   stats.loaded++;return true;
  }).catch(()=>{pending.delete(id);failed.add(id);stats.failed++;return false;});
  pending.set(id,job);return job;
 }
 function pose(e){
  if((e.flash||0)>0.02||(e.invul||0)>0||e.state==='hurt')return 'hurt';
  if((e.state||'').includes('wind')||e.state==='aim'||e.state==='slam'||(e.lunge||0)>.42)return 'attack';
  if((e.walk||0)>.01&&e.state==='chase')return 'walk';
  return 'idle';
 }
 function draw(e,c){
  const role=e.D?.superElite?'super':e.D?.royalSupport?e.D.caste:null;
  const id=e.D?.family+'_'+role;
  if(!enabled||!known.has(id))return false;
  const atlas=loaded.get(id);
  if(!atlas){stats.fallback++;preload(id);return false;}
  const ps=pose(e),im=atlas[ps];if(!im)return false;
  const isSuper=role==='super',size=isSuper?57:role==='princess'?52:role==='consort'?49:38;
  const alpha=e.spawnT>0?Math.max(.35,1-e.spawnT/.6):1;
  const forward=Math.min(6,(e.lunge||0)*3.2);
  const xx=e.x+Math.cos(e.face||0)*forward,yy=e.y+Math.sin(e.face||0)*forward;
  const bob=ps==='walk'?Math.sin((e.walk||0)*2.8)*.55:0;
  c.save();
  c.globalAlpha=alpha;
  Spr.shadow(c,e.x,e.y+e.r*.8,e.r*1.45,e.r*.61,isSuper?.49:.4);
  c.translate(Math.round(xx),Math.round(yy+bob));c.rotate(Number(e.face)||0);
  c.imageSmoothingEnabled=false;
  if(e.invul>0)c.globalAlpha=alpha*(.65+.35*Math.sin(G.time*35));
  if((e.flash||0)>.01)c.filter='brightness(1.9)';
  c.drawImage(im,-size/2,-size/2,size,size);
  c.filter='none';c.restore();
  // Keep existing super/royal recognition; draw under status indicators only.
  c.save();
  const accent=ANT_COLONIES[e.D.family]?.color||'#ffe39b';
  if(isSuper){
   const t=Math.min(1,Math.max(0,e.hp/Math.max(1,e.maxhp)));
   const x=Math.round(e.x-19),y=Math.round(e.y-e.r-12);
   c.fillStyle='#111721';c.fillRect(x-2,y-2,42,7);
   c.fillStyle='#4c323c';c.fillRect(x,y,38,3);
   c.fillStyle=accent;c.fillRect(x,y,Math.max(1,Math.round(38*t)),3);
   if(e.state==='s77_wind'){
    c.strokeStyle='#ffedba';c.lineWidth=1;
    c.beginPath();c.arc(e.x,e.y,e.r+11,-Math.PI/2,-Math.PI/2+2*Math.PI*(1-Math.min(1,Math.max(0,e.st/1.1))));c.stroke();
   }
  }else{
   const hero=G.sc?.player;
   if(e.hp<e.maxhp&&e.spawnT<=0&&(!hero||Math.hypot(e.x-hero.x,e.y-hero.y)<145)){
    const x=Math.round(e.x-12),y=Math.round(e.y-e.r-8);
    c.fillStyle='#0c0d16';c.fillRect(x-1,y-1,26,5);
    c.fillStyle='#51333e';c.fillRect(x,y,24,3);
    c.fillStyle=accent;c.fillRect(x,y,Math.max(1,Math.round(24*e.hp/Math.max(1,e.maxhp))),3);
   }
   const x=Math.round(e.x),y=Math.round(e.y-e.r-15);
   c.fillStyle=e.__az78Role==='consort'?'#ffe9a2':e.__az78Role==='princess'?'#f5c9ed':accent;
   c.fillRect(x-4,y,9,2);c.fillRect(x-1,y-3,3,3);
   if(e.state==='r78_wind'){
    c.strokeStyle='#ffefbd';c.lineWidth=1;
    c.beginPath();c.arc(e.x,e.y,e.r+9,-Math.PI/2,-Math.PI/2+2*Math.PI*(1-Math.max(0,Math.min(1,(e.st||0)/.95))));c.stroke();
   }
  }
  if(e.stun>0){c.fillStyle='#fff4a7';for(let i=0;i<3;i++){
   const a=G.time*6+i*2*Math.PI/3;c.fillRect(Math.round(e.x+Math.cos(a)*8),Math.round(e.y-e.r-5+Math.sin(a)*3),2,2);
  }}
  c.restore();
  stats.drawn++;stats.pose[ps]++;return true;
 }
 // Loaded after all original decorators: a custom image replaces the old base
 // exactly once (no duplicate old sprite), otherwise render original behavior.
 const oldDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){if(!draw(this,c))return oldDraw.call(this,c);};
 const spawn=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){if(known.has(type))preload(type);return spawn.call(this,type,x,y);};
 const restore=RunState.restore;
 RunState.restore=function(sc,snap){const ok=restore.call(this,sc,snap);
  if(ok)for(const e of sc.world?.enemies||[])if(known.has(e.type))preload(e.type);
  return ok;
 };
 async function verifyAssets(){
  const actor=await Promise.all(ids.map(preload));
  const bosses=await Promise.all(midbossIds.map(id=>window.__AZ_MIDBOSS_ART?.preload(id)));
  return {enabled,actors:actor.filter(Boolean).length,actorsTotal:ids.length,
   midbosses:bosses.filter(Boolean).length,midbossesTotal:midbossIds.length,
   missing:ids.filter((id,i)=>!actor[i]).concat(midbossIds.filter((id,i)=>!bosses[i])),stats};
 }
 window.__AZ_ART90={version:'9.0',enabled,ids,midbossIds,poses:POSES,stats,loaded:()=>[...loaded.keys()],failed:()=>[...failed],preload,verifyAssets,draw};
})();
