'use strict';
/* ANT//ZERO 30.61 — shared expedition-native biome renderer for the colony.
   The previous hub rasterized a separate brown dirt world with nine oval
   chambers and then attempted to grade two ovals purple. The new source of
   terrain is *the same genRoom biome painter used by expedition combat*.
   Native source pixel ecology sprites, palette, fungus and clipped rock walls
   are reused; no PNG is produced, no CSS fallback or image service is used.
   Camera, locks, NPCs, equipment, storage, pathfinding remain independently
   owned by existing 3x3 modules. Texture generation is cached by topology.
 */
(()=>{
 if(window.__AZ_HIVE_NATIVE_PARITY361)return;
 const BASE=window.__AZ_HIVE_3X3_350, H1=window.__AZ_CLAUDE_H1_359;
 if(!BASE||!H1||typeof genRoom!=='function'||!window.__AZ_PIXEL_ECO340)throw Error('native hive art needs expedition genRoom and Claude ecology');
 const W=640,H=360,TAU=Math.PI*2,MAX=9;
 const byLoc=new Map(BASE.rooms.map(r=>[r.c+':'+r.r,r]));
 const sprites=window.__AZ_PIXEL_ECO340;
 const cache=new Map(),nativeBiomes=new Map(); let topologyKey='';
 const stats={version:'30.61-shared-expedition-native-biome',source:'genRoom(combat, seed) + __AZ_PIXEL_ECO340.sprite',builds:0,hits:0,evictions:0,topologyChanges:0,visibleChunks:0,
   newAssets:0,nonNativeImages:0,sourceBiomeBuilds:0,sourceBiomeHits:0,drawCalls:0,buildMs:0,worstBuildMs:0,peakCacheBytes:0,activeBytes:0,queenOverlayReplaced:true,originalHubTilesSkipped:0};
 const rng=(seed)=>{let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}};
 const px=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 function item(g,kind,x,y,size=22){
  // Every pixel of these sprites originates from the existing Claude source
  // ecology mask/three-shade renderer. Native nearest-neighbour composition.
  const im=sprites.sprite(kind,0);g.drawImage(im,Math.round(x-size/2),Math.round(y-size/2),size,size);
 }
 function root(g,r,points,w){g.lineJoin='round';g.lineCap='round';for(let l=0;l<3;l++){
   g.beginPath();g.moveTo(...points[0]);for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));
     for(let j=1;j<=n;j++){const t=j/n,dx=2*Math.sin(i*8+t*9+points.length),dy=1.5*Math.cos(i*3+t*11);g.lineTo(a[0]+(b[0]-a[0])*t+dx,a[1]+(b[1]-a[1])*t+dy)}
   }
   g.strokeStyle=['#130f18','#4e3840','#88725b'][l];g.lineWidth=[Math.min(4,w*.58),Math.min(2.5,w*.35),1][l];g.stroke();
  }
 }
 function colonyRoomProp(g,id,seed){const rnd=rng(seed^0x96f0),rock=['#26202d','#342938','#483646'];
  // Hand-authored focal groups are deliberately perimeter-weighted. They do
  // not replace geometry, obstruct entry or paint a standing podium underneath
  // the player's shadow. Pixel-ecology props are code sprites, not a new PNG.
  const prop=(t,x,y,s)=>item(g,t,x,y,s);
  const fungus=(x,y,t=0)=>{const m=t===0?'mushroom':t===1?'spore_sac':'fungal_tower';prop(m,x,y,16+t*5)};
  for(let i=0;i<(id==='queen'?4:9);i++){
   const a=i*2.39996+seed*.00014,rad=172+rnd()*41;
   const x=320+Math.cos(a)*rad,y=180+Math.sin(a)*(88+rnd()*8);
   if((x<110||x>530)||y<81||y>277)continue;
   const type=(i+seed)%6===0?'ore':i%3?'rock':'mushroom';
   prop(type,x,y,14+(i%4)*4);
  }
  // Bioluminescent colonies and fallen twigs reuse source ant-world colours.
  for(let i=0;i<(id==='queen'?4:8);i++){
   const x=115+rnd()*410,top=i%2===0;
   const y=top?75+rnd()*23:274-rnd()*14;
   fungus(x,y,i%5===0?2:0);
  }
  if(id==='queen'){
   // Architectural emphasis comes from biological root spans and brood, not
   // an alien console, glowing circle or arbitrary machine-like platform.
   // Brood roots and eggs live in the background chunk, beneath the queen.
   // Keep the original expedition floor visible instead of painting a dais.
   root(g,0,[[253,177],[267,151],[291,141],[310,145]],5);
   root(g,0,[[387,178],[373,152],[348,141],[330,145]],5);
   root(g,0,[[269,193],[289,207],[307,207]],3);
   root(g,0,[[371,193],[350,207],[333,207]],3);
   for(const [x,y] of [[258,158],[270,146],[379,157],[367,145]])prop('egg',x,y,13);
   root(g,0,[[118,118],[140,77],[183,68],[221,80]],8);
   root(g,0,[[521,133],[494,83],[452,69],[420,88]],9);
   root(g,0,[[167,284],[190,263],[215,262]],5);
   // Two brood nests read as deliberate colonies. Keep the queen's centre,
   // player approach and combat telegraphs free of small bright silhouettes.
   for(const [x,y,t] of [[157,119,'egg'],[177,132,'egg'],[148,139,'cocoon'],
                         [475,118,'egg'],[496,132,'egg'],[486,147,'cocoon']])prop(t,x,y,21);
   for(const [x,y] of [[123,222],[516,220]])prop('mushroom',x,y,19);
   // Resin offerings form one small warm cluster away from the queen's pale
   // body and the central approach. They are background art, not pickups.
   for(const [x,y,s] of [[421,238,27],[442,246,24],[459,231,21]])prop('resin_cache',x,y,s);
  }else if(id==='exit'){
   // The rising passage is painted by tunnel(); keep its mouth free of
   // decorative strokes that read as detached straight lines.
   for(const [x,y] of [[244,119],[263,139],[398,120],[378,138]])prop('rock',x,y,13);
  }else if(id==='depot'){
   root(g,0,[[127,95],[159,133],[183,172]],6);
   for(const [x,y,t] of [[157,121,'golden'],[183,135,'resin_cache'],[208,150,'resin_cache'],[441,120,'golden'],[466,136,'resin_cache'],[487,151,'resin_cache'],[169,244,'resin_cache'],[468,242,'golden']])prop(t,x,y,23);
  }else if(id==='brood'||id==='nursery'){
   for(const [x,y,t] of [[148,119,'cocoon'],[167,112,'egg'],[181,132,'egg'],[152,148,'egg'],[458,115,'cocoon'],[478,125,'egg'],[490,149,'egg'],[459,151,'egg'],[166,246,'cocoon'],[187,258,'egg'],[458,245,'cocoon'],[478,258,'egg']])prop(t,x,y,19);
  }else if(id==='research'){
   for(const [x,y,t] of [[148,112,'ore'],[171,130,'spore_sac'],[189,154,'fungal_tower'],[473,111,'ore'],[453,139,'spore_sac'],[482,161,'fungal_tower'],[170,244,'ore'],[467,246,'ore']])prop(t,x,y,23);
  }else if(id==='waste'){
   for(const [x,y,t] of [[152,117,'carcass'],[174,132,'mushroom'],[194,151,'mushroom'],[461,113,'carcass'],[481,132,'mushroom'],[492,153,'mushroom'],[149,241,'carcass'],[169,255,'mushroom'],[192,267,'mushroom'],[450,238,'carcass'],[470,252,'mushroom'],[492,265,'mushroom']])prop(t,x,y,21);
  }else if(id==='expedition'){
   root(g,0,[[137,82],[159,116],[180,161]],7);
   root(g,0,[[509,86],[479,112],[454,166]],7);
   for(const [x,y,t] of [[153,121,'cocoon'],[175,141,'rock'],[201,157,'rock'],[473,120,'cocoon'],[455,141,'rock'],[430,158,'rock'],[159,255,'rock'],[473,255,'rock']])prop(t,x,y,21);
  }else if(id==='archive'){
   for(const [x,y,t] of [[151,118,'ore'],[174,135,'cocoon'],[195,155,'mushroom'],[471,117,'ore'],[452,137,'cocoon'],[431,158,'mushroom'],[167,252,'ore'],[470,252,'cocoon']])prop(t,x,y,24);
  }
 }
 function tunnel(g,side,seed,native,surface=false){
  // S3-02: geometry option B. The first expedition's R02 floor and R04 wall
  // are the material owners; a separate smooth mud overlay is not used.
  const hor=side==='left'||side==='right';
  const length=hor?125:108,outer=side==='left'||side==='top';
  const center=hor?180:320;
  const profile=window.__AZ_TUNNEL_GEOMETRY362.profile({length,center,widths:surface?[19,27,44]:[31,34,43],seed,origin:0,orientation:hor?'horizontal':'vertical',reverse:!outer});
  for(let u=0;u<length;u++){
   const a=profile.axis(u),v=profile.sample(u),l=v.center-v.half,h=v.center+v.half,fade=Math.min(1,(length-1-u)/22);
   g.globalAlpha=fade;
   if(hor)g.drawImage(native,236+(a%120),145,1,90,a,l,1,h-l);
   else g.drawImage(native,266,130+(a%90),88,1,l,a,h-l,1);
   if(surface){g.fillStyle='rgba(145,116,77,'+(0.18*Math.pow(1-u/(length-1),1.4)).toFixed(3)+')';g.fillRect(l,a,h-l,1)}
  }
  g.globalAlpha=1;
  const wall=window.__AZ_WALL_R04;if(!wall?.renderCorridor)return;
  const poly=profile.polygon(6);
  g.save();g.beginPath();
  if(hor)g.rect(outer?0:W-90,102,90,156);
  else if(surface){g.moveTo(238,0);g.lineTo(402,0);for(let x=402;x>=238;x-=8)g.lineTo(x,48+Math.round(4*Math.sin(x*.21)));g.closePath()}
  else g.rect(238,outer?0:H-67,164,67);
  g.clip();const built=wall.renderCorridor(g,poly);g.restore();
  if(built){stats.tunnelR04=(stats.tunnelR04||0)+1;(stats.tunnelSides||(stats.tunnelSides={}))[side]=((stats.tunnelSides||{})[side]||0)+1}
 }
 function key(){return BASE.getTopology().key}
 function build(col,row){const started=performance.now(),room=byLoc.get(col+':'+row),isUnlocked=BASE.getTopology().unlocked.has(room.id),canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  // Preserve the actual combat biome's world paint instead of recolouring
  // hand-drawn schematic hub ovals after the fact.
  // Four genuinely generated expedition biomes give eight visual variants
  // with mirrored lithology. All 9 chambers reuse native pixel source art;
  // drawing the same expensive ecosystem base nine times would spike the
  // main thread during exploration for no visible benefit.
  const biome=(col+row*2)%4;
  let native=nativeBiomes.get(biome);
  if(!native){const ground=window.__AZ_RANDOM_GROUND_R02,theme=ground.themeFor('thorn_savanna',0);
   native=ground.withTheme(theme,()=>genRoom('combat',361000+biome*227).bg);nativeBiomes.set(biome,native);stats.sourceBiomeBuilds++}
  else stats.sourceBiomeHits++;
  g.fillStyle='#0b0710';g.fillRect(0,0,W,H);
  g.save();if((row+col)%2){g.translate(W,0);g.scale(-1,1)}
  g.drawImage(native,0,0,W,H,35,-24,570,360);g.restore();
  if(!isUnlocked){
   g.fillStyle='rgba(6,4,12,.87)';g.fillRect(0,0,W,H);
   // Closed chambers are barely visible through soil: do not invent portals.
   stats.builds++;stats.buildMs+=performance.now()-started;return canvas;
  }
  for(const [side,dx,dy] of [['left',-1,0],['right',1,0],['top',0,-1],['bottom',0,1]]){
   const adj=byLoc.get((col+dx)+':'+(row+dy));if(adj&&BASE.getTopology().unlocked.has(adj.id))tunnel(g,side,361000+row*413+col*71+dx*7+dy*37,native);
  }
  if(room.id==='exit')tunnel(g,'top',361900+row*413+col*71,native,true);
  colonyRoomProp(g,room.id,361000+row*413+col*71);
  stats.builds++;const ms=performance.now()-started;stats.buildMs+=ms;stats.worstBuildMs=Math.max(stats.worstBuildMs,ms);
  return canvas;
 }
 function getChunk(col,row){const t=key();if(t!==topologyKey){cache.clear();topologyKey=t;stats.topologyChanges++}
  const k=col+':'+row;let cv=cache.get(k);
  if(cv){cache.delete(k);cache.set(k,cv);stats.hits++;return cv}
  cv=build(col,row);cache.set(k,cv);if(cache.size>MAX){cache.delete(cache.keys().next().value);stats.evictions++}
  stats.activeBytes=cache.size*W*H*4;stats.peakCacheBytes=Math.max(stats.peakCacheBytes,stats.activeBytes);return cv;
 }
 // The earlier overlay contained the exact painterly mismatch the user
 // rejected (brown scanned ellipse, false stone podium, giant arch). Keep its
 // living ant animation and field ecology lighting, remove only the old art.
 HubScene.prototype._hiveH1BackdropPass=function(){};
 const queen=BASE.rooms.find(r=>r.id==='queen');
 const queenPixel=new Image();let queenPixelReady=false;
 queenPixel.onload=()=>{queenPixelReady=queenPixel.naturalWidth===80&&queenPixel.naturalHeight===64};
 queenPixel.src='assets/hive_shared/queen_frail_priestess_pf80.png';
 const oldLight=HubScene.prototype._hiveH1LightPass;
 HubScene.prototype._hiveH1LightPass=function(c,h,cx,cy){
   // Light and silhouette both source-owned. Draw before player/companions.
   const t=h.t||0;
   const visible=(r)=>r.x+250>=cx&&r.x-250<=cx+640&&r.y+150>=cy&&r.y-150<=cy+360;
   c.save();c.globalCompositeOperation='lighter';
   for(const r of [queen,BASE.rooms.find(x=>x.id==='exit')])if(visible(r)){
      const lamp=glow(48,r.id==='queen'?'rgba(151,119,201,.42)':'rgba(125,197,174,.42)');
      c.globalAlpha=.10+.04*Math.sin(t*2);
      for(const x of [-185,185])c.drawImage(lamp,Math.round(r.x+x-48),Math.round(r.y+5-48));
   }
   c.restore();
   if(visible(queen)){
     // PixelForge queen uses the shared game-scale contract. Preserve the
     // Claude broodmother as a loading/error fallback. Twelve runtime steps
     // shift one pixel; the imported asset has one authored pose.
     const step=Math.floor(t*6)%12,pose=step%4;
     const ox=step>=8?1:0,oy=step>=4&&step<8?1:0;
     Spr.shadow(c,queen.x+3+ox,queen.y+40+oy,22,5,.24);
     if(queenPixelReady){c.imageSmoothingEnabled=false;c.drawImage(queenPixel,queen.x-40+ox,queen.y-32+oy);}
     else{const ant=Spr.ant('broodmother',0,pose,false,true);Spr.draw(c,ant,queen.x+10+ox,queen.y+29+oy,1.12,1.08)}
     stats.nativeQueenFrames=(stats.nativeQueenFrames||0)+1;
     stats.nativeQueenSource=queenPixelReady?'PixelForge:queen_frail_priestess_pf80:12-runtime-steps':'Spr.ant(broodmother):4-source-poses/12-runtime-steps';
   }
 };

 window.__AZ_HIVE_NATIVE_PARITY361=Object.freeze({stats,getChunk,audit:()=>({version:stats.version,sourcePainter:'genRoom(combat)',pixelArtAuthority:'__AZ_PIXEL_ECO340.sprite',queenPixelAuthority:stats.nativeQueenSource||'Spr.ant(broodmother)',queenFrameCount:12,queenSourcePoseCount:queenPixelReady?1:4,newPng:queenPixelReady?1:0,topology:key(),cacheSize:cache.size,maxCached:MAX,cacheBytes:stats.activeBytes,sourceBiomeCount:nativeBiomes.size,visualGate:'MANUAL_REVIEW_REQUIRED',performance:{avgBuildMs:stats.builds?stats.buildMs/stats.builds:0,worstBuildMs:stats.worstBuildMs}})});
 document.documentElement.dataset.azHiveVisual='30.61-expedition-native';
 if(window.AZ)window.AZ.version='30.61-expedition-native-colony';
})();
