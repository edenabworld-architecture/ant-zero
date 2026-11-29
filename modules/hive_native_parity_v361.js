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
   root(g,0,[[118,118],[140,77],[183,68],[221,80]],8);
   root(g,0,[[521,133],[494,83],[452,69],[420,88]],9);
   root(g,0,[[167,284],[190,263],[215,262]],5);
   // Two brood nests read as deliberate colonies. Keep the queen's centre,
   // player approach and combat telegraphs free of small bright silhouettes.
   for(const [x,y,t] of [[157,119,'egg'],[177,132,'egg'],[148,139,'cocoon'],
                         [475,118,'egg'],[496,132,'egg'],[486,147,'cocoon']])prop(t,x,y,21);
   for(const [x,y] of [[123,222],[516,220]])prop('mushroom',x,y,19);
  }else if(id==='exit'){
   // A genuine descending excavated passage, connected to the top soil and
   // broken by roots: no round portal disk / concentric painted glow.
   for(let y=94;y<247;y++){
    const t=(y-94)/153,half=Math.round(13+48*Math.min(1,t*2.1)+5*Math.sin(y*.074)),xx=320+Math.round(Math.sin(y*.052)*3);
    px(g,xx-half-6,y,half*2+12,1,y%7===0?'#342935':'#211924');
    px(g,xx-half,y,2*half,1,y<156?'#080b14':y<210?'#10101b':'#1b1720');
    px(g,xx-half-5,y,4,1,y%11<3?'#8e7765':'#554456');
    px(g,xx+half+1,y,4,1,y%11<3?'#86715b':'#4d404d');
    if(y%16===0&&y>155){px(g,xx-half+7,y,half*2-14,1,'#37303d');px(g,xx-half+11,y,half*2-22,1,'#796856')}
   }
   root(g,0,[[224,83],[252,112],[266,172],[262,247]],9);
   root(g,0,[[419,75],[395,106],[384,169],[390,254]],8);
   for(let i=0;i<18;i++){
    const x=243+Math.round(rnd()*154),y=237+Math.round(rnd()*24);
    if(Math.abs(x-320)<49&&y<246)continue;
    prop(i%5?'rock':'mushroom',x,y,11+i%3*5);
   }
  }else if(id==='depot'){
   root(g,0,[[127,95],[159,133],[183,172]],6);
   for(let i=0;i<13;i++)prop(i%3===0?'golden':'resin_cache',176+(i%5)*72,113+Math.floor(i/5)*61,21+i%3*5);
  }else if(id==='brood'||id==='nursery'){
   for(let i=0;i<28;i++){const x=146+(i%9)*41+(Math.floor(i/9)%2)*8,y=110+Math.floor(i/9)*74;prop(i%4?'egg':'cocoon',x,y,16+i%3*6)}
  }else if(id==='research'){
   for(let i=0;i<13;i++){const x=148+i%7*53,y=112+(i/7|0)*125;prop(i%3===0?'ore':i%2?'spore_sac':'fungal_tower',x,y,21+i%4*5)}
  }else if(id==='waste'){
   for(let i=0;i<21;i++){const x=159+i%7*46,y=112+(i/7|0)*76;prop(i%3?'mushroom':'carcass',x,y,19+(i%3)*5)}
  }else if(id==='expedition'){
   root(g,0,[[137,82],[159,116],[180,161]],7);
   root(g,0,[[509,86],[479,112],[454,166]],7);
   for(let i=0;i<14;i++){const x=156+(i%7)*50,y=125+(i/7|0)*125;prop(i%4===0?'cocoon':'rock',x,y,18+i%4*3)}
  }else if(id==='archive'){
   for(let i=0;i<12;i++){const x=157+i%6*65,y=119+(i/6|0)*130;prop(i%3===0?'ore':i%2?'cocoon':'mushroom',x,y,24)}
  }
 }
 function tunnel(g,side,seed,native){
  // Excavated earth joins the chamber with a flared mouth. Its perimeter is
  // a thin exposed-soil cut, never a rectangular border around a second map.
  const rnd=rng(seed^0x5aeee),hor=side==='left'||side==='right';
  const length=hor?125:108,outer=side==='left'||side==='top';
  const axis=u=>outer?u:(length-1-u);
  const center=hor?180:320;
  const half=u=>Math.round(29+15*Math.pow(u/(length-1),2)+2*Math.sin(u*.12));
  const lo=u=>center-half(u)-Math.round(2*Math.sin(u*.19));
  const hi=u=>center+half(u)+Math.round(2*Math.sin(u*.14+1));
  // Soil strata stay outside the walkable hollow and broaden into the wall.
  for(let u=0;u<length;u++){
   const a=axis(u),l=lo(u),h=hi(u),rim=4+(u%17<5?1:0);
   if(hor){
    px(g,a,l-rim,1,rim,'#4c3b36');px(g,a,l-2,1,2,'#826953');
    px(g,a,h+1,1,rim,'#342a2e');px(g,a,h+1,1,1,'#675348');
   }else{
    px(g,l-rim,a,rim,1,'#4c3b36');px(g,l-2,a,2,1,'#826953');
    px(g,h+1,a,rim,1,'#342a2e');px(g,h+1,a,1,1,'#675348');
   }
  }
  g.save();g.beginPath();
  for(let u=0;u<length;u++){const a=axis(u);if(u===0)g.moveTo(...(hor?[a,lo(u)]:[lo(u),a]));else g.lineTo(...(hor?[a,lo(u)]:[lo(u),a]))}
  for(let u=length-1;u>=0;u--){const a=axis(u);g.lineTo(...(hor?[a,hi(u)]:[hi(u),a]))}
  g.closePath();g.clip();
  if(hor)g.drawImage(native,238,148,160,96,0,126,640,108);
  else g.drawImage(native,234,137,172,107,273,0,94,360);
  // A few compacted-earth grains distinguish a dug ant passage from a map rim.
  for(let i=0;i<45;i++){
   const u=Math.floor(rnd()*length),a=axis(u),cross=center+(rnd()-.5)*half(u)*1.45;
   if(hor)px(g,a,cross,1+i%3,1,i%6?'#493832':'#79604b');
   else px(g,cross,a,1,1+i%3,i%6?'#493832':'#79604b');
  }
  g.restore();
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
 queenPixel.src='assets/hive_shared/queen_brood_pf80.png';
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
     Spr.shadow(c,queen.x+9+ox,queen.y+50+oy,34,7,.32);
     if(queenPixelReady){c.imageSmoothingEnabled=false;c.drawImage(queenPixel,queen.x-40+ox,queen.y-32+oy);}
     else{const ant=Spr.ant('broodmother',0,pose,false,true);Spr.draw(c,ant,queen.x+10+ox,queen.y+29+oy,1.12,1.08)}
     stats.nativeQueenFrames=(stats.nativeQueenFrames||0)+1;
     stats.nativeQueenSource=queenPixelReady?'PixelForge:queen_brood_pf80:12-runtime-steps':'Spr.ant(broodmother):4-source-poses/12-runtime-steps';
   }
 };

 window.__AZ_HIVE_NATIVE_PARITY361=Object.freeze({stats,getChunk,audit:()=>({version:stats.version,sourcePainter:'genRoom(combat)',pixelArtAuthority:'__AZ_PIXEL_ECO340.sprite',queenPixelAuthority:stats.nativeQueenSource||'Spr.ant(broodmother)',queenFrameCount:12,queenSourcePoseCount:queenPixelReady?1:4,newPng:queenPixelReady?1:0,topology:key(),cacheSize:cache.size,maxCached:MAX,cacheBytes:stats.activeBytes,sourceBiomeCount:nativeBiomes.size,visualGate:'MANUAL_REVIEW_REQUIRED',performance:{avgBuildMs:stats.builds?stats.buildMs/stats.builds:0,worstBuildMs:stats.worstBuildMs}})});
 document.documentElement.dataset.azHiveVisual='30.61-expedition-native';
 if(window.AZ)window.AZ.version='30.61-expedition-native-colony';
})();
