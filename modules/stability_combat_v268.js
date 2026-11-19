'use strict';
/* ANT//ZERO v26.8 — concentrated continued-play stability.
 * 1. Reuse spatial-neighbour buffers instead of allocating a grid, hundreds of
 *    lists, and an index tuple for every single simulation frame.
 * 2. Render governor halves *visual-only* combat redraw rate after sustained
 *    slow frames; AI/hitboxes/telegraphs/timers/save all update each rAF.
 * Never changes the actual enemy count, gameplay difficulty, save schema, or
 * any approved native PNG / Claude nest artwork.
 */
(()=>{
 const previousSeparation=separateEnemySwarm;
 const CELL=64,STRIDE=8192; // coordinates are in the bounded 640x360 arena
 const bins=new Map(),xs=[],ys=[],near=[];
 const stats={version:'26.8',spatialFrames:0,spatialPairs:0,spatialCells:0,
   bucketReuses:0,legacySmallCalls:0,rendered:0,skipped:0,
   adaptiveEntries:0,adaptiveExits:0,renderPeakMs:0,framePeakMs:0,
   recentRenderMs:0,recentFrameMs:0,renderMode:'full',preservedSimulation:true};
 function fastSeparate(enemies){
  const n=enemies.length;
  if(n<=16){stats.legacySmallCalls++;return previousSeparation(enemies)}
  if(n>5000)return previousSeparation(enemies); // pathological data: don't grow long-lived buffers
  for(const b of bins.values())b.length=0;
  for(let i=0;i<n;i++){
   const e=enemies[i];
   if(!e||e.dead||e.spawnT>0){xs[i]=NaN;continue}
   const cx=Math.floor(e.x/CELL),cy=Math.floor(e.y/CELL);
   if(!Number.isFinite(cx)||!Number.isFinite(cy)||Math.abs(cx)>=2000||Math.abs(cy)>=2000){
    return previousSeparation(enemies);
   }
   xs[i]=cx;ys[i]=cy;
   const key=cy*STRIDE+cx;let b=bins.get(key);
   if(!b){b=[];bins.set(key,b)}else stats.bucketReuses++;
   b.push(i);
  }
  for(let i=0;i<n;i++){
   if(!Number.isFinite(xs[i]))continue;
   const cx=xs[i],cy=ys[i];near.length=0;
   for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){
    const b=bins.get(y*STRIDE+x);
    if(b)for(let k=0;k<b.length;k++)if(b[k]>i)near.push(b[k]);
   }
   near.sort((a,b)=>a-b); // original pair order, therefore identical push positions
   for(let k=0;k<near.length;k++){
    separateEnemyPair(enemies[i],enemies[near[k]]);stats.spatialPairs++;
   }
  }
  stats.spatialFrames++;
  // A reset limits long-play map growth if future mods introduce distant spawns.
  if(bins.size>1600)bins.clear();
  stats.spatialCells=bins.size;
 }
 separateEnemySwarm=fastSeparate;
 let active=false,slowStreak=0,fastStreak=0,renderCount=0,forced=null;
 let meanCpu=0,meanWorld=0,prevScene=null;
 function beforeRender(scene){
  if(!(scene instanceof RunScene)||document.hidden){
   if(active){active=false;stats.adaptiveExits++}slowStreak=fastStreak=0;prevScene=scene;
   stats.renderMode='full';return true;
  }
  if(prevScene!==scene){active=false;slowStreak=fastStreak=0;renderCount=0;meanCpu=meanWorld=0;prevScene=scene}
  const n=scene.world?.enemies?.length||0;
  if(n<48&&forced===null){if(active){active=false;stats.adaptiveExits++}slowStreak=fastStreak=0}
  if(forced!==null){active=!!forced}
  const should=!(active&&n>=48&&(++renderCount%2===0));
  if(should)stats.rendered++;else stats.skipped++;
  stats.renderMode=active?'load-guard-30':'full';return should;
 }
 function afterFrame(scene,frameMs,worldMs,drew){
  if(!(scene instanceof RunScene)||document.hidden||UI.active)return;
  if(!Number.isFinite(frameMs)||frameMs<0||frameMs>1500)return;
  // EMA only on frames with an actual world draw; skipped frames must not
  // incorrectly make the renderer appear cheap enough to oscillate.
  const alpha=.075;
  meanCpu=meanCpu?meanCpu*(1-alpha)+frameMs*alpha:frameMs;
  if(drew&&Number.isFinite(worldMs))meanWorld=meanWorld?meanWorld*(1-alpha)+worldMs*alpha:worldMs;
  stats.recentFrameMs=Math.round(meanCpu*100)/100;
  stats.recentRenderMs=Math.round(meanWorld*100)/100;
  stats.framePeakMs=Math.max(stats.framePeakMs,frameMs);
  if(drew)stats.renderPeakMs=Math.max(stats.renderPeakMs,worldMs);
  const n=scene.world?.enemies?.length||0;
  if(forced!==null||n<48)return;
  if(!active){
   if(frameMs>23 || (meanCpu>17.7&&meanWorld>8.0)){slowStreak++;}
   else slowStreak=Math.max(0,slowStreak-1);
   if(slowStreak>=9){active=true;stats.adaptiveEntries++;slowStreak=0;fastStreak=0}
  }else{
   // Restore full-quality redraw only after sustained real recovery.
   if(n<65 || (meanCpu<10.5&&meanWorld<6.5))fastStreak++;else fastStreak=0;
   if(fastStreak>=300){active=false;stats.adaptiveExits++;fastStreak=0}
  }
 }
 const api={stats,beforeRender,afterFrame,
   get active(){return active},
   get summary(){return{...stats,active,enemyCount:G.sc?.world?.enemies?.length||0}},
   /* deterministic QA hook; never persisted or used by gameplay input */
   forceForTest(v){forced=v===null?null:!!v;active=!!forced;renderCount=0},
   originalSeparation:previousSeparation,
   currentSeparation:fastSeparate};
 window.__AZ_PERF268=api;
})();
