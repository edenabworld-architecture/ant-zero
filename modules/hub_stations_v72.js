'use strict';
/* ANT//ZERO v7.2 — native station visual pass.
 * Candidate art only; 9 unique interiors & 9 unique stone door fronts.
 * Each PNG is SHA-256 verified before use. Original canvases are retained and
 * immediately reversible with [O], without reconstructing or changing the hub.
 * Preserves existing 80x56 alcove positions, NPC reveal, door crumble mask,
 * audio/FX, interactions, light objects, save format and approved-v6.8 precedence.
 */
const AZHubStations72=(()=>{
 const IDS=['medic','nursery','merchant','archive','research','forge','board','training','home'];
 const PATH='assets/hive/stations_v72/';
 const FILES={
  medic:{open:'station_medic_open.png',closed:'station_medic_closed.png'},
  nursery:{open:'station_nursery_open.png',closed:'station_nursery_closed.png'},
  merchant:{open:'station_merchant_open.png',closed:'station_merchant_closed.png'},
  archive:{open:'station_archive_open.png',closed:'station_archive_closed.png'},
  research:{open:'station_research_open.png',closed:'station_research_closed.png'},
  forge:{open:'station_forge_open.png',closed:'station_forge_closed.png'},
  board:{open:'station_board_open.png',closed:'station_board_closed.png'},
  training:{open:'station_training_open.png',closed:'station_training_closed.png'},
  home:{open:'station_home_open.png',closed:'station_home_closed.png'}
 };
 // Checked against STATION_ART_CANDIDATES_V72.json at build time.
 const EXPECTED_SHA={"medic":{"open":"5bd069e24e54bf94f7c3413f8acafe78ad22c8aca2623de0120fc4617ca6e241","closed":"0be1642a618ba5aae1e5f282d67cbd891ce6bbecacafeee21525c7d8c6c1e858"},"nursery":{"open":"7391d4e81285b1e80b7b0ed5ebbe97dfcd6142ae56e3b806d9eb56f0ecf8d146","closed":"038f2aa806d75a01c2ab82ec3fb01d16b416ce4ac6abe65d3d7a24ae3f043ab0"},"merchant":{"open":"aea5b279675159e07a110fdbf5a7d5aa964498a90622d09a1f4eca088cc1d744","closed":"9f9f2b04a7550ea6e5a0612420c21c52f18b30154b1db7d48c817b329d03b313"},"archive":{"open":"1e775949be87747e5301959b5fab961526b012ae694383924fbca8fff92b7cd4","closed":"7e8449efd3670c305635b1900f5a8e795f9e557fba5fff04cd73e200d0ccb8f4"},"research":{"open":"9f1f5fb70bbc26ae6822bda1fb7bb64bc132875d6d4fb5dfe1bc5c10c7459e6d","closed":"c47b27d7e15c7bca517c3b612644979c704eac0de241eeca50e3a9b13fb42f1f"},"forge":{"open":"5a7b0c0a8034c99b35ad59200a49af82bb8a210b6528adada5e326ba788cf997","closed":"b1ed3c4b97f4539588cf0db989c8aef80578b7942b8c73c887ed9dd7273e55dc"},"board":{"open":"04b8f3bb3015f2c1349af85ab75eca46daf087c7ba85d18eceb8e62481d44779","closed":"563469426328e9d9ea59f9ed6a84b03226903eb95ca3a9c82542620823e055c7"},"training":{"open":"bf940ef664993dfa7823a410601b6f0cd18a7b9ffc905e75dbbd285c0446afa4","closed":"5089152d2370d590b60940e62d5cd7976e0a3838762c7b0fab092b7501bf4c06"},"home":{"open":"9ff9f8d40d7a19ed4968ec70585c983d8ba9ccf4e14b8ffd5e73b5d75711841e","closed":"ab3b6a981a5b63c0b319b08c8997d62d2974cf71d67b824e0f672eb4ebce02cf"}};
 const ART=new Map(),FAILED=new Set();
 const metrics={version:'7.2',requests:0,decoded:0,verified:0,failures:0,appliedRooms:0,restoredRooms:0,toggles:0,installedAssets:0,approvedPriority:0};
 let enabled=!/[?&]stationart=legacy(?:&|$)/.test(location.search||''), ready=false;
 function authoritative(id,state){return !!window.__AZ_ART_LOCK?.hubAsset?.(id+'_'+state)}
 function makeCanvas(im,underlay){const c=mkCanvas(80,56),g=c.getContext('2d');g.imageSmoothingEnabled=false;if(underlay)g.drawImage(underlay,0,0);g.drawImage(im,0,0);return c}
 function applyScene(hub){
  if(!(hub instanceof HubScene)||!Array.isArray(hub.alc))return 0;
  let affected=0;
  for(const alc of hub.alc){
   if(!IDS.includes(alc.id))continue;
   if(!alc._v72Original){alc._v72Original={int:alc.int,plug:alc.plug}}
   const base=alc._v72Original;
   for(const [state,field] of [['open','int'],['closed','plug']]){
    const accepted=enabled&&!authoritative(alc.id,state)?ART.get(alc.id+'_'+state):null;
    if(authoritative(alc.id,state))metrics.approvedPriority++;
    if(accepted){
     if(!alc._v72Frames)alc._v72Frames={};
     if(!alc._v72Frames[state])alc._v72Frames[state]=makeCanvas(accepted,state==='open'?base.int:null);
     alc[field]=alc._v72Frames[state];affected++;
    }else alc[field]=base[field];
   }
  }
  metrics.appliedRooms+=enabled?affected:0;metrics.restoredRooms+=enabled?0:affected;
  return affected;
 }
 async function decode(id,state){
  const name=FILES[id][state],file=PATH+name,sha=EXPECTED_SHA[id]?.[state];metrics.requests++;
  try{
   if(!/^[a-f0-9]{64}$/.test(sha||''))throw Error('missing approved candidate SHA');
   const r=await fetch(file,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);
   const b=await r.arrayBuffer();if(!window.crypto?.subtle)throw Error('SHA256 not available on this origin');
   const digest=await crypto.subtle.digest('SHA-256',b);
   const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
   if(hash!==sha)throw Error('content hash mismatch');
   const url=URL.createObjectURL(new Blob([b],{type:'image/png'}));
   try{
    const img=new Image(),ok=await new Promise(resolve=>{img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=url});
    if(!ok||img.naturalWidth!==80||img.naturalHeight!==56)throw Error('invalid PNG dimensions');
    ART.set(id+'_'+state,img);metrics.verified++;metrics.decoded++;
   }finally{URL.revokeObjectURL(url)}
  }catch(e){FAILED.add(id+'_'+state);metrics.failures++;console.warn('[ANT//ZERO v7.2] station art fallback:',id,state,e?.message||e)}
 }
 async function preload(){
  await Promise.all(IDS.flatMap(id=>['open','closed'].map(state=>decode(id,state))));
  metrics.installedAssets=ART.size;ready=true;
  if(G.sc instanceof HubScene)applyScene(G.sc);
  return ART.size===18;
 }
 const enter0=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const r=enter0.apply(this,arguments);applyScene(this);return r};
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){
  if(Input.hit('KeyO')&&!UI.active){enabled=!enabled;metrics.toggles++;applyScene(this);
   HUD.say(enabled?'시설 독립 원화 후보':'시설 원본 모드','#c4d6d1','[O] 시설 그림 비교 · 골드 원화는 항상 우선');}
  return update0.apply(this,arguments);
 };
 const hud0=HubScene.prototype.hud;
 HubScene.prototype.hud=function(g){const r=hud0.apply(this,arguments);
  if(!UI.active)T(g,'[O] 시설 그림: '+(enabled?'신규 후보':'기존')+'  '+ART.size+'/18',1260,717,{s:11,a:'right',c:COL.dim,b:false});return r};
 const api={version:'7.2',ids:IDS,files:FILES,metrics,get enabled(){return enabled},get ready(){return ready},get loaded(){return ART.size},get failures(){return [...FAILED]},applyScene,preload,
  setEnabled(on){enabled=!!on;if(G.sc instanceof HubScene)applyScene(G.sc)},
  inspect(){return {enabled,ready,loaded:ART.size,failed:[...FAILED],metrics:{...metrics}}}};
 window.__AZ_HUB_STATIONS72=api;
 preload();
 return api;
})();
