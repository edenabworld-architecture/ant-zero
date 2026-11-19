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

 const B3_ROOM_INTERIORS=Object.freeze({"depot":{"p":[["sap_pillar",165,174,58],["sap_pillar",475,174,58],["vault_core",197,108,49],["vault_core",443,108,49],["resin_cache",174,250,38],["resin_cache",466,250,38],["golden",222,102,22],["golden",418,102,22],["rock",126,243,20],["rock",514,243,20]],"r":[[[139,86],[154,105],[176,116]],[[222,109],[237,97],[248,91]],[[392,91],[403,97],[418,109]],[[464,116],[486,105],[501,86]]],"l":[[184,118,"rgba(236,174,73,.30)"],[456,118,"rgba(236,174,73,.30)"]]},"research":{"p":[["crystal_vein",163,168,58],["crystal_vein",477,168,58],["spore_sac",200,107,39],["spore_sac",440,107,39],["fossil_plate",174,246,42],["fossil_plate",466,246,42],["ore",218,235,24],["ore",422,235,24],["fungal_tower",132,247,27],["fungal_tower",508,247,27]],"r":[[[119,89],[137,108],[155,116]],[[225,118],[242,100],[257,92]],[[383,92],[398,100],[415,118]],[[485,116],[503,108],[521,89]]],"l":[[320,103,"rgba(101,206,190,.32)"]]},"brood":{"p":[["cocoon",168,118,52],["cocoon",472,118,52],["cocoon",168,244,52],["cocoon",472,244,52],["thorn_root",214,109,40],["thorn_root",426,109,40],["thorn_root",214,255,40],["thorn_root",426,255,40],["egg",131,183,23],["egg",509,183,23]],"r":[[[133,103],[151,87],[172,81]],[[468,81],[489,87],[507,103]],[[133,257],[151,273],[172,279]],[[468,279],[489,273],[507,257]]],"l":[[170,179,"rgba(126,190,138,.20)"],[470,179,"rgba(126,190,138,.20)"]]},"nursery":{"p":[["cocoon",163,177,49],["cocoon",477,177,49],["egg",195,116,30],["egg",225,137,28],["egg",195,225,30],["egg",225,246,28],["egg",445,116,30],["egg",415,137,28],["egg",445,225,30],["egg",415,246,28],["egg",150,110,26],["egg",490,110,26]],"r":[[[132,101],[151,88],[175,92]],[[230,108],[244,97],[255,95]],[[385,95],[396,97],[410,108]],[[465,92],[489,88],[508,101]],[[131,256],[149,270],[174,275]],[[466,275],[491,270],[509,256]]],"l":[[176,184,"rgba(214,181,151,.16)"],[464,184,"rgba(214,181,151,.16)"]]},"archive":{"p":[["fossil_plate",165,178,60],["fossil_plate",475,178,60],["cocoon",168,108,42],["cocoon",472,108,42],["cocoon",168,248,42],["cocoon",472,248,42],["ore",219,181,24],["ore",421,181,24],["silk_web",217,110,26],["silk_web",423,110,26]],"r":[[[129,92],[148,109],[161,128]],[[129,226],[148,244],[161,261]],[[511,92],[492,109],[479,128]],[[511,226],[492,244],[479,261]]],"l":[[158,177,"rgba(156,126,214,.18)"],[482,177,"rgba(156,126,214,.18)"]]},"waste":{"p":[["bone_pile",178,113,51],["bone_pile",462,113,51],["fungal_tower",160,193,60],["fungal_tower",480,193,60],["carcass",213,255,38],["carcass",427,255,38],["spore_sac",218,109,32],["spore_sac",422,109,32],["mushroom",140,252,26],["mushroom",500,252,26]],"r":[[[141,91],[158,110],[182,117]],[[220,117],[238,107],[250,102]],[[390,102],[402,107],[420,117]],[[458,117],[482,110],[499,91]]],"l":[[176,179,"rgba(112,174,116,.22)"],[464,179,"rgba(112,174,116,.22)"]]},"expedition":{"p":[["thorn_root",169,176,60],["thorn_root",471,176,60],["sap_pillar",179,108,43],["sap_pillar",461,108,43],["resin_cache",169,247,41],["resin_cache",471,247,41],["cocoon",224,108,27],["cocoon",416,108,27],["ore",221,255,23],["ore",419,255,23]],"r":[[[127,94],[147,109],[168,114]],[[225,108],[243,119],[254,132]],[[386,132],[397,119],[415,108]],[[472,114],[493,109],[513,94]],[[128,268],[149,280],[173,282]],[[467,282],[491,280],[512,268]]],"l":[[172,115,"rgba(226,184,104,.18)"],[468,115,"rgba(226,184,104,.18)"]]}});
 function colonyRoomProp(g,id,seed){const rnd=rng(seed^0x96f0);
  // Hand-authored focal groups are deliberately perimeter-weighted. They do
  // not replace geometry, obstruct entry or paint a standing podium underneath
  // the player's shadow. Pixel-ecology props are code sprites, not a new PNG.
  const prop=(t,x,y,s)=>item(g,t,x,y,s);
  const fungus=(x,y,t=0)=>{const m=t===0?'mushroom':t===1?'spore_sac':'fungal_tower';prop(m,x,y,16+t*5)};
  const lamp=(x,y,color)=>{if(typeof glow!=='function')return;const im=glow(52,color);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.34;g.drawImage(im,Math.round(x-52),Math.round(y-52));g.restore()};
  const lineProps=(kind,points,size=21)=>points.forEach(([x,y],i)=>prop(Array.isArray(kind)?kind[i%kind.length]:kind,x,y,size+(i%3)*3));
  // B1/B2 approval lock: the original queen/exit painter is untouched.
  if(id==='queen'||id==='exit'){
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
  }
  return;
 }
  const layout=B3_ROOM_INTERIORS[id];if(!layout)return;
  // B3.2 feature groups use existing 72px source-ecology masks, not bespoke PNGs.
  // Two large biological anchors per chamber establish functional identity; centre stays clear.
  for(const points of layout.r)root(g,0,points,4);
  for(const [kind,x,y,size] of layout.p)prop(kind,x,y,size);
  for(const [x,y,color] of layout.l)lamp(x,y,color);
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
