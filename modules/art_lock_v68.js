'use strict';
/* ANT//ZERO v6.8 APPROVED ART GATE
 * Exact-byte hash-manifested art overrides, no default generated substitutes.
 * Existing v6.7 render and sprites stay intact as explicit fallback when an approved
 * asset is not installed or fails an integrity check. The user's original sources
 * remain unmodified; gameplay, physics, NPC coordinates, and save schema untouched.
 */
const AZArtLock68=(()=>{
 const MANIFEST='APPROVED_ART_MANIFEST_V68.json', VERSION=68;
 const IDS=new Set(['scene','foreground',...['medic','nursery','merchant','archive','research','forge','board','training','home'].flatMap(x=>[x+'_open',x+'_closed'])]);
 const BOSS=new Set(['leaf','jaw','weave','fire','army'].flatMap(f=>['princess','winged_royal','war_captain'].map(k=>`mid_${f}_${k}`)));
 const allowed={hub:IDS,midboss:BOSS};
 const dims={scene:[640,360],foreground:[640,360],station:[80,56],midboss:[1536,1152]};
 const records=new Map(), verified=new Map(), activeUrls=new Set();
 const metrics={manifest:'not-installed',schemaRejected:0,checks:0,shaFailures:0,sizeFailures:0,fetchFailures:0,verified:0,paintHub:0,paintStation:0,paintBoss:0,legacyFallbacks:0,loadCalls:0};
 let initPromise=null, active=false;
 const legacy=()=>{
   if(window.__AZ_ART_MODE==='legacy')return true;
   if(window.__AZ_ART_MODE==='approved')return false;
   return /[?&]art=legacy(?:&|$)/.test(location.search||'');
 };
 function key(group,name){return group+'/'+name}
 function shape(name,group){return group==='midboss'?dims.midboss:name==='scene'||name==='foreground'?dims.scene:dims.station}
 function accepts(group,name){return !!(allowed[group]&&allowed[group].has(name))}
 async function initialize(){
  if(initPromise)return initPromise;
  initPromise=(async()=>{
   let data;try{const r=await fetch(MANIFEST,{cache:'no-store'});if(!r.ok){metrics.manifest='not-installed';return false}data=await r.json()}
   catch(_){metrics.manifest='not-installed';return false}
   if(!data||data.version!==VERSION||data.approved!==true||!Array.isArray(data.assets)||typeof data.reference!=='string'||!data.reference.trim()){
    metrics.manifest='rejected';metrics.schemaRejected++;return false;
   }
   const seen=new Set();
   for(const e of data.assets){
    if(!e||!accepts(e.group,e.name)||typeof e.sha256!=='string'||!/^[a-f0-9]{64}$/i.test(e.sha256)||
      typeof e.path!=='string'||!/^assets\/approved_v68\/(hub|midboss)\/[a-z0-9_]+\.png$/.test(e.path)||
      e.path!==`assets/approved_v68/${e.group}/${e.name}.png`||!
      Array.isArray(e.size)||e.size.length!==2||e.size.some((v,i)=>v!==shape(e.name,e.group)[i])||
      !Number.isInteger(e.bytes)||e.bytes<=0||e.bytes>20000000||seen.has(key(e.group,e.name))){
      metrics.manifest='rejected';metrics.schemaRejected++;records.clear();return false;
    }
    seen.add(key(e.group,e.name));records.set(key(e.group,e.name),e);
   }
   if(!records.size){metrics.manifest='rejected';metrics.schemaRejected++;return false}
   active=true;metrics.manifest='approved-manifest';return true;
  })();return initPromise;
 }
 async function validate(group,name){
  await initialize();const id=key(group,name);if(!active||legacy()||!records.has(id))return null;
  if(verified.has(id))return verified.get(id);
  // Cache one promise per asset, so parallel boss spawn cannot duplicate SHA checks.
  const req=(async()=>{
   let r,buffer;
   try{r=await fetch(records.get(id).path,{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);buffer=await r.arrayBuffer()}
   catch(_){metrics.fetchFailures++;return null}
   const info=records.get(id);if(buffer.byteLength!==info.bytes){metrics.sizeFailures++;return null}
   if(!window.crypto||!window.crypto.subtle){metrics.shaFailures++;return null} // NEVER trust unverified artwork.
   try{const digest=await crypto.subtle.digest('SHA-256',buffer);
    const hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
    metrics.checks++;if(hash!==info.sha256.toLowerCase()){metrics.shaFailures++;return null}
    const blob=new Blob([buffer],{type:'image/png'}),url=URL.createObjectURL(blob);
    const img=new Image();const ok=await new Promise(resolve=>{img.onload=()=>resolve(img.naturalWidth===info.size[0]&&img.naturalHeight===info.size[1]);img.onerror=()=>resolve(false);img.src=url});
    if(!ok){URL.revokeObjectURL(url);metrics.sizeFailures++;return null}
    activeUrls.add(url);metrics.verified++;return {image:img,url};
   }catch(_){metrics.shaFailures++;return null}
  })();
  verified.set(id,req);return req;
 }
 async function urlForBoss(name){const a=await validate('midboss',name);if(a)metrics.paintBoss++;return a?.url||null}
 function loaded(group,name){return verified.get(key(group,name))||null}
 function drawOpened(c,A){const a=available.get(key('hub',A.id+'_open'));if(!a)return false;
  c.drawImage(a.image,Math.round(A.x-40),Math.round(A.y-28),80,56);metrics.paintStation++;return true;
 }
 const available=new Map();
 async function prewarmHub(){
  if(!active||legacy())return false;
  const requested=['scene','foreground',...['medic','nursery','merchant','archive','research','forge','board','training','home'].flatMap(x=>[x+'_open',x+'_closed'])];
  await Promise.all(requested.filter(n=>records.has(key('hub',n))).map(async n=>{const a=await validate('hub',n);if(a)available.set(key('hub',n),a)}));
  return available.size>0;
 }
 function hubAsset(name){return available.get(key('hub',name))?.image||null}
 function maskClosed(c,A,img){
  if(A.prog>=.995)return;
  const g=A.tmp.getContext('2d');g.save();g.globalCompositeOperation='source-over';g.clearRect(0,0,80,56);g.drawImage(img,0,0,80,56);
  if(A.prog>.01){g.globalCompositeOperation='destination-out';const R=A.prog*52;
   g.fillStyle='#000';g.beginPath();g.arc(40,28,R,0,TAU);g.fill();
   for(const b of A.bumps){g.beginPath();g.arc(40+Math.cos(b.a)*R*b.d*1.5,28+Math.sin(b.a)*R*b.d*1.1,R*b.k,0,TAU);g.fill()}}
  g.restore();c.drawImage(A.tmp,Math.round(A.x-40),Math.round(A.y-28));metrics.paintStation++;
 }
 function installHubHooks(){
  const oldBack=HubScene.prototype.drawBack,oldFront=HubScene.prototype.drawFront,oldEnter=HubScene.prototype.enter;
  HubScene.prototype.enter=function(){const r=oldEnter.apply(this,arguments);metrics.loadCalls++;return r};
  HubScene.prototype.drawBack=function(c){
   if(!active||legacy()||!available.size)return oldBack.call(this,c);
   const scene=hubAsset('scene');if(scene){c.drawImage(scene,0,0,640,360);metrics.paintHub++}
   for(const A of this.alc||[]){if(A.prog<=.01)continue;
    if(!drawOpened(c,A))c.drawImage(A.int,Math.round(A.x-40),Math.round(A.y-28));
   }
  };
  HubScene.prototype.drawFront=function(c){
   if(!active||legacy()||!available.size)return oldFront.call(this,c);
   // The original renderer is authoritative for all *unapproved* stations.
   // Do not approximate its original glyph, pulse, particles, or doorway fade.
   const oldStations=(this.alc||[]).filter(A=>!hubAsset(A.id+'_closed'));
   if(oldStations.length)drawAlcovesFront(c,oldStations,this.t);
   for(const A of this.alc||[]){const im=hubAsset(A.id+'_closed');if(im)maskClosed(c,A,im)}
   const fg=hubAsset('foreground');if(fg)c.drawImage(fg,0,0,640,360);
  };
 }
 function status(){return {version:'6.8',manifest:metrics.manifest,installed:records.size,verified:metrics.verified,
  hub:[...available.keys()].filter(k=>k.startsWith('hub/')),legacy:legacy(),metrics:{...metrics}}}
 installHubHooks();
 return {initialize,prewarmHub,validate,urlForBoss,hubAsset,status,metrics,legacy,version:'6.8'};
})();
window.__AZ_ART_LOCK=AZArtLock68;
