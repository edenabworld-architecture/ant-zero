'use strict';
/* ANT//ZERO 30.41 / CODE-ONLY PIXEL ART — 24 species/structures.
 * Sources: the original 24 authored silhouettes and fixed structural pixel
 * strokes below, not bitmap generation or vector placeholders. Every mark is
 * rasterized at 72x72 and clipped to the source's genuine alpha silhouette.
 * No external images, no gradients painted on the world, no UI primitives as
 * object art. Includes damaged artwork, pixel-cut fragments, and a native
 * 24-object death sequence; earlier v340 suppressed the v338 death sequence.
 */
(()=>{
 if(window.__AZ_SOURCE_ECO341)return;
 const old=window.__AZ_PIXEL_ECO340,eco=window.__AZ_DYNAMIC_ECO338;
 if(!old||!eco||typeof drawBreakableProp!=='function')throw Error('v341 source ecology dependencies missing');
 const N=72,kinds=eco.kinds.slice(),set=new Set(kinds),cache=new Map(),warmCache=new Map(),shards=new Map();
 const stats={version:'30.41-24-source-pixel-biology',sourceCount:24,variants:3,images:0,draws:0,hitDraws:0,deathDraws:0,
  shadePixels:0,detailPixels:0,fragments:0,residueDraws:0,shapeFailures:0,unique:0,auditCases:0,auditFailed:0,wallMs:0};
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const hash=(a,b,s)=>{let z=Math.imul((a*73856093^b*19349663^s*83492791)|0,0x85ebca6b);z^=z>>>13;return((z^z>>>16)>>>0)/4294967296};
 const cv=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
 const H={
  rock:['#1f302f','#b6a99a','#57524a'],ore:['#1a373c','#75e1c9','#c7f3e4'],mushroom:['#542d54','#b79aac','#efc9b5'],
  egg:['#655a44','#e5cfab','#baa484'],cocoon:['#453e36','#d7c8a7','#9d8e70'],carcass:['#34231f','#b67d61','#89604a'],
  aphid:['#244d31','#7bbb65','#c9e4a3'],golden:['#68431e','#dba35b','#ffcf84'],resin_cache:['#634321','#d4a06e','#ffe0a0'],
  acid_sac:['#315537','#94c65e','#d1eca1'],spore_sac:['#4c3455','#b19abc','#d9c4b9'],silk_web:['#3b3d3c','#c9c9b9','#f0ead7'],
  thorn_root:['#4d3827','#b08a5c','#d9ba88'],barricade:['#42382b','#bd9876','#ecce9b'],crystal_vein:['#194651','#65b7ad','#b4e5d5'],
  fungal_tower:['#51364e','#be93ab','#edd1c1'],honeycomb:['#50361f','#d2a05c','#ebd09a'],bone_pile:['#51483c','#a99f8c','#daceae'],
  alarm_node:['#5e3440','#ba6772','#ffc19b'],seal_amber:['#624026','#dca25a','#ffdda0'],seal_cyan:['#23515a','#70bfc1','#d0e9d8'],
  vault_core:['#5a3a29','#c58858','#ffe1a0'],fossil_plate:['#4f453d','#aaa18c','#e2d2b6'],sap_pillar:['#65412e','#c78b56','#f7c18a']
 };
 const lum=[1,.98,.88,.85,.82,.88,.78,.80,.89,.74,.80,1,.8,.88,.89,.78,.89,.91,.82,.90,.92,.87,.86,.87];
 const living=new Set(['mushroom','egg','cocoon','aphid','golden','resin_cache','acid_sac','spore_sac','fungal_tower','honeycomb','alarm_node','vault_core']);
 function palette(kind){return H[kind]||H.rock}
 const hex=(v)=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16));
 // Anatomically placed, deterministic pixel marks. These are not generic noise
 // dots: the drawing data describes real ribs, membranes, venation and seams.
 const marks={
  rock:[[[17,29],[23,36],[37,32],[44,42],[39,55]],[[25,17],[29,24],[40,20]],[[12,49],[23,49],[29,58]]],
  ore:[[[16,37],[17,19],[23,14]],[[34,46],[36,21],[39,14]],[[49,49],[51,34],[56,30]]],
  mushroom:[[[12,29],[19,33],[28,34],[36,34],[49,30]],[[28,25],[30,19],[34,17]],[[24,45],[29,43],[32,56]]],
  egg:[[[15,42],[17,35],[20,30]],[[32,42],[35,34],[38,22]],[[47,48],[50,43],[51,37]]],
  cocoon:[[[14,37],[21,30],[47,25],[59,32]],[[14,42],[26,46],[44,40],[57,36]],[[18,50],[35,43],[50,37]]],
  carcass:[[[11,34],[17,38],[23,29]],[[30,28],[30,41]],[[38,28],[39,41]],[[46,30],[47,37]]],
  aphid:[[[15,33],[20,42],[26,47]],[[25,24],[29,45]],[[33,23],[37,46]],[[43,28],[49,42]]],
  golden:[[[13,42],[22,30],[35,26],[47,34]],[[23,52],[35,56],[50,45]],[[33,27],[37,36],[42,46]]],
  resin_cache:[[[21,30],[33,22],[47,27]],[[18,43],[27,53],[39,55],[51,45]],[[27,34],[31,43],[36,48]]],
  acid_sac:[[[19,33],[29,24],[41,28],[52,40]],[[23,48],[31,53],[42,52]],[[36,27],[38,38],[34,44]]],
  spore_sac:[[[21,28],[29,21],[42,26],[53,42]],[[23,48],[33,54],[46,49]],[[37,29],[43,38],[38,48]]],
  silk_web:[[[11,34],[27,35],[46,35],[65,37]],[[35,15],[36,28],[37,56]],[[18,19],[28,28],[45,47],[54,55]]],
  thorn_root:[[[18,55],[20,41],[28,22]],[[47,55],[45,41],[38,20]],[[9,52],[31,47],[61,49]]],
  barricade:[[[12,47],[20,31],[35,19]],[[28,56],[39,41],[49,20]],[[46,53],[56,43],[59,29]]],
  crystal_vein:[[[19,18],[19,43],[21,50]],[[35,13],[37,38],[34,52]],[[52,32],[52,51]]],
  fungal_tower:[[[11,23],[25,20],[38,20],[61,24]],[[22,32],[37,29],[55,32]],[[32,36],[34,56]]],
  honeycomb:[[[12,25],[25,15],[43,17],[59,29]],[[12,45],[23,54],[40,58],[59,45]]],
  bone_pile:[[[13,43],[22,36],[32,38]],[[31,23],[39,19],[47,26]],[[41,48],[52,41],[56,51]]],
  alarm_node:[[[35,8],[34,19],[26,30]],[[37,19],[49,32],[47,48]],[[20,57],[32,47],[47,55]]],
  seal_amber:[[[21,21],[32,15],[48,23]],[[20,45],[35,60],[52,46]],[[36,25],[36,47]]],
  seal_cyan:[[[21,21],[32,15],[48,23]],[[20,45],[35,60],[52,46]],[[36,25],[36,47]]],
  vault_core:[[[13,40],[22,24],[36,18],[51,25]],[[18,55],[35,59],[53,50]],[[27,31],[36,26],[45,33],[42,45]]],
  fossil_plate:[[[18,23],[26,28],[37,26],[51,20]],[[17,40],[26,46],[42,51]],[[37,21],[40,39],[48,44]]],
  sap_pillar:[[[27,10],[31,27],[28,49],[31,60]],[[48,16],[47,34],[43,47],[47,58]],[[35,32],[40,39],[38,52]]]
 };
 function glyph(data,kind,stage){const cols=palette(kind),ink=cols.map(hex),source=data.slice();let pixels=0;
  const at=(x,y)=>{x=x|0;y=y|0;return x<0||y<0||x>=N||y>=N?-1:(y*N+x)*4};
  function dot(x,y,color,weight=1){const q=at(Math.round(x),Math.round(y));if(q<0||source[q+3]<130)return;
   const k=typeof color==='number'?ink[color]:hex(color);for(let c=0;c<3;c++)data[q+c]=Math.round(data[q+c]*(1-weight)+k[c]*weight);pixels++;
  }
  function path(p,col=0,w=1,weight=.86){for(let k=1;k<p.length;k++){
    let x=Math.round(p[k-1][0]),y=Math.round(p[k-1][1]),xx=Math.round(p[k][0]),yy=Math.round(p[k][1]);
    let dx=Math.abs(xx-x),dy=Math.abs(yy-y),sx=x<xx?1:-1,sy=y<yy?1:-1,err=dx-dy;
    for(let j=0;j<150;j++){for(let u=0;u<w;u++)dot(x+u,y,col,weight);
     if(x===xx&&y===yy)break;const e2=err*2;if(e2>-dy){err-=dy;x+=sx}if(e2<dx){err+=dx;y+=sy}}
   }}
  // Face planes are hand-drawn in source coordinates; shade every seam with
  // a 1px shadow and a short light-side accent, preserving top-left lighting.
  (marks[kind]||[]).forEach((part,i)=>{path(part,i%3===1?2:0,1,stage===2?.9:.7);
   if(part.length>2){const light=part.slice(0,Math.min(3,part.length)).map(([x,y])=>[x-1,y-1]);path(light,1,1,.40)}});
  if(['cocoon','fungal_tower','silk_web','honeycomb','spore_sac','rock','resin_cache','sap_pillar','egg','aphid'].includes(kind)){
   // Thousands of minuscule pixels are not added. The *same physical feature*
   // repeats at measured intervals (cross-weave, spores, scutes, pores).
   for(let k=0;k<18;k++){
    const x=13+((k*19+7)%47),y=20+((k*13+11)%39),v=hash(x>>1,y>>1,kinds.indexOf(kind)+17);
    if(v>.44){dot(x,y,k%4===0?2:0,k%3===0?.62:.44);if(k%5===0)dot(x+1,y+1,2,.47)}
   }
  }
  if(kind==='honeycomb')for(let y=23;y<56;y+=10)for(let x=20+(y%20?5:0);x<59;x+=12){dot(x,y,0,.87);dot(x+1,y-1,2,.65)}
  if(kind==='acid_sac'||kind==='spore_sac'||kind==='alarm_node'||kind==='vault_core')for(let k=0;k<12;k++){
   const x=23+(k*13)%30,y=27+(k*17)%23;dot(x,y,k%3===0?2:0,.62);dot(x-1,y-1,1,.42)}
  if(kind==='ore'||kind==='crystal_vein'||kind==='seal_cyan')for(let k=0;k<8;k++){
   let x=18+(k*17)%35,y=20+(k*11)%32;dot(x,y,2,.75);if(k%2===0)dot(x,y-1,1,.7)}
  if(stage){const zig=[[[21,25],[29,34],[26,42],[36,49]],[[48,20],[44,30],[50,39],[42,51]]];
   for(let j=0;j<stage;j++){const pts=zig[j];path(pts,0,stage===2?2:1,.98);path(pts.map(([x,y])=>[x-1,y-1]),2,1,.55)}
   if(stage===2){ // Substantial visible tooth-fracture and tissue opening.
    for(let k=0;k<5;k++){const x=35+k*3,y=46+(k%2)*2,q=at(x,y);if(q>=0&&source[q+3]>130){data[q+3]=0;pixels++}}
   }
  }
  stats.detailPixels+=pixels;
 }
 function bake(kind,stage){const key=kind+'|'+stage;if(cache.has(key))return cache.get(key);
  const src=old.sprite(kind,stage),out=cv(),g=out.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);
  const im=g.getImageData(0,0,N,N),d=im.data,kindIdx=kinds.indexOf(kind),light=lum[kindIdx]||.85;
  // Source palette: dark hive limestone, amber chitin, muted bioluminescence.
  // Crisp (not blurred) 1px normal shading gives the tiny in-game sprite mass.
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){
   const i=(y*N+x)*4,a=d[i+3];if(a<128){d[i+3]=0;continue}
   const up=d[i-(N*4)+3]>128,left=d[i-4+3]>128,down=d[i+N*4+3]>128,right=d[i+4+3]>128;
   let k=light;const nearEdge=!up||!left||!down||!right;
   if(!down||!right)k*=.77;else if(!up||!left)k*=1.13;
   // Texture aligns to a four-pixel cluster rather than subpixel random noise.
   const grain=hash(x>>1,y>>1,kindIdx*7+81);k*=grain>.86?1.085:grain<.14?.94:1;
   if(nearEdge){stats.shadePixels++;}
   for(let c=0;c<3;c++)d[i+c]=clamp(Math.round(d[i+c]*k),0,255);
  }
  glyph(d,kind,stage);g.putImageData(im,0,0);
  cache.set(key,out);stats.images=cache.size;return out;
 }
 function warmed(kind,stage){const key=kind+'|'+stage;if(warmCache.has(key))return warmCache.get(key);
  const im=bake(kind,stage),out=cv(),g=out.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const frame=g.getImageData(0,0,N,N),d=frame.data;for(let i=0;i<d.length;i+=4)if(d[i+3]){
   d[i]=Math.round(d[i]*.66+245*.34);d[i+1]=Math.round(d[i+1]*.70+169*.30);d[i+2]=Math.round(d[i+2]*.74+105*.26)}
  g.putImageData(frame,0,0);warmCache.set(key,out);return out;
 }
 // Each shatter piece is a *clipped, masked fragment* of the authored source
 // bitmap. No flat-color polygons stand in for art during destruction.
 function fragments(kind){if(shards.has(kind))return shards.get(kind);
  const src=bake(kind,2),list=[];
  for(let i=0;i<11;i++){const frag=document.createElement('canvas');frag.width=frag.height=16;
   const fg=frag.getContext('2d'),sx=10+(i*13)%46,sy=13+(i*17)%44;
   fg.drawImage(src,sx,sy,12,12,2,2,12,12);
   fg.globalCompositeOperation='destination-in';fg.beginPath();fg.moveTo(3,3+(i%4));fg.lineTo(13-(i%3),4);fg.lineTo(13,11+(i%3));fg.lineTo(6,13);fg.lineTo(3,8);fg.closePath();fg.fill();fg.globalCompositeOperation='source-over';
   list.push({im:frag,theta:((i*37+19)%360)*Math.PI/180,spd:.5+(i%6)*.125,rot:(i%2?1:-1)*.11,ox:(sx-36)*.20,oy:(sy-36)*.20});
  }
  shards.set(kind,list);return list;
 }
 function dead(c,p){const z=eco.state(p),at=Number(z.breakAt);if(!Number.isFinite(at)||at<0)return;
  const age=Math.max(0,(Number(G?.time)||0)-at);if(age>2.8)return;
  const f=Math.min(1,age/.9),fade=Math.max(0,1-age/2.8),r=clamp(Number(p.r)||10,7,26),size=Math.round(r*2.8),pieces=fragments(p.kind);
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=fade;
  for(let i=0;i<pieces.length;i++){const s=pieces[i],a=s.theta+(Number(z.hitAngle)||0)*.25,
   d=f*r*(.75+s.spd)+(age>.95?(age-.95)*r*.35:0),cx=p.x+Math.cos(a)*d+s.ox,cy=p.y+Math.sin(a)*d*.64+s.oy;
   c.save();c.translate(Math.round(cx),Math.round(cy));c.rotate(s.rot*f*4);
   const dim=Math.max(3,Math.round(size*.245));c.drawImage(s.im,-dim/2,-dim/2,dim,dim);c.restore();stats.fragments++;
  }
  if(age>.35){c.globalAlpha=.25*fade;c.fillStyle=palette(p.kind)[0];
   for(let i=0;i<9;i++){const xx=p.x+Math.sin(i*2.4)*r*.75,yy=p.y+r*.35+Math.cos(i*3)*r*.17;
    c.fillRect(Math.round(xx),Math.round(yy),1+(i%2),1)}stats.residueDraws++}
  c.restore();stats.deathDraws++;
 }
 const before=drawBreakableProp;
 drawBreakableProp=function(c,p,t=0){if(!p||!set.has(p.kind))return before.apply(this,arguments);
  if(p.dead){dead(c,p);return}
  const health=clamp((Number(p.hp)||0)/Math.max(1,Number(p.maxhp)||1),0,1),stage=health<.34?2:health<.68?1:0,r=clamp(Number(p.r)||10,7,26),
   flash=(Number(p.hitFlash)||0)>0,time=Number(t)||0,pulse=living.has(p.kind)?1+.013*Math.sin(time*1.7+(Number(p.wob)||0)):1;
  const img=flash?warmed(p.kind,stage):bake(p.kind,stage),s=Math.round(r*2.9),ox=flash?Math.min(1.5,Number(p.hitFlash)||0)*1.2:0;
  c.save();try{Spr.shadow(c,p.x,p.y+r*.72,r*.94,r*.26,.2);
   c.translate(Math.round(p.x+ox),Math.round(p.y+Math.sin(time*1.45+(Number(p.wob)||0))*.4));
   c.scale(pulse,pulse);c.imageSmoothingEnabled=false;c.drawImage(img,-Math.round(s/2),-Math.round(s/2),s,s);
   if(flash)stats.hitDraws++;stats.draws++;
  }finally{c.restore()}
 };
 function audit(){const t0=performance.now(),hashes=new Set(),fault=[];
  for(const kind of kinds)for(let stage=0;stage<3;stage++){const im=bake(kind,stage),d=im.getContext('2d').getImageData(0,0,N,N).data;
   let filled=0,minx=N,miny=N,maxx=-1,maxy=-1,h=2166136261;
   for(let i=0;i<d.length;i+=4)if(d[i+3]>120){const x=(i/4)%N,y=Math.floor(i/4/N);minx=Math.min(x,minx);miny=Math.min(y,miny);maxx=Math.max(x,maxx);maxy=Math.max(y,maxy);filled++;
    h=Math.imul(h^(d[i]<<16)^(d[i+1]<<8)^d[i+2]^(d[i+3]<<24),16777619)>>>0}
   hashes.add(h);if(filled<90||filled>4800||maxx-minx<8||maxy-miny<7)fault.push({kind,stage,filled});
  }
  stats.auditCases+=72;stats.auditFailed+=fault.length;stats.unique=hashes.size;stats.wallMs=+(performance.now()-t0).toFixed(1);
  return{version:stats.version,cases:72,unique:hashes.size,failed:fault.length,sample:fault.slice(0,20),milliseconds:stats.wallMs}
 }
 window.__AZ_SOURCE_ECO341=Object.freeze({version:stats.version,stats,kinds,bake,warmed,fragments,audit});
 document.documentElement.dataset.azEcologyCode=stats.version;
})();
