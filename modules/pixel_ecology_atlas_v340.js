'use strict';
/* ANT//ZERO 30.40 — wholly source-authored, deterministic native pixel ecology.
 * 24 biologically distinct shapes, staged tissue damage, three-shade material
 * micro-geometry, edge light, anatomical marks, all rendered from this code.
 * NO image-generation service, vector CSS cards, procedural stand-in rectangles,
 * third party sprites or new downloaded assets.  The source IS the art master.
 * Cached 72x72 RGBA 2D sprites are drawn nearest-neighbour at native game scale.
 */
(()=>{
 if(window.__AZ_PIXEL_ECO340)return;
 if(!window.__AZ_DYNAMIC_ECO338 || typeof drawBreakableProp!=='function')throw Error('Pixel ecology requires native ecology 30.38');
 const kinds=window.__AZ_DYNAMIC_ECO338.kinds.slice(),N=72,TA=Math.PI*2, cache=new Map();
 const stats={version:'30.40-source-pixel-ecology',types:kinds.length,cached:0,draws:0,hurtDraws:0,breathing:0,deterministic:0,auditCases:0,auditFailed:0,auditUnique:0};
 const palettes={
  slate:['#151d21','#293c42','#47636b','#74928d','#bed0b5','#e2d5b6'],
  stone:['#211f24','#3d383b','#686363','#928b77','#c1b79a','#eee0bd'],
  shell:['#261d20','#4c3430','#81543e','#ac7550','#deb18a','#f5d3a3'],
  amber:['#291d19','#56341f','#98542c','#d18a35','#ffc869','#ffedac'],
  bone:['#282525','#555044','#877d69','#b6a88c','#ddceb0','#fff2d2'],
  acid:['#192b22','#294b32','#457b40','#76b34e','#b4e47c','#efffbb'],
  spore:['#292032','#513c60','#805c8e','#b285b4','#e0b5d6','#ffeddb'],
  tide:['#182a34','#294f59','#397d8b','#54b5be','#92ebdf','#d9fff7'],
  silk:['#292930','#565b5b','#91948d','#c0c7b7','#e8e5cf','#fffbe7'],
  bark:['#281f1d','#4b3327','#745038','#a37a4d','#cba66d','#f3d5a1'],
  blood:['#261a24','#522936','#8c3e50','#be6871','#e8a28d','#ffe1be']
 };
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const random=(a,b,s)=>{let z=Math.imul((a*374761393+b*668265263+s*2246822519)|0,326648991);z^=z>>>13;z=Math.imul(z,668265263);return((z^(z>>>16))>>>0)/4294967295};
 const hex=h=>[1,3,5].map(q=>parseInt(h.slice(q,q+2),16));
 const c2d=()=>{const c=document.createElement('canvas');c.width=c.height=N;return[c,c.getContext('2d',{willReadFrequently:true})]};
 const ell=(g,x,y,w,h,col='#fff',rotation=0)=>{g.beginPath();g.ellipse(x,y,Math.max(.3,w),Math.max(.3,h),rotation,0,TA);g.fillStyle=col;g.fill()};
 const poly=(g,pts,col='#fff')=>{g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();g.fillStyle=col;g.fill()};
 const line=(g,pts,col,w=1)=>{g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()};
 function maskLayer(g,material,key,draw,params={}){
  const [m,mc]=c2d();draw(mc);const mask=mc.getImageData(0,0,N,N).data;
  const [a,ag]=c2d(),im=ag.createImageData(N,N),dst=im.data,pal=palettes[material]||palettes.stone,colors=pal.map(hex),rough=params.rough??.25;
  const cx=params.cx??36,cy=params.cy??36,rx=params.rx??29,ry=params.ry??28,materialHash=key*37+91;
  let painted=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=(y*N+x)*4;if(mask[i+3]<90)continue;
   const edge=(x===0||x===N-1||y===0||y===N-1||mask[i+3-4]<90||mask[i+3+4]<90||mask[i+3-N*4]<90||mask[i+3+N*4]<90);
   const near=(x>1&&x<N-2&&y>1&&y<N-2) &&
     (mask[i+3-8]<90||mask[i+3+8]<90||mask[i+3-N*8]<90||mask[i+3+N*8]<90);
   const nx=(x-cx)/rx,ny=(y-cy)/ry,grain=random(x>>1,y>>1,materialHash),fleck=random(x,y,materialHash+177);
   let lum=.59-.23*nx-.31*ny+.21*(1-Math.min(1,Math.hypot(nx,ny)))-.13*rough;
   lum+=(grain-.5)*rough*.83;
   if(material==='slate'||material==='stone'||material==='bark')lum+=(fleck-.5)*.17;
   if(material==='silk')lum+=.07;
   let index=edge?0:near?1:clamp(Math.floor(lum*6.65),1,5);
   if(material==='silk'&&edge)index=3+(fleck>.7?1:0); // thin fibres must read on dark caves
   if(!edge&&index>1&&fleck>.986)index=clamp(index+1,1,5);
   const color=colors[index];dst[i]=color[0];dst[i+1]=color[1];dst[i+2]=color[2];dst[i+3]=255;painted++;
  }
  ag.putImageData(im,0,0);g.drawImage(a,0,0);return painted;
 }
 function elements(g,kind,seed){
  const sh=(material,key,cb,p={})=>maskLayer(g,material,seed+key,cb,p);
  const E=(m,k,x,y,w,h,r=0,p={})=>sh(m,k,c=>ell(c,x,y,w,h,'#fff',r),{cx:x,cy:y,rx:w,ry:h,...p});
  const P=(m,k,pts,p={})=>sh(m,k,c=>poly(c,pts),p);
  const L=(m,k,pts,w=2,p={})=>sh(m,k,c=>line(c,pts,'#fff',w),p);
  const D=(x,y,c,size=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),size,size)};
  const veins=(n,col,off=0)=>{for(let j=0;j<n;j++){const yy=23+j*5+off;line(g,[[29,yy],[35,yy+2],[42,yy-2],[47,yy+1]],col,1)}};
  const prick=(x,y,flip=1)=>P('bone',seed+x*31+9,[[x,y],[x+4*flip,y-10],[x+7*flip,y+3]]);
  const organicBase=()=>{L('bark',1,[[12,60],[24,44],[37,51],[55,58]],5);L('bark',2,[[22,56],[16,35],[29,22]],3);L('bark',3,[[44,55],[51,36],[43,21]],3)};
  switch(kind){
   case 'rock':
    P('stone',1,[[7,50],[6,34],[18,18],[33,10],[49,15],[62,34],[57,54],[35,63],[18,59]]);
    P('slate',2,[[17,19],[33,11],[49,16],[44,34],[24,36],[11,31]]);
    P('stone',3,[[24,36],[44,35],[58,51],[35,60],[14,53]]);
    line(g,[[14,33],[22,37],[30,35],[36,40],[39,55]],'#342c2b',2);line(g,[[22,19],[30,18],[35,22]],'#d1c4a5',1);break;
   case 'ore':
    P('slate',1,[[8,55],[10,34],[21,24],[39,29],[58,39],[64,54],[37,64]]);
    for(const [x,y,w,h] of [[17,19,12,28],[35,12,12,38],[50,24,11,29]]){
     P('tide',x,[[x-w/2,y+h],[x-w*.5,y+7],[x+1,y],[x+w*.62,y+9],[x+w/2,y+h]],{cx:x,cy:y+16,rx:19,ry:28});
     line(g,[[x+1,y+2],[x+1,y+h-3]],'#b5f4df',1);
    }break;
   case 'mushroom':
    L('bone',1,[[32,56],[33,38],[30,23]],9);L('bone',2,[[49,56],[49,43]],5);
    E('spore',3,29,27,26,15,-.13);E('spore',4,50,42,13,9,.17);
    E('blood',5,29,31,25,7);veins(3,'#edd1dc',-6);
    for(let i=0;i<9;i++){const x=11+i*4.2,y=26+Math.sin(i*2.4)*6;D(x,y,'#e9c6c9',i%3===0?2:1)}break;
   case 'egg':
    organicBase();for(const [x,y,w,h] of [[18,40,10,17],[34,30,13,23],[49,43,12,18],[29,49,11,16]]){E('bone',x,x,y,w,h,-.2);line(g,[[x-4,y-5],[x-2,y-10],[x+2,y-12]],'#fff4d4',1)}
    for(let i=0;i<11;i++){const x=10+i*5;D(x,62-(i%3)*2,'#7a5739',2)}break;
   case 'cocoon':
    L('bark',1,[[10,49],[28,39],[55,29],[65,36]],4);
    E('silk',2,36,37,28,18,-.28);E('bone',3,36,36,20,13,-.28);
    for(let i=-4;i<=4;i++)line(g,[[20+i*2,49],[25+i*2,23],[48+i*2,25]],i%2?'#a79e88':'#ebe0bf',1);break;
   case 'carcass':
    for(const s of [-1,1])for(let i=0;i<3;i++)L('bark',i+s*9+10,[[30+i*4,34+s*5],[20+i*11,25+s*21],[13+i*13,22+s*23]],2);
    E('shell',14,21,38,17,14);E('shell',15,38,34,9,10);E('bone',16,54,32,11,12);
    for(let i=0;i<5;i++)line(g,[[13+i*4,30],[13+i*4,42]],'#b88d65',1);L('bone',17,[[59,26],[68,17]],2);break;
   case 'aphid':
    for(const s of [-1,1])for(let i=0;i<3;i++)L('bark',3+i+s*7,[[36+i*4,37],[30+i*9,37+s*12],[25+i*11,37+s*18]],2);
    E('acid',11,31,38,23,20);E('acid',12,52,36,12,12);E('acid',13,55,32,5,4);
    for(let i=0;i<5;i++)D(17+i*6,34+(i%2)*6,'#d0eb99',2);
    line(g,[[56,29],[63,18],[69,15]],'#668a4e',2);line(g,[[56,36],[68,26]],'#668a4e',1);break;
   case 'golden':
    organicBase();E('amber',2,35,39,26,20,.12);E('amber',3,28,33,13,14,-.18);
    for(let i=0;i<6;i++){const a=i*TA/6;E('amber',i+8,35+Math.cos(a)*16,39+Math.sin(a)*10,5,6)}
    for(let i=0;i<8;i++)D(20+(i*7)%32,29+(i*11)%25,'#ffe2a1',i%3===0?3:1);break;
   case 'resin_cache':
    organicBase();E('amber',2,36,38,22,23);E('amber',3,30,32,13,17);E('amber',4,45,47,10,12);
    line(g,[[21,37],[28,41],[33,47]],'#ffcf7b',2);break;
   case 'acid_sac':
    organicBase();E('acid',2,38,36,21,24,.12);E('acid',3,23,44,11,12);E('acid',4,52,46,8,10);
    veins(4,'#b3ed7c');for(let i=0;i<10;i++)D(23+(i*17)%32,25+(i*13)%29,'#e3f3a2',i%3===0?2:1);break;
   case 'spore_sac':
    organicBase();E('spore',2,37,37,21,22);E('spore',3,23,39,11,13);E('spore',4,53,39,10,15);
    for(let i=0;i<13;i++){const a=i*2.4;const x=36+Math.cos(a)*15,y=37+Math.sin(a)*13;D(x,y,i%3===0?'#fbe5dc':'#d7a8cf',i%4===0?3:2)}break;
   case 'silk_web':
    for(let i=0;i<12;i++){const a=i*TA/12;L('silk',i,[[36,37],[36+Math.cos(a)*29,37+Math.sin(a)*25]],i%3===0?2:1)}
    for(const r of [9,17,25]){const pts=[];for(let i=0;i<=24;i++){const a=i*TA/24;pts.push([36+Math.cos(a)*r,37+Math.sin(a)*r*.84])}L('silk',r+50,pts,1)}E('bone',73,36,37,7,6);break;
   case 'thorn_root':
    for(const [i,pts] of [ [[17,54],[19,38],[32,17]],[[55,57],[47,34],[41,14]],[[10,54],[33,45],[65,48]],[[29,61],[36,43],[28,26]]].entries())L('bark',i,pts,i%2?7:5);
    for(const [x,y,flip] of [[20,38,-1],[30,19,-1],[43,23,1],[49,39,1],[34,48,-1],[60,45,1]])prick(x,y,flip);break;
   case 'barricade':
    organicBase();P('shell',2,[[12,48],[22,22],[38,16],[49,28],[47,53],[29,62]]);
    P('shell',3,[[35,41],[49,15],[62,29],[60,50],[51,57]]);
    P('bone',4,[[12,49],[21,32],[23,57]]);for(const [x,y,flip] of [[23,20,-1],[40,17,1],[58,27,1]])prick(x,y,flip);
    line(g,[[28,26],[34,40],[27,56]],'#d3a078',2);break;
   case 'crystal_vein':
    P('slate',1,[[8,56],[15,41],[33,35],[54,41],[65,55],[36,64]]);
    for(const [i,x,y,w,h] of [[2,18,23,13,33],[3,35,10,14,47],[4,52,28,13,29]]){
     P('tide',i,[[x-w/2,y+h],[x-w*.6,y+10],[x,y],[x+w*.6,y+12],[x+w/2,y+h]],{cx:x,cy:y+15,rx:20,ry:h});
     line(g,[[x,y+3],[x+1,y+h-4]],'#c6fff3',1);
    }break;
   case 'fungal_tower':
    L('bone',1,[[34,61],[31,40],[35,17]],10);L('bone',2,[[53,56],[52,42],[47,34]],5);
    E('spore',3,34,22,27,13,-.04);E('blood',4,34,29,27,5);E('spore',5,53,40,14,9);
    for(let i=0;i<8;i++){const x=11+i*7;D(x,22+Math.sin(i*3)*5,'#f2cfdb',2)}
    veins(4,'#f4d9e6',-10);break;
   case 'honeycomb':
    organicBase();P('bark',2,[[9,25],[30,13],[56,24],[65,46],[44,62],[17,55]]);
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
     const x=19+col*12+(row%2)*6,y=22+row*10;if(x>59||y>55)continue;
     const pts=[];for(let j=0;j<6;j++){const a=TA*j/6;pts.push([x+Math.cos(a)*6,y+Math.sin(a)*6])}
     P(row%3===0?'amber':'shell',row*7+col+4,pts,{cx:x,cy:y,rx:9,ry:9});
     E('amber',row*15+col+20,x,y,2.5,2.5);
    }break;
   case 'bone_pile':
    P('slate',1,[[8,56],[15,41],[33,45],[52,41],[61,56],[29,64]]);
    for(const [i,x,y,rx,ry] of [[2,20,36,14,16],[3,39,25,17,17],[4,51,43,12,15]]){
     E('bone',i,x,y,rx,ry);E('stone',i+9,x+1,y+1,rx*.5,ry*.49);
    }L('bone',20,[[14,52],[27,44],[49,48],[60,40]],5);break;
   case 'alarm_node':
    for(const [i,s] of [-1,1].entries()){
     L('blood',i+3,[[35,46],[35+s*16,29],[35+s*19,8],[35+s*12,3]],4);
     E('blood',i+12,35+s*12,7,4,5);
    }
    L('bark',21,[[18,60],[29,50],[36,42],[49,53],[59,61]],6);
    E('blood',8,36,39,19,20);E('amber',9,37,35,8,10);
    for(let i=0;i<6;i++)D(24+i*5,39+(i%3)*4,'#ffc599',2);break;
   case 'seal_amber':case 'seal_cyan':{
    const mat=kind==='seal_cyan'?'tide':'amber';organicBase();
    for(let i=0;i<7;i++){const a=TA*i/7;E(mat,i+2,36+Math.cos(a)*15,36+Math.sin(a)*15,9,18,a+Math.PI/2)}
    E('bone',15,36,36,13,13);E(mat,16,36,36,8,9);for(let i=0;i<6;i++){const a=i*TA/6;D(36+Math.cos(a)*5,36+Math.sin(a)*5,kind==='seal_cyan'?'#e4ffff':'#fff2b9',2)}break;
   }
   case 'vault_core':
    organicBase();for(let i=0;i<8;i++){const a=TA*i/8;L('bark',i+15,[[36,36],[36+Math.cos(a)*22,36+Math.sin(a)*25]],5)}
    E('blood',2,36,37,23,25);E('amber',3,36,36,16,18);E('bone',4,36,36,9,10);
    for(let i=0;i<8;i++){const a=i*TA/8;D(36+Math.cos(a)*14,36+Math.sin(a)*16,'#ffce7b',2)}break;
   case 'fossil_plate':
    P('stone',1,[[10,53],[8,32],[23,12],[52,14],[63,33],[58,57],[31,64]]);
    E('bone',2,32,36,16,11);E('stone',3,32,37,9,6);
    for(let i=0;i<6;i++){const x=20+i*5;L('bone',4+i,[[x,30],[x+4,23],[x+12,17]],2);L('bone',17+i,[[x,41],[x+7,49],[x+10,57]],2)}
    line(g,[[14,28],[21,24],[17,20]],'#bda88d',2);break;
   case 'sap_pillar':
    L('bark',1,[[24,64],[22,39],[28,14],[40,6]],13);L('bark',2,[[40,63],[43,43],[49,22],[54,10]],10);
    L('amber',3,[[30,17],[32,35],[38,42],[35,61]],6);E('amber',4,36,45,8,17);E('amber',5,49,48,7,13);
    for(let i=0;i<9;i++)D(24+(i*11)%27,18+(i*17)%44,'#f7ca78',i%4===0?2:1);break;
  }
 }
 function sprite(kind,stage){const key=kind+'|'+stage;if(cache.has(key))return cache.get(key);
  const [cv,g]=c2d(),seed=kinds.indexOf(kind)*97+43;elements(g,kind,seed);
  if(stage){
   const fracture=stage===2?4:2,crack='#171e21',lit='#f2c4a1';
   for(let j=0;j<fracture;j++){
    const x=20+random(j,seed,17)*29,y=21+random(seed,j,33)*27,angle=random(j,seed,41)*TA;
    const pts=[[x,y],[x+Math.cos(angle)*6,y+Math.sin(angle)*7],[x+Math.cos(angle+.7)*11,y+Math.sin(angle+.7)*12]];
    g.save();g.globalCompositeOperation='source-atop';line(g,pts,crack,stage===2?3:2);
    line(g,pts.map(([a,b])=>[a-1,b-1]),lit,1);g.restore();
   }
   if(stage===2){g.save();g.globalCompositeOperation='destination-out';for(let i=0;i<2;i++){
    const x=(i===0?20:53)+random(seed,i,21)*4,y=(i===0?26:50)+random(i,seed,71)*3;
    poly(g,[[x,y],[x+6,y+3],[x+1,y+8]],'#fff');
   }g.restore()}
  }
  cache.set(key,cv);stats.cached=cache.size;return cv;
 }
 const before=drawBreakableProp,LIVING=new Set(['mushroom','egg','cocoon','aphid','resin_cache','acid_sac','spore_sac','fungal_tower','honeycomb','alarm_node','vault_core']);
 drawBreakableProp=function(c,p,t=0){if(!p||p.dead||!kinds.includes(p.kind))return before.apply(this,arguments);
  const health=clamp((+p.hp||0)/Math.max(1,+p.maxhp||1),0,1),stage=health<.34?2:health<.68?1:0,r=clamp(+p.r||10,7,26),pulse=LIVING.has(p.kind)?1+.014*Math.sin(t*1.7+(p.wob||0)):1;
  const im=sprite(p.kind,stage),sz=Math.round(r*2.92),offset=LIVING.has(p.kind)?Math.sin(t*1.45+(p.wob||0))*.6:0;
  c.save();try{
   Spr.shadow(c,p.x,p.y+r*.69,r*1.08,r*.3,.26);
   c.translate(Math.round(p.x),Math.round(p.y+offset));c.scale(pulse,pulse);
   c.imageSmoothingEnabled=false;
   // A filter on an isolated drawImage cannot recolor opaque WORLD pixels.
   if((+p.hitFlash||0)>0){c.filter='brightness(1.3) saturate(.86)';stats.hurtDraws++}
   c.drawImage(im,-sz/2,-sz/2,sz,sz);c.filter='none';
   stats.draws++;if(LIVING.has(p.kind))stats.breathing++;
  }finally{c.restore()}
 };
 function audit(){const errors=[],hashes=new Set();let cases=0;
  for(const kind of kinds)for(let stage=0;stage<3;stage++){
   const im=sprite(kind,stage),d=im.getContext('2d').getImageData(0,0,N,N).data;let count=0,l=0,h=2166136261,bright=0;
   for(let i=0;i<d.length;i+=4){if(d[i+3]>12){count++;if(d[i]>242&&d[i+1]>242&&d[i+2]>235)bright++;
    h=Math.imul(h^d[i]^d[i+1]<<8^d[i+2]<<16^d[i+3]<<24,16777619)>>>0;}}
   cases++;hashes.add(h);if(count<140||count>4300||bright/count>.70)errors.push({kind,stage,count,bright});
  }
  stats.auditCases+=cases;stats.auditFailed+=errors.length;stats.auditUnique=hashes.size;
  return{version:stats.version,cases,unique:hashes.size,failed:errors.length,sample:errors.slice(0,8),sprites:stats.cached};
 }
 const api={version:stats.version,types:kinds.slice(),stats,sprite,audit};window.__AZ_PIXEL_ECO340=Object.freeze(api);
 document.documentElement.dataset.azPixelEcology=stats.version;
})();
