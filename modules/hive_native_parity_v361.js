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
 function colonyRoomProp(g,id,seed){const rnd=rng(seed^0x96f0);
  // Hand-authored focal groups are deliberately perimeter-weighted. They do
  // not replace geometry, obstruct entry or paint a standing podium underneath
  // the player's shadow. Pixel-ecology props are code sprites, not a new PNG.
  const prop=(t,x,y,s)=>item(g,t,x,y,s);
  const fungus=(x,y,t=0)=>{const m=t===0?'mushroom':t===1?'spore_sac':'fungal_tower';prop(m,x,y,16+t*5)};
  const lamp=(x,y,color)=>{if(typeof glow!=='function')return;const im=glow(52,color);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.34;g.drawImage(im,Math.round(x-52),Math.round(y-52));g.restore()};
  const lineProps=(kind,points,size=21)=>points.forEach(([x,y],i)=>prop(Array.isArray(kind)?kind[i%kind.length]:kind,x,y,size+(i%3)*3));
  for(let i=0;i<9;i++){
   const a=i*2.39996+seed*.00014,rad=172+rnd()*41;
   const x=320+Math.cos(a)*rad,y=180+Math.sin(a)*(88+rnd()*8);
   if((x<110||x>530)||y<81||y>277)continue;
   const type=(i+seed)%6===0?'ore':i%3?'rock':'mushroom';
   prop(type,x,y,14+(i%4)*4);
  }
  // Bioluminescent colonies and fallen twigs reuse source ant-world colours.
  for(let i=0;i<8;i++){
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
   for(let k=0;k<10;k++){
    const x=210+(k%5)*52+Math.round(rnd()*5),y=k<5?258+Math.round(rnd()*10):107+Math.round(rnd()*9);
    prop(k%5===0?'cocoon':'egg',x,y,18+(k%3)*4);
   }
   for(const [x,y] of [[159,207],[476,200],[191,127],[453,120]])prop('mushroom',x,y,21);
  }else if(id==='exit'){
   // A genuine descending excavated passage, connected to the top soil and
   // broken by roots: no round portal disk / concentric painted glow.
   for(let y=94;y<247;y++){
    const t=(y-94)/153,half=Math.round(13+48*Math.min(1,t*2.1)+5*Math.sin(y*.074)),xx=320+Math.round(Math.sin(y*.052)*3);
    px(g,xx-half-6,y,half*2+12,1,y%7===0?'#342935':'#211924');
    px(g,xx-half,y,2*half,1,y<156?'#080b14':y<210?'#10101b':'#1b1720');
    px(g,xx-half-5,y,4,1,y%11<3?'#8e7765':'#554456');
    px(g,xx+half+1,y,4,1,y%11<3?'#86715b':'#4d404d');
    if(y%16===0&&y>155){
     const shelf=10+((y/16|0)%4)*4;
     px(g,xx-half+7,y,shelf,1,'#37303d');px(g,xx-half+10,y,Math.max(4,shelf-5),1,'#796856');
     px(g,xx+half-7-shelf,y,shelf,1,'#37303d');px(g,xx+half-5-shelf,y,Math.max(4,shelf-5),1,'#796856');
    }
   }
   root(g,0,[[224,83],[252,112],[266,172],[262,247]],9);
   root(g,0,[[419,75],[395,106],[384,169],[390,254]],8);
   for(let i=0;i<18;i++){
    const x=243+Math.round(rnd()*154),y=237+Math.round(rnd()*24);
    if(Math.abs(x-320)<49&&y<246)continue;
    prop(i%5?'rock':'mushroom',x,y,11+i%3*5);
   }
  }else if(id==='depot'){
   // Ordered resin vaults: three root-braced storage bays, a clear carrying
   // lane and two amber guide lamps. This replaces the former loose grid.
   root(g,0,[[118,82],[145,112],[160,164]],7);root(g,0,[[522,82],[494,112],[479,164]],7);
   for(const cx of [190,320,450]){
    root(g,0,[[cx-43,91],[cx-31,118],[cx-35,151]],5);root(g,0,[[cx+43,91],[cx+31,118],[cx+35,151]],5);
    lineProps(['resin_cache','golden'],[[cx-22,119],[cx+18,115],[cx-5,145]],22);
   }
   lineProps(['resin_cache','golden'],[[176,245],[221,258],[419,258],[464,245]],20);lamp(205,119,'rgba(236,174,73,.42)');lamp(435,119,'rgba(236,174,73,.42)');
  }else if(id==='brood'){
   // Soldier brood is held in four guarded wall pockets. The centre remains
   // a readable muster lane instead of an egg carpet.
   for(const [cx,cy] of [[176,119],[464,119],[176,244],[464,244]]){
    root(g,0,[[cx-48,cy-24],[cx-31,cy-42],[cx,cy-47],[cx+31,cy-42],[cx+48,cy-24]],5);
    lineProps(['cocoon','egg'],[[cx-26,cy],[cx,cy-8],[cx+26,cy]],22);
   }
   lineProps('rock',[[278,119],[362,119],[278,244],[362,244]],16);lamp(176,181,'rgba(126,190,138,.34)');lamp(464,181,'rgba(126,190,138,.34)');
  }else if(id==='nursery'){
   // Nursery cradles form two silk crescents around the central care path.
   root(g,0,[[126,103],[165,82],[222,95]],6);root(g,0,[[514,103],[475,82],[418,95]],6);
   const left=[],right=[];for(let i=0;i<10;i++){const a=-1.18+i*.265;left.push([214+Math.cos(a)*78,181+Math.sin(a)*92]);right.push([426-Math.cos(a)*78,181+Math.sin(a)*92])}
   lineProps(['egg','egg','cocoon'],left,17);lineProps(['egg','egg','cocoon'],right,17);
   lineProps('mushroom',[[147,151],[493,151],[155,226],[485,226]],18);lamp(220,181,'rgba(214,181,151,.30)');lamp(420,181,'rgba(214,181,151,.30)');
  }else if(id==='research'){
   // Mirrored specimen benches: ore/DNA samples on root shelves, fungal
   // cultures at the rear, one luminous specimen as the visual focus.
   root(g,0,[[118,88],[154,118],[158,251]],7);root(g,0,[[522,88],[486,118],[482,251]],7);
   for(const y of [113,181,249]){
    root(g,0,[[165,y],[217,y-9],[263,y]],4);root(g,0,[[475,y],[423,y-9],[377,y]],4);
    lineProps(['ore','spore_sac'],[[190,y-13],[237,y-10],[450,y-13],[403,y-10]],20);
   }
   lineProps(['fungal_tower','mushroom'],[[287,102],[353,102],[287,257],[353,257]],22);prop('spore_sac',320,181,31);lamp(320,181,'rgba(101,206,190,.48)');
  }else if(id==='waste'){
   // Decomposition trench at the rear, fungal recycler colonies on its
   // flanks and an unobstructed lower service lane.
   root(g,0,[[119,87],[154,108],[191,118],[238,111]],7);root(g,0,[[521,87],[486,108],[449,118],[402,111]],7);
   lineProps(['carcass','rock','carcass'],[[190,116],[245,128],[300,112],[356,126],[410,113],[455,132]],24);
   lineProps(['mushroom','spore_sac','fungal_tower'],[[159,183],[203,207],[247,184],[393,184],[437,207],[481,183]],18);
   lineProps(['ore','mushroom'],[[180,260],[238,247],[402,247],[460,260]],17);lamp(220,190,'rgba(112,174,116,.30)');lamp(420,190,'rgba(112,174,116,.30)');
  }else if(id==='expedition'){
   // A four-way organic marshalling chamber. Root rails point to physical
   // exits, while provisions remain in ordered side bays.
   root(g,0,[[137,82],[159,116],[213,157],[276,178]],7);root(g,0,[[503,82],[481,116],[427,157],[364,178]],7);
   root(g,0,[[212,278],[238,239],[284,202]],5);root(g,0,[[428,278],[402,239],[356,202]],5);
   lineProps(['cocoon','rock'],[[166,129],[205,105],[474,129],[435,105],[171,240],[213,263],[469,240],[427,263]],19);
   lineProps(['resin_cache','egg'],[[268,124],[372,124],[268,238],[372,238]],18);lamp(320,181,'rgba(226,184,104,.30)');
  }else if(id==='archive'){
   // Memory cocoons hang in two root libraries. Alternating mineral markers
   // encode lineage without human shelves, plaques or machine cabinets.
   root(g,0,[[122,85],[158,106],[183,145],[177,262]],8);root(g,0,[[518,85],[482,106],[457,145],[463,262]],8);
   for(const y of [111,174,237]){
    root(g,0,[[187,y],[231,y-12],[277,y]],4);root(g,0,[[453,y],[409,y-12],[363,y]],4);
    lineProps(['cocoon','ore','cocoon'],[[207,y-15],[240,y-22],[270,y-12],[433,y-15],[400,y-22],[370,y-12]],18);
   }
   lineProps(['fungal_tower','spore_sac'],[[292,107],[348,107],[292,254],[348,254]],20);prop('ore',320,181,29);lamp(320,181,'rgba(156,126,214,.44)');
  }
 }
 function tunnel(g,side,seed,native){
  // Join native combat-floor pixels all the way to the seam. The earlier
  // diagnostic painter's horizontal hatch/grid read like machinery.
  const rnd=rng(seed^0x5aeee),hor=side==='left'||side==='right';
  if(hor){
   const left=side==='right'?522:0,right=side==='right'?640:118,w=right-left;
   px(g,left,148,w,64,'#0b0811');
   // Deterministic, seamless slice of the exact original expedition floor.
   g.drawImage(native,236,167,128,70,left,154,w,52);
   for(let i=0;i<80;i++){
    const x=Math.round(left+rnd()*w),edge=rnd()<.5?151:206,y=Math.round(edge+(rnd()-.5)*4);
    px(g,x,y,1+(i%3),1,i%4===0?'#493248':'#291f2d');
   }
   for(let i=0;i<12;i++){
    const x=left+rnd()*w,y=165+rnd()*27;
    px(g,x,y,1+i%2,1,i%5===0?'#745674':'#392d40');
   }
  }else{
   const top=side==='top',a=top?0:261,b=top?100:360;
   px(g,279,a,82,b-a,'#0b0811');
   g.drawImage(native,256,146,110,99,284,a,72,b-a);
   for(let i=0;i<80;i++){
    const y=Math.round(a+rnd()*(b-a)),edge=rnd()<.5?281:359,x=Math.round(edge+(rnd()-.5)*5);
    px(g,x,y,1,1+i%3,i%4===0?'#514158':'#2a2032');
   }
  }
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
  if(!native){native=genRoom('combat',361000+biome*227).bg;nativeBiomes.set(biome,native);stats.sourceBiomeBuilds++}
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
     // Preserve the B1-approved Claude broodmother sprite at frame zero.
     // Twelve deterministic runtime steps reuse its four native source poses;
     // the remaining steps are one-pixel breathing/weight shifts, not newly
     // drawn replacement frames. Nearest-neighbour density and palette stay
     // identical to the approved static composition.
     const step=Math.floor(t*6)%12,pose=step%4;
     const ox=step>=8?1:0,oy=step>=4&&step<8?1:0;
     const ant=Spr.ant('broodmother',0,pose,false,true);
     Spr.shadow(c,queen.x+9+ox,queen.y+50+oy,34,7,.32);
     Spr.draw(c,ant,queen.x+10+ox,queen.y+29+oy,1.12,1.08);
     stats.nativeQueenFrames=(stats.nativeQueenFrames||0)+1;
     stats.nativeQueenSource='Spr.ant(broodmother):4-source-poses/12-runtime-steps';
   }
 };

 window.__AZ_HIVE_NATIVE_PARITY361=Object.freeze({stats,getChunk,audit:()=>({version:stats.version,sourcePainter:'genRoom(combat)',pixelArtAuthority:'__AZ_PIXEL_ECO340.sprite',queenPixelAuthority:stats.nativeQueenSource||'Spr.ant(broodmother)',queenFrameCount:12,queenSourcePoseCount:4,newPng:0,topology:key(),cacheSize:cache.size,maxCached:MAX,cacheBytes:stats.activeBytes,sourceBiomeCount:nativeBiomes.size,visualGate:'MANUAL_REVIEW_REQUIRED',performance:{avgBuildMs:stats.builds?stats.buildMs/stats.builds:0,worstBuildMs:stats.worstBuildMs}})});
 document.documentElement.dataset.azHiveVisual='30.61-expedition-native';
 if(window.AZ)window.AZ.version='30.61-expedition-native-colony';
})();
