'use strict';
/* ANT//ZERO v20.1 — separate native-pixel target species sprites.
 * Four poses per unique role, 96x96 independent RGBA. No collage/atlas used.
 * No actor drawing replacement: intercept only Spr.ant for target IDs so all
 * original health bars, silhouette VFX, squad rings, hit/poison tint and boss
 * warnings remain in their existing Enemy.draw decorators.
 * Safety switch: ?targetArt=off uses original game ant generator and SPEC.
 */
(function(){
 const api=window.__AZ_TARGET200;
 if(!api)return;
 const enabled=!/[?&]targetArt=off(?:&|$)/.test(location.search||'');
 const poses=['idle','walk','attack','hurt'];
 const roles=api.ranks;
 const bySpr=new Map();
 // Only families with shipped, independent 96px originals belong here.
 // The v20.3 families deliberately use the original palette/SPEC renderer;
 // do not request nonexistent PNGs or manufacture replacement images.
 const shipped=new Set(['thorn20','tide20','ossuary20']);
 // User-rejected source designs: retire every pose of these actor roles so
 // idle/movement/attack/hurt cannot switch between rejected and fallback art.
 const retired=new Set(['tide20_worker','ossuary20_worker','ossuary20_soldier']);
 const golden202=new Set(roles.map(role=>'thorn20_'+role));
 for(const {f} of Object.values(api.COLONIES)){
  if(!shipped.has(f))continue;
  for(const role of roles)if(!retired.has(f+'_'+role))bySpr.set(f+'_'+role,{family:f,role,version:golden202.has(f+'_'+role)?202:201});
 }
 // Same commander gameplay role, separate top-down body variant.
 bySpr.set('thorn20_lean_commander',{family:'thorn20',role:'lean_commander',version:202});
 const imageCache=new Map(),rotated=new Map(),busy=new Set();
 const maxRotated=192,failed=new Set();
 const metrics={requested:0,loaded:0,failed:0,rendered:0,rotated:0,fallback:0,cacheEvicts:0};
 let drawing=null;
 const key=(name,pose)=>name+'|'+pose;
 function load(name,pose){const k=key(name,pose);if(imageCache.has(k)||failed.has(k)||busy.has(k))return;
  const desc=bySpr.get(name);if(!desc)return;
  busy.add(k);metrics.requested++;const im=new Image();im.decoding='async';
  im.onload=()=>{busy.delete(k);if(im.naturalWidth!==96||im.naturalHeight!==96){failed.add(k);metrics.failed++;return;}
   imageCache.set(k,im);metrics.loaded++};
  im.onerror=()=>{busy.delete(k);failed.add(k);metrics.failed++};
  im.src=`assets/targets_v${desc.version}/${desc.family}/${desc.role}/${pose}.png`;
 }
 function preloadAll(){for(const name of bySpr.keys())for(const pose of poses)load(name,pose);}
 function poseFor(e,open,moving){if(e?.flash>0.02||e?.state==='hurt')return 'hurt';
  if(e?.__azAttackRelease?.kind==='jaw'&&e.__azAttackRelease.t>0)return 'idle';
  if(open||e?.state?.includes('wind')||e?.lunge>.38)return 'attack';
  if(moving&&e&&e.walk>.15)return 'walk';return 'idle';}
 function compose(name,pose,angle){const k=key(name,pose);const im=imageCache.get(k);if(!im)return null;
  const dir=((Math.round(((Number.isFinite(angle)?angle:0)/Math.PI/2)*16)%16)+16)%16;
  const ck=k+'|'+dir;let s=rotated.get(ck);
  if(s){rotated.delete(ck);rotated.set(ck,s);return s;}
  const desc=bySpr.get(name),role=desc?.role||'worker';
  const thornScale={worker:1.089,soldier:1.053,commander:1.071,lean_commander:1.125,elite:1.17,midboss:1.053,queen:1.044};
  const scale=desc?.version===202?(thornScale[role]||1):({worker:.54,soldier:.62,commander:.75,elite:.81,midboss:1.01,queen:1.14}[role]||.6);
  const full=Math.ceil(96*scale*Math.SQRT2)+8;const cv=mkCanvas(full,full),ctx=cv.getContext('2d');
  ctx.imageSmoothingEnabled=false;ctx.translate(full/2,full/2);ctx.rotate(dir*Math.PI*2/16);
  const size=96*scale;ctx.drawImage(im,-size/2,-size/2,size,size);
  s={c:cv,ox:full/2,oy:full/2};rotated.set(ck,s);metrics.rotated++;
  while(rotated.size>maxRotated){rotated.delete(rotated.keys().next().value);metrics.cacheEvicts++}return s;
 }
 const prior=Spr.ant;
 Spr.ant=function(name,angle,frame,open,moving){
  const selected=drawing?.azLeanCommander&&name==='thorn20_commander'?'thorn20_lean_commander':name;
  if(!enabled||!bySpr.has(selected))return prior.apply(this,arguments);
  const ps=poseFor(drawing,open,moving);let out=compose(selected,ps,angle);
  if(!out){load(selected,ps);out=compose(selected,'idle',angle)}
  if(!out&&selected!==name)out=compose(name,ps,angle)||compose(name,'idle',angle);
  if(out){metrics.rendered++;return out}
  metrics.fallback++;return prior.apply(this,arguments);
 };
 const oldDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){if(!this.D?.targetColony)return oldDraw.apply(this,arguments);
  const old=drawing;drawing=this;try{return oldDraw.apply(this,arguments)}finally{drawing=old;}};
 // Art is presentation-only. Target rendering remains functional if any/all
 // PNGs are missing, with coherent palette & unique source SPEC fallback.
 function verify(){let missing=[];for(const name of bySpr.keys())for(const pose of poses)
  if(!imageCache.get(key(name,pose)))missing.push(key(name,pose));
  return{enabled,uniqueActors:bySpr.size,expected:bySpr.size*poses.length,loaded:metrics.loaded,
   missing:missing.slice(0,90),metrics:{...metrics},drawCache:rotated.size};}
 function directionAudit(){let checked=0,clipped=0,missing=0;
  for(const [name,desc] of bySpr)if(desc.version===202)for(const pose of poses)for(let dir=0;dir<16;dir++){
   const s=compose(name,pose,dir*Math.PI*2/16);if(!s){missing++;continue}checked++;
   const cv=s.c,w=cv.width,h=cv.height,data=cv.getContext('2d').getImageData(0,0,w,h).data;
   for(let x=0;x<w;x++)if(data[x*4+3]||data[((h-1)*w+x)*4+3]){clipped++;break}
   for(let y=0;y<h;y++)if(data[(y*w)*4+3]||data[(y*w+w-1)*4+3]){clipped++;break}
  }
  return{checked,missing,clipped};
 }
 window.__AZ_TARGET_ART201={version:'20.1+22.0',enabled,preloadAll,verify,directionAudit,metrics,actors:[...bySpr.keys()]};
 // Start asynchronous requests after all module globals are ready.
 preloadAll();
})();
