'use strict';
/* ANT//ZERO v22.1 — AUTHORED QUEEN PHASE ASSET RUNTIME
 *
 * Loads 176 independent transparent 96x96 PNG ornament frames:
 * 22 target queens × phase 2/3 × idle/walk/attack/hurt.
 * The original body sprite remains untouched and is drawn on top. If a file is
 * missing, late or invalid, v22.0's bounded procedural rear silhouette remains
 * visible. No canvas readback, recolor, stat mutation or save field is used.
 */
(function(){
 const meta=window.__AZ_QUEEN220,ops=window.__AZ_OPERATIONS215;
 if(!meta||!ops)throw Error('v22.1 queen phase assets require v22.0 metamorphosis and v21.5 operations');
 const targets=Object.keys(meta.looks),poses=Object.freeze(['idle','walk','attack','hurt']),cache=new Map(),pending=new Set(),failed=new Set();
 if(targets.length!==22)throw Error('v22.1 requires all 22 queen targets');
 const metrics={requested:0,loaded:0,failed:0,draws:0,fallbacks:0,preloads:0,phase2:0,phase3:0,poseDraws:{idle:0,walk:0,attack:0,hurt:0},byTarget:Object.create(null)};
 const key=(id,phase,pose)=>`${id}|${phase}|${pose}`;
 const pathOf=(id,phase,pose)=>`assets/queen_phase_v221/${id}/p${phase}/${pose}.png`;
 const poseOf=e=>e?.flash>.02||e?.state==='hurt'?'hurt':
  (e?.state?.includes?.('wind')||e?.state==='aim'||e?.state==='slam'||e?.state==='call'||e?.state==='roar'||e?.lunge>.38)?'attack':
  (e?.moving!==false&&e?.walk>.15)?'walk':'idle';
 function load(id,phase,pose){
  if(!meta.looks[id]||phase<2||phase>3||!poses.includes(pose))return null;const k=key(id,phase,pose);
  if(cache.has(k))return cache.get(k);if(pending.has(k)||failed.has(k))return null;
  pending.add(k);metrics.requested++;const im=new Image();im.decoding='async';
  im.onload=()=>{pending.delete(k);if(im.naturalWidth!==96||im.naturalHeight!==96){failed.add(k);metrics.failed++;return;}cache.set(k,im);metrics.loaded++;};
  im.onerror=()=>{pending.delete(k);failed.add(k);metrics.failed++;};im.src=pathOf(id,phase,pose);return null;
 }
 function preloadTarget(id){if(!meta.looks[id])return false;metrics.preloads++;for(const phase of[2,3])for(const pose of poses)load(id,phase,pose);return true;}
 // Small boot request: one idle identity frame per phase. Other poses are
 // requested only for the selected target, keeping decode and memory bounded.
 for(const id of targets){load(id,2,'idle');load(id,3,'idle');}
 function imageForQueen(e,id){const phase=Math.max(1,Math.min(3,Math.floor(e?.azPhase||e?.phase||1))),pose=poseOf(e);if(phase<2)return null;
  const k=key(id,phase,pose),im=cache.get(k);if(im)return{im,phase,pose};load(id,phase,pose);return null;
 }
 function readyForQueen(e,id){return !!imageForQueen(e,id);}
 function draw(c,e,id,frame){
  const size=phaseSize(frame.phase),alpha=e.invul>0?.72:e.flash>0?.78:.94;
  c.save();c.imageSmoothingEnabled=false;c.globalCompositeOperation='source-over';c.globalAlpha=alpha;
  c.translate(Math.round(e.x),Math.round(e.y));c.rotate(e.face||0);c.drawImage(frame.im,-size/2,-size/2,size,size);c.restore();
  metrics.draws++;metrics[frame.phase===3?'phase3':'phase2']++;metrics.poseDraws[frame.pose]++;metrics.byTarget[id]=(metrics.byTarget[id]||0)+1;
 }
 const phaseSize=phase=>phase===3?112:109;
 const enemyDraw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const s=G.sc,id=s?.target,queen=s?.bossRef===this&&this.D?.caste==='queen'&&meta.looks[id];
  const nativePhase=queen?window.__AZ_ROYAL257?.phaseFrameFor(this,id,Math.max(1,Math.min(3,Math.floor(this.azPhase||this.phase||1)))):null;
  const frame=nativePhase||(queen?imageForQueen(this,id):null);if(frame)draw(c,this,id,frame);else if(queen&&(this.azPhase||this.phase||1)>=2)metrics.fallbacks++;
  return enemyDraw0.apply(this,arguments);
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=enter0.apply(this,arguments);if(n?.type==='boss'&&meta.looks[this.target])preloadTarget(this.target);return out;};
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const out=restore0.apply(this,arguments);if(out&&s.node?.type==='boss'&&meta.looks[s.target])preloadTarget(s.target);return out;};
 function status(){return{expected:176,requested:metrics.requested,loaded:metrics.loaded,failed:metrics.failed,pending:pending.size,cached:cache.size,targets:targets.length};}
 window.__AZ_QUEEN_ART221={version:'22.1',targets,poses,metrics,pathOf,poseOf,load,preloadTarget,imageForQueen,readyForQueen,phaseSize,status};
})();
