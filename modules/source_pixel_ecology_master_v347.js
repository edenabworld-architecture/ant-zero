'use strict';
/* ANT//ZERO 30.47 — AUTHOR-LOCKED BIOLOGICAL PIXEL ATELIER
 * Game-source artwork only. 24 specifically drafted anatomical engravings, RGBA
 * material planes, 3 staged destruction states and 3 native-size LODs.
 * All engraving is clipped to the silhouettes of the v341 authored sprites.
 * No procedural placeholder geometry, external image generation or CSS sprites.
 */
(()=>{
 if(window.__AZ_ECO_ATELIER347) return;
 const source=window.__AZ_SOURCE_ECO341;
 if(!source || typeof drawBreakableProp!=='function') throw Error('v347 requires source-authored v341 ecology');
 const K=source.kinds.slice(),valid=new Set(K),N=72,TWO=Math.PI*2;
 const build=new Map(),lod=new Map(),hitFrames=new Map();
 const CL=(v,a,b)=>Math.max(a,Math.min(b,v));
 const H=(x,y,s)=>{let h=Math.imul((x*374761393^y*668265263^s*1442695041)|0,0x27d4eb2d);h^=h>>>15;return ((h^h>>>15)>>>0)/4294967295};
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const PAL={
   rock:['#201f23','#4a4241','#a9a194','#eee0c3'],ore:['#192d32','#286a73','#69bdc3','#d4fff2'],mushroom:['#3b263c','#876277','#c69cad','#f5dbcb'],
   egg:['#5d503c','#a29577','#ead7ae','#ffefcb'],cocoon:['#423930','#88816b','#cfbd9b','#f7e6c2'],carcass:['#291d1c','#754b3b','#ac765c','#ecc3a0'],
   aphid:['#1c3826','#477b4a','#9acb72','#dff5ae'],golden:['#3c281c','#a16b30','#edb75b','#ffe8a1'],resin_cache:['#3a2520','#9e5835','#e3a85d','#ffe5a3'],
   acid_sac:['#1b382d','#528943','#b3d973','#f2ffb6'],spore_sac:['#2e293f','#835978','#c499b3','#f0d1e9'],silk_web:['#313338','#8f9690','#d5d9c6','#fff9df'],
   thorn_root:['#29261f','#68472f','#ae8652','#e4c090'],barricade:['#36271f','#735341','#b58762','#e9ba8e'],crystal_vein:['#1a343b','#337e88','#7dd4d2','#d9ffec'],
   fungal_tower:['#362a3a','#835e76','#c69caf','#f3d2d2'],honeycomb:['#412a1b','#926030','#d69b47','#ffe49a'],bone_pile:['#3e3930','#887c69','#c1b39b','#f3e7c9'],
   alarm_node:['#3a222b','#83434f','#c87c7d','#ffd1a7'],seal_amber:['#44251c','#96572a','#e8a953','#ffe6a2'],seal_cyan:['#1a3238','#307e82','#8bd3cb','#e0fff0'],
   vault_core:['#39271e','#8a4d33','#d4a064','#ffe2a8'],fossil_plate:['#41372f','#9c8676','#d0bba0','#f4e6cd'],sap_pillar:['#392a1d','#99633d','#d69b62','#ffdc9e']
 };
 // Each entry: materials have individually authored seams and specular planes.
 // Coordinates are ORIGINAL 72x72 source-art landmarks; not random decoration.
 // An entry is [points, shadowWidth, colorIndex, brightSide]; brightSide true
 // additionally gives a signed one-pixel highlight to emphasize cut depth.
 const DETAILS={
  rock:[[[12,35],[23,37],[32,32],[43,37],[52,49]],2,0,true,[[25,18],[34,21],[42,17]],1,3,false],
  ore:[[[18,18],[20,46],[25,54]],2,0,true,[[36,11],[35,45],[39,54]],2,0,true,[[51,25],[51,49]],1,3,false],
  mushroom:[[[12,31],[27,34],[43,32],[52,35]],2,0,true,[[24,23],[27,20],[30,22]],1,3,false,[[31,42],[33,55]],2,1,true],
  egg:[[[18,29],[16,38],[20,49]],1,3,false,[[35,17],[31,31],[34,44]],1,3,false,[[50,32],[48,43],[50,51]],1,1,true],
  cocoon:[[[12,43],[27,28],[44,24],[58,34]],1,3,true,[[16,49],[29,35],[45,31],[57,38]],1,0,false,[[19,55],[34,45],[49,37]],1,3,true],
  carcass:[[[14,33],[22,40],[26,31]],2,0,true,[[31,28],[30,42]],1,0,true,[[39,27],[39,42]],1,0,true,[[51,28],[51,39]],2,2,false],
  aphid:[[[16,33],[22,39],[26,48]],1,0,true,[[29,23],[32,46]],1,0,true,[[37,24],[41,44]],1,0,true,[[45,30],[49,39]],1,3,false],
  golden:[[[17,36],[29,27],[39,28],[53,41]],2,0,true,[[22,50],[36,55],[49,45]],1,3,false,[[29,28],[33,40],[40,46]],2,1,true],
  resin_cache:[[[17,39],[24,29],[35,23],[46,28]],2,0,true,[[21,44],[29,53],[39,54],[51,43]],2,0,true,[[28,33],[32,43],[37,49]],1,3,false],
  acid_sac:[[[19,38],[25,27],[40,26],[52,39]],1,3,true,[[23,47],[34,52],[43,47]],2,0,true,[[34,25],[39,38],[35,44]],1,0,true],
  spore_sac:[[[20,33],[28,24],[44,29],[52,41]],1,3,true,[[24,48],[34,51],[46,49]],1,0,true,[[36,28],[41,38],[36,46]],2,1,true],
  silk_web:[[[11,34],[28,35],[45,37],[61,37]],1,3,false,[[35,12],[36,29],[36,55]],1,3,false,[[18,19],[29,27],[46,47],[55,54]],1,1,false],
  thorn_root:[[[17,53],[21,41],[31,19]],2,0,true,[[46,55],[45,41],[39,20]],2,0,true,[[12,51],[30,48],[62,50]],1,3,false],
  barricade:[[[14,47],[22,30],[34,20]],2,0,true,[[31,54],[42,40],[50,19]],2,0,true,[[49,54],[57,42],[60,29]],1,3,false],
  crystal_vein:[[[19,19],[20,40],[21,50]],2,0,true,[[35,11],[36,37],[35,52]],2,0,true,[[51,27],[51,47]],1,3,false],
  fungal_tower:[[[13,24],[27,20],[43,23],[60,27]],1,3,true,[[22,32],[36,29],[54,32]],1,0,true,[[32,37],[35,56]],2,1,true],
  honeycomb:[[[11,27],[24,15],[43,18],[59,31]],2,0,true,[[12,45],[24,54],[40,58],[59,46]],2,0,true],
  bone_pile:[[[12,44],[23,35],[34,38]],2,0,true,[[33,23],[41,20],[47,27]],2,0,true,[[40,50],[52,41],[56,50]],1,3,false],
  alarm_node:[[[35,10],[35,21],[27,31]],1,3,false,[[36,21],[48,32],[47,48]],2,0,true,[[21,56],[33,48],[49,55]],1,3,true],
  seal_amber:[[[21,20],[33,15],[48,22]],1,3,false,[[18,44],[34,59],[51,46]],2,0,true,[[35,26],[36,44]],1,3,false],
  seal_cyan:[[[21,20],[33,15],[48,22]],1,3,false,[[18,44],[34,59],[51,46]],2,0,true,[[35,26],[36,44]],1,3,false],
  vault_core:[[[12,41],[22,25],[36,18],[51,26]],2,0,true,[[18,54],[35,59],[54,51]],2,0,true,[[28,31],[37,26],[45,33],[43,44]],1,3,false],
  fossil_plate:[[[18,23],[27,27],[38,25],[51,22]],1,3,true,[[16,41],[27,47],[44,52]],2,0,true,[[36,22],[41,38],[48,45]],1,0,true],
  sap_pillar:[[[27,13],[32,28],[28,47],[31,59]],2,0,true,[[48,18],[47,35],[42,49],[46,58]],2,0,true,[[35,31],[40,40],[38,52]],1,3,false]
 };
 const FLUID=new Set(['resin_cache','acid_sac','spore_sac','alarm_node','vault_core','sap_pillar']);
 const FIBER=new Set(['cocoon','silk_web','thorn_root','fungal_tower']);
 const PRISM=new Set(['ore','crystal_vein','seal_cyan']);
 const stats={version:'30.47-pixel-atelier',types:24,artworks:0,lods:0,draws:0,hurt:0,cacheHits:0,auditCases:0,auditFailures:0,unique:0};
 function canvas(n){const c=document.createElement('canvas');c.width=c.height=n;return c}
 function engrave(kind,stage){const key=kind+'|'+stage;if(build.has(key)){stats.cacheHits++;return build.get(key)}
  const c=canvas(N),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(source.bake(kind,stage),0,0);
  const im=g.getImageData(0,0,N,N),data=im.data,orig=new Uint8ClampedArray(data),cols=PAL[kind].map(rgb),idx=K.indexOf(kind);
  const mask=new Uint8Array(N*N),edge=new Uint8Array(N*N);for(let j=0;j<N*N;j++)mask[j]=orig[j*4+3]>120?1:0;
  // Terrain-safe palette grading: directed top-left key light, sharp dark outline,
  // cluster-scale desaturation; never flood unmasked areas with a white rectangle.
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
   const i=y*N+x;if(!mask[i]){data[i*4+3]=0;continue}
   const outline=(!mask[i-N]||!mask[i+N]||!mask[i-1]||!mask[i+1]);edge[i]=outline?1:0;
   const lum=.213*orig[i*4]+.715*orig[i*4+1]+.072*orig[i*4+2];
   let level=lum<71?0:lum<128?1:lum<186?2:3;
   if(outline)level=(x>37||y>39)?0:Math.min(level,1);
   else if(mask[i-N-1]===0)level=3;
   else if((!mask[i+N+1])&&level>0)level--;
   const grain=H(x>>2,y>>2,idx+19);
   if(!outline&&grain>.94&&level<3)level++;
   const color=cols[level],f=FLUID.has(kind)?0.31:PRISM.has(kind)?0.21:.20;
   for(let a=0;a<3;a++)data[i*4+a]=Math.round(CL(color[a]*(1-f)+orig[i*4+a]*f,0,255));
   data[i*4+3]=255;
  }
  // Draw engraving in PICTURE SPACE then mask by the old silhouette. This is
  // pixel-by-pixel Bresenham, not anti-aliased vectors or blurry gradients.
  const dot=(x,y,col,w=1)=>{x=Math.round(x);y=Math.round(y);for(let yy=0;yy<w;yy++)for(let xx=0;xx<w;xx++){
   const px=x+xx,py=y+yy;if(px<1||px>=N-1||py<1||py>=N-1)continue;const q=py*N+px;if(!mask[q])continue;
   let off=q*4;data[off]=col[0];data[off+1]=col[1];data[off+2]=col[2];data[off+3]=255;
  }};
  const stroke=(path,col,w)=>{for(let a=1;a<path.length;a++){
   let [x0,y0]=path[a-1].map(Math.round),[x1,y1]=path[a].map(Math.round);
   const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let err=dx+dy;
   for(let iter=0;iter<130;iter++){dot(x0,y0,col,w);if(x0===x1&&y0===y1)break;let e=2*err;if(e>=dy){err+=dy;x0+=sx}if(e<=dx){err+=dx;y0+=sy}}
  }};
  const marks=DETAILS[kind];for(let j=0;j<marks.length;j+=4){const line=marks[j],w=marks[j+1],col=cols[marks[j+2]];
   stroke(line,col,w);if(marks[j+3])stroke(line.map(([x,y])=>[x-1,y-2]),cols[3],1)
  }
  // Material-specific anatomy. Deliberately regular biological growth rules.
  if(FLUID.has(kind)){
   for(let a=0;a<10;a++){const x=24+(a*13)%25,y=28+(a*17)%23;
    dot(x,y,a%3===0?cols[3]:cols[1],a%4===0?2:1);
    if(a%3===0)dot(x-1,y-2,cols[2]);
   }
  }
  if(FIBER.has(kind))for(let j=0;j<8;j++){
   const x=16+j*5,y=24+(j%3)*7;stroke([[x,y],[x+3,y+7],[x+1,y+15]],j%2?cols[2]:cols[0],1);
  }
  if(PRISM.has(kind))for(let j=0;j<6;j++){
   const x=16+j*7,y=17+(j%4)*5;stroke([[x,y],[x+2,y+10]],cols[3],1);
  }
  if(kind==='honeycomb')for(let row=0;row<4;row++)for(let col=0;col<4;col++){
   const x=20+col*11+(row%2?5:0),y=22+row*10;
   if(x>57||y>56)continue;
   stroke([[x-3,y-2],[x,y-4],[x+4,y-2],[x+4,y+2],[x,y+4],[x-3,y+2],[x-3,y-2]],cols[0],1);
   dot(x-1,y-1,cols[2],1);
  }
  if(['mushroom','fungal_tower'].includes(kind))for(let i=0;i<7;i++){
   const x=17+i*6,y=30+Math.round(Math.sin(i*.7)*2);stroke([[x,y],[x+1,y+3]],cols[3],1)
  }
  if(kind==='rock'||kind==='fossil_plate')for(let i=0;i<7;i++){
   const x=18+(i*11)%35,y=27+(i*7)%24;stroke([[x,y],[x+2,y-1]],cols[0],1)
  }
  if(stage>0){ // Distinct cracks expose an internal dark tissue seam.
   const crackA=[[24,25],[32,31],[27,38],[36,43]],crackB=[[47,23],[42,32],[49,37],[40,49]];
   stroke(crackA,cols[0],stage===2?2:1);stroke(crackA.map(([x,y])=>[x-1,y-1]),cols[2],1);
   if(stage===2){stroke(crackB,cols[0],2);stroke(crackB.map(([x,y])=>[x-1,y-1]),cols[3],1)}
  }
  g.putImageData(im,0,0);build.set(key,c);stats.artworks=build.size;return c;
 }
 function scaled(kind,stage,sz){const n=sz<=30?24:sz<=44?36:72,key=kind+'|'+stage+'|'+n;if(lod.has(key)){stats.cacheHits++;return lod.get(key)}
  const original=engrave(kind,stage);if(n===N){lod.set(key,original);stats.lods=lod.size;return original}
  const p=original.getContext('2d').getImageData(0,0,N,N).data;
  const out=canvas(n),g=out.getContext('2d',{willReadFrequently:true}),im=g.createImageData(n,n),d=im.data,f=N/n;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let a=0,r=0,b=0,green=0,peak=0;
   for(let yy=0;yy<f;yy++)for(let xx=0;xx<f;xx++){
    const k=((y*f+yy)*N+x*f+xx)*4,aa=p[k+3];if(aa<=96)continue;
    a++;r+=p[k];green+=p[k+1];b+=p[k+2];peak=Math.max(peak,(p[k]+p[k+1]+p[k+2])/3);
   }
   const q=(y*n+x)*4;if(a<=f*f*.34)continue;
   d[q]=Math.round(r/a);d[q+1]=Math.round(green/a);d[q+2]=Math.round(b/a);d[q+3]=255;
   // Preserve the brightest intentional specular at native game size.
   if(peak>226&&a>=Math.ceil(f*f*.66)){for(let j=0;j<3;j++)d[q+j]=Math.round(Math.min(255,d[q+j]*1.13))}
  }
  g.putImageData(im,0,0);lod.set(key,out);stats.lods=lod.size;return out;
 }
 function hurtFrame(kind,stage,sz){
  const key=kind+'|'+stage+'|'+(sz<=30?24:sz<=44?36:72);if(hitFrames.has(key))return hitFrames.get(key);
  const orig=scaled(kind,stage,sz),frame=canvas(orig.width),gc=frame.getContext('2d',{willReadFrequently:true});gc.drawImage(orig,0,0);
  const im=gc.getImageData(0,0,frame.width,frame.height),d=im.data;
  for(let k=0;k<d.length;k+=4){if(d[k+3]<80){d[k+3]=0;continue}
   d[k]=Math.round(d[k]*.52+228*.48);d[k+1]=Math.round(d[k+1]*.63+145*.37);d[k+2]=Math.round(d[k+2]*.70+95*.30);
  }gc.putImageData(im,0,0);hitFrames.set(key,frame);return frame;
 }
 const previous=drawBreakableProp;
 drawBreakableProp=function(ctx,p,t=0){if(!p||!valid.has(p.kind)||p.dead)return previous.apply(this,arguments);
  const hp=CL((Number(p.hp)||0)/Math.max(1,Number(p.maxhp)||1),0,1),stage=hp<.34?2:hp<.68?1:0;
  const radius=CL(Number(p.r)||10,7,26),sz=Math.round(radius*2.9),im=scaled(p.kind,stage,sz);
  const flash=CL((Number(p.hitFlash)||0)/.12,0,1);
  ctx.save();try{
   if(typeof Spr!=='undefined'&&Spr.shadow)Spr.shadow(ctx,p.x,p.y+radius*.7,radius*.95,radius*.25,.23);
   ctx.imageSmoothingEnabled=false;
   const sway=(['aphid','acid_sac','spore_sac','fungal_tower','alarm_node','vault_core'].includes(p.kind)?Math.sin((Number(t)||0)*2+Number(p.wob||0))*.38:0);
   ctx.translate(Math.round(p.x),Math.round(p.y+sway));
   if(flash>0){ // Dark chitin-revealing feedback, never a white filter or card.
    ctx.translate(Math.round(flash*Math.sin(t*19+radius)*1.2),0)
   }
   ctx.drawImage(im,-Math.round(sz/2),-Math.round(sz/2),sz,sz);
   if(flash>0){ // Alpha-locked image overlay: NEVER composite a rectangle over the scene.
    ctx.globalAlpha=flash*.43;
    ctx.drawImage(hurtFrame(p.kind,stage,sz),-Math.round(sz/2),-Math.round(sz/2),sz,sz);
    stats.hurt++;
   }
   stats.draws++;
  }finally{ctx.restore()}
 };
 function audit(){let count=0,fail=[],hashes=new Set(),badCorners=0;
  for(const kind of K)for(let stage=0;stage<3;stage++)for(const radius of[7,11,17,26]){
   const sz=Math.round(radius*2.9),sprite=scaled(kind,stage,sz),d=sprite.getContext('2d').getImageData(0,0,sprite.width,sprite.height).data;
   let alpha=0,minx=99,miny=99,maxx=-1,maxy=-1,light=0,corner=0,hash=2166136261;
   for(let y=0;y<sprite.height;y++)for(let x=0;x<sprite.width;x++){
    const i=(y*sprite.width+x)*4;if(d[i+3]<=120)continue;
    alpha++;light+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];
    minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);
    if((x<2||x>=sprite.width-2)&&(y<2||y>=sprite.height-2))corner++;
    hash=Math.imul(hash^d[i]^((d[i+1]<<8)|d[i+2]<<16),16777619)>>>0;
   }
   count++;hashes.add(kind+'-'+stage+'-'+hash);
   if(alpha<15||maxx-minx<4||maxy-miny<4||corner>10||light/Math.max(1,alpha)>246){
    fail.push({kind,stage,radius,alpha,bounds:[minx,miny,maxx,maxy],corner});
   }
  }
  stats.auditCases+=count;stats.auditFailures+=fail.length;stats.unique=hashes.size;
  return{version:stats.version,cases:count,unique:hashes.size,failed:fail.length,failures:fail.slice(0,15),cachedNativeArt:stats.artworks,lodFrames:stats.lods};
 }
 window.__AZ_ECO_ATELIER347=Object.freeze({stats,kinds:K.slice(),engrave,scaled,audit});
 document.documentElement.dataset.azPixelAtelier=stats.version;
})();
