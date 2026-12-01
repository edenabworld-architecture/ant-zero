'use strict';
/* ANT//ZERO v29.4 H03 — native pixel visual scale standardization.
 * One presentation-only layer: alpha-bound sizes for target/faction ranks,
 * Native-size thorn actors, a readable hero footprint, and 23 DNA brood silhouettes.
 * Source PNGs and saves remain untouched; thorn collision radii are defined with their ranks.
 * Can A/B compare with ?visual294=off. Bounded sprite raster cache.
 */
(()=>{
 if(window.__AZ_VISUAL294)return;
 const disabled=window.__AZ_DISABLE_VISUAL294===true||/(?:\?|&)visual294=off(?:&|$)/.test(location.search||'');
 const roster=new Map(),cache=new Map(),brood=new Map(),MAX=256;
 const ROLE_DIM=Object.freeze({worker:19,soldier:24,spitter:22,specialist:23,commander:30,
  centurion:31,captain:33,elite:40,midboss:53,queen:66,guardian:43,
  broodmother:44,brooder:25,beetle:29,bomber:20,spider:29});
 const stats={version:'29.4',enabled:!disabled,rendered:0,normalized:0,unchanged:0,cacheHits:0,
  cacheEvictions:0,alphaChecks:0,missed:0,broodDraws:0,broodFallback:0,
  originalDraws:0,heroDraws:0,heroMultiplier:1.32,registered:0};
 const bounded=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const sizeFor=(role,r)=>{
  if(ROLE_DIM[role])return ROLE_DIM[role];
  return bounded(Math.round(r*2.7+7),19,70);
 };
 // All registered combat NPCs, not just the art-only v20.1 factions.
 // Multiple types sharing one SPEC sprite retain the first basic tier's size.
 for(const [type,d] of Object.entries(ENEMY)){
  if(!d||!d.spr||!SPEC[d.spr])continue;
  const role=d.caste||type.split('_').pop();
  const max=sizeFor(role,Number(d.r)||7);
  if(!roster.has(d.spr))roster.set(d.spr,{max,role,type});
  else if(max<roster.get(d.spr).max)roster.set(d.spr,{max,role,type});
 }
 stats.registered=roster.size;
 function bounds(cv){
  if(!cv||cv.width<1||cv.height<1||cv.width>384||cv.height>384)return null;
  const g=cv.getContext('2d',{willReadFrequently:true});if(!g)return null;
  let d;try{d=g.getImageData(0,0,cv.width,cv.height).data;}catch(_){stats.missed++;return null;}
  let left=cv.width,top=cv.height,right=-1,bottom=-1;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){
   const a=d[(y*cv.width+x)*4+3];if(a<80)continue;
   if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
  }
  stats.alphaChecks++;
  return right<0?null:{x:left,y:top,w:right-left+1,h:bottom-top+1};
 }
 function normalize(name,s){
  if(disabled||!s?.c||!roster.has(name))return s;
  // Golden thorn sprites are sized in the native-art compositor. The legacy
  // role caps here would shrink the worker back to 19px after composition.
  if(name.startsWith('thorn20_')){stats.unchanged++;return s;}
  const cached=cache.get(s.c);
  if(cached){cache.delete(s.c);cache.set(s.c,cached);stats.cacheHits++;return cached.sprite;}
  const original=s.c,bb=bounds(original);
  let sprite=s,ratio=1;
  if(bb&&Math.max(bb.w,bb.h)>0){
   const max=roster.get(name).max,extent=Math.max(bb.w,bb.h);
   // Do not enlarge: source pixel clusters and rank hierarchy remain authored.
   ratio=extent>max*1.07?bounded(max/extent,.12,1):1;
   if(ratio<.985){
    const cv=mkCanvas(original.width,original.height),ctx=cv.getContext('2d');
    ctx.imageSmoothingEnabled=false;ctx.translate(s.ox,s.oy);ctx.scale(ratio,ratio);
    ctx.drawImage(original,-s.ox,-s.oy);
    sprite={c:cv,ox:s.ox,oy:s.oy};stats.normalized++;
   }else stats.unchanged++;
  }else stats.missed++;
  cache.set(original,{sprite,ratio,role:roster.get(name).role,source:bb});
  if(cache.size>MAX){cache.delete(cache.keys().next().value);stats.cacheEvictions++}
  return sprite;
 }
 const oldAnt=Spr.ant;
 Spr.ant=function(name,angle,frame,open,moving){
  const s=oldAnt.apply(this,arguments);stats.rendered++;return normalize(name,s);
 };
 // Keep the 42px native player body legible at the same 640x360 game scale.
 const oldPlayer=Player.prototype.draw;
 Player.prototype.draw=function(ctx){
  if(disabled)return oldPlayer.apply(this,arguments);
  if(!Number.isFinite(this.x)||!Number.isFinite(this.y))return oldPlayer.apply(this,arguments);
  stats.heroDraws++;
  ctx.save();try{
   ctx.globalAlpha=1;
   ctx.imageSmoothingEnabled=false;
   ctx.translate(Math.round(this.x),Math.round(this.y));
   ctx.scale(stats.heroMultiplier,stats.heroMultiplier);
   ctx.translate(-Math.round(this.x),-Math.round(this.y));
   return oldPlayer.apply(this,arguments);
  }finally{ctx.restore()}
 };
 // The v28.4 DNA companions use 40px transparent source sprites with content
 // about 24px across. Fit them to the 19-20px small-ant tier without touching
 // the locked original PNG. The old renderer remains the asynchronous fallback.
 const species=window.__AZ_SPECIES284;
 if(species){
  const oldBrood=species.drawNative;
  species.drawNative=function(ctx,c,lg=0){
   if(disabled||!species.identity(c))return oldBrood.apply(this,arguments);
   const id=c.broodLineage;let item=brood.get(id);
   if(!item){
    const im=new Image();im.decoding='async';
    item={im,ready:false,failed:false};brood.set(id,item);
    im.onload=()=>{item.ready=im.naturalWidth===40&&im.naturalHeight===40;
     if(!item.ready)item.failed=true;};
    im.onerror=()=>{item.failed=true};
    im.src=`assets/species_v284/${id}.png`;
   }
   if(!item.ready){stats.broodFallback++;return oldBrood.apply(this,arguments)}
   ctx.save();try{
    ctx.translate(Math.round(c.x+Math.cos(c.face)*lg),Math.round(c.y+Math.sin(c.face)*lg));
    ctx.rotate(Number(c.face)||0);ctx.imageSmoothingEnabled=false;
    ctx.drawImage(item.im,-16,-16,32,32);stats.broodDraws++;
   }finally{ctx.restore()}
   return true;
  };
 }
 function inspect(){
  return{...stats,cached:cache.size,broodReady:[...brood.values()].filter(v=>v.ready).length,
   broodFailed:[...brood.values()].filter(v=>v.failed).length,roles:ROLE_DIM};
 }
 function audit(name,angle=0){
  const desc=roster.get(name);if(!desc)return null;
  const src=oldAnt.call(Spr,name,angle,0,false,false),out=normalize(name,src);
  const a=bounds(src.c),b=bounds(out.c);
  return{...desc,source:a,display:b,ratio:cache.get(src.c)?.ratio??1,pivotStable:src.ox===out.ox&&src.oy===out.oy};
 }
 window.__AZ_VISUAL294={version:'29.4',enabled:!disabled,stats,inspect,audit,rankSize:sizeFor,
  species:()=>[...roster.keys()],roles:ROLE_DIM};
})();
