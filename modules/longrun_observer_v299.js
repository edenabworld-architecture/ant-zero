'use strict';
/* ANT//ZERO v29.9 — A09 multi-phase endurance profiler (visual-only).
 * 30-second active-game windows; exact p95 from bounded full-frame samples,
 * not the previous four-per-second probes that hid occasional CPU stalls.
 * Includes game-update/world-paint/HUD timings and a cautious JS heap trend.
 * No gameplay loops, collisions, time scale, saves, or quality settings altered.
 */
(()=>{
 const LIMIT=180,MAX_FRAME_SAMPLES=4096,HEAP_SAMPLE_MS=10000;
 const segments=[],heaps=[];
 const slots={gap:new Float32Array(MAX_FRAME_SAMPLES),cpu:new Float32Array(MAX_FRAME_SAMPLES),
  update:new Float32Array(MAX_FRAME_SAMPLES),world:new Float32Array(MAX_FRAME_SAMPLES),hud:new Float32Array(MAX_FRAME_SAMPLES)};
 const stats={version:'29.9',frames:0,activeFrames:0,excludedFrames:0,sceneChanges:0,
  longFrameCount:0,cpuStalls:0,maxCpuMs:0,maxGapMs:0,windowCount:0,
  worstGapP95:0,worstCpuP95:0,estimatedCopiedPixels:0,excludedModalFrames:0,excludedHiddenFrames:0,
  heapAvailable:false,heapStartMB:null,heapLastMB:null,heapPeakMB:null,
  highPressureWindows:0,backgroundResumes:0,segmentsLimit:LIMIT,
  maxWindowSamples:MAX_FRAME_SAMPLES,modalMs:0,hiddenMs:0,sceneWindowResets:0,
  slowUpdateFrames:0,slowWorldFrames:0,slowHudFrames:0,heapTrendMB:0};
 let previous=0,lastScene=null,windowFrames=0,windowDraw=0,windowBackup=0,
  windowIndex=0,windowCount=0,nextSlice=30000,activeSessionMs=0,
  pendingResume=false,lastSeenTs=0,lastHeapAt=0,pressure=false,memoryHigh=false;
 function inPlay(scene){return typeof RunScene!=='undefined'&&scene instanceof RunScene&&!UI.active&&!document.hidden}
 const mb=()=>{const n=performance?.memory?.usedJSHeapSize;return Number.isFinite(n)&&n>0?+(n/1048576).toFixed(2):null};
 const p95=(arr,count)=>{
  if(!count)return 0;
  const samples=Array.from(arr.subarray(0,count));samples.sort((a,b)=>a-b);
  return +(samples[Math.ceil(samples.length*.95)-1]||0).toFixed(2);
 };
 function sampleHeap(now){
  if(now-lastHeapAt<HEAP_SAMPLE_MS)return;
  lastHeapAt=now;
  const mem=mb();if(mem===null)return;
  stats.heapAvailable=true;
  if(stats.heapStartMB===null)stats.heapStartMB=mem;
  stats.heapLastMB=mem;stats.heapPeakMB=Math.max(stats.heapPeakMB??0,mem);
  heaps.push({ms:activeSessionMs,mb:mem});if(heaps.length>24)heaps.shift();
  if(heaps.length>=6){
   // Four-minute rolling trend is a warning, not proof of a memory leak.
   const old=heaps[0],now=heaps[heaps.length-1];
   stats.heapTrendMB=+(now.mb-old.mb).toFixed(1);
   memoryHigh=mem>320&&(mem-stats.heapStartMB>64||stats.heapTrendMB>64);
  }
 }
 function resetWindow(){windowFrames=0;windowDraw=0;windowBackup=0;windowIndex=0;windowCount=0}
 function commit(scene){
  if(!windowFrames){nextSlice=activeSessionMs+30000;return}
  const gapP95=p95(slots.gap,windowCount),cpuP95=p95(slots.cpu,windowCount);
  const updateP95=p95(slots.update,windowCount),worldP95=p95(slots.world,windowCount),hudP95=p95(slots.hud,windowCount);
  pressure=cpuP95>28||gapP95>42;
  if(pressure||memoryHigh)stats.highPressureWindows++;
  const dominant=updateP95>=worldP95&&updateP95>=hudP95?'simulation':worldP95>=hudP95?'world-render':'hud-render';
  segments.push({atSec:Math.round(activeSessionMs/1000),scene:scene?.constructor?.name||'none',
   frames:windowFrames,samples:windowCount,gapP95,cpuP95,updateP95,worldP95,hudP95,
   dominantPhase:dominant,drew:windowDraw,backups:windowBackup,heapMB:stats.heapLastMB,
   pressure,heapWatch:memoryHigh});
  if(segments.length>LIMIT)segments.shift();
  stats.windowCount++;stats.worstGapP95=Math.max(stats.worstGapP95,gapP95);
  stats.worstCpuP95=Math.max(stats.worstCpuP95,cpuP95);
  resetWindow();nextSlice=activeSessionMs+30000;
 }
 function onFrame(ts,scene,frameCpuMs,drew,phases){
  const now=Number.isFinite(ts)?ts:performance.now();
  stats.frames++;
  const play=inPlay(scene),gap=lastSeenTs?now-lastSeenTs:0;
  lastSeenTs=now;
  if(!play){stats.excludedFrames++;
   if(document.hidden){stats.excludedHiddenFrames++;if(gap>0&&gap<1000)stats.hiddenMs+=gap}
   else if(UI.active){stats.excludedModalFrames++;if(gap>0&&gap<1000)stats.modalMs+=gap}
   previous=0;pendingResume=true;lastScene=scene;return;
  }
  if(scene!==lastScene){stats.sceneChanges++;stats.sceneWindowResets++;
   previous=0;lastScene=scene;resetWindow();nextSlice=activeSessionMs+30000}
  if(pendingResume){stats.backgroundResumes++;pendingResume=false;previous=0}
  if(!previous){previous=now;return}
  const delta=now-previous;previous=now;
  if(!Number.isFinite(delta)||delta<=0||delta>1000){stats.excludedFrames++;return}
  stats.activeFrames++;activeSessionMs+=delta;
  sampleHeap(now);
  if(delta>100){stats.longFrameCount++;stats.maxGapMs=Math.max(stats.maxGapMs,+delta.toFixed(1))}
  const cpu=Number.isFinite(frameCpuMs)?Math.max(0,Math.min(1000,frameCpuMs)):0;
  if(cpu>80)stats.cpuStalls++;
  stats.maxCpuMs=Math.max(stats.maxCpuMs,+cpu.toFixed(1));
  const update=Math.max(0,Number(phases?.updateMs)||0),
   world=Math.max(0,Number(phases?.worldMs)||0),hud=Math.max(0,Number(phases?.hudMs)||0);
  if(update>18)stats.slowUpdateFrames++;
  if(world>18)stats.slowWorldFrames++;
  if(hud>18)stats.slowHudFrames++;
  const idx=windowIndex;
  slots.gap[idx]=delta;slots.cpu[idx]=cpu;slots.update[idx]=update;
  slots.world[idx]=world;slots.hud[idx]=hud;
  windowIndex=(windowIndex+1)%MAX_FRAME_SAMPLES;
  windowCount=Math.min(windowCount+1,MAX_FRAME_SAMPLES);
  windowFrames++;if(drew)windowDraw++;
  if(activeSessionMs>=nextSlice)commit(scene);
 }
 function backupIntervalMs(){
  // Only the already-complete visual-recovery canvas copy is throttled.
  if(memoryHigh||pressure)return 210;
  if((window.__AZ_PERF268?.summary?.enemyCount||0)>=48)return 160;
  return 110;
 }
 function noteBackup(pixels){stats.estimatedCopiedPixels+=Math.max(0,Number(pixels)||0);windowBackup++}
 const api={stats,onFrame,backupIntervalMs,noteBackup,
  get summary(){return {...stats,sessionSeconds:Math.round(activeSessionMs/1000),
   pressure,memoryWatch:memoryHigh,segmentCount:segments.length,
   lastSegment:segments.length?{...segments[segments.length-1]}:null,
   mode:window.__AZ_JUICE_PERF?.mode||'unknown',
   note:'JS heap is Chromium-specific and excludes native process memory; Windows CPU/RAM/FPS is separately unverified.'}},
  report(){return {version:'29.9',summary:this.summary,segments:segments.slice(),
   lastFramePacer:window.__AZ_FRAME_PACER?.summary||null,
   render:window.__AZ_PERF268?.summary||null,
   recovery:window.__AZ_RENDER_SAFETY273?.stats||null}},
  exportReport(){const data=JSON.stringify(this.report(),null,2),url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
   try{const a=document.createElement('a');a.href=url;a.download='ANT_ZERO_v299_LONGRUN_QA.json';document.body.appendChild(a);a.click();a.remove()}
   finally{setTimeout(()=>URL.revokeObjectURL(url),1500)}return data},
  get segmentCount(){return segments.length},get snapshot(){return segments.slice()},
  get memorySamples(){return heaps.slice()}
 };
 window.__AZ_LONGRUN299=api;window.__AZ_LONGRUN298=api;window.__AZ_LONGRUN297=api;
 addEventListener('keydown',e=>{if(e.shiftKey&&e.code==='F8'){e.preventDefault();api.exportReport()}},{capture:true});
})();
