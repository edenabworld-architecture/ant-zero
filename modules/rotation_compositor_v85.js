'use strict';
/* ANT//ZERO v8.5 — reference-faithful directional sprite compositor.
 * Every source PNG alpha bound was inspected OFFLINE, never during gameplay.
 * A rotated source image is cropped conservatively using transformed alpha
 * bounds, replacing the old per-pose getImageData pixel readback/scan.
 * All original pixels, pivots, pose phases and active hitboxes are untouched.
 * Console A/B: __AZ_ROTATE85.setEnabled(false); (resets only sprite cache)
 */
const AZRotate85=(()=>{
 const SOURCE_BOUNDS=Object.freeze({"army_queen|0|0":[16,31,99,88],"army_queen|0|1":[16,31,99,88],"army_queen|1|0":[16,30,99,88],"army_queen|1|1":[16,30,99,88],"army_queen|2|0":[16,31,99,88],"army_queen|2|1":[16,31,99,88],"army_queen|3|0":[16,30,99,88],"army_queen|3|1":[16,30,99,88],"army_soldier|0|0":[16,18,56,47],"army_soldier|0|1":[16,18,56,47],"army_soldier|1|0":[16,18,56,47],"army_soldier|1|1":[16,18,56,47],"army_soldier|2|0":[16,18,56,47],"army_soldier|2|1":[16,18,56,47],"army_soldier|3|0":[16,18,56,47],"army_soldier|3|1":[16,18,56,47],"c_guard|0|0":[11,13,34,30],"c_guard|0|1":[11,13,34,30],"c_guard|1|0":[11,13,34,30],"c_guard|1|1":[11,13,34,30],"c_guard|2|0":[11,13,34,30],"c_guard|2|1":[11,13,34,30],"c_guard|3|0":[11,13,34,30],"c_guard|3|1":[11,13,34,30],"c_medic|0|0":[11,13,32,30],"c_medic|0|1":[11,13,32,30],"c_medic|1|0":[11,13,32,30],"c_medic|1|1":[11,13,32,30],"c_medic|2|0":[11,13,32,30],"c_medic|2|1":[11,13,32,30],"c_medic|3|0":[11,13,32,30],"c_medic|3|1":[11,13,32,30],"c_ranged|0|0":[10,13,32,30],"c_ranged|0|1":[10,13,32,30],"c_ranged|1|0":[10,13,32,30],"c_ranged|1|1":[10,13,32,30],"c_ranged|2|0":[10,13,32,30],"c_ranged|2|1":[10,13,32,30],"c_ranged|3|0":[10,13,32,30],"c_ranged|3|1":[10,13,32,30],"c_scout|0|0":[11,13,30,28],"c_scout|0|1":[11,13,30,28],"c_scout|1|0":[11,13,30,28],"c_scout|1|1":[11,13,30,28],"c_scout|2|0":[11,13,30,28],"c_scout|2|1":[11,13,30,28],"c_scout|3|0":[11,13,30,28],"c_scout|3|1":[11,13,30,28],"centurion|0|0":[18,21,62,56],"centurion|0|1":[18,21,62,56],"centurion|1|0":[18,21,62,56],"centurion|1|1":[18,21,62,56],"centurion|2|0":[18,21,62,56],"centurion|2|1":[18,21,62,56],"centurion|3|0":[18,21,62,56],"centurion|3|1":[18,21,62,56],"elite|0|0":[19,22,69,57],"elite|0|1":[19,22,69,57],"elite|1|0":[19,22,69,57],"elite|1|1":[19,22,69,57],"elite|2|0":[19,22,69,57],"elite|2|1":[19,22,69,57],"elite|3|0":[19,22,69,57],"elite|3|1":[19,22,69,57],"fire_queen|0|0":[16,31,99,88],"fire_queen|0|1":[16,31,99,88],"fire_queen|1|0":[16,30,99,88],"fire_queen|1|1":[16,30,99,88],"fire_queen|2|0":[16,31,99,88],"fire_queen|2|1":[16,31,99,88],"fire_queen|3|0":[16,30,99,88],"fire_queen|3|1":[16,30,99,88],"fire_soldier|0|0":[16,18,51,47],"fire_soldier|0|1":[16,18,51,47],"fire_soldier|1|0":[16,18,51,47],"fire_soldier|1|1":[16,18,51,47],"fire_soldier|2|0":[16,18,51,47],"fire_soldier|2|1":[16,18,51,47],"fire_soldier|3|0":[16,18,51,47],"fire_soldier|3|1":[16,18,51,47],"jaw_queen|0|0":[16,31,99,88],"jaw_queen|0|1":[16,31,99,88],"jaw_queen|1|0":[16,30,99,88],"jaw_queen|1|1":[16,30,99,88],"jaw_queen|2|0":[16,31,99,88],"jaw_queen|2|1":[16,31,99,88],"jaw_queen|3|0":[16,30,99,88],"jaw_queen|3|1":[16,30,99,88],"jaw_soldier|0|0":[16,18,56,47],"jaw_soldier|0|1":[16,18,56,47],"jaw_soldier|1|0":[16,18,56,47],"jaw_soldier|1|1":[16,18,56,47],"jaw_soldier|2|0":[16,18,56,47],"jaw_soldier|2|1":[16,18,56,47],"jaw_soldier|3|0":[16,18,56,47],"jaw_soldier|3|1":[16,18,56,47],"leaf_queen|0|0":[16,31,96,88],"leaf_queen|0|1":[16,31,96,88],"leaf_queen|1|0":[16,30,96,88],"leaf_queen|1|1":[16,30,96,88],"leaf_queen|2|0":[16,31,96,88],"leaf_queen|2|1":[16,31,96,88],"leaf_queen|3|0":[16,30,96,88],"leaf_queen|3|1":[16,30,96,88],"leaf_soldier|0|0":[16,18,51,47],"leaf_soldier|0|1":[16,18,51,47],"leaf_soldier|1|0":[16,18,51,47],"leaf_soldier|1|1":[16,18,51,47],"leaf_soldier|2|0":[16,18,51,47],"leaf_soldier|2|1":[16,18,51,47],"leaf_soldier|3|0":[16,18,51,47],"leaf_soldier|3|1":[16,18,51,47],"npc_archive|0|0":[15,18,50,45],"npc_archive|0|1":[15,18,50,45],"npc_archive|1|0":[15,18,50,45],"npc_archive|1|1":[15,18,50,45],"npc_archive|2|0":[15,18,50,45],"npc_archive|2|1":[15,18,50,45],"npc_archive|3|0":[15,18,50,45],"npc_archive|3|1":[15,18,50,45],"npc_forge|0|0":[16,19,53,48],"npc_forge|0|1":[16,19,53,48],"npc_forge|1|0":[16,19,53,48],"npc_forge|1|1":[16,19,53,48],"npc_forge|2|0":[16,19,53,48],"npc_forge|2|1":[16,19,53,48],"npc_forge|3|0":[16,19,53,48],"npc_forge|3|1":[16,19,53,48],"npc_medic|0|0":[14,17,46,42],"npc_medic|0|1":[14,17,46,42],"npc_medic|1|0":[14,17,46,42],"npc_medic|1|1":[14,17,46,42],"npc_medic|2|0":[14,17,46,42],"npc_medic|2|1":[14,17,46,42],"npc_medic|3|0":[14,17,46,42],"npc_medic|3|1":[14,17,46,42],"npc_merchant|0|0":[15,18,50,45],"npc_merchant|0|1":[15,18,50,45],"npc_merchant|1|0":[15,18,50,45],"npc_merchant|1|1":[15,18,50,45],"npc_merchant|2|0":[15,18,50,45],"npc_merchant|2|1":[15,18,50,45],"npc_merchant|3|0":[15,18,50,45],"npc_merchant|3|1":[15,18,50,45],"npc_nurse|0|0":[14,17,46,42],"npc_nurse|0|1":[14,17,46,42],"npc_nurse|1|0":[14,17,46,42],"npc_nurse|1|1":[14,17,46,42],"npc_nurse|2|0":[14,17,46,42],"npc_nurse|2|1":[14,17,46,42],"npc_nurse|3|0":[14,17,46,42],"npc_nurse|3|1":[14,17,46,42],"npc_research|0|0":[14,17,46,42],"npc_research|0|1":[14,17,46,42],"npc_research|1|0":[14,17,46,42],"npc_research|1|1":[14,17,46,42],"npc_research|2|0":[14,17,46,42],"npc_research|2|1":[14,17,46,42],"npc_research|3|0":[14,17,46,42],"npc_research|3|1":[14,17,46,42],"player|0|0":[16,19,53,48],"player|0|1":[16,19,53,48],"player|1|0":[16,19,53,48],"player|1|1":[16,19,53,48],"player|2|0":[16,19,53,48],"player|2|1":[16,19,53,48],"player|3|0":[16,19,53,48],"player|3|1":[16,19,53,48],"player_acid|0|0":[14,19,54,50],"player_acid|0|1":[14,19,54,50],"player_acid|1|0":[14,19,54,50],"player_acid|1|1":[14,19,54,50],"player_acid|2|0":[14,19,54,50],"player_acid|2|1":[14,19,54,50],"player_acid|3|0":[14,19,54,50],"player_acid|3|1":[14,19,54,50],"player_shell|0|0":[17,20,57,51],"player_shell|0|1":[17,20,57,51],"player_shell|1|0":[17,20,57,51],"player_shell|1|1":[17,20,57,51],"player_shell|2|0":[17,20,57,51],"player_shell|2|1":[17,20,57,51],"player_shell|3|0":[17,20,57,51],"player_shell|3|1":[17,20,57,51],"player_war|0|0":[17,20,62,51],"player_war|0|1":[17,20,62,51],"player_war|1|0":[17,20,62,51],"player_war|1|1":[17,20,62,51],"player_war|2|0":[17,20,62,51],"player_war|2|1":[17,20,62,51],"player_war|3|0":[17,20,62,51],"player_war|3|1":[17,20,62,51],"queen|0|0":[17,33,106,98],"queen|0|1":[17,33,106,98],"queen|1|0":[17,34,106,97],"queen|1|1":[17,34,106,97],"queen|2|0":[17,34,106,97],"queen|2|1":[17,34,106,97],"queen|3|0":[17,34,106,97],"queen|3|1":[17,34,106,97],"queen_ancient|0|0":[19,36,122,109],"queen_ancient|0|1":[19,36,122,109],"queen_ancient|1|0":[19,36,122,109],"queen_ancient|1|1":[19,36,122,109],"queen_ancient|2|0":[19,36,122,109],"queen_ancient|2|1":[19,36,122,109],"queen_ancient|3|0":[19,36,122,109],"queen_ancient|3|1":[19,36,122,109],"queen_flood|0|0":[18,35,110,101],"queen_flood|0|1":[18,35,110,101],"queen_flood|1|0":[18,35,110,100],"queen_flood|1|1":[18,35,110,100],"queen_flood|2|0":[18,34,110,100],"queen_flood|2|1":[18,34,110,100],"queen_flood|3|0":[18,35,110,100],"queen_flood|3|1":[18,35,110,100],"queen_fungal|0|0":[18,35,113,103],"queen_fungal|0|1":[18,35,113,103],"queen_fungal|1|0":[18,35,113,104],"queen_fungal|1|1":[18,35,113,104],"queen_fungal|2|0":[18,36,113,103],"queen_fungal|2|1":[18,36,113,103],"queen_fungal|3|0":[18,35,113,104],"queen_fungal|3|1":[18,35,113,104],"queen_origin|0|0":[18,35,110,101],"queen_origin|0|1":[18,35,110,101],"queen_origin|1|0":[18,35,110,100],"queen_origin|1|1":[18,35,110,100],"queen_origin|2|0":[18,34,110,100],"queen_origin|2|1":[18,34,110,100],"queen_origin|3|0":[18,35,110,100],"queen_origin|3|1":[18,35,110,100],"queen_war|0|0":[18,35,113,101],"queen_war|0|1":[18,35,113,101],"queen_war|1|0":[18,35,113,100],"queen_war|1|1":[18,35,113,100],"queen_war|2|0":[18,34,113,100],"queen_war|2|1":[18,34,113,100],"queen_war|3|0":[18,35,113,100],"queen_war|3|1":[18,35,113,100],"soldier|0|0":[15,18,52,44],"soldier|0|1":[15,18,52,44],"soldier|1|0":[15,17,52,43],"soldier|1|1":[15,17,52,43],"soldier|2|0":[15,17,52,43],"soldier|2|1":[15,17,52,43],"soldier|3|0":[15,17,52,43],"soldier|3|1":[15,17,52,43],"spitter|0|0":[12,17,44,40],"spitter|0|1":[12,17,44,40],"spitter|1|0":[12,17,44,40],"spitter|1|1":[12,17,44,40],"spitter|2|0":[12,17,44,40],"spitter|2|1":[12,17,44,40],"spitter|3|0":[12,17,44,40],"spitter|3|1":[12,17,44,40],"weave_queen|0|0":[16,31,96,88],"weave_queen|0|1":[16,31,96,88],"weave_queen|1|0":[16,30,96,88],"weave_queen|1|1":[16,30,96,88],"weave_queen|2|0":[16,31,96,88],"weave_queen|2|1":[16,31,96,88],"weave_queen|3|0":[16,30,96,88],"weave_queen|3|1":[16,30,96,88],"weave_soldier|0|0":[16,18,51,47],"weave_soldier|0|1":[16,18,51,47],"weave_soldier|1|0":[16,18,51,47],"weave_soldier|1|1":[16,18,51,47],"weave_soldier|2|0":[16,18,51,47],"weave_soldier|2|1":[16,18,51,47],"weave_soldier|3|0":[16,18,51,47],"weave_soldier|3|1":[16,18,51,47],"worker|0|0":[12,15,38,34],"worker|0|1":[12,15,38,34],"worker|1|0":[12,15,38,34],"worker|1|1":[12,15,38,34],"worker|2|0":[12,15,38,34],"worker|2|1":[12,15,38,34],"worker|3|0":[12,15,38,34],"worker|3|1":[12,15,38,34],"bomber|0|0":[2,11,57,50],"bomber|0|1":[2,11,57,50],"bomber|1|0":[2,11,57,50],"bomber|1|1":[2,11,57,50],"bomber|2|0":[2,11,57,50],"bomber|2|1":[2,11,57,50],"bomber|3|0":[2,11,57,50],"bomber|3|1":[2,11,57,50],"beetle|0|0":[3,12,72,61],"beetle|0|1":[3,12,72,61],"beetle|1|0":[3,12,72,61],"beetle|1|1":[3,12,72,61],"beetle|2|0":[3,12,72,61],"beetle|2|1":[3,12,72,61],"beetle|3|0":[3,12,72,61],"beetle|3|1":[3,12,72,61],"brooder|0|0":[3,12,67,59],"brooder|0|1":[3,12,67,59],"brooder|1|0":[3,12,67,59],"brooder|1|1":[3,12,67,59],"brooder|2|0":[3,12,67,58],"brooder|2|1":[3,12,67,58],"brooder|3|0":[3,12,67,58],"brooder|3|1":[3,12,67,58],"broodmother|0|0":[0,19,112,98],"broodmother|0|1":[0,19,112,98],"broodmother|1|0":[0,19,112,98],"broodmother|1|1":[0,19,112,98],"broodmother|2|0":[0,19,112,98],"broodmother|2|1":[0,19,112,98],"broodmother|3|0":[0,19,112,97],"broodmother|3|1":[0,19,112,97],"guardian|0|0":[2,19,116,98],"guardian|0|1":[2,19,116,98],"guardian|1|0":[2,19,116,98],"guardian|1|1":[2,19,116,98],"guardian|2|0":[2,19,116,98],"guardian|2|1":[2,19,116,98],"guardian|3|0":[2,19,116,97],"guardian|3|1":[2,19,116,97],"spider|0|0":[3,9,67,65],"spider|0|1":[3,9,68,65],"spider|1|0":[3,9,67,65],"spider|1|1":[3,9,68,65],"spider|2|0":[3,10,67,66],"spider|2|1":[3,10,68,66],"spider|3|0":[3,9,67,66],"spider|3|1":[3,9,68,66]});
 const metrics={version:'8.5',sources:Object.keys(SOURCE_BOUNDS).length,rotations:0,
   missing:0,createdPixels:0,originalAreaPixels:0,estimatedReadbackPixelsAvoided:0,
   cropAreaPixelsSaved:0,retainedPixelSafetyMargin:4,enabled:true};
 let enabled=true;
 const compose=(img,key,dir,mode)=>{
  if(!enabled||window.__AZ_V85_FAST_ROTATION===false)return null;
  const bounds=SOURCE_BOUNDS[key];if(!bounds){metrics.missing++;return null}
  if(!img?.naturalWidth||!img?.naturalHeight)return null;
  const width=img.naturalWidth,height=img.naturalHeight;
  const full=mode==='special'?Math.ceil(Math.hypot(width,height))+8:
     Math.ceil(Math.max(width,height)*Math.SQRT2)+4;
  const half=full/2,rad=(dir&15)*TAU/16,co=Math.cos(rad),si=Math.sin(rad);
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const sx of [bounds[0],bounds[2]])for(const sy of [bounds[1],bounds[3]]){
   const x=sx-width/2,y=sy-height/2;
   const rx=x*co-y*si,ry=x*si+y*co;
   if(rx<minX)minX=rx;if(rx>maxX)maxX=rx;
   if(ry<minY)minY=ry;if(ry>maxY)maxY=ry;
  }
  // Four source-independent transparent pixels guard pixel-centre, rotation
  // antialiasing and integer half-grid rounding without changing the art.
  const margin=4;
  const x0=Math.max(0,Math.floor(minX+half)-margin),y0=Math.max(0,Math.floor(minY+half)-margin);
  const x1=Math.min(full,Math.ceil(maxX+half)+margin),y1=Math.min(full,Math.ceil(maxY+half)+margin);
  if(x1<=x0||y1<=y0){metrics.missing++;return null}
  // Paint into the SAME full-size coordinate grid as the legacy renderer.
  // Cropping a precalculated larger transparent margin preserves every pixel
  // even on browsers whose rotated sampling depends on canvas origin.
  const fullCanvas=mkCanvas(full,full),g=fullCanvas.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=false;g.translate(half,half);g.rotate(rad);
  g.drawImage(img,-width/2,-height/2);
  const out=mkCanvas(x1-x0,y1-y0);
  out.getContext('2d').drawImage(fullCanvas,x0,y0,x1-x0,y1-y0,0,0,x1-x0,y1-y0);
  const area=out.width*out.height,original=full*full;
  metrics.rotations++;metrics.createdPixels+=area;metrics.originalAreaPixels+=original;
  metrics.estimatedReadbackPixelsAvoided+=original;
  metrics.cropAreaPixelsSaved+=Math.max(0,original-area);
  return{c:out,ox:half-x0,oy:half-y0};
 };
 function setEnabled(value){enabled=!!value;metrics.enabled=enabled;
  // A/B tests must not silently keep previously prepared rotated sprites.
  Spr.cache.clear();return enabled}
 const api={version:'8.5',compose,setEnabled,metrics,
  get summary(){return {...metrics,active:enabled&&window.__AZ_V85_FAST_ROTATION!==false}}};
 window.__AZ_ROTATE85=api;return api;
})();

/* Remove the discarded PROCEDURAL render from native PNG sprite cache MISS.
 * All hitboxes/AI/pose keys stay with the original caller; F10 reset fully
 * clears the cache and returns to the legacy procedural rendering path.
 */
const AZSpriteFast85=(()=>{
 const stats={version:'8.5',directMisses:0,directHits:0,trimmed:0};
 function take(key){
  const cache=Spr.cache,perf=window.__AZ_CACHE?.statistics;
  let s=cache.get(key);
  if(s){stats.directHits++;if(perf)perf.hits++;cache.delete(key);cache.set(key,s);return s}
  s={c:null,ox:0,oy:0};cache.set(key,s);
  if(perf){perf.misses++;perf.maxSprites=Math.max(perf.maxSprites,cache.size)}
  stats.directMisses++;
  const cap=window.__AZ_CACHE?.limitSprites?.()||850;
  while(cache.size>cap){const [k,old]=cache.entries().next().value;
   cache.delete(k);if(old?.c)Spr.flashCache.delete(old.c);
   stats.trimmed++;if(perf)perf.evictions++}
  return s;
 }
 const api={take,get summary(){return{...stats,enabled:window.__AZ_V85_SKIP_PROCEDURAL!==false}}};
 window.__AZ_SPRITE_FAST85=api;return api;
})();
