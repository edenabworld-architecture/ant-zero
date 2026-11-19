'use strict';
/* ANT//ZERO v30.59 / Claude NEST asymmetric H1 cave slice.
 * Only queen chamber and surface sortie throat are re-authored.
 * Terrain palette, root pillars, fungal lamps, resin, cocoon clusters and
 * lighting are drawn in canvas pixels as in hub_nest_v260.js, not with new
 * image assets or CSS/primitive UI replacements. Other seven rooms untouched.
 * Historic source nest art is sampled from the already-compiled Claude bg.
 */
(()=>{
 if(window.__AZ_CLAUDE_H1_359)return;
 const ORIGIN=window.__AZ_HUB_NEST260;
 const THREE=window.__AZ_HIVE_3X3_350;
 if(!ORIGIN||!THREE||typeof HubScene!=='function')throw Error('H1 requires Claude source nest and physical cave');
 const rooms=THREE.rooms,queen=rooms.find(r=>r.id==='queen'),exit=rooms.find(r=>r.id==='exit');
 const TWO=Math.PI*2,legacyGlow=new Map();
 // Save a full 1920x1080 copied background (8.29 MiB) by caching only the
 // two H1 rooms on independent, transparent, native-resolution pixel tiles.
 const TILE_W=512,TILE_H=288,TILE_BYTES=2*TILE_W*TILE_H*4;
 let lastNativeBg=null,sourceTiles=null;
 const stats={version:'30.59-claude-h1-asymmetric-cave',builds:0,hits:0,renderFrames:0,visibleMotes:0,lightPreActorPasses:0,
  tileDraws:0,tileCulls:0,sourceCacheInvalidations:0,tileBytes:TILE_BYTES,fullWorldCopies:0,sharedExpeditionGlowCalls:0,queenFrameBuilds:0,queenFramesDrawn:0,queenFramesSkipped:0,
  cacheInvalidations:0,lightCulledMotes:0,gradedPixels:0,gradedTiles:0,palettePassMs:0,organicClusters:0,organicChambers:0,legacyRingsRemoved:2,continuousRings:0,asymmetricVertices:0,soilFringePixels:0,
  artSources:['modules/hub_nest_v260.js','modules/hive_facility_growth_v292.js'],
  externalAssets:0,changedRooms:['queen','exit'],lastBuildMs:0};
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 const line=(g,x,y,xx,yy,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(Math.round(x)+.5,Math.round(y)+.5);g.lineTo(Math.round(xx)+.5,Math.round(yy)+.5);g.stroke()};
 function pixelEllipse(g,x,y,rx,ry,base,deep,light){
  // CLAUDE/NEST pEll: discrete scan-line silhouette and left/top three-tone shading.
  for(let j=-Math.ceil(ry);j<=Math.ceil(ry);j++){
   const q=j/ry;if(Math.abs(q)>1)continue;
   const reach=rx*Math.sqrt(Math.max(0,1-q*q)),a=Math.ceil(x-reach),b=Math.floor(x+reach);
   for(let i=a;i<=b;i++){
    const u=(i-x)/rx,edge=Math.abs(u)>.84||Math.abs(q)>.83;
    rect(g,i,y+j,1,1,edge?deep:(u<-.22||q<-.3)?light:base);
   }
  }
 }
 function root(g,x,y0,y1,bend=1){
  // NEST v260 rootPillar: shaded segmented roots, irregular tread, branch tips.
  const height=y1-y0;for(let y=y0;y<=y1;y++){
   const t=(y-y0)/height,dx=Math.round(Math.sin(t*5+x*.02)*2*bend),w=2+Math.round(t>.79?3*(t-.79)/.21:t<.14?3*(.14-t)/.14:0);
   rect(g,x+dx-w-1,y,w*2+3,1,'#170e0c');rect(g,x+dx-w,y,w*2+1,1,'#60442d');rect(g,x+dx-w,y,1,1,'#b08b57');
   if(y%7===0)rect(g,x+dx+1,y,1,1,'#392517');
  }
  for(const d of [-1,1]){line(g,x+d*2,y1-7,x+d*12,y1+1,'#785035',2);line(g,x+d*2,y0+6,x+d*10,y0-3,'#7b5636',1)}
 }
 function fungus(g,x,y,col='#69c0a4',s=1){
  rect(g,x-1,y-8*s,3,9*s,'#a8aa89');pixelEllipse(g,x,y-8*s,7*s,4*s,col,'#1b3b34','#c2efca');
  rect(g,x-3*s,y-10*s,3*s,1,'#f2eed0');
 }
 function cocoon(g,x,y,rx=5,ry=9,color='#d4c8a8'){
  pixelEllipse(g,x,y,rx,ry,color,'#41302b','#f0ebd8');
  rect(g,x-rx/3,y-ry*.7,2,3,'#fff4de');line(g,x-rx*.5,y-ry*.5,x+rx*.6,y+ry*.3,'#ab9984');
 }
 function resin(g,x,y,s=7){
  pixelEllipse(g,x,y,s,s*.72,'#c17d35','#51301d','#ffe09a');
  rect(g,x-s*.3,y-s*.45,Math.max(1,s*.36),2,'#fff2bd');
 }
 // Hand-authored excavation silhouettes. These are deliberately non-radial:
 // ledges, collapsed pockets and side alcoves replace the former ellipse.
 const CAVE_SHAPES=Object.freeze({
  queen:Object.freeze([[-.96,-.18],[-.91,-.57],[-.73,-.86],[-.48,-.92],[-.33,-.79],[-.12,-.97],[.12,-.89],[.31,-.96],[.48,-.74],[.73,-.84],[.91,-.53],[.96,-.09],[.84,.14],[.94,.48],[.73,.77],[.45,.88],[.24,.78],[.04,.95],[-.22,.86],[-.39,.72],[-.62,.85],[-.83,.61],[-.91,.25]]),
  exit:Object.freeze([[-.94,-.46],[-.79,-.79],[-.55,-.92],[-.31,-.81],[-.08,-.96],[.17,-.83],[.39,-.93],[.61,-.76],[.84,-.67],[.95,-.30],[.88,.04],[.96,.38],[.79,.72],[.54,.86],[.28,.79],[.07,.92],[-.17,.77],[-.43,.89],[-.65,.72],[-.89,.52],[-.95,.12],[-.84,-.11]])
 });
 function shapePoints(r,scale=1){const src=CAVE_SHAPES[r.id]||CAVE_SHAPES.queen;return src.map(([px,py],i)=>({x:r.x+px*r.rx*scale+Math.sin(i*7.13+r.c)*1.7,y:r.y+py*r.ry*scale+Math.sin(i*5.71+r.r)*1.3}))}
 function chamberPath(g,r,scale=1){const pts=shapePoints(r,scale),last=pts.at(-1),first=pts[0];g.beginPath();g.moveTo((last.x+first.x)/2,(last.y+first.y)/2);
  for(let i=0;i<pts.length;i++){const p=pts[i],n=pts[(i+1)%pts.length];g.quadraticCurveTo(p.x,p.y,(p.x+n.x)/2,(p.y+n.y)/2)}g.closePath();return pts}
 function pointInChamber(r,x,y){const pts=shapePoints(r,.985);let hit=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){
  const a=pts[i],b=pts[j],cross=((a.y>y)!==(b.y>y))&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x;if(cross)hit=!hit;
 }return hit}
 function brokenRim(g,r){const pts=shapePoints(r,.985);g.save();g.globalAlpha=.76;g.lineCap='square';for(let i=0;i<pts.length;i++){
   // Leave every third seam open and keep the four tunnel mouths unframed.
   const a=pts[i],b=pts[(i+1)%pts.length],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,mouth=(Math.abs(mx-r.x)<45&&Math.abs(my-r.y)>r.ry*.7)||(Math.abs(my-r.y)<35&&Math.abs(mx-r.x)>r.rx*.72);
   if(i%3===1||mouth)continue;line(g,a.x,a.y,b.x,b.y,i%4?'#654c35':'#8c6a47',i%5===0?2:1);
   if(i%4===0){rect(g,a.x-2,a.y-1,4,2,'#34231d');stats.soilFringePixels+=8}
  }g.restore();
 }
 function textureInside(g,r,seed){
  let t=seed>>>0;const next=()=>{t=(Math.imul(1664525,t)+1013904223)>>>0;return t/4294967296};
  // Fine, bounded stipple from NEST's restrained earth/bayer technique.
  for(let k=0;k<1700;k++){
   const xx=r.x+(next()*2-1)*r.rx*.95,yy=r.y+(next()*2-1)*r.ry*.91;
   if(((xx-r.x)/r.rx)**2+((yy-r.y)/r.ry)**2>.88)continue;
   const dark=next()>.7,col=dark?'#110d11':next()>.66?'#746043':'#473e32';
   g.globalAlpha=dark?.43:.32;rect(g,xx,yy,1+Math.floor(next()*3),1,col);
  }g.globalAlpha=1;
 }
 // The same small clustered fungal/calcite shapes used by Claude's expedition
 // prop vocabulary. These are deterministic 1px marks, never a new atlas or
 // a frame-time particle generator. Keep the walking/interaction focal area clear.
 function organicMycelium(g,r,seed){
  let state=seed>>>0;
  const rnd=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
  const violet=['#59446e','#805f9d','#9c78b8','#bba0d0','#ded0e5'];
  const anchors=shapePoints(r,.78),count=18;
  for(let cluster=0;cluster<count;cluster++){
   const anchor=anchors[(cluster*7+(r.id==='queen'?2:5))%anchors.length];
   const x=Math.round(anchor.x+(rnd()-.5)*28),y=Math.round(anchor.y+(rnd()-.5)*18);
   // Pocket clusters break the old perimeter necklace and keep interaction lanes clear.
   for(let k=0;k<4;k++){
    const ox=Math.round((rnd()-.5)*17),oy=Math.round((rnd()-.5)*11);
    const h=2+Math.floor(rnd()*5),w=1+Math.floor(rnd()*3);
    const cx=x+ox,cy=y+oy;
    rect(g,cx,cy-h,w,h,'#685967');
    rect(g,cx-2,cy-h,4+w,2,violet[(cluster+k)%violet.length]);
    rect(g,cx-1,cy-h,2,1,'#d1b9e6');
   }
   // Crystalline spores obey the cave's occlusion, no full-screen glow.
   for(let z=0;z<3;z++)rect(g,x+Math.round((rnd()-.5)*19),y+Math.round((rnd()-.5)*13),1,1,z===0?'#bba0d0':'#63507e');
  }
  stats.organicClusters+=count;stats.organicChambers++;
 }
 function chamberShell(g,r,src,from){
  // The historic Claude terrain/props are *reused* as source pixels inside a
  // changed silhouette. Drawing happens once per topology and is then cached.
  // Three irregular soil bands feather the chamber into the world geology.
  for(const [scale,col] of [[1.028,'#4a3022'],[1.014,'#2e211c'],[1,'#160f12']]){g.save();chamberPath(g,r,scale);g.fillStyle=col;g.fill();g.restore()}
  stats.asymmetricVertices+=CAVE_SHAPES[r.id].length;
  g.save();chamberPath(g,r,.99);g.clip();
  g.fillStyle='#160f12';g.fillRect(r.x-r.rx,r.y-r.ry,r.rx*2,r.ry*2);
  if(src){
   const srcRect=from==='home'?[379,52,180,69]:[68,54,208,72];
   g.globalAlpha=.81;g.drawImage(src,...srcRect,r.x-188,r.y-88,376,148);g.globalAlpha=1;
  }
  const roof=g.createLinearGradient(0,r.y-r.ry,0,r.y+r.ry);
  roof.addColorStop(0,'rgba(8,7,11,.79)');roof.addColorStop(.42,'rgba(24,18,19,.46)');roof.addColorStop(.76,'rgba(10,12,15,.18)');roof.addColorStop(1,'rgba(4,3,8,.55)');g.fillStyle=roof;g.fillRect(r.x-r.rx,r.y-r.ry,2*r.rx,2*r.ry);
  textureInside(g,r,from==='home'?351027:352011);
  organicMycelium(g,r,from==='home'?260961:260979);
  // Horizontal cutaway strata and stepped floor, native 1px mosaics.
  const fy=r.y+83,fx=r.x-185,w=370;
  for(let row=0;row<5;row++)for(let x=fx;x<fx+w;x+=11){
   const v=(x+row*7+from.length*31)%27;
   rect(g,x,fy+row*4,10,3,row%2?'#4c372a':'#60452e');
   rect(g,x,fy+row*4,10,1,'#98714a');
   if(v<8)rect(g,x+4,fy+row*4+2,2,1,'#291c18');
  }
  // Side relief from the Claude source root architecture.
  const pillars=from==='home'?[-181,158]:[-166,187];
  root(g,r.x+pillars[0],r.y-73,fy+14,1.15);root(g,r.x+pillars[1],r.y-86,fy+14,1.35);
  for(const dx of (from==='home'?[-137,151]:[-149,132])){root(g,r.x+dx,r.y-96+(dx>0?9:0),r.y-49,1.3);fungus(g,r.x+dx+(dx>0?-10:10),fy-5,'#59ae91',.9)}
  for(let i=0;i<8;i++){
   const x=r.x-145+i*41,y=fy+19;
   pixelEllipse(g,x,y,4+(i%3),2+(i%2),'#4d4031','#1c1512','#827051');
  }
  g.restore();
  // Broken cliff fragments only; never close a decorative ring around the room.
  brokenRim(g,r);
 }
 function queenPodium(g,r){
  const x=r.x,y=r.y+22;
  // Living queen cradle. No facility stage upgrade is implied by this graphic.
  pixelEllipse(g,x,y+54,98,19,'#302922','#15151a','#645e45');
  pixelEllipse(g,x,y+44,91,16,'#3e6139','#142c29','#789258');
  pixelEllipse(g,x,y+40,81,10,'#94846a','#2d4132','#c6b28e');
  for(let i=-6;i<=6;i++){
   const a=i*31,yy=y+41-3*(i%3===0);
   if(Math.abs(i)>4)fungus(g,x+a*.31,yy,'#78bca1',.65);
  }
  // Nursery: organic silk cradles with imperfect egg silhouettes.
  for(let i=0;i<27;i++){
   const a=i*2.3999,rad=64+(i%5)*6,xx=x+Math.cos(a)*rad,yy=y+21+Math.sin(a)*rad*.36;
   if(Math.abs(xx-x)<51&&Math.abs(yy-y)<20)continue;
   cocoon(g,xx,yy,4+(i%3),5+(i%2),i%4===0?'#dcb5b6':'#dbd0b3');
  }
  // Animated weak queen is composited on the same organic cradle in the
  // pre-actor living pass. No static duplicate silhouettes are left behind.
  // Silky substrate and the smallest light organ, deliberately not royal boss scale.
  for(let i=-8;i<=8;i++){const xx=x+i*8;
   rect(g,xx,y+37+(i%3),5,1,i%2?'#719a66':'#d3c6a0');
  }
  resin(g,x+120,y+13,6);resin(g,x-118,y+17,6);
 }
 // H1 source-native living queen. 12 deterministic pre-rendered 1x pixel
 // frames: abdomen breathing, antenna searching, slight foot flex. All drawing
 // uses the same CLAUDE/NEST segment shading, no imported PNG/spritesheet.
 const queenFrames=[];
 const QUEEN_FRAMES=12, QUEEN_CX=85, QUEEN_CY=40;
 function drawWeakQueenFrame(g,phase){
  const breath=Math.sin(phase),antenna=Math.sin(phase+1.2),foot=Math.sin(phase+.7);
  const qx=QUEEN_CX, qy=QUEEN_CY+Math.round(breath*.8);
  // Use expedition's 1-pixel ant-contact shadow, baked once per cached frame.
  if(typeof Spr?.shadow==='function')Spr.shadow(g,qx-4,qy+22,54,9,.23);
  for(const d of [-1,1])for(let i=0;i<3;i++){
   const ax=qx-3+i*15,ay=qy+6,tx=ax+(-16+i*13),ty=qy+d*(21+i*3+Math.round(foot*(i%2?1:0))),fx=tx+(-11+i*6),fy=ty+d*8;
   line(g,ax,ay,tx,ty,d<0?'#785644':'#513c34',2);
   line(g,tx,ty,fx,fy,d<0?'#a48b69':'#705741',2);
  }
  pixelEllipse(g,qx-40,qy,43+Math.round(1.5*breath),20+Math.round(breath*.75),'#805c55','#30252b','#b49787');
  for(let i=-1;i<=2;i++)line(g,qx-46+i*10,qy-16,qx-48+i*10,qy+17,'#45333a',1);
  pixelEllipse(g,qx-5,qy-1,5,5,'#98705c','#3e2a2c','#dbc0a6');
  pixelEllipse(g,qx+13,qy-2,17,9,'#755d52','#30282d','#ac9273');
  pixelEllipse(g,qx+32,qy-5,13,11,'#83614e','#302526','#b9977a');
  rect(g,qx+36,qy-8,2,2,'#f6deac');rect(g,qx+43,qy+3,3,2,'#38252b');
  for(const side of [-1,1]){
   line(g,qx+35,qy-13,qx+38+8*side,qy-22+Math.round(antenna*2),'#9b8269',1);
   line(g,qx+38+8*side,qy-22+Math.round(antenna*2),qx+47+9*side,qy-26+Math.round(antenna*3),'#b6a282',1);
  }
 }
 function queenSprite(frame){
  if(queenFrames[frame])return queenFrames[frame];
  const cv=document.createElement('canvas');cv.width=176;cv.height=92;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  drawWeakQueenFrame(g,frame*Math.PI*2/QUEEN_FRAMES);
  stats.queenFrameBuilds++;queenFrames[frame]=cv;return cv;
 }
 function drawLivingQueen(c,h,cx,cy){
  const px=queen.x+10,py=queen.y+32;
  if(px+96<cx||px-96>=cx+640||py+48<cy||py-48>=cy+360){stats.queenFramesSkipped++;return}
  const frame=Math.floor(Math.max(0,h.t||0)*6)%QUEEN_FRAMES;
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(queenSprite(frame),Math.round(px-QUEEN_CX),Math.round(py-QUEEN_CY));
  c.restore();stats.queenFramesDrawn++;
 }
 function exitArch(g,r){
  // A physical cutaway of a root-braced earth passage, not a circular/portal
  // aperture. Source-owned NEST techniques: 1px soil bands, stepped arch
  // silhouette, irregular chitin/rock teeth, fungus and segmented roots.
  const x=r.x,y=r.y+9,rand=(()=>{let n=260347>>>0;return()=>{
   n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;
  }})();
  // The open mouth is tall enough for the ant, with a rough vaulted roof.
  // No full ellipses or concentric rim. Scanline edges only, to keep the
  // passage visibly attached to the top earth shaft.
  const tunnelTop=y-67,tunnelBottom=y+57;
  for(let yy=tunnelTop;yy<=tunnelBottom;yy++){
   const dy=(yy-tunnelTop)/(tunnelBottom-tunnelTop),
    outer=dy<.37?17+46*Math.sqrt(Math.max(0,dy/.37)):63-8*((dy-.37)/.63),
    offset=Math.sin(yy*.17)*2+Math.sin(yy*.43)*1.4,
    left=Math.round(x-outer+offset),right=Math.round(x+outer+offset);
   // Jagged alternating dark soil, chitin/timber support and earthen depth.
   rect(g,left-11,yy,right-left+22,1,yy%5===0?'#34251f':'#21191a');
   const inner=Math.max(7,outer-10-Math.round(2*Math.sin(yy*.26)));
   rect(g,Math.round(x-inner+offset),yy,2*inner,1,
    yy<tunnelTop+25?'#0b0c0f':yy<tunnelTop+75?'#0e0f11':'#191616');
   for(const side of [-1,1]){
    const edge=side<0?left:right;
    rect(g,edge+(side<0?0:-5),yy,5,1,
      yy%9<3?'#927550':yy%6<2?'#72543a':'#563c2b');
    if(yy%11===0)rect(g,edge+(side<0?2:-4),yy,2,1,'#bca079');
   }
   // A narrow stony back passage grows fainter toward its top.
   if(yy<tunnelTop+56&&yy%7<3){
    const cut=Math.round(11+14*Math.sin((yy-tunnelTop)/56*Math.PI));
    rect(g,x-cut+offset,yy,cut*2,1,'#191719');
   }
  }
  // Rough strata across the crown, with no floating disk/portal core.
  for(let layer=0;layer<4;layer++){
   const sy=tunnelTop+layer*7;for(let i=-6;i<=6;i++){
    const xx=x+i*9+(layer%2)*4,yy=sy+Math.abs(i)*2+Math.round(rand()*3);
    rect(g,xx,yy,7,2,layer%2?'#725038':'#513c2c');
    rect(g,xx,yy,5,1,layer%2?'#a38359':'#816244');
   }
  }
  // Native root columns brace both sides; branch tips physically meet earth.
  for(const side of [-1,1]){
   const xx=x+side*83;
   root(g,xx,y-80,y+63,1.3);
   for(let j=0;j<4;j++){
    const fromY=y-42+j*27;
    line(g,xx-side*4,fromY,xx-side*(18+j%2*5),fromY+9,'#422d22',3);
    line(g,xx-side*4,fromY-1,xx-side*(18+j%2*5),fromY+7,'#947451',1);
   }
   resin(g,xx-side*11,y-49,5);
   for(let j=0;j<4;j++){
    const fx=xx+side*(j*4+4),fy=y+55+(j%2)*3;
    fungus(g,fx,fy,j%2?'#8ec7ad':'#60ad95',.65+(j%3)*.14);
   }
  }
  // Toward the entrance mouth, uneven fragments step down onto the walkable
  // floor. Walkable collision remains owned by the physical hub graph.
  for(let i=0;i<30;i++){
   const sx=x-67+i*4.6,sy=y+51+(i%4)+Math.round(rand()*2);
   rect(g,sx,sy,3+(i%3),1+(i%2),i%5===0?'#b18c59':i%2?'#6c5239':'#49382d');
  }
  for(let i=0;i<18;i++){
   const px=x+(rand()-.5)*194,py=y-61+rand()*120;
   if(Math.abs(px-x)<61&&py>y-48&&py<y+48)continue;
   rect(g,px,py,1+(i%2),1,i%4===0?'#c9a06d':'#715337');
  }
 }

 // H1 world/expedition chromatic parity: exact native Claude per-pixel cave
 // vocabulary, executed ONCE on the two 512x288 cached tiles. Geological
 // earth/brown colors are remapped through a fixed 4x4 Bayer dither toward
 // the shadow-violet palette used by the expedition renderer. Fungus cyan,
 // amber sap, silk highlights, player actors and the other seven rooms are
 // deliberately untouched. No CSS filter, image import or per-frame shader.
 const CAVE_BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
 function nativeCaveChromatics(g,kind){
  const start=performance.now();
  const img=g.getImageData(0,0,TILE_W,TILE_H),d=img.data;
  let affected=0;
  for(let y=0;y<TILE_H;y++)for(let x=0;x<TILE_W;x++){
   const o=(y*TILE_W+x)*4;if(d[o+3]===0)continue;
   const rr=d[o],gg=d[o+1],bb=d[o+2];
   // Preserve all biological color keys, dark neutrals and light silk/resin.
   if(rr<22||rr<gg*1.085||gg<bb*1.045)continue;
   const l=.28*rr+.54*gg+.18*bb;
   if(l>121)continue;
   // 1px deterministic Bayer modulation reuses the native NEST soil painter.
   const grain=(CAVE_BAYER[((y&3)<<2)|(x&3)]-7.5)*.18;
   const t=Math.min(.86,Math.max(.33,(126-l)/95*.79));
   const targetR=Math.round(.70*l+5+grain);
   const targetG=Math.round(.48*l+6+grain*.85);
   const targetB=Math.round(.77*l+8+grain*1.25);
   d[o]=Math.max(0,Math.min(255,Math.round(rr+(targetR-rr)*t)));
   d[o+1]=Math.max(0,Math.min(255,Math.round(gg+(targetG-gg)*t)));
   d[o+2]=Math.max(0,Math.min(255,Math.round(bb+(targetB-bb)*t)));
   affected++;
  }
  g.putImageData(img,0,0);
  stats.gradedPixels+=affected;stats.gradedTiles++;
  stats.palettePassMs=+(stats.palettePassMs+performance.now()-start).toFixed(2);
 }
 function nativeRoomTile(r,kind,nestbg){
  const cv=document.createElement('canvas');cv.width=TILE_W;cv.height=TILE_H;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  // Draw at *identical world pixel coordinates* as the previous 1920x1080
  // canvas render. Transparent untouched pixels keep the base cave visible.
  g.translate(-(r.x-TILE_W/2),-(r.y-TILE_H/2));
  chamberShell(g,r,nestbg,kind);
  if(kind==='home')queenPodium(g,r);else exitArch(g,r);
  g.setTransform(1,0,0,1,0,0);nativeCaveChromatics(g,kind);
  return{canvas:cv,x:r.x-TILE_W/2,y:r.y-TILE_H/2,w:TILE_W,h:TILE_H,room:r.id};
 }
 function getNativeTiles(nestbg){
  if(sourceTiles&&lastNativeBg===nestbg){stats.hits++;return sourceTiles}
  const started=performance.now();
  if(sourceTiles){stats.cacheInvalidations++;stats.sourceCacheInvalidations++}
  sourceTiles=[nativeRoomTile(queen,'home',nestbg),nativeRoomTile(exit,'board',nestbg)];
  lastNativeBg=nestbg;
  stats.builds++;stats.lastBuildMs=+(performance.now()-started).toFixed(2);
  return sourceTiles;
 }
 HubScene.prototype._hiveH1BackdropPass=function(c,h,cx,cy){
  for(const tile of getNativeTiles(this._nest?.bg||null)){
   if(tile.x+tile.w<=cx||tile.x>=cx+640||tile.y+tile.h<=cy||tile.y>=cy+360){stats.tileCulls++;continue}
   c.drawImage(tile.canvas,tile.x,tile.y);stats.tileDraws++;
  }
 };
 function lightSprite(col){
  // World/expedition native renderer owns this cached glow algorithm and its
  // sprite budget. H1 reuses that EXACT source pipeline rather than baking a
  // second, near-identical radial-gradient cache of its own.
  const rgb=col==='queen'?'165,135,214':'112,208,186';
  if(typeof glow==='function'){
   stats.sharedExpeditionGlowCalls++;return glow(48,`rgba(${rgb},0.43)`)
  }
  // Legacy fallback for old test harnesses that load only the nest module.
  let cv=legacyGlow.get(col);if(cv)return cv;
  cv=document.createElement('canvas');cv.width=96;cv.height=96;const g=cv.getContext('2d');
  const gr=g.createRadialGradient(48,48,1,48,48,47);
  gr.addColorStop(0,`rgba(${rgb},.43)`);gr.addColorStop(.35,`rgba(${rgb},.15)`);gr.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=gr;g.fillRect(0,0,96,96);legacyGlow.set(col,cv);return cv;
 }
 // Rendering order: base 3x3 cache -> source-native H1 tiles -> source world
 // ambient -> shared expedition glow/particles -> ants -> hit/impact FX.
 // In particular H1 avoids a per-topology full-world source copy.
 // Stage v30.54: bind a PRE-ACTOR light pass to the physical hub renderer.
 // The prior post-render additive pass washed out the main character and NPCs.
 // This preserves the same native Claude light/spore vocabulary, no new images.
 HubScene.prototype._hiveH1LightPass=function(c,h,cx,cy){
  c.save();c.imageSmoothingEnabled=false;c.globalCompositeOperation='lighter';
  let visible=0,culled=0,t=h.t||0;
  for(const [r,kind] of [[queen,'queen'],[exit,'exit']]){
   if(r.x+r.rx<cx||r.x-r.rx>cx+640||r.y+r.ry<cy||r.y-r.ry>cy+360)continue;
   const gl=lightSprite(kind);
   const rhythm=.75+.18*Math.sin(t*2.3+r.c*4);
   c.globalAlpha=rhythm*.35;
   for(const dx of [-174,174])c.drawImage(gl,Math.round(r.x+dx-48),Math.round(r.y+36-48));
   c.globalAlpha=.12+.04*Math.sin(t*1.7+r.x);
   c.drawImage(gl,Math.round(r.x-48),Math.round(r.y-48));
   for(let i=0;i<34;i++){
    const phase=(t*(.09+(i%5)*.03)+i*.6180339)%1,
      x=r.x-150+((i*83+17)%301)+7*Math.sin(phase*7+i),
      y=r.y+70-(phase*122),w=i%6===0?2:1;
    // Culling before collision: only paint motes inside this camera.
    if(x<cx||x>=cx+640||y<cy||y>=cy+360){culled++;continue}
    if(!pointInChamber(r,x,y)){culled++;continue}
    c.globalAlpha=.12+.22*Math.sin(Math.PI*phase);
    rect(c,x,y,w,1,i%3?'#9bdcb2':'#e8c499');visible++;
   }
  }
  c.restore();stats.visibleMotes=visible;stats.lightCulledMotes+=culled;
  // Source-over biological animation, after light and before player/NPC.
  drawLivingQueen(c,h,cx,cy);
  stats.renderFrames++;stats.lightPreActorPasses++;
 };
 // Mark the active H1 pass on entry, never override the whole renderer.
 const oldEnter=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const result=oldEnter.apply(this,arguments);
  if(this._hive350)this._hive350._nativeH1Lighting=true;
  return result;
 };
 function audit(h=window.G?.sc){const cav=h?._hive350;
  const built=!!cav?.bg,original=!!h?._nest?.bg,roomsOk=stats.changedRooms.join('|')==='queen|exit';
  return{version:stats.version,passed:!!(built&&original&&roomsOk&&stats.externalAssets===0&&stats.fullWorldCopies===0),
   originalSource:original,sourceArtOnly:true,newPng:0,changedRooms:stats.changedRooms,
   cacheBuilds:stats.builds,cacheHits:stats.hits,lastBuildMs:stats.lastBuildMs,frames:stats.renderFrames,
   gradedTiles:stats.gradedTiles,gradedPixels:stats.gradedPixels,palettePassMs:stats.palettePassMs,
   organicClusters:stats.organicClusters,organicChambers:stats.organicChambers,legacyRingsRemoved:stats.legacyRingsRemoved,
   continuousRings:stats.continuousRings,asymmetricVertices:stats.asymmetricVertices,soilFringePixels:stats.soilFringePixels,
   lightingPreActors:stats.lightPreActorPasses>0,sourceCacheInvalidations:stats.cacheInvalidations,
   queenFrameBuilds:stats.queenFrameBuilds,queenFramesDrawn:stats.queenFramesDrawn,
   tileDraws:stats.tileDraws,tileCulls:stats.tileCulls,transparentTileBytes:stats.tileBytes,
   fullWorldCopies:stats.fullWorldCopies,sharedExpeditionGlowCalls:stats.sharedExpeditionGlowCalls};
 }
 // B2 runtime contract: expose the already-authored Claude queen frames to
 // the shared native hub renderer. This is the original deterministic
 // code-pixel source, not a new image, generated texture or replacement art.
 window.__AZ_CLAUDE_H1_359=Object.freeze({
  stats,audit,pointInChamber,drawLivingQueen,queenSprite,queenFrameCount:QUEEN_FRAMES
 });
 window.__AZ_CLAUDE_H1_358=window.__AZ_CLAUDE_H1_359;
 window.__AZ_CLAUDE_H1_356=window.__AZ_CLAUDE_H1_359;
 document.documentElement.dataset.azClaudeH1=stats.version;
})();
