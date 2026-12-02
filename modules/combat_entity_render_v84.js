'use strict';
/* ANT//ZERO v8.4 — focused dense-combat entity composition.
 * One subsystem only: the render-side creature compositor and ground shadows.
 * Combat update/AI/hitboxes/stage logic/saves/art assets remain untouched.
 * Opt out for A/B screenshots: window.__AZ_V84_ENTITY_COMPOSITOR = false.
 */
const AZEntityRender84 = (() => {
 const maxMasks=96,shadows=new Map(),ordered=new WeakMap();
 const spriteFaults=new WeakMap();
 let reportPeriod=-1,reportedThisPeriod=0;
 const errorLimitPer10s=14;
 function fallbackSilhouette(c,e,isPlayer){
  try{if(!Number.isFinite(e?.x)||!Number.isFinite(e?.y))return;
   c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';
   c.globalAlpha=1;c.shadowBlur=0;c.filter='none';
   c.fillStyle=isPlayer?'#ffe9af':'#cb806d';c.strokeStyle='#18212a';c.lineWidth=2;
   c.beginPath();c.ellipse(Math.round(e.x),Math.round(e.y),isPlayer?10:8,isPlayer?7:5,0,0,Math.PI*2);
   c.fill();c.stroke();c.restore();
  }catch(_){}
 }

 const legacyShadow=Spr.shadow;
 const stats={version:'8.4',frames:0,entities:0,culled:0,reusedLists:0,
  shadowCalls:0,shadowHits:0,shadowMisses:0,shadowEvictions:0,
  isolatedDrawErrors:0,playerDrawErrors:0,
  skippedFaultyDraws:0,restoredDraws:0,reportedDrawErrors:0,suppressedDrawReports:0,
  fallbackShadows:0,maskBytes:0,maxMasks,enabled:true};
 function legacy(c,x,y,rx,ry,a){stats.fallbackShadows++;return legacyShadow.call(Spr,c,x,y,rx,ry,a)}
 function shadow(c,x,y,rx,ry=rx*.5,a=.4){
  stats.shadowCalls++;
  if(window.__AZ_V84_ENTITY_COMPOSITOR===false){return legacy(c,x,y,rx,ry,a)}
  // Non-normal sizes are rare effect-specific shapes. Preserve exact legacy
  // semantics for them, rather than creating huge/malformed cached surfaces.
  if(!Number.isFinite(rx)||!Number.isFinite(ry)||!Number.isFinite(a)||
     rx<=0||ry<=0||rx>128||ry>128||a<0||a>1){return legacy(c,x,y,rx,ry,a)}
  // The old loop starts at a possibly fractional -ry and advances by one.
  // Integer translation remains pixel-identical for every integer-width row:
  // round(x-w)=round(x)-w, round(y-ry+i)=round(y-ry)+i.
  const key=rx+'|'+ry;
  let mask=shadows.get(key);
  if(mask){stats.shadowHits++;shadows.delete(key);shadows.set(key,mask)}
  else{
   stats.shadowMisses++;
   const rows=Math.floor(ry*2)+1,half=Math.ceil(rx)+1;
   const cv=mkCanvas(half*2,rows),cx=cv.getContext('2d');
   cx.fillStyle='#000';
   for(let i=0,j=-ry;j<=ry;i++,j+=1){
    const halfWidth=Math.round(rx*Math.sqrt(Math.max(0,1-(j/ry)*(j/ry))));
    if(halfWidth>0)cx.fillRect(half-halfWidth,i,halfWidth*2,1);
   }
   mask={cv,half,ry,bytes:cv.width*cv.height*4};
   shadows.set(key,mask);stats.maskBytes+=mask.bytes;
   if(shadows.size>maxMasks){const k=shadows.keys().next().value,old=shadows.get(k);shadows.delete(k);stats.maskBytes-=old.bytes;stats.shadowEvictions++}
  }
  // A premultiplied cached silhouette is composited with the caller's
  // current global alpha and blend mode. No canvas context save/restore.
  if(a===0)return;
  const before=c.globalAlpha;
  c.globalAlpha=before*a;
  c.drawImage(mask.cv,Math.round(x)-mask.half,Math.round(y-ry));
  c.globalAlpha=before;
 }
 Spr.shadow=shadow;
 function draw(c,w,player,extra){
  if(window.__AZ_V84_ENTITY_COMPOSITOR===false){
   const arr=[...w.enemies,...w.comps];if(player)arr.push(player);if(extra)arr.push(...extra);
   arr.sort((a,b)=>a===player?1:b===player?-1:a.y-b.y);for(const e of arr)e.draw(c);return;
  }
  let arr=ordered.get(w);
  if(!arr){arr=[];ordered.set(w,arr)}else stats.reusedLists++;
  arr.length=0;
  for(const e of w.enemies)arr.push(e);
  for(const e of w.comps)arr.push(e);
  if(player)arr.push(player);
  if(extra)for(const e of extra)arr.push(e);
  // The controlled ant must remain visible when a lower-screen enemy overlaps
  // it. Away from overlap, moving it to the last actor pass changes no pixels.
  arr.sort((a,b)=>a===player?1:b===player?-1:a.y-b.y);
  stats.frames++;
  for(const e of arr){
   // Conservative world-space culling affects only visually invisible actors.
   // Large boss glows / attacks have up to 100 px reach from their centre.
   if(Number.isFinite(e.x)&&Number.isFinite(e.y)&&
     (e.x<-192||e.x>W+192||e.y<-192||e.y>H+192)){stats.culled++;continue}
   stats.entities++;
   // v27.7: repeatedly broken sprites must NOT throw, build stacks, and
   // invoke multiple diagnostic decorators on EVERY combat frame. Only the
   // faulty sprite rendering is delayed; hitboxes, movement and rewards run.
   const now=performance.now(), prior=spriteFaults.get(e);
   if(prior&&now<prior.nextTry){
    stats.skippedFaultyDraws++;fallbackSilhouette(c,e,e===player);continue;
   }
   try{
    e.draw(c);
    if(prior){spriteFaults.delete(e);stats.restoredDraws++}
   }catch(err){
    stats.isolatedDrawErrors++;
    if(e===player)stats.playerDrawErrors++;
    const failures=Math.min(8,(prior?.failures||0)+1);
    spriteFaults.set(e,{failures,nextTry:now+Math.min(4000,220*2**(failures-1))});
    // Cap journal/report work even when many different sprite families break.
    const period=Math.floor(now/10000);
    if(period!==reportPeriod){reportPeriod=period;reportedThisPeriod=0}
    if(reportedThisPeriod<errorLimitPer10s){
     reportedThisPeriod++;stats.reportedDrawErrors++;
     try{window.__AZ_VISIBILITY276?.entityError?.(err,e,e===player)}catch(_){}
    }else stats.suppressedDrawReports++;
    // Restoring a corrupt Canvas2D context must not itself throw. Native
    // ant assets are untouched; only the failed image uses a marker.
    try{c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
     c.globalCompositeOperation='source-over';c.filter='none';c.shadowBlur=0}
    catch(_){}
    fallbackSilhouette(c,e,e===player);
   }
  }
 }
 function reset(){shadows.clear();stats.maskBytes=0;stats.shadowCalls=0;
  stats.shadowHits=stats.shadowMisses=stats.shadowEvictions=stats.fallbackShadows=0;
  stats.frames=stats.entities=stats.culled=stats.reusedLists=0}
 const api={version:'8.4',draw,reset,get summary(){return {...stats,active:window.__AZ_V84_ENTITY_COMPOSITOR!==false,maskCount:shadows.size}}};
 window.__AZ_ENTITY_RENDER=api;
 return api;
})();
