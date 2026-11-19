'use strict';
/* ANT//ZERO v8.6 — targeted, scene-scoped idle precomposition.
 * Move first-use 16-facing PNG composition away from combat frames.
 * Cosmetic-only: NEVER change enemies, spawns, RNG, collisions, rewards, or saves.
 * Each batch has a small real-time budget and is cancelled on room changes.
 * Diagnostic opt-out: window.__AZ_PREWARM86_ENABLED=false (before a room entry).
 */
const AZCombatPrewarm86=(()=>{
 const first=[0,4,8,12,2,6,10,14,1,3,5,7,9,11,13,15];
 const jobs=[],known=new Set(),missing=new Set();
 const stats={version:'8.6-room-idle-sprite',rooms:0,nativeFamilies:0,planned:0,
  built:0,existing:0,skippedMissing:0,failures:0,cancelled:0,batches:0,
  totalMs:0,peakBatchMs:0,busyDeferrals:0,paused:0};
 let epoch=0,scheduled=false,activeScene=null,started=false;
 const fast=()=>window.__AZ_NATIVE49?.ready&&window.__AZ_NATIVE49?.enabled&&
  window.__AZ_SPECIAL51?.ready&&window.__AZ_V85_SKIP_PROCEDURAL!==false&&
  window.__AZ_PREWARM86_ENABLED!==false;
 const hasFrame=(name,fr,jaw)=>Boolean((typeof AZ_NATIVE_DATA49!=='undefined'&&AZ_NATIVE_DATA49[name+'|'+fr+'|'+(jaw?1:0)])||
   (typeof AZ_SPECIAL_SPECIES_DATA51!=='undefined'&&AZ_SPECIAL_SPECIES_DATA51[name+'|'+fr+'|'+(jaw?1:0)]));
 const keyOf=(n,d,fr,jaw)=>n+'|'+d+'|'+fr+'|'+(jaw?1:0);
 function enqueue(n,d,fr,jaw){
  const k=keyOf(n,d,fr,jaw);
  if(known.has(k)||missing.has(k))return;
  if(!hasFrame(n,fr,jaw)){missing.add(k);stats.skippedMissing++;return}
  known.add(k);jobs.push({n,d,fr,jaw,k});stats.planned++;
 }
 function addSpecies(n){
  if(!n||!SPEC[n])return;
  let count=0;
  for(const d of first){
   const before=jobs.length;enqueue(n,d,0,false);if(jobs.length>before)count++;
  }
  // Only the most visible gait/attack states are scheduled. Other poses
  // remain exact on-demand sprites, subject to the existing LRU budget.
  for(const d of [0,4,8,12,2,6,10,14]){
   enqueue(n,d,1,false);enqueue(n,d,2,false);enqueue(n,d,0,true);
  }
  if(count)stats.nativeFamilies++;
  if(jobs.length)requestPump();
 }
 function stopOld(){
  stats.cancelled+=jobs.length;jobs.length=0;known.clear();missing.clear();epoch++;
  scheduled=false;
 }
 function requestPump(){
  if(scheduled||!jobs.length||!fast())return;
  scheduled=true;const token=epoch;
  const run=(deadline)=>{
   if(token!==epoch)return;scheduled=false;
   if(!fast()||!jobs.length)return;
   // A running battle has priority over all precomposition work. Existing
   // pacer uses the same last-window measurements, no new timer in gameplay.
   if(document.hidden||UI.active||
      (window.__AZ_FRAME_PACER?.summary?.cpuP95||0)>11){
    stats.paused++;setTimeout(()=>{if(epoch===token)requestPump()},220);return;
   }
   const ms=deadline?.timeRemaining?Math.min(2.2,Math.max(0.7,deadline.timeRemaining())):1.7;
   const start=performance.now();let done=0;
   // Maximum two compositions even on a very fast desktop. This prevents
   // a large spare idle period from becoming a long blocking texture upload.
   while(jobs.length&&done<2&&(done===0||performance.now()-start<ms)){
    const j=jobs.shift();done++;
    if(Spr.cache.has(j.k)){stats.existing++;continue}
    if(!fast())break;
    try{const s=Spr.ant(j.n,j.d/16*TAU,j.fr,j.jaw,true);
     if(s?.c)stats.built++;else stats.failures++}
    catch(e){stats.failures++}
   }
   const elapsed=performance.now()-start;stats.batches++;stats.totalMs+=elapsed;
   stats.peakBatchMs=Math.max(stats.peakBatchMs,elapsed);
   if(jobs.length)scheduleAgain(token);
  };
  if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:600});
  else setTimeout(()=>run(null),38);
 }
 function scheduleAgain(token){
  if(token!==epoch||!jobs.length)return;
  // Yield to the browser. An idle callback will not race the next animation
  // frame on browsers which support it; fallback has its own 38ms interval.
  if(typeof requestIdleCallback==='function')requestPump();
  else setTimeout(()=>requestPump(),38);
 }
 function prepare(sc){
  stopOld();activeScene=sc;stats.rooms++;
  if(!fast())return;
  const names=new Set();
  for(const e of sc.world?.enemies||[])if(e?.D?.spr)names.add(e.D.spr);
  if(sc.player)names.add(SPEC[sc.player.spr||'player']?(sc.player.spr||'player'):'player');
  for(const c of sc.comps||[])if(ROLES[c.role]?.spr)names.add(ROLES[c.role].spr);
  if(sc.node?.type==='combat'||sc.node?.type==='elite'||sc.node?.type==='midboss'){
   for(const r of [0.05,0.25,0.55,0.82,0.98]){
    const type=campaignSquad(sc.campaign,sc.layer,r);
    if(ENEMY[type]?.spr)names.add(ENEMY[type].spr);
   }
  }
  for(const n of names)addSpecies(n);
 }
 const entry=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(...args){const r=entry.apply(this,args);prepare(this);return r};
 const spawn=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(...args){const r=spawn.apply(this,args);
  if(this===activeScene&&r?.D?.spr&&fast())addSpecies(r.D.spr);
  return r;
 };
 // No permanent state or serialized keys; diagnostic calls do not affect play.
 const api={version:stats.version,stats,prepare,addSpecies,
  get summary(){return {...stats,pending:jobs.length,active:fast(),epoch}},
  // QA-only: explicit bounded synchronous drain for deterministic pose parity.
  drainForTest(limit=500){let done=0;
   while(jobs.length&&done<limit&&fast()){
    const j=jobs.shift();if(!Spr.cache.has(j.k)){
     const s=Spr.ant(j.n,j.d/16*TAU,j.fr,j.jaw,true);
     if(s?.c)stats.built++;else stats.failures++;
    }else stats.existing++;
    done++;
   }return done;
  }};
 window.__AZ_COMBAT_PREWARM=api;return api;
})();
