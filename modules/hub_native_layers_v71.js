'use strict';
/* ANT//ZERO v7.1 — top-down hub material pass (unapproved art candidate).
 * The original w.bg, existing facility interiors, NPCs, 9 architectural facades,
 * light engine, pathing, world collider, save data and main dungeon are unchanged.
 * Three static 640×360 PNGs, loaded+SHA256 checked once. Runtime draw: only 0-2
 * light Canvas blits over the existing hub rendering; no per-frame tile generation.
 * If a v6.8 APPROVED replacement scene is present, it ALWAYS wins.
 */
const AZHubNative71=(()=>{
 const entries={
  ground:{path:'assets/hive/topdown_ground_candidate_v71.png',sha:'84c47da3efa79f94460edecd7c36612c239830899e09a482df0e302ad5f568cf'},
  ambient:{path:'assets/hive/topdown_ambient_candidate_v71.png',sha:'03630e2fd9ff048e81beaa3493bcb4dc4b099776e201b2bf316e0a4af567fe17'},
  foreground:{path:'assets/hive/topdown_foreground_candidate_v71.png',sha:'6cbbff1a3530681b5ba572a4b3d4f8bcc5aa3f9468bed4f47b3fdf6a9af9c23e'}
 };
 const images=new Map();
 const metrics={version:'7.1',requested:0,loaded:0,shaChecks:0,failed:0,applied:0,fallbacks:0,backDraws:0,frontDraws:0,toggles:0,approvedSceneWins:0};
 let enabled=!/[?&]hubart=legacy(?:&|$)/.test(location.search||'');
 let ready=false;
 function approvedScene(){return !!window.__AZ_ART_LOCK?.hubAsset?.('scene')}
 function shouldDraw(){return enabled&&!approvedScene()&&images.has('ground')}
 async function decode(kind){
  const entry=entries[kind];metrics.requested++;
  try{
   const resp=await fetch(entry.path,{cache:'no-store'});
   if(!resp.ok)throw Error('HTTP '+resp.status);
   const buf=await resp.arrayBuffer();
   if(!window.crypto?.subtle)throw Error('SHA256 unavailable');
   const digest=await crypto.subtle.digest('SHA-256',buf);
   const hash=[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
   metrics.shaChecks++;
   if(hash!==entry.sha)throw Error('sha mismatch: '+kind);
   const u=URL.createObjectURL(new Blob([buf],{type:'image/png'}));
   const img=new Image();
   const loaded=await new Promise(res=>{img.onload=()=>res(true);img.onerror=()=>res(false);img.src=u});
   URL.revokeObjectURL(u);
   if(!loaded||img.naturalWidth!==640||img.naturalHeight!==360)throw Error('size mismatch: '+kind);
   images.set(kind,img);metrics.loaded++;
  }catch(e){metrics.failed++;console.warn('Hub native art candidate fallback:',kind,e?.message||e)}
 }
 function saveBaseline(hub){
  if(!hub?._hubV71Baseline&&hub?.world?.bg){
   const cv=mkCanvas(W,H);cv.getContext('2d').drawImage(hub.world.bg,0,0);
   hub._hubV71Baseline=cv;
  }
 }
 function apply(hub){
  if(!(hub instanceof HubScene)||!hub.world?.bg)return false;
  saveBaseline(hub);
  const img=shouldDraw()?images.get('ground'):hub._hubV71Baseline;
  if(approvedScene())metrics.approvedSceneWins++;
  if(!img){metrics.fallbacks++;return false}
  const c=hub.world.bg.getContext('2d');
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);
  c.imageSmoothingEnabled=false;c.drawImage(img,0,0,W,H);
  hub._hubV71Current=shouldDraw()?'candidate':'legacy';metrics.applied++;
  return true;
 }
 async function preload(){
  await Promise.all(Object.keys(entries).map(decode));
  ready=true;
  if(G.sc instanceof HubScene)apply(G.sc);
  return metrics.loaded===3;
 }
 const oldEnter=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const r=oldEnter.apply(this,arguments);saveBaseline(this);apply(this);return r};
 const oldBack=HubScene.prototype.drawBack;
 HubScene.prototype.drawBack=function(c){oldBack.call(this,c);
  // The v6.8 official approved foreground station layers remain authoritative.
  if(shouldDraw()&&images.has('ambient')){c.drawImage(images.get('ambient'),0,0);metrics.backDraws++}
 };
 const oldFront=HubScene.prototype.drawFront;
 HubScene.prototype.drawFront=function(c){oldFront.call(this,c);
  if(shouldDraw()&&images.has('foreground')){c.drawImage(images.get('foreground'),0,0);metrics.frontDraws++}
 };
 const oldUpdate=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){
  if(Input.hit('KeyP')&&!UI.active){enabled=!enabled;metrics.toggles++;apply(this);
   HUD.say(enabled?'탑다운 허브 원화 후보':'원래 허브 화면','#b6dfd4','[P] 원화 전후 비교 · 기존 원본 보존')}
  return oldUpdate.apply(this,arguments);
 };
 const api={version:'7.1',metrics,preload,apply,entries,get ready(){return ready},get enabled(){return enabled},get loaded(){return [...images.keys()]},get current(){return G.sc instanceof HubScene?G.sc._hubV71Current||'not-applied':'not-hub'},setEnabled(on){enabled=!!on;if(G.sc instanceof HubScene)apply(G.sc)}};
 window.__AZ_HUB_NATIVE71=api;
 preload();
 return api;
})();
