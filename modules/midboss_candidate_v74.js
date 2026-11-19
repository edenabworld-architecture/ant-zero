'use strict';
/* ANT//ZERO v7.4 — jaw colony three boss candidates, never an automatic GOLD approval.
 * Shift+F7 A/B toggle affects the jaw princess, winged-royal, and war-captain. Existing 15 art atlases
 * and all combat stats/saves/hitboxes are untouched.
 */
const AZBossCandidate74=(()=>{
 const targets=['mid_jaw_princess','mid_jaw_winged_royal','mid_jaw_war_captain'];
 const disabled=/[?&]bossart=legacy(?:&|$)/.test(location.search||'');
 window.__AZ_BOSS_CANDIDATE_V74=!disabled;
 const metrics={toggles:0,failures:0};
 let noteUntil=0;
 const state=()=>({enabled:window.__AZ_BOSS_CANDIDATE_V74,targets,approved:false,
   loaded:targets.filter(id=>window.__AZ_MIDBOSS_ART?.isLoaded(id)),
   atlas:window.__AZ_MIDBOSS_ART?.metrics||null});
 function toggle(to){
  window.__AZ_BOSS_CANDIDATE_V74=typeof to==='boolean'?to:!window.__AZ_BOSS_CANDIDATE_V74;
  const art=window.__AZ_MIDBOSS_ART;
  art?.invalidate?.();
  const enemies=typeof G!=='undefined'&&G.sc?.world?.enemies||[];
  for(const e of enemies)if(targets.includes(e.type))art?.preload?.(e.type);
  noteUntil=(typeof performance!=='undefined'?performance.now():0)+4000;
  metrics.toggles++;return state();
 }
 function handle(e){
  if(e.code!=='F7'||!e.shiftKey||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;
  e.preventDefault();e.stopImmediatePropagation();toggle();
 }
 addEventListener('keydown',handle,{capture:true});
 const old=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){
  const r=old.apply(this,arguments);
  if(noteUntil>performance.now()){
   c.save();c.fillStyle='rgba(10,18,25,.93)';c.fillRect(390,34,506,31);
   c.font='15px sans-serif';c.fillStyle='#f3dcba';
   c.fillText('Shift+F7 덫턱 군체 3계열: '+(window.__AZ_BOSS_CANDIDATE_V74?'v7.4 신규 후보':'v7.2 원본')+' (미술 승인 전)',403,55);
   c.restore();
  }
  return r;
 };
 return{version:'7.4-jaw-family-candidates',state,toggle,metrics,targets};
})();
window.__AZ_BOSS_CANDIDATE_API=AZBossCandidate74;
