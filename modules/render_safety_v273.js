'use strict';
/* ANT//ZERO v27.3 — isolate display faults from authoritative simulation.
 * Prior to v27.3, a transient exception in scene.render(), scene.hud() or
 * UI.draw() incremented the same fatal counter as an exception in scene.update.
 * Three bad paint frames restarted a chamber, even if combat simulation was
 * working. A persistent broken sprite/HUD could thus repeatedly reset a run.
 *
 * Authoritative update, player state, rewards, checkpoints and input never run
 * through this module. Only visual drawing is quarantined temporarily; the
 * original art renderer is re-tried with bounded exponential cooldown. Errors
 * are written to the existing persistent journal (Shift+F3) with stack traces.
 */
(()=>{
 const TYPES=['world','hud','ui'];
 const state=Object.fromEntries(TYPES.map(k=>[k,{errors:0,consecutive:0,skips:0,successes:0,nextRetry:0,lastScope:'',lastError:''}]));
 const stats={version:'27.6',errors:0,retries:0,isolated:0,scopes:0,contextsReset:0,resetFailures:0,
  worldBackups:0,backupSkipped:0,worldRestores:0,emergencyWorlds:0,playerMarkers:0};
 let lastWorld=null,lastScope='',lastWorldBackupAt=0;
 const report=(err,type,scene)=>{
  stats.errors++;
  try{window.__AZ_STABILITY265?.report?.(err,'draw-isolation:'+type,scene?.constructor?.name||'unknown')}catch(_){}
  try{window.__AZ_STAGE_RECOVERY271?.onFrameError?.(err,'draw-isolation:'+type,scene)}catch(_){}
 };
 function mark(type,scene){
  const s=state[type];
  const scope=(scene?.constructor?.name||'unknown')+':'+(scene?.node?.id??'none');
  if(s.lastScope!==scope){s.lastScope=scope;s.consecutive=0;s.nextRetry=0;stats.scopes++;
   if(type==='world'&&lastScope!==scope){lastScope=scope;lastWorld=null;lastWorldBackupAt=0}}
  return s;
 }
 // A thrown draw may leave canvas save()/clip()/transform() unbalanced.
 // reset() restores the rendering surface, not the gameplay state, so the
 // next frame can paint with correct coordinates rather than appear frozen.
 function resetFailedContext(ctx){
  if(!ctx)return;
  try{if(typeof ctx.reset==='function')ctx.reset();
   else if(ctx.canvas){const w=ctx.canvas.width;ctx.canvas.width=w;}
   stats.contextsReset++;
  }catch(_){stats.resetFailures++}
 }
 function paint(type,draw,scene,ctx){
  const s=mark(type,scene),time=performance.now();
  if(time<s.nextRetry){s.skips++;return false}
  try{
   draw();
   if(type==='world'&&ctx?.canvas){
    const interval=window.__AZ_LONGRUN297?.backupIntervalMs?.()??110;
    if(time-lastWorldBackupAt>=interval||!lastWorld){
    // Keep a successful complete world frame in a tiny bounded backup.
    // This is only one 640×360 surface; no art or gameplay is duplicated.
    if(!lastWorld){lastWorld=document.createElement('canvas');lastWorld.width=ctx.canvas.width;lastWorld.height=ctx.canvas.height}
    const b=lastWorld.getContext('2d');b.setTransform(1,0,0,1,0,0);
    b.globalAlpha=1;b.globalCompositeOperation='copy';b.drawImage(ctx.canvas,0,0);
    lastWorldBackupAt=time;stats.worldBackups++;
    window.__AZ_LONGRUN297?.noteBackup?.(ctx.canvas.width*ctx.canvas.height);
    }else stats.backupSkipped++;
   }
   s.successes++;
   if(s.consecutive>0)stats.retries++;
   s.consecutive=0;s.nextRetry=0;
   return true;
  }catch(err){
   s.errors++;s.consecutive++;s.lastError=String(err?.message||err).slice(0,320);
   resetFailedContext(ctx);
   if(type==='world'&&ctx){
    try{
     ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
     if(lastWorld){ctx.drawImage(lastWorld,0,0);stats.worldRestores++}
     else{
      const bg=scene?.world?.bg;
      if(bg&&bg.width)ctx.drawImage(bg,0,0);
      else{ctx.fillStyle='#101a23';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)}
      stats.emergencyWorlds++;
     }
    }catch(_){stats.resetFailures++}
   }
   // Display-only faults never count toward scene-update fatal/restart policy.
   stats.isolated++;
   s.nextRetry=time+Math.min(2200,100*Math.pow(2,Math.min(5,s.consecutive-1)));
   report(err,type,scene);
   return false;
  }
 }
 function fallbackHUD(ctx,scene){
  // Only the draw surface, never game state, is modified.
  try{
   ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
   ctx.fillStyle='#101c2b';ctx.fillRect(12,10,495,40);
   ctx.strokeStyle='#dbbd86';ctx.strokeRect(12,10,495,40);
   ctx.font='16px sans-serif';ctx.textAlign='left';ctx.fillStyle='#ffe7af';
   ctx.fillText('화면 표시 오류를 감지했습니다. 게임 진행은 유지됩니다.',22,36);
   ctx.restore();
  }catch(_){/* the browser canvas itself may be unavailable */}
 }
 function warnIfDegraded(ctx,scene){
  if(!TYPES.some(t=>state[t].consecutive>0))return;
  try{
   ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
   ctx.fillStyle='#33231e';ctx.fillRect(448,10,410,32);
   ctx.strokeStyle='#dfaf71';ctx.strokeRect(448,10,410,32);
   ctx.font='14px sans-serif';ctx.textAlign='left';ctx.fillStyle='#ffe6b7';
   ctx.fillText('그래픽 오류 감지 · 원정 유지 · Shift+F3 진단',458,31);
   ctx.restore();
  }catch(_){}
 }
 function marker(ctx,scene){
  const p=scene?.player;
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.hp<=0)return;
  // Small final-pass facing notch: visible even when an effects layer has
  // covered the native ant sprite. Never replaces the approved original.
  const x=Math.round(p.x),y=Math.round(p.y)-17;
  if(x<3||x>ctx.canvas.width-3||y<4||y>ctx.canvas.height-3)return;
  ctx.save();try{
   ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
   ctx.fillStyle='#291b0c';ctx.fillRect(x-3,y-2,7,5);
   ctx.fillStyle='#ffdf85';ctx.fillRect(x-2,y-2,5,2);ctx.fillRect(x-1,y,3,2);
   stats.playerMarkers++;
  }finally{ctx.restore()}
 }
 function drawWorld(draw,scene){
  const ctx=typeof lox!=='undefined'?lox:null;
  if(!ctx)return false;
  const ok=paint('world',()=>{
   ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
   draw();
   marker(ctx,scene);
  },scene,ctx);
  if(!ok){try{marker(ctx,scene)}catch(_){}}
  return ok;
 }
 function drawHUD(draw,ctx,scene){const ok=paint('hud',draw,scene,ctx);if(!ok)fallbackHUD(ctx,scene);return ok}
 function drawUI(draw,ctx,scene){const ok=paint('ui',draw,scene,ctx);if(!ok)fallbackHUD(ctx,scene);return ok}
 window.__AZ_RENDER_SAFETY273={version:'27.3',stats,state,drawWorld,drawHUD,drawUI,warnIfDegraded,paint};
})();
