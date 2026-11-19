'use strict';
/* ANT//ZERO — real frame-pacing director (v5.1 focused branch).
 * Uses rAF-to-rAF timing, NOT batches of synchronous canvas draws.
 * Only adjusts existing cosmetic quality levels in AUTO mode; no hitboxes,
 * telegraphs, gameplay simulation, combat outcome, or persistent saves change.
 * Explicit ECO / STANDARD / HIGH modes are never overridden.
 */
const AZFramePacer=(()=>{
 const perf=window.__AZ_JUICE_PERF;
 const N=180, WINDOW=60, WARMUP=45, MIN=120;
 const dtRing=new Float32Array(N),cpuRing=new Float32Array(N);
 let head=0,count=0,elapsed=0,lastTs=0,lastScene=null,lastWorld=null,recording=false;
 let warmup=WARMUP,bad=0,good=0,cooldown=0,lastMode=perf?.mode||'auto';
 const stats={version:'5.1-p95-raf',samples:0,dtP50:0,dtP95:0,dtP99:0,cpuP95:0,
  jankRate:0,thresholdMs:25.9,autoDownshifts:0,autoUpshifts:0,
  excludedWarmup:0,excludedBackground:0,windows:0,badWindows:0,goodWindows:0,
  lastReason:'계측 대기',quality:perf?.quality??2};
 const percentile=(values,p)=>values[Math.min(values.length-1,Math.floor(values.length*p))]||0;
 const sampleStats=()=>{
  const dt=Array.from(dtRing.slice(0,count)).sort((a,b)=>a-b);
  const cpu=Array.from(cpuRing.slice(0,count)).sort((a,b)=>a-b);
  stats.samples=count;
  stats.dtP50=+(percentile(dt,.5)).toFixed(2);
  stats.dtP95=+(percentile(dt,.95)).toFixed(2);
  stats.dtP99=+(percentile(dt,.99)).toFixed(2);
  stats.cpuP95=+(percentile(cpu,.95)).toFixed(2);
  // Clamp against one 60 Hz interval so a consistent 30 FPS cannot hide as healthy.
  const target=Math.min(16.7,Math.max(8.3,stats.dtP50));
  const threshold=Math.max(16.0,target*1.55);
  stats.thresholdMs=+threshold.toFixed(2);
  stats.jankRate=+(dt.filter(t=>t>threshold).length/Math.max(1,dt.length)).toFixed(3);
 };
 function reset(why){recording=false;head=count=elapsed=0;lastTs=0;warmup=WARMUP;bad=good=0;cooldown=0;stats.lastReason=why;stats.samples=0;stats.dtP95=0;stats.cpuP95=0}
 function check(){
  if(count<MIN)return;
  sampleStats();stats.windows++;
  if(perf.mode!=='auto'){stats.quality=perf.quality;return}
  const tailBad=stats.dtP95>stats.thresholdMs&&stats.jankRate>=.075;
  const stable=stats.dtP95<stats.thresholdMs*.93&&stats.jankRate<.035;
  if(cooldown>0)cooldown--;
  if(tailBad){bad++;good=0;stats.badWindows++}
  else if(stable){good++;bad=0;stats.goodWindows++}
  else{bad=0;good=0}
  if(cooldown===0&&bad>=2&&perf.quality>0){
   perf.quality--;stats.autoDownshifts++;stats.lastReason='p95 지연 완화';
   cooldown=5;bad=good=0;
  }else if(cooldown===0&&good>=12&&perf.quality<2){
   perf.quality++;stats.autoUpshifts++;stats.lastReason='안정 구간 화질 복구';
   cooldown=10;bad=good=0;
  }
  stats.quality=perf.quality;
 }
 function begin(ts,scene){
  // Only a sample accepted by begin() may receive an end() CPU measurement;
  // menu / tab / scene transitions must not overwrite the last combat frame.
  recording=false;
  // In inactive/background/menu scenes rAF is not representative of combat.
  if(!(scene instanceof RunScene)||UI.active||document.hidden){
   lastTs=0;lastScene=null;lastWorld=null;stats.excludedBackground++;return false;
  }
  if(scene!==lastScene||scene.world!==lastWorld||perf.mode!==lastMode){
   lastScene=scene;lastWorld=scene.world;lastMode=perf.mode;reset('장면 또는 품질 전환');
  }
  if(!Number.isFinite(ts))return false;
  if(lastTs===0){lastTs=ts;return false}
  const d=ts-lastTs;lastTs=ts;
  if(d<=0||d>180){stats.excludedBackground++;return false}
  if(warmup>0){warmup--;stats.excludedWarmup++;return false}
  dtRing[head]=d;head=(head+1)%N;count=Math.min(N,count+1);
  recording=true;
  elapsed++;if(elapsed%WINDOW===0)check();
  return true;
 }
 function end(cpuMs){
  if(!recording||count===0)return;
  recording=false;
  const idx=(head+N-1)%N;
  cpuRing[idx]=Math.max(0,Math.min(180,Number(cpuMs)||0));
 }
 const api={version:stats.version,begin,end,reset,stats,
  get summary(){return {...stats,mode:perf?.mode||'auto'}},
  get active(){return count>=MIN}};
 window.__AZ_FRAME_PACER=api;
 return api;
})();
