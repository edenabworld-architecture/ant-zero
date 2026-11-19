 'use strict';
/* ANT//ZERO v29.8 A09: paused-scene world paint coordinator.
 * UI overlays own the full-resolution HUD canvas and stay responsive at rAF rate.
 * When gameplay is *already* paused by a legitimate card/map/menu, the world
 * (separate 640x360 canvas) is unchanged; cap redundant world re-rasterization.
 * First paused frame, scene/room transition, and first resumed frame always paint.
 * No change to scene.update(), collisions, projectiles, timers or save schema.
 */
(()=>{
 const stats={version:'29.8',frames:0,worldDraws:0,worldSkips:0,pausedWorldDraws:0,
   pausedWorldSkips:0,activeWorldDraws:0,transitions:0,resumes:0,pausedIntervals:0,
   lastModalType:'',lastReason:'init'};
 let lastScene=null,lastWorld=null,lastRoom=null,wasPaused=false,lastPausedDraw=-Infinity;
 const PAUSE_WORLD_MAX_INTERVAL_MS=800; // minimal ambient visual refresh while paused
 function shouldDrawWorld(scene,allowed,now=performance.now()){
  stats.frames++;
  const paused=scene instanceof RunScene&&Boolean(UI?.active),justPaused=paused&&!wasPaused;
  const room=scene?.node?.id??null,changed=scene!==lastScene||scene?.world!==lastWorld||room!==lastRoom;
  if(changed){lastScene=scene;lastWorld=scene?.world;lastRoom=room;stats.transitions++}
  if(!paused&&wasPaused)stats.resumes++;
  if(paused&&!wasPaused)stats.pausedIntervals++;
  wasPaused=paused;
  let draw=allowed!==false;
  if(paused&&draw){
   stats.lastModalType=String(UI.modal?.type||'unknown').slice(0,32);
   if(!changed&&!justPaused&&now-lastPausedDraw<PAUSE_WORLD_MAX_INTERVAL_MS){draw=false;stats.pausedWorldSkips++;stats.lastReason='paused-unchanged'}
   else{lastPausedDraw=now;stats.pausedWorldDraws++;stats.lastReason=changed?'scene-changed':'paused-refresh'}
  }else if(!paused&&draw){stats.activeWorldDraws++;stats.lastReason=changed?'scene-changed':'active'}
  if(draw)stats.worldDraws++;else stats.worldSkips++;
  // Preserve the caller's load-shedding decisions. Paused-scene skip is *in addition*.
  return draw;
 }
 const api={stats,shouldDrawWorld,get summary(){return {...stats,
   pauseIntervalMs:PAUSE_WORLD_MAX_INTERVAL_MS,
   note:'UI/HUD are never throttled; scene.update always runs; game-world skips only during user-owned pause modals.'}}};
 window.__AZ_PAUSED_PAINT298=api;
})();
