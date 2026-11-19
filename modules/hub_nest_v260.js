/* ANT//ZERO v26.0 — 수직 개미굴 본진 (Claude)
 * 평면 마을식 본진을 지표 → 5층 수직 굴 단면으로 교체한다.
 *  - 지표 출입구(던전 입구) → 중앙 수직 갱도 → 층마다 좌/우 방 (총 9개 시설, 마지막 층은 대광장)
 *  - 시설 단계(HiveHQ.levels 0~9)에 따라 굴이 한 층씩 깊어지며 방이 열린다. 잠긴 방은 청사진 표식으로 위치·조건이 보인다.
 *  - ?nest=all 또는 F8 : 전체 공개(개발·스크린샷용)
 * 이동/상호작용/상점/저장 등 기존 기능은 그대로. 충돌 판정은 굴 마스크(픽셀)로 교체한다.
 * 반드시 hub_unify_v250.js 뒤에 로드. */
(()=>{
'use strict';
if(window.__AZ_HUB_NEST260)return;
const W0=640,H0=360;
/* ───────── 레이아웃 ───────── */
const SURF=34;                       // 지표선 y
const TIER_Y=[84,142,200,258,316];   // 층 중심 y
const TIER_LV=[0,1,3,5,7];           // 개통에 필요한 시설 단계 합계
const SHAFT_X=[320,317,322,318,322,320];
const ROOMS=[
 {id:'board',   t:0,side:-1,cx:172,rx:84,ry:23,name:'원정 게시판',  col:'#ffd98a',floor:'#5c4426',npc:'worker'},
 {id:'home',    t:0,side: 1,cx:468,rx:84,ry:23,name:'나의 둥지',    col:'#ffd46a',floor:'#5a3f2c',npc:null},
 {id:'medic',   t:1,side:-1,cx:172,rx:84,ry:23,name:'의무실',       col:'#7dffb4',floor:'#3f5c3c',npc:'nurse'},
 {id:'merchant',t:1,side: 1,cx:468,rx:84,ry:23,name:'상인 굴',      col:'#ffc04a',floor:'#5c4228',npc:'worker'},
 {id:'nursery', t:2,side:-1,cx:172,rx:84,ry:23,name:'보육실',       col:'#ffb0c0',floor:'#5c3c3a',npc:'nurse'},
 {id:'forge',   t:2,side: 1,cx:468,rx:84,ry:23,name:'갑각 대장간',  col:'#ff8a3a',floor:'#4c3630',npc:'soldier'},
 {id:'research',t:3,side:-1,cx:172,rx:84,ry:23,name:'연구실',       col:'#6ff2ff',floor:'#2c4652',npc:'ranged'},
 {id:'training',t:3,side: 1,cx:468,rx:84,ry:23,name:'훈련장',       col:'#ffd27a',floor:'#6a5a42',npc:'guard'},
 {id:'archive', t:4,side: 0,cx:320,rx:150,ry:22,name:'기록 보관소', col:'#b8a8ff',floor:'#3c3654',npc:'guard'}
];
for(const r of ROOMS){r.cy=TIER_Y[r.t];r.lv=TIER_LV[r.t];r.floorY=r.cy+Math.round(r.ry*.42)}
const byId=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const ENTRANCE={x:320,y:SURF+16};

/* ───────── 유틸 ───────── */
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const lerp=(a,b,t)=>a+(b-a)*t;
const mixc=(a,b,t)=>[lerp(a[0],b[0],t)|0,lerp(a[1],b[1],t)|0,lerp(a[2],b[2],t)|0];
const rgbs=c=>`rgb(${c[0]},${c[1]},${c[2]})`;
const mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function rngF(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const levels=()=>{try{return window.__AZ_HIVE_V41.levels()|0}catch(e){return 0}};
let SHOW_ALL=/[?&]nest=all(?:&|$)/.test(location.search||'');
const roomOpen=(r,lv)=>SHOW_ALL||r.t===0||!!window.__AZ_QUEEN_NEST261?.roomOpen?.(r.id);
const deepestTier=lv=>{let d=0;for(let i=0;i<TIER_LV.length;i++)if(SHOW_ALL||i===0||!!window.__AZ_QUEEN_NEST261?.tierOpen?.(i))d=i;return d};

/* ───────── 굴 모양 → 마스크 ───────── */
function roomPath(g,r,seed){
 const rng=rngF(seed*977+r.cx),n=44,ph=[rng()*6,rng()*6,rng()*6];
 g.beginPath();
 for(let i=0;i<=n;i++){
  const a=i/n*Math.PI*2,k=1+.05*Math.sin(3*a+ph[0])+.04*Math.sin(5*a+ph[1])+.03*Math.sin(2*a+ph[2]);
  // 위쪽은 둥글게, 아래쪽(바닥)은 평평하게
  let sy=Math.sin(a);if(sy>0)sy=Math.pow(sy,.55)*.9;
  const x=r.cx+Math.cos(a)*r.rx*k,y=r.cy+sy*r.ry*k;
  i?g.lineTo(x,y):g.moveTo(x,y);
 }
 g.closePath();
}
function drawShape(g,lv){
 // 갱도
 const D=deepestTier(lv),endY=TIER_Y[D]+(D===4?10:14);
 g.lineCap='round';g.lineJoin='round';g.lineWidth=28;g.beginPath();
 g.moveTo(SHAFT_X[0],SURF-8);
 for(let i=0;i<=D;i++)g.lineTo(SHAFT_X[i+1],Math.min(endY,TIER_Y[i]+(i===D?14:30)));
 g.stroke();
 for(const r of ROOMS){
  if(!roomOpen(r,lv))continue;
  roomPath(g,r,7);g.fill();
  if(r.side){ // 갱도와 방을 잇는 통로
   const sx=SHAFT_X[r.t+1]||320,ex=r.cx-r.side*r.rx*.55;
   const fy=r.cy+Math.round(r.ry*.42)+1;g.beginPath();g.moveTo(sx,fy);g.lineTo(ex,fy);g.lineTo(ex,fy-14);g.quadraticCurveTo((sx+ex)/2,fy-22,sx,fy-13);g.closePath();g.fill();
  }
 }
}

/* ───────── 지형 페인터 (제한 팔레트 + 군집 노이즈 + 베이어 디더) ───────── */
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const bay=(x,y)=>(BAYER[(y&3)*4+(x&3)]+.5)/16;
function vnoise(seed){
 const rng=rngF(seed),N=64,G=new Float32Array(N*N);for(let i=0;i<N*N;i++)G[i]=rng();
 const g=(x,y)=>G[((y&63)<<6)|(x&63)],sm=t=>t*t*(3-2*t);
 return(x,y)=>{const x0=Math.floor(x),y0=Math.floor(y),fx=sm(x-x0),fy=sm(y-y0);
  return lerp(lerp(g(x0,y0),g(x0+1,y0),fx),lerp(g(x0,y0+1),g(x0+1,y0+1),fx),fy)};
}
const SOIL=['#1d1411','#2b1d16','#3a2819','#4c3521','#5f432a','#785833','#96703f'].map(hex);
const DEEP=hex('#170f16');
function paintTerrain(rng){
 const c=mkc(W0,H0),g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const nA=vnoise(11),nB=vnoise(23),nC=vnoise(37);
 const img=g.createImageData(W0,H0),D=img.data;
 // ── 하늘 ──
 const skyC=[hex('#070b1a'),hex('#101634'),hex('#2a2850'),hex('#5a3a5a'),hex('#9a5a58'),hex('#d8905a')];
 for(let y=0;y<SURF;y++)for(let x=0;x<W0;x++){
  const t=y/SURF*(skyC.length-1)*.98,i=Math.floor(t),f=t-i,k=f+(bay(x,y)-.5)*.9>.5?1:0,col=skyC[Math.min(skyC.length-1,i+k)];
  const o=(y*W0+x)*4;D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255;
 }
 // ── 흙 ──
 for(let y=SURF;y<H0;y++){
  const depth=(y-SURF)/(H0-SURF);
  for(let x=0;x<W0;x++){
   const big=nA(x/26,y/15),mid=nB(x/9,y/6),fine=nC(x/3,y/2.2);
   const strata=Math.sin(y*.19+big*5)*.5+.5;
   let f=lerp(5.0,1.5,Math.pow(depth,.8))+(big-.5)*2.4+(mid-.5)*1.4+(fine-.5)*.5+(strata>.82?-.9:0);
   const idx=Math.max(0,Math.min(SOIL.length-1,Math.floor(f+bay(x,y)-.5+.5)));
   let col=SOIL[idx];col=mixc(col,DEEP,Math.min(.55,depth*.7));
   const o=(y*W0+x)*4;D[o]=col[0];D[o+1]=col[1];D[o+2]=col[2];D[o+3]=255;
  }
 }
 g.putImageData(img,0,0);
 // ── 별/달 ──
 for(let i=0;i<60;i++){const x=rng()*W0|0,y=rng()*18|0;P(g,x,y,rng()<.15?'#fff4c8':'#9aa8e0',1,1)}
 g.fillStyle='#f0e4b8';g.beginPath();g.arc(566,11,6,0,6.3);g.fill();g.fillStyle='#10163a';g.beginPath();g.arc(569,9,5.4,0,6.3);g.fill();
 // ── 먼 산 (2겹) ──
 for(const [col,amp,fr,base,ph] of [['#1a1f3a',9,.012,SURF-8,1],['#10142a',6,.03,SURF-3,4]]){
  g.fillStyle=col;g.beginPath();g.moveTo(0,SURF);for(let x=0;x<=W0;x+=2)g.lineTo(x,base-(Math.sin(x*fr+ph)*.5+.5)*amp-Math.sin(x*.09+ph)*1.5);g.lineTo(W0,SURF);g.fill();
 }
 // ── 돌: 3톤 + 외곽선, 군집 ──
 const stone=(x,y,r,tone)=>{
  const a=['#3a2c26','#6a5240','#a08662'],b=['#2a2020','#4a3a34','#7a6a58'];const T=tone?b:a;
  pEll(g,x,y+1,r+1,r*.7+1,pal('#120c0c','#120c0c','#120c0c'),false);
  pEll(g,x,y,r,r*.72,pal(T[1],T[0],T[2]),true);
 };
 for(let i=0;i<110;i++){const x=rng()*W0,y=SURF+8+rng()*(H0-SURF-10);stone(x,y,1.5+rng()*3,rng()<.4)}
 for(let i=0;i<14;i++){const cx=rng()*W0,cy=SURF+20+rng()*(H0-SURF-30);for(let k=0;k<5;k++)stone(cx+(rng()-.5)*14,cy+(rng()-.5)*8,1+rng()*2,rng()<.5)}
 // ── 화석(뼈) ──
 for(let i=0;i<6;i++){const x=20+rng()*600,y=SURF+50+rng()*250;g.globalAlpha=.7;P(g,x,y,'#d8c8a8',6,1);P(g,x-1,y-1,'#e8d8b8',2,3);P(g,x+5,y-1,'#e8d8b8',2,3);P(g,x+1,y+1,'#8a7a60',4,1);g.globalAlpha=1}
 // ── 뿌리 ──
 for(let i=0;i<20;i++){let x=rng()*W0,y=SURF,a=Math.PI/2+(rng()-.5)*.9;const L=26+rng()*74;for(let k=0;k<L;k++){a+=(rng()-.5)*.3;x+=Math.cos(a)*1.15;y+=Math.sin(a)*1.1;const w=k<L*.35?2:1;P(g,x,y,'#2a1a10',w+1,1);P(g,x,y,k%3?'#7a5a38':'#a07c4c',1,1)}}
 // ── 지표 잔디 ──
 for(let x=0;x<W0;x++){const h=1+((nB(x/2,3)*3)|0);P(g,x,SURF-h,'#2e4a24',1,h);P(g,x,SURF-h,rng()<.35?'#6a9a48':'#4a7a38',1,1);P(g,x,SURF,'#1a120c',1,1)}
 // ── 심부 수정 클러스터 ──
 for(const [x,y,s] of [[28,292,1],[46,320,.8],[596,298,1],[612,332,.9],[60,236,.7],[584,230,.8],[24,336,.8],[620,262,.7]]){
  for(let k=0;k<4;k++){const h=(8+k*3)*s,w=3,cx=x+(k-1.5)*4*s;
   for(let yy=0;yy<h;yy++){const ww=Math.max(1,Math.round(w*(1-yy/h*.7)));P(g,cx-ww/2,y-yy,yy<2?'#3a2a78':(yy%4<2?'#9a78f0':'#7a58d8'),ww,1);P(g,cx-ww/2-1,y-yy,'#241848',1,1)}
   P(g,cx-1,y-h,'#e0d0ff',1,1)}
  g.save();g.globalAlpha=.22;const gr=g.createRadialGradient(x,y-6,1,x,y-6,22);gr.addColorStop(0,'#a888ff');gr.addColorStop(1,'rgba(168,136,255,0)');g.fillStyle=gr;g.fillRect(x-24,y-30,48,48);g.restore();
 }
 return c;
}

/* ───────── 조명 + 굴 내부 ───────── */
function sources(lv){
 const L=[];
 for(const r of ROOMS){
  if(!roomOpen(r,lv))continue;
  const px=r.rx*(r.id==='archive'?.0:.86),lc=hex(r.col),R=r.id==='archive'?120:84;
  if(r.id!=='archive'){L.push({x:r.cx-px+10,y:r.cy-r.ry+11,R:60,c:lc,k:.85},{x:r.cx+px-10,y:r.cy-r.ry+11,R:60,c:lc,k:.85})}
  else{L.push({x:r.cx-136+10,y:r.cy-r.ry+11,R:80,c:lc,k:.8},{x:r.cx+136-10,y:r.cy-r.ry+11,R:80,c:lc,k:.8},{x:r.cx,y:r.floorY-30,R:70,c:lc,k:1})}
  const f={forge:[-30,-14,1.5,'#ff8a3a'],research:[30,-17,1.1,'#6ff2ff'],nursery:[0,-6,.8,'#ffd8b8'],medic:[-40,-6,.7,'#9affc0'],home:[0,-8,.9,'#ffd890'],merchant:[-10,-18,.8,'#ffc060'],board:[0,-14,.7,'#ffe0a0'],training:[0,-14,.5,'#ffe0a0'],archive:[0,-40,1,'#c8b8ff']}[r.id];
  if(f)L.push({x:r.cx+f[0],y:r.floorY+f[1],R:r.id==='archive'?100:70,c:hex(f[3]),k:f[2]});
 }
 // 갱도 등불
 const D=deepestTier(lv);
 for(let i=0;i<=D;i++)L.push({x:SHAFT_X[i+1]-11,y:TIER_Y[i]-12,R:46,c:hex('#ffc880'),k:.8});
 for(const r of ROOMS){if(roomOpen(r,lv)&&r.side){const sx=SHAFT_X[r.t+1]||320,ex=r.cx-r.side*r.rx*.55;L.push({x:(sx+ex)/2,y:r.cy+6,R:34,c:hex('#ffc880'),k:.55})}}
 L.push({x:ENTRANCE.x,y:SURF+4,R:50,c:hex('#ffd9a0'),k:.9});
 return L;
}
function lightAt(L,x,y){let I=0,r=0,g=0,b=0;for(const l of L){const dx=x-l.x,dy=(y-l.y)*1.25,d=Math.sqrt(dx*dx+dy*dy);if(d>=l.R)continue;const f=1-d/l.R,v=f*f*l.k;I+=v;r+=l.c[0]*v;g+=l.c[1]*v;b+=l.c[2]*v}
 return {I,r:I?r/I:255,g:I?g/I:255,b:I?b/I:255}}
function carve(g,lv,seed){const m=mkc(W0,H0),mg=m.getContext('2d');mg.fillStyle='#fff';mg.strokeStyle='#fff';drawShape(mg,lv);return m}
function paintCavities(bg,maskCanvas,lv){
 const g=bg.getContext('2d'),md=maskCanvas.getContext('2d').getImageData(0,0,W0,H0).data;
 const inside=(x,y)=>x>=0&&y>=0&&x<W0&&y<H0&&md[(y*W0+x)*4+3]>127;
 const out=g.getImageData(0,0,W0,H0),d=out.data,L=sources(lv),nW=vnoise(51),nF=vnoise(77);
 const roomAt=(x,y)=>{for(const r of ROOMS){if(!roomOpen(r,lv))continue;const nx=(x-r.cx)/(r.rx*1.12),ny=(y-r.cy)/(r.ry*1.25);if(nx*nx+ny*ny<=1)return r}return null};
 const clamp=v=>v<0?0:v>255?255:v|0;
 for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){
  if(!inside(x,y))continue;
  const o=(y*W0+x)*4;
  // 벽까지 거리(0..4)
  let dist=5;for(let k=1;k<=4&&dist===5;k++){if(!inside(x-k,y)||!inside(x+k,y)||!inside(x,y-k)||!inside(x,y+k)||!inside(x-k,y-k)||!inside(x+k,y-k))dist=k}
  const r=roomAt(x,y);
  let col;
  const lt=lightAt(L,x,y);
  const shadeRaw=.30+lt.I*1.05;
  if(r&&y>=r.floorY){
   // 바닥: 조약 패턴
   const fl=hex(r.floor),cell=((x+((y>>2)&1)*3)%8),isEdge=cell===0||((y-r.floorY)%4===0);
   let base=fl;if(isEdge)base=mixc(fl,[10,6,8],.45);
   const n=nF(x/5,y/3);base=mixc(base,[255,230,190],(n-.5)*.18);
   if(y===r.floorY)base=mixc(fl,[255,238,205],.42);
   col=base;
  }else{
   const fl=r?hex(r.floor):[52,36,30],wall=mixc(fl,[14,9,13],.62),n=nW(x/8,y/5),n2=nW(x/3,y/9);
   const ty=r?Math.max(0,Math.min(1,(y-(r.cy-r.ry))/(2*r.ry))):.5;
   let k=.62+ty*.42+(n-.5)*.28+((r&&n2>.7)?-.12:0);
   col=[wall[0]*k,wall[1]*k,wall[2]*k];
   if(!r&&!inside(x,y+3)&&inside(x,y-6)&&!inside(x,y+7)){const fl2=[84,62,48],e=((x+((y>>1)&1)*3)%7)===0;col=mixc(fl2,[10,6,8],e?.5:0);if(!inside(x,y+1))col=mixc(fl2,[255,238,205],.3)}
  }
  // 조명 적용 (5단계 양자화 + 디더)
  const q=Math.max(0,Math.min(4.99,shadeRaw*4+(bay(x,y)-.5)*.9)),lvl=Math.floor(q),sh=[.38,.56,.78,1.0,1.28][lvl];
  col=[col[0]*sh,col[1]*sh,col[2]*sh];
  const tint=Math.min(.34,lt.I*.30);col=mixc(col,[lt.r,lt.g,lt.b],tint);
  // 외벽 AO
  if(dist===1)col=[14,9,11];else if(dist===2)col=mixc(col,[10,6,8],.55);else if(dist===3)col=mixc(col,[10,6,8],.28);else if(dist===4)col=mixc(col,[10,6,8],.12);
  d[o]=clamp(col[0]);d[o+1]=clamp(col[1]);d[o+2]=clamp(col[2]);d[o+3]=255;
 }
 // 천장 위 흙 림 하이라이트 + 바닥 아래 그림자
 for(let y=1;y<H0-1;y++)for(let x=1;x<W0-1;x++){
  if(inside(x,y))continue;const o=(y*W0+x)*4;
  if(inside(x,y+1)){const lt=lightAt(L,x,y+1),b=.35+lt.I*.9;d[o]=clamp(d[o]*(1.25+b*.4)+10);d[o+1]=clamp(d[o+1]*(1.2+b*.3)+6);d[o+2]=clamp(d[o+2]*(1.1+b*.2))}
  else if(inside(x,y-1)){d[o]=clamp(d[o]*.55);d[o+1]=clamp(d[o+1]*.55);d[o+2]=clamp(d[o+2]*.55)}
 }
 g.putImageData(out,0,0);
 return L;
}
/* ── 방별 소품 ── */
const wood=pal('#8a5e34','#3a2414','#c08850'),woodD=pal('#5a3c22','#24160c','#8a5e34'),metal=pal('#6a7480','#2a3038','#aab4c0');
/* ═════════ 개미 세계 비주얼 언어: 뿌리 기둥 · 수지 발광구 · 발광 곰팡이 · 점토 · 호박 · 비단 ═════════ */
let ORBS=[];
function mixHex(a,b,t){const A=hex(a),B=hex(b);return '#'+[0,1,2].map(i=>Math.round(lerp(A[i],B[i],t)).toString(16).padStart(2,'0')).join('')}
const SH=(g,x,y,w,h,base,dark,light)=>{P(g,x,y,base,w,h);P(g,x,y,light,w,1);P(g,x,y,light,1,h);P(g,x,y+h-1,dark,w,1);P(g,x+w-1,y,dark,1,h)};
/* 뿌리 기둥: 굽이치는 3~6px 굵기, 위아래로 퍼지는 뿌리 */
function rootPillar(g,x,top,bot){
 const n=bot-top;
 for(let y=top;y<=bot;y++){
  const t=(y-top)/n,ox=Math.round(Math.sin(t*7+x*.3)*1.3),w=1+Math.round(Math.sin(t*11+x)*.5)+(t<.14?Math.round((.14-t)*16):0)+(t>.86?Math.round((t-.86)*16):0),cx=x+ox;
  P(g,cx-w-1,y,'#180e0a',1,1);P(g,cx+w+1,y,'#180e0a',1,1);
  P(g,cx-w,y,'#5c3e28',w*2+1,1);P(g,cx-w,y,'#9a7048',1,1);if(w>1)P(g,cx-w+1,y,'#7a5636',1,1);P(g,cx+w,y,'#2e1c12',1,1);
  if((y*7+x)%9===0)P(g,cx,y,'#3a2616',1,1);
 }
 for(const s of [-1,1]){line(g,x+s*2,top+2,x+s*7,top-1,'#5c3e28');line(g,x+s*2,bot-2,x+s*8,bot+1,'#5c3e28');P(g,x+s*8,bot+1,'#9a7048',1,1)}
}
/* 수지 발광구: 가는 뿌리실에 매달린 반투명 구체 */
function orb(g,x,y,col){
 ORBS.push({x,y,col});
 line(g,x,y-9,x,y-3,'#4a3220');P(g,x-1,y-9,'#7a5636',3,1);
 pEll(g,x,y,3.2,3.6,pal(col,mixHex(col,'#000000',.55),mixHex(col,'#ffffff',.6)),true);
 P(g,x-1,y-2,'#ffffff',1,1);P(g,x,y+1,mixHex(col,'#ffffff',.3),1,1);
}
function shroom(g,x,y,col,s=1){
 const stem=Math.max(2,Math.round(3*s)),cw=Math.max(2,Math.round(3.4*s));
 P(g,x,y-stem,'#e8dcc0',1,stem);
 pEll(g,x+.5,y-stem-1,cw,cw*.62,pal(col,mixHex(col,'#000000',.5),mixHex(col,'#ffffff',.55)),true);
 P(g,x-1,y-stem-2,'#ffffff',1,1);
}
function leaf(g,x,y,w,h,col){
 pEll(g,x,y,w/2,h/2,pal(col,mixHex(col,'#000000',.5),mixHex(col,'#ffffff',.4)),true);
 line(g,x-w/2+2,y,x+w/2-2,y,mixHex(col,'#000000',.45));
 for(let i=-2;i<=2;i+=2){if(i)line(g,x+i*w/8,y,x+i*w/8+2,y-h/2+2,mixHex(col,'#000000',.4))}
}
function amber(g,x,y,w,h,bug){
 SH(g,x,y,w,h,'#e89a28','#7a3e0c','#ffd070');P(g,x+w-3,y+1,'#fff0b0',1,2);
 if(bug){P(g,x+w/2-2,y+h/2,'#3a1c08',4,2);P(g,x+w/2-1,y+h/2-1,'#3a1c08',2,1);P(g,x+w/2-3,y+h/2+2,'#3a1c08',1,1);P(g,x+w/2+2,y+h/2+2,'#3a1c08',1,1)}
}
function pot(g,x,y,w,h,col,fill){
 pEll(g,x,y,w/2,h/2,pal(col,mixHex(col,'#000000',.5),mixHex(col,'#ffffff',.45)),true);
 P(g,x-w/2+1,y-h/2-1,mixHex(col,'#000000',.35),w-1,2);if(fill)P(g,x-w/2+2,y-h/2-1,fill,w-3,1);
}
const GLYPH=[
 ['..#..','.###.','#.#.#','.###.','..#..'],['#...#','.#.#.','..#..','.#.#.','#...#'],['.###.','#...#','#.#.#','#...#','.###.'],
 ['#.#.#','.###.','..#..','.###.','#.#.#'],['..#..','..#..','#####','..#..','..#..'],['##...','.##..','..##.','...##','....#']
];
function glyph(g,x,y,k,col){
 const G=GLYPH[k%GLYPH.length];
 for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(G[j][i]==='#')P(g,x+i,y+j,col);
 g.save();g.globalAlpha=.25;P(g,x-1,y-1,col,7,7);g.restore();
}
const CLAY=['#8a6a4c','#3a281c','#b8946c'],CLAYD=['#5a4230','#2a1c14','#7a5c42'];
function archFill(g,cx,top,w,h,col){const hw=w/2,ry=Math.min(hw,h);for(let j=0;j<h;j++){const k=j<ry?Math.sqrt(Math.max(0,1-((ry-j)/ry)**2))*hw:hw;P(g,Math.round(cx-k),top+j,col,Math.round(k*2),1)}}
const PROPS={
 board(g,r){const x=r.cx,y=r.floorY;
  SH(g,x-36,y-31,72,31,...CLAY);SH(g,x-33,y-28,66,25,...CLAYD);
  const cols=['#7affd8','#ffd070','#ff8a6a','#a8a0ff'];
  for(let i=0;i<8;i++)glyph(g,x-30+(i%4)*14,y-26+((i/4)|0)*11,i*5+2,cols[(i*3)%4]);
  leaf(g,x+50,y-17,22,13,'#5a8a48');line(g,x+43,y-14,x+50,y-19,'#e0503a');line(g,x+50,y-19,x+58,y-15,'#e0503a');P(g,x+43,y-14,'#ffe080',2,2);P(g,x+57,y-16,'#ffe080',2,2);
  P(g,x+50,y-23,'#c8c8c0',1,3);P(g,x+60,y-12,'#c8c8c0',1,3);
  pot(g,x-52,y-3,14,7,'#8a6a4c');P(g,x-58,y-6,'#7affd8',11,2);for(const dx of [-3,2,6])P(g,x-52+dx,y-10-((dx*3)&3),'#7affd8',1,1)},
 home(g,r){const x=r.cx,y=r.floorY;
  pEll(g,x-4,y-3,30,10,pal('#3e7032','#183818','#7ab85a'),true);
  pEll(g,x-4,y-2,25,6.5,pal('#f2eada','#b0a088','#fffaf0'),false);
  pEll(g,x-14,y-5,8,4,pal('#fff6e8','#c8b898','#ffffff'),false);pEll(g,x+8,y-5,9,4,pal('#e8dcf0','#a898c0','#ffffff'),false);
  for(let i=-3;i<=3;i++)line(g,x-4+i*7,y-8,x-4+i*7+(i<0?-3:3),y+2,'#2a5a28');
  pEll(g,x-4,y+4,29,3.4,pal('#2e5e2a','#102810','#5a9a44'),false);
  // 비단 깃발
  P(g,x+44,y-31,'#3a2616',1,6);SH(g,x+38,y-26,14,22,'#e0d4f4','#8a78b0','#fbf6ff');
  P(g,x+42,y-22,'#f2c15a',6,4);for(const dx of [0,2,4])P(g,x+42+dx,y-24,'#f2c15a',1,2);glyph(g,x+41,y-15,4,'#7a4ac8');
  P(g,x+38,y-5,'#e0d4f4',2,3);P(g,x+43,y-5,'#e0d4f4',2,3);P(g,x+49,y-5,'#e0d4f4',2,3);
  for(let i=0;i<3;i++)pot(g,x-60+i*9,y-4,8,9,i%2?'#a0642c':'#8a5424',['#ffcf70','#ffa840','#ffdf90'][i]);
  pEll(g,x+30,y-5,7,6,pal('#9a7a4a','#4a3a1c','#d8b878'),true);P(g,x+27,y-11,'#6a5230',6,2)},
 medic(g,r){const x=r.cx,y=r.floorY;
  const caps=['#58e8c8','#e878b8','#f0e8d0','#58e8c8','#e878b8','#f0e8d0'];
  for(let i=0;i<6;i++){const mx=x-58+i*13;pEll(g,mx,y,8,3.4,pal('#4a3022','#1a100a','#7a5a3c'),true);shroom(g,mx-2,y-2,caps[i],1.2+(i%2)*.3);shroom(g,mx+3,y-1,caps[(i+1)%6],.9)}
  pEll(g,x+30,y-1,18,5,pal('#6aa858','#244a24','#b8e890'),true);pEll(g,x+30,y-3,13,3,pal('#e8f0d8','#a0b890','#ffffff'),false);
  for(let i=0;i<5;i++){const hx=x-40+i*18,L=6+(i%3)*3;line(g,hx,r.cy-r.ry+3,hx,r.cy-r.ry+3+L,'#3a5a2c');
   P(g,hx-1,r.cy-r.ry+L+3,'#ff6a9a',3,3);P(g,hx,r.cy-r.ry+L+3,'#ffc0d8',1,1);if(i%2){P(g,hx+3,r.cy-r.ry+L,'#7affc0',2,2)}}
  SH(g,x+46,y-22,26,3,'#6a4a30','#2a1a10','#a67848');
  for(let i=0;i<4;i++)pot(g,x+50+i*6,y-26,5,7,['#58e8c8','#e8c040','#e878b8','#58e8c8'][i],['#cfffee','#fff0a0','#ffd0e8','#cfffee'][i])},
 merchant(g,r){const x=r.cx,y=r.floorY;
  // 엮은 잎 차양
  for(let i=0;i<10;i++){leaf(g,x-48+i*8,y-27+(i%2),11,8,i%3?'#4a8a3c':'#6aa84a')}
  P(g,x-52,y-24,'#3a2616',1,26);P(g,x+36,y-24,'#3a2616',1,26);
  SH(g,x-46,y-14,80,14,...CLAY);P(g,x-45,y-9,'#5a4230',78,1);
  // 씨앗 더미
  for(const [dx,c] of [[-36,'#d8a040'],[-22,'#c04a3a'],[-8,'#e8d8a0']]){pEll(g,x+dx,y-17,7,4,pal(c,mixHex(c,'#000000',.5),mixHex(c,'#ffffff',.5)),true);for(let k=0;k<4;k++)P(g,x+dx-4+k*3,y-14,mixHex(c,'#000000',.3),1,1)}
  amber(g,x+8,y-23,9,9,1);amber(g,x+19,y-20,8,6,0);pot(g,x+30,y-18,8,9,'#8a5424','#ffcf70');
  // 가지 저울
  P(g,x+44,y-23,'#3a2616',1,22);line(g,x+38,y-21,x+50,y-21,'#6a4a30');leaf(g,x+38,y-17,7,3,'#6aa84a');leaf(g,x+50,y-17,7,3,'#6aa84a');
  // 진딧물 울타리
  for(let i=0;i<4;i++)P(g,x-66+i*5,y-9,'#6a4a30',1,9);line(g,x-66,y-6,x-51,y-6,'#6a4a30');
  for(const [dx,dy] of [[-63,-3],[-57,-2],[-54,-4]]){pEll(g,x+dx,y+dy,2.4,1.8,pal('#8ae050','#3a7a20','#d8ff9a'),true);P(g,x+dx+1,y+dy-1,'#1a1a10',1,1)}},
 nursery(g,r){const x=r.cx,y=r.floorY;
  for(const dx of [-44,-4,36]){
   leaf(g,x+dx,y-1,30,9,'#4a8a3c');pEll(g,x+dx,y-2,12,3.6,pal('#f6eedc','#b8a888','#ffffff'),false);
   // 애벌레
   for(let k=0;k<4;k++)pEll(g,x+dx-5+k*3.4,y-5-(k===3?1:0),2.8,2.6,pal('#f4e8c8','#b0a078','#ffffff'),true);
   P(g,x+dx+7,y-6,'#2a1a10',1,1);P(g,x+dx+8,y-4,'#d8786a',2,1)}
  for(let i=0;i<5;i++){const ex=x-62+i*3+(i>2?100:0),ey=y-2-(i%2)*3;pEll(g,ex,ey,3.6,4.4,pal('#f6ecd8','#b0a080','#ffffff'),true)}
  for(let i=0;i<3;i++){const hx=x-30+i*30,hy=r.cy-r.ry+3;line(g,hx,hy,hx,hy+7,'#d8d0c0');pEll(g,hx,hy+12,3,6,pal('#ece4d0','#a89c80','#ffffff'),true);P(g,hx-1,hy+9,'#c8bca4',3,1);P(g,hx-1,hy+12,'#c8bca4',3,1)}},
 forge(g,r){const x=r.cx,y=r.floorY;
  pEll(g,x-32,y-2,22,25,pal('#a8704a','#4a2a1a','#d8a070'),true);
  for(let k=0;k<5;k++)line(g,x-50,y-6-k*5,x-14,y-6-k*5,'#6a4028');
  archFill(g,x-33,y-17,22,18,'#0c0606');archFill(g,x-33,y-16,20,17,'#b83a14');archFill(g,x-33,y-14,14,15,'#ff7a28');archFill(g,x-33,y-12,8,13,'#ffc050');archFill(g,x-33,y-10,3,11,'#fff4b0');
  for(const dx of [-24,-16,-8])P(g,x+dx,y-27,'#ff9a40',1,1);
  // 키틴 모루
  pEll(g,x+6,y-4,12,5,pal('#4a2a4a','#160a18','#8a5a8a'),true);pEll(g,x+8,y-9,8,4,pal('#5a3a5a','#1c0e1e','#a878a8'),true);P(g,x+2,y-12,'#c8a0c8',3,1);
  // 집게
  line(g,x+26,r.cy-r.ry+3,x+26,y-24,'#6a4a30');line(g,x+26,y-24,x+23,y-16,'#c0c0c8');line(g,x+26,y-24,x+29,y-16,'#c0c0c8');
  for(let i=0;i<3;i++)pEll(g,x+46,y-3-i*4,9-i,3,pal('#9a4a2a','#3a160c','#e08a5a'),true);
  pEll(g,x+66,y-3,8,3.4,pal('#1a2a4a','#0a1020','#3a5a8a'),true);P(g,x+62,y-5,'#6aa8e8',3,1)},
 research(g,r){const x=r.cx,y=r.floorY;
  SH(g,x-52,y-15,66,5,'#8a6a4c','#3a281c','#b8946c');for(const lx of [-48,-22,6])SH(g,x+lx,y-10,8,10,...CLAYD);
  const myc=['#6ff2ff','#b8ff7a','#ff9ad8','#6ff2ff'];
  for(let i=0;i<4;i++){const bx=x-46+i*14;SH(g,bx,y-28,10,14,'#8ac8d8','#2a5a6a','#d8f4ff');
   for(let k=0;k<4;k++)line(g,bx+2+k*2,y-16,bx+3+k*2-(k&1)*2,y-24+(k&1)*3,myc[i]);P(g,bx+3,y-27,mixHex(myc[i],'#ffffff',.6),2,1)}
  // 프리즘 수정
  P(g,x+24,y-3,'#3a2a1a',20,3);for(let j=0;j<20;j++){const w=j<10?j:19-j;if(j>2)P(g,x+34-Math.round(w/1.6),y-5-j,'#6ff2ff',Math.round(w/.8)+1,1)}
  P(g,x+33,y-22,'#ffffff',2,6);P(g,x+36,y-18,'#b8faff',1,6);
  SH(g,x+52,y-31,20,22,...CLAYD);for(let j=0;j<4;j++)P(g,x+55,y-28+j*5,'#a8e8f0',14-(j&1)*4,1);glyph(g,x+59,y-14,5,'#6ff2ff');
  shroom(g,x+48,y-1,'#6ff2ff',1.4)},
 training(g,r){const x=r.cx,y=r.floorY;
  pEll(g,x-8,y+3,56,7,pal('#caa868','#6a5030','#ecd490'),true);
  for(const [dx,br] of [[-34,0],[2,1]]){
   line(g,x+dx-8,y+2,x+dx,y-10,'#5a3e28');line(g,x+dx+8,y+2,x+dx,y-10,'#5a3e28');P(g,x+dx,y-28,'#5a3e28',1,22);
   pEll(g,x+dx,y-17,9,11,pal('#5a8a48','#1e3a1e','#98c878'),true);for(let k=0;k<3;k++)line(g,x+dx-8,y-22+k*6,x+dx+8,y-20+k*6,'#c8a868');
   pEll(g,x+dx,y-29,4,4,pal('#c8a050','#7a5a20','#f0d078'),true);P(g,x+dx-2,y-30,'#2a1a10',1,1);P(g,x+dx+1,y-30,'#2a1a10',1,1);
   if(br){for(let k=0;k<6;k++)P(g,x+dx+8+k,y-2+(k&1),'#5a8a48',2,1)}}
  SH(g,x+28,y-30,40,3,'#5c3e28','#180e0a','#9a7048');P(g,x+28,y-30,'#5c3e28',3,32);P(g,x+28,y-30,'#9a7048',1,32);P(g,x+65,y-30,'#5c3e28',3,32);P(g,x+65,y-30,'#9a7048',1,32);
  for(let i=0;i<4;i++){const wx=x+34+i*8;line(g,wx,y-27,wx,y-5,'#7a5636');P(g,wx-1,y-30,i%2?'#e8e0c8':'#c8b898',3,4);if(i%2)line(g,wx+3,y-18,wx+6,y-10,'#2a2a30')}
  pEll(g,x+80,y-14,8,10,pal('#8a6a3a','#3a2a14','#c8a868'),true);pEll(g,x+80,y-14,5,6,pal('#e8dcb0','#a88a50','#fffaf0'),false);pEll(g,x+80,y-14,2,2.6,pal('#c8483a','#7a1a10','#f08070'),false)},
 archive(g,r){const x=r.cx,y=r.floorY;
  // 점토 벽감 벽: 아치 벽감마다 발광 석판 / 호박 / 알 화석
  for(const sx of [-128,-52,56,124]){SH(g,x+sx-3,y-31,36,33,...CLAYD);
   for(let row=0;row<3;row++)for(let k=0;k<3;k++){const nx=x+sx+k*11+4,ny=y-28+row*10,v=(row*3+k+sx)%4,col=['#ffd070','#a8a0ff','#7affd8','#ff9ac0'][((row+k*2+(sx>0?1:0))%4+4)%4];
    archFill(g,nx,ny,8,9,'#120a1c');archFill(g,nx,ny+1,6,8,'#241838');
    if(v===0){P(g,nx-2,ny+4,col,4,1);P(g,nx-2,ny+6,col,3,1);P(g,nx-1,ny+2,col,1,1)}
    else if(v===1){pEll(g,nx,ny+5,2.4,2.8,pal('#d89a28','#6a3a08','#ffe080'),true);P(g,nx,ny+4,'#2a1808',1,2)}
    else if(v===2){P(g,nx-2,ny+3,col,1,4);P(g,nx,ny+2,col,1,5);P(g,nx+1,ny+4,col,1,3)}
    else{pEll(g,nx,ny+5,2.2,2.6,pal('#f6ecd8','#b0a080','#ffffff'),true)}}}
  // 호박 화석
  for(const [dx,bug] of [[-88,1],[-82+0,0],[96,1]]){amber(g,x+dx-4,y-9,9,9,bug)}
  // 중앙 석판
  SH(g,x-16,y-31,32,33,'#6a5a8a','#241a3a','#a898d0');P(g,x-14,y-29,'#2a1e48',28,29);
  glyph(g,x-12,y-26,2,'#d0c0ff');glyph(g,x+2,y-26,4,'#d0c0ff');glyph(g,x-12,y-14,5,'#d0c0ff');glyph(g,x+2,y-14,0,'#ffd070');
  SH(g,x+78,y-9,22,9,'#6a4a30','#2a1a10','#a67848');SH(g,x+81,y-15,16,7,'#8a6a4c','#3a281c','#b8946c');P(g,x+84,y-12,'#ffd070',8,1)}
};
function paintRoomProps(bg,lv,LS,mask){
 const g=bg.getContext('2d');g.imageSmoothingEnabled=false;
 const pc=mkc(W0,H0),pg=pc.getContext('2d');pg.imageSmoothingEnabled=false;
 for(const r of ROOMS){
  if(!roomOpen(r,lv))continue;
  g.save();g.globalAlpha=.4;g.fillStyle='#0a0608';g.beginPath();g.ellipse(r.cx,r.floorY+3,r.rx*.78,3.2,0,0,6.3);g.fill();g.restore();
  const px=r.rx*.86;
  if(r.id!=='archive'){rootPillar(pg,r.cx-px,r.cy-r.ry+2,r.floorY+2);rootPillar(pg,r.cx+px,r.cy-r.ry+2,r.floorY+2)}
  else{for(const sd of [-1,1])rootPillar(pg,r.cx+sd*136,r.cy-r.ry+2,r.floorY+2)}
  orb(pg,r.cx-px+10,r.cy-r.ry+11,r.col);orb(pg,r.cx+px-10,r.cy-r.ry+11,r.col);
  // 벽면 발광 곰팡이 군락
  for(const sd of [-1,1]){const bx=r.cx+sd*(r.rx*.6),by=r.floorY;const cl=mixHex(r.col,'#ffffff',.15);shroom(pg,bx,by,cl,.9);shroom(pg,bx+sd*4,by,cl,.6)}
  (PROPS[r.id]||(()=>{}))(pg,r);
 }
 const mdat=mask.getContext('2d').getImageData(0,0,W0,H0).data;
 const id=pg.getImageData(0,0,W0,H0),d=id.data;for(let i=0;i<W0*H0;i++)if(mdat[i*4+3]<128)d[i*4+3]=0;
 const al=(x,y)=>x>=0&&y>=0&&x<W0&&y<H0?d[(y*W0+x)*4+3]:0;
 const o2=new Uint8ClampedArray(d);
 for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){
  const i=(y*W0+x)*4;
  if(d[i+3]>0){
   const lt=lightAt(LS,x,y),m=Math.min(1.15,.62+lt.I*.62),lum=(d[i]*.3+d[i+1]*.55+d[i+2]*.15),emis=lum>205?1:0;
   const mm=emis?1:m;o2[i]=Math.min(255,d[i]*mm);o2[i+1]=Math.min(255,d[i+1]*mm);o2[i+2]=Math.min(255,d[i+2]*mm);
  }else if(al(x-1,y)||al(x+1,y)||al(x,y-1)||al(x,y+1)){o2[i]=16;o2[i+1]=10;o2[i+2]=11;o2[i+3]=255}
 }
 pg.putImageData(new ImageData(o2,W0,H0),0,0);
 g.drawImage(pc,0,0);
}
function paintShaft(bg,lv){
 const g=bg.getContext('2d'),D=deepestTier(lv),endY=TIER_Y[D]+10;
 const pc=mkc(W0,H0),pg=pc.getContext('2d');
 // 갱도 벽 뿌리 + 층 교차부: 아치형 뿌리 + 발광구
 for(let i=0;i<=D;i++){
  const x=SHAFT_X[i+1],y=TIER_Y[i]-16;
  for(const s of [-1,1]){
   for(let k=0;k<14;k++){const t=k/13,px=x+s*(15-Math.sin(t*1.57)*8),py=y+16-t*18;P(pg,px,py,'#180e0a',3,3);P(pg,px,py,'#5c3e28',2,2);P(pg,px,py,'#9a7048',1,1)}
   for(let k=0;k<3;k++)P(pg,x+s*(14+k),y+16+k,'#3a2616',1,1);
  }
  for(let k=-6;k<=6;k++){const py=y-2+Math.abs(k)*.2;P(pg,x+k,py,'#180e0a',1,3);P(pg,x+k,py+1,'#5c3e28',1,1)}
  orb(pg,x-11,y+9,'#ffc880');
 }
 // 굴착면: 흙더미 + 페로몬 점
 if(D<4){
  const x=SHAFT_X[D+1],y=endY+6;
  for(let k=0;k<9;k++)pEll(pg,x-10+k*2.5,y+(k%3),2.2,1.6,pal('#5a4026','#241810','#8a6a42'),true);
  for(let k=0;k<3;k++)P(pg,x-3+k*3,y-6+(k&1),'#ffcf70',1,1);
 }
 // 통로: 뿌리 기둥 + 매달린 곰팡이
 for(const r of ROOMS){
  if(!roomOpen(r,lv)||!r.side)continue;
  const sx=SHAFT_X[r.t+1]||320,ex=r.cx-r.side*r.rx*.55,mx=(sx+ex)/2,fy=r.cy+Math.round(r.ry*.42)+1;
  rootPillar(pg,Math.round(mx),fy-17,fy+1);
  for(const dx of [-22,18]){const rx=Math.round(mx+dx*r.side);if(Math.abs(rx-sx)<14)continue;P(pg,rx,fy-15,'#6a4a2c',1,3);P(pg,rx,fy-12,'#9affd0',1,1)}
  shroom(pg,Math.round(mx+r.side*9),fy,'#9affd0',.8);
 }
 // 지표 출입구: 뿌리 아치 + 발광구
 const ex=ENTRANCE.x;
 for(let k=0;k<5;k++){pEll(pg,ex-26+k*3,SURF-1,3,2,pal('#6a4c2c','#2a1c10','#9a7444'),true);pEll(pg,ex+14+k*3,SURF-1,3,2,pal('#6a4c2c','#2a1c10','#9a7444'),true)}
 for(const s of [-1,1]){for(let k=0;k<20;k++){const t=k/19,px=ex+s*(17-Math.sin(t*1.5)*10),py=SURF+4-t*22;P(pg,px,py,'#180e0a',4,3);P(pg,px,py,'#5c3e28',3,2);P(pg,px,py,'#9a7048',1,1)}}
 for(let k=-9;k<=9;k++){const py=SURF-17+Math.abs(k)*.35;P(pg,ex+k,py,'#180e0a',1,4);P(pg,ex+k,py+1,'#5c3e28',1,2)}
 orb(pg,ex-12,SURF-4,'#ffd890');orb(pg,ex+12,SURF-4,'#ffd890');
 // 외곽선 합성
 const id=pg.getImageData(0,0,W0,H0),d=id.data,al=(x,y)=>x>=0&&y>=0&&x<W0&&y<H0?d[(y*W0+x)*4+3]:0,o2=new Uint8ClampedArray(d);
 for(let y=0;y<H0;y++)for(let x=0;x<W0;x++){const i=(y*W0+x)*4;if(!d[i+3]&&(al(x-1,y)||al(x+1,y)||al(x,y-1)||al(x,y+1))){o2[i]=16;o2[i+1]=10;o2[i+2]=11;o2[i+3]=255}}
 pg.putImageData(new ImageData(o2,W0,H0),0,0);g.drawImage(pc,0,0);
}
function paintLocked(bg,lv){
 const g=bg.getContext('2d');
 for(const r of ROOMS){
  if(roomOpen(r,lv))continue;
  // 청사진: 점선 윤곽 + 곡괭이 흔적
  g.save();g.globalAlpha=.55;g.strokeStyle=r.col;g.lineWidth=1;g.setLineDash([3,3]);roomPath(g,r,7);g.stroke();g.restore();
  g.save();g.globalAlpha=.10;g.fillStyle=r.col;roomPath(g,r,7);g.fill();g.restore();
  for(let i=0;i<7;i++){const a=i*.9+r.cx,x=r.cx+Math.cos(a)*r.rx*.6,y=r.cy+Math.sin(a)*r.ry*.5;pEll(g,x,y,2+(i%3),1.5+(i%2),pal('#6a5238','#2a1c14','#9a7c58'),true)}
 }
}

/* 걷기 마스크: 방 바닥 띠 + 통로 바닥 띠 + 갱도(사다리)만 이동 가능 */
function walkMask(lv,cav){
 const m=new Uint8Array(W0*H0),ok=(x,y)=>x>=0&&y>=0&&x<W0&&y<H0&&cav[(y*W0+x)*4+3]>127,set=(x0,y0,x1,y1)=>{for(let y=Math.round(y0);y<=Math.round(y1);y++)for(let x=Math.round(x0);x<=Math.round(x1);x++)if(ok(x,y))m[y*W0+x]=1};
 const D=deepestTier(lv),endY=TIER_Y[D]+(D===4?10:14);
 const pts=[[SHAFT_X[0],SURF-8]];for(let i=0;i<=D;i++)pts.push([SHAFT_X[i+1],Math.min(endY,TIER_Y[i]+(i===D?14:30))]);
 for(let i=0;i<pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],n=Math.max(1,Math.ceil(Math.abs(y1-y0)));for(let k=0;k<=n;k++){const t=k/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;set(x-8,y,x+8,y)}}
 for(const r of ROOMS){
  if(!roomOpen(r,lv))continue;
  set(r.cx-r.rx*.84,r.floorY-7,r.cx+r.rx*.84,r.floorY+3);
  if(r.side){const sx=SHAFT_X[r.t+1]||320,ex=r.cx-r.side*r.rx*.55,fy=r.floorY+1;set(Math.min(sx,ex),fy-7,Math.max(sx,ex),fy+3)}
 }
 return m;
}
/* ───────── 장면 구성 ───────── */
let TERRAIN=null;
// v27.0: restore v26.5 LRU background reuse for Claude NEST V272.
// Rebuild only when unlocked room topology changes; foreground animations remain dynamic.
const NEST_BG_CACHE=new Map(),NEST_BG_LIMIT=8;
const nestStats={version:'27.0',builds:0,hits:0,lastBuildMs:0,totalBuildMs:0,cacheLimit:NEST_BG_LIMIT};
window.__AZ_NEST_CACHE265={stats:nestStats,get size(){return NEST_BG_CACHE.size}};
function buildScene(hub,lv){
 const n=hub._nest,key=ROOMS.filter(r=>roomOpen(r,lv)).map(r=>r.id).join('|');
 const cached=NEST_BG_CACHE.get(key);
 if(cached){
  NEST_BG_CACHE.delete(key);NEST_BG_CACHE.set(key,cached);
  n.bg=cached.bg;n.walk=cached.walk;n.lv=lv;n.orbs=cached.orbs.slice();n.cavity=cached.cavity;
  nestStats.hits++;return;
 }
 const started=performance.now();
 if(!TERRAIN)TERRAIN=paintTerrain(rngF(20260514));
 const bg=mkc(W0,H0),g=bg.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(TERRAIN,0,0);
 ORBS=[];const mask=carve(g,lv,1);const LS=paintCavities(bg,mask,lv);
 paintRoomProps(bg,lv,LS,mask);paintShaft(bg,lv);paintLocked(bg,lv);
 // 지표 출입구: 갱도 입구 목재 틀 + 표지
 const g2=bg.getContext('2d');
 P(g2,ENTRANCE.x-18,SURF-6,'#2a1a10',4,10);P(g2,ENTRANCE.x+14,SURF-6,'#2a1a10',4,10);P(g2,ENTRANCE.x-18,SURF-8,'#8a6038',36,3);P(g2,ENTRANCE.x-18,SURF-8,'#c08850',36,1);
 P(g2,ENTRANCE.x-17,SURF-5,'#7a5430',2,9);P(g2,ENTRANCE.x+15,SURF-5,'#7a5430',2,9);
 // 마스크 → 걷기 배열
 const md=mask.getContext('2d').getImageData(0,0,W0,H0).data;
 n.bg=bg;n.walk=walkMask(lv,md);n.lv=lv;n.orbs=ORBS.slice();{const cv=new Uint8Array(W0*H0);for(let i=0;i<W0*H0;i++)cv[i]=md[i*4+3]>127?1:0;n.cavity=cv;}
 NEST_BG_CACHE.set(key,{bg:n.bg,walk:n.walk,orbs:n.orbs,cavity:n.cavity});
 while(NEST_BG_CACHE.size>NEST_BG_LIMIT)NEST_BG_CACHE.delete(NEST_BG_CACHE.keys().next().value);
 nestStats.builds++;nestStats.lastBuildMs=+(performance.now()-started).toFixed(2);nestStats.totalBuildMs+=nestStats.lastBuildMs;
}
const walkAt=(n,x,y)=>{x|=0;y|=0;return x>=0&&y>=0&&x<W0&&y<H0&&n.walk[y*W0+x]===1};
function okAt(n,x,y,r){return walkAt(n,x,y)&&walkAt(n,x-r,y)&&walkAt(n,x+r,y)&&walkAt(n,x,y-r*.7)&&walkAt(n,x,y+r*.7)}
function nearestWalk(n,x,y){for(let rad=1;rad<60;rad++)for(let a=0;a<16;a++){const nx=x+Math.cos(a/16*6.283)*rad,ny=y+Math.sin(a/16*6.283)*rad;if(okAt(n,nx,ny,3))return[nx,ny]}return[ENTRANCE.x,ENTRANCE.y+30]}
function installPhysics(hub){
 const n=hub._nest,w=hub.world;
 w.inside=(x,y,m=0)=>okAt(n,x,y,Math.min(6,m||0));
 w.constrain=function(e,pad=0){
  const r=Math.min(6,(e.r||5)+pad)*.8;
  if(okAt(n,e.x,e.y,r)){e.__nx=e.x;e.__ny=e.y;return}
  e.hitWall=true;
  if(e.__nx!==undefined){
   if(okAt(n,e.x,e.__ny,r)){e.y=e.__ny;e.__nx=e.x;return}
   if(okAt(n,e.__nx,e.y,r)){e.x=e.__nx;e.__ny=e.y;return}
   if(okAt(n,e.__nx,e.__ny,r)){e.x=e.__nx;e.y=e.__ny;return}
  }
  const p=nearestWalk(n,e.x,e.y);e.x=p[0];e.y=p[1];e.__nx=e.x;e.__ny=e.y;
 };
 w.obstacles=[];w.spores=[];w.hazards=[];w.props=[];
}
function setLights(hub,lv){
 const w=hub.world;w.lights.length=0;
 for(const r of ROOMS)if(roomOpen(r,lv)){
  w.lights.push({x:r.cx,y:r.cy-4,r:r.id==='archive'?130:86,col:`rgba(${hex(r.col).join(',')},1)`,a:.6,fl:r.cx*.01});
 }
 w.lights.push({x:ENTRANCE.x,y:SURF+6,r:60,col:'rgba(255,210,140,1)',a:.55,fl:1});
 w.lights.push({x:320,y:150,r:90,col:'rgba(255,190,120,1)',a:.3,fl:2});
}
function setupNpcs(hub,lv){
 const keep=[];
 hub.npcs=[{id:'entrance',x:ENTRANCE.x,y:ENTRANCE.y+4,r:18,label:'던전 입구 · 지표',spr:null}];
 for(const r of ROOMS){
  const a=hub.alcId&&hub.alcId[r.id];
  if(a){a.x=r.cx;a.y=r.cy;a.prog=roomOpen(r,lv)?1:0;a.tgt=a.prog;a.light=a.light||{x:0,y:0,r:0,col:'rgba(0,0,0,0)',a:0,fl:0};a.light.r=0}
  if(r.id==='home'||!roomOpen(r,lv))continue;
  hub.npcs.push({id:r.id,x:r.cx+(r.id==='merchant'?-10:r.id==='forge'?22:r.id==='training'?-30:r.id==='nursery'?-30:8),y:r.floorY-2,r:38,label:r.name,spr:null,alc:a||{prog:1},room:r});
 }
 // 나의 둥지(home): 침대 앞 상호작용 지점
 const hm=byId.home;if(roomOpen(hm,lv)){hub.npcs.push({id:'home',x:hm.cx-36,y:hm.floorY,r:23,label:'군체 본부',spr:null,alc:(hub.alcId&&hub.alcId.home)||{prog:1},room:hm});hub.npcs.push({id:'queen',x:hm.cx+31,y:hm.floorY,r:22,label:'여왕 산실 · 봉헌·산란',spr:null,alc:(hub.alcId&&hub.alcId.home)||{prog:1},room:hm})}
}
function ambientAnts(hub,lv){
 const list=[];let k=0;
 const add=(pts,speed,cargo)=>{list.push({pts,u:(k*.37+.11)%1,dir:k%2?1:-1,speed,cargo,phase:k*1.7,pause:0});k++};
 const D=deepestTier(lv);
 // 갱도 오르내리는 일꾼
 add([[320,SURF+10],[SHAFT_X[1]-4,TIER_Y[0]],[SHAFT_X[2]-3,TIER_Y[1]],[SHAFT_X[D+1]-4,TIER_Y[D]]],.05,'#4a7a38');
 add([[320,SURF+14],[SHAFT_X[1]+4,TIER_Y[0]],[SHAFT_X[2]+3,TIER_Y[1]],[SHAFT_X[D+1]+4,TIER_Y[D]]],.04,'#d8c8a0');
 for(const r of ROOMS){
  if(!roomOpen(r,lv))continue;
  const sx=SHAFT_X[r.t+1]||320,gy=r.floorY+1;
  if(r.side)add([[sx+r.side*(-4),r.cy+5],[r.cx-r.side*r.rx*.3,gy],[r.cx+r.side*r.rx*.5,gy]],.06+(k%3)*.01,k%2?'#ffcf70':null);
 }
 hub._nest.ants=list;
}
/* ───────── 옆모습(프로필) 개미: 손으로 설계한 파라메트릭 도트, 걷기 4프레임 ───────── */
const PROF={
 worker :{c:['#3a2216','#8a5a36','#d49a62'],gx:7,gy:4.6,hx:4.4,hy:3.8,S:.76},
 guard  :{c:['#1e2840','#4c6490','#a0b8e4'],gx:7.4,gy:5,hx:5,hy:4.2,plate:1,S:.82},
 ranged :{c:['#1c4028','#4a8c5c','#b0e49a'],gx:7.8,gy:3.9,hx:4.2,hy:3.6,tip:1,S:.78},
 nurse  :{c:['#6a5a44','#d2c2a0','#fff4da'],gx:7,gy:4.6,hx:4.4,hy:3.8,apron:1,S:.76},
 soldier:{c:['#3e140c','#a84428','#f29868'],gx:7.4,gy:5.2,hx:5.5,hy:4.7,jaw:1,stripe:1,S:.86},
 hero   :{c:['#52340a','#d89a28','#ffe688'],gx:7.6,gy:5.2,hx:4.9,hy:4.2,horn:1,S:.96}
};
const profCache=new Map();
function profSprite(role,frame){
 const key=role+'|'+frame;let o=profCache.get(key);if(o)return o;
 const P0=PROF[role]||PROF.worker,S=P0.S||1,CW=Math.ceil(52*S),CH=Math.ceil(32*S),OX=Math.round(CW*.42),G=CH-3;
 const cv=mkc(CW,CH),g=cv.getContext('2d'),img=g.createImageData(CW,CH),D=img.data,mask=new Uint8Array(CW*CH);
 const col=P0.c.map(hex);
 const put=(x,y,c,m)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=CW||y>=CH)return;const i=(y*CW+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255;if(m)mask[y*CW+x]=1};
 const tx=x=>OX+x*S,ty=y=>G-y*S;                 // 로컬(오른쪽 +x, 위 +y, 지면 y=0) → 캔버스
 const bob=(frame===1||frame===3)?1:0;
 const ell=(cx,cy,rx,ry,tone)=>{ // 로컬 좌표 타원, 3톤 셰이딩(좌상단 광원)
  rx*=S;ry*=S;const X=tx(cx),Y=ty(cy+bob);
  for(let y=Math.floor(Y-ry);y<=Math.ceil(Y+ry);y++)for(let x=Math.floor(X-rx);x<=Math.ceil(X+rx);x++){
   const nx=(x+.5-X)/rx,ny=(y+.5-Y)/ry,d=nx*nx+ny*ny;if(d>1)continue;
   const sh=-(nx*.5+ny*.8)-(d>.8?.12:0);
   let c=sh>.5?col[2]:sh<-.2?col[0]:col[1];if(tone)c=tone(c,nx,ny,sh);put(x,y,c,true)}
 };
 const line=(x0,y0,x1,y1,c,m)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;for(;;){put(x0,y0,c,m);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}};
 const ph=frame/4*Math.PI*2;
 // 다리 6개 (가까운 쪽 3, 먼 쪽 3)
 const LEG=[[ 4, 10, 7],[1, 1, 2],[-2,-9,-5]];   // [hip x, foot x, knee x]
 const near=col[1].map(v=>v*.66|0),far=col[0].map(v=>v*.85|0),foot=col[2].map(v=>v*.85|0);
 for(const side of [1,0]){
  for(let i=0;i<3;i++){
   const [hx,fx0,kx]=LEG[i],p=ph+(((i+side)&1)?Math.PI:0),swing=Math.sin(p)*2.4,lift=Math.max(0,Math.cos(p))*2.4;
   const hipX=tx(hx-(side?0:-1.5)),hipY=ty(5.2+bob*0),fx=tx(fx0+swing+(side?0:-1.5)),fy=ty(lift),kxp=tx(kx+(side?0:-1.5)+swing*.5),kyp=ty(6.6);
   const c=side?near:far;
   line(hipX,hipY,kxp,kyp,c);line(kxp,kyp,fx,fy,c);put(fx,fy,side?foot:far);
  }
 }
 // 몸통
 const gx=P0.gx,gy=P0.gy;
 ell(-12,10.2,gx,gy,(c,nx,ny)=>{ // 배: 줄무늬/앞치마/발광
  if(P0.plate&&(Math.round((nx+1)*3)%2===0)&&ny>-.3)return c===col[2]?col[1]:col[0];
  if(P0.stripe&&Math.abs(nx-.1)<.16)return c===col[0]?[170,60,30]:[255,170,60];
  if(P0.apron&&ny>-.05)return c===col[0]?[190,180,160]:[250,246,236];
  if(P0.tip&&nx<-.55)return [224,255,160];
  return c});
 ell(-4.6,9.2,1.7,1.5);put(tx(-4.6),ty(11.3+bob),col[1],true);put(tx(-4.2),ty(11.9+bob),col[2],true);
 ell(0.2,9.4,5.1,3.7,(c,nx,ny)=>P0.plate&&ny<-.35&&c===col[1]?col[2]:c);
 ell(8.6,9.8,P0.hx,P0.hy);
 // 큰턱 · 눈 · 더듬이 (몸통 마스크에 포함해 외곽선)
 const hx=8.6,hy=9.8+bob;
 line(tx(hx+P0.hx-.4),ty(hy-1.6),tx(hx+P0.hx+(P0.jaw?3.4:2)),ty(hy-3.2),P0.jaw?[240,220,190]:[60,40,30],true);
 line(tx(hx+P0.hx-.6),ty(hy-2.4),tx(hx+P0.hx+(P0.jaw?2.8:1.4)),ty(hy-4.2),P0.jaw?[240,220,190]:[60,40,30],true);
 const ex=tx(hx+1.8),ey=ty(hy+.9);put(ex,ey,[12,8,8]);put(ex+1,ey,[12,8,8]);put(ex,ey+1,[12,8,8]);put(ex+1,ey+1,[12,8,8]);put(ex,ey,[255,255,255]);
 // 외곽선 (몸통만)
 const edge=[];for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){if(mask[y*CW+x])continue;if((x>0&&mask[y*CW+x-1])||(x<CW-1&&mask[y*CW+x+1])||(y>0&&mask[(y-1)*CW+x])||(y<CH-1&&mask[(y+1)*CW+x]))edge.push([x,y])}
 for(const [x,y] of edge){const i=(y*CW+x)*4;if(D[i+3]===0){D[i]=18;D[i+1]=11;D[i+2]=10;D[i+3]=255}}
 // 더듬이 (외곽선 뒤에 그려 가늘게)
 const ac=col[2].map(v=>v*.7|0);
 line(tx(hx+P0.hx-1.5),ty(hy+P0.hy-.8),tx(hx+P0.hx+2.6),ty(hy+P0.hy+3.4),ac);line(tx(hx+P0.hx+2.6),ty(hy+P0.hy+3.4),tx(hx+P0.hx+6),ty(hy+P0.hy+3),ac);
 line(tx(hx+P0.hx-2.4),ty(hy+P0.hy-.8),tx(hx+P0.hx+.8),ty(hy+P0.hy+4.2),far);line(tx(hx+P0.hx+.8),ty(hy+P0.hy+4.2),tx(hx+P0.hx+4),ty(hy+P0.hy+4),far);
 if(P0.horn){for(const [a,b] of [[[tx(hx+1),ty(hy+P0.hy)],[tx(hx+3.4),ty(hy+P0.hy+4.6)]],[[tx(hx+3.4),ty(hy+P0.hy+4.6)],[tx(hx+7.4),ty(hy+P0.hy+6)]]])line(a[0],a[1],b[0],b[1],[255,226,120]);put(tx(hx+7.8),ty(hy+P0.hy+6.4),[255,250,200])}
 g.putImageData(img,0,0);
 o={c:cv,ox:OX,G};profCache.set(key,o);return o;
}
function drawProf(c,role,x,y,o){
 const s=profSprite(role,(o.frame|0)&3),f=o.face<0?-1:1;
 c.save();c.translate(Math.round(x),Math.round(y+3));
 if(o.climb)c.rotate(o.climb*Math.PI/2);
 c.scale(f,1);c.drawImage(s.c,-s.ox,-s.G);c.restore();
}
function shadowAt(c,x,y,w,a){c.save();c.globalAlpha=a||.35;c.fillStyle='#08040a';c.beginPath();c.ellipse(Math.round(x),Math.round(y+4),w,1.8,0,0,6.3);c.fill();c.restore()}
/* 달리는 개체의 방향/프레임 추적 */
function motion(e,t){
 const dt=Math.max(.001,t-(e.__mt||t-1/60));e.__mt=t;
 const lx=e.__mx===undefined?e.x:e.__mx,ly=e.__my===undefined?e.y:e.__my;
 const vx=(e.x-lx)/dt,vy=(e.y-ly)/dt;e.__mx=e.x;e.__my=e.y;
 if(Math.abs(vx)>6)e.__f=vx<0?-1:1;
 const speed=Math.hypot(vx,vy);
 let climb=0;if(Math.abs(vy)>9&&Math.abs(vy)>Math.abs(vx)*1.3&&onShaft(e))climb=vy<0?-1:1;
 e.__climb=climb||(e.__climb&&Math.abs(vy)<3&&onShaft(e)?e.__climb:0);
 e.__fr=speed>7?(e.__fr||0)+dt*(speed*.085+3):(e.__fr||0)*0+0;
 return {face:e.__f||1,frame:Math.floor(e.__fr||0)&3,climb:climb?climb:(speed<3?e.__climb:0)};
}
function onShaft(e){for(let i=0;i<SHAFT_X.length;i++){if(Math.abs(e.x-SHAFT_X[i])<=11)return true}return false}
const HASHROLE=n=>{let h=0;for(const ch of String(n))h=(h*31+ch.charCodeAt(0))>>>0;return ['guard','ranged','worker','soldier'][h%4]};
/* NPC 장신구 (옆모습 좌표: x=몸통중심, y=발 위치, f=방향) */
function accessory(c,id,x,y,f,t){
 const R=(off,yy,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(f>0?x+off:x-off-w+1),Math.round(y+yy),w,h)};
 switch(id){
  case 'medic':R(6,-14,6,2,'#f4f8f0');R(8,-15,2,1,'#f4f8f0');R(8,-14,2,1,'#e04a4a');R(-14,-9,5,5,'#f4f8f0');R(-12,-9,1,5,'#3ac07a');R(-14,-7,5,1,'#3ac07a');break;
  case 'merchant':R(-5,-16,10,6,'#7a5230');R(-5,-16,10,1,'#b88650');R(-5,-11,10,1,'#3a2414');R(-3,-14,6,2,'#d8a050');R(1,-10,1,6,'#3a2414');R(9,-7,2,2,'#ffe080');break;
  case 'nursery':R(6,-14,6,2,'#ffc0d0');R(7,-15,3,1,'#ff8aa8');R(-14,-9,7,4,'#fff0f4');R(-12,-8,3,1,'#ffb0c0');break;
  case 'forge':R(-14,-8,17,5,'#2a2220');R(-14,-8,17,1,'#4a3a34');R(12,-12,1,9,'#6a4a2a');R(10,-14,5,3,'#aab4c0');if(Math.sin(t*9)>.7)R(15,-14,1,1,'#ffb048');break;
  case 'research':R(6,-12,7,1,'#222b34');R(9,-11,3,3,'#6ff2ff');R(9,-11,3,1,'#c8ffff');R(5,-12,1,1,'#222b34');break;
  case 'training':R(5,-13,8,1,'#d03a2a');R(5,-13,1,3,'#d03a2a');R(-1,-16,1,10,'#aab4c0');R(-2,-17,3,2,'#d8e0e8');break;
  case 'archive':R(8,-12,5,3,'#e8dcc0');R(9,-11,3,1,'#222b34');R(-6,-8,8,3,'#e8dcc0');R(-6,-8,1,3,'#a8804a');R(1,-8,1,3,'#a8804a');break;
  case 'board':R(-3,-14,1,7,'#e8dcc0');R(-6,-18,6,1,'#e8dcc0');R(11,-6,3,3,'#e8dcc0');R(12,-5,1,1,'#c03a2a');break;
 }
}

/* ───────── 씬 훅 ───────── */
const enter0=HubScene.prototype.enter;
HubScene.prototype.enter=function(){
 const r=enter0.apply(this,arguments);
 const lv=levels();
 this._nest={lv:-1,opened:new Set(),t:0};
 buildScene(this,lv);installPhysics(this);setLights(this,lv);setupNpcs(this,lv);ambientAnts(this,lv);
 for(const rm of ROOMS)if(roomOpen(rm,lv))this._nest.opened.add(rm.id);
 this.player.x=ENTRANCE.x;this.player.y=TIER_Y[0]+8;this.player.__nx=undefined;
 for(const c of this.comps||[]){c.x=this.player.x+(Math.random()-.5)*14;c.y=this.player.y+8;c.__nx=undefined}
 this.ambient=0.34;
 return r;
};
function refresh(hub,lv,announce){
 const n=hub._nest,prev=new Set(n.opened);
 buildScene(hub,lv);installPhysics(hub);setLights(hub,lv);setupNpcs(hub,lv);ambientAnts(hub,lv);
 n.opened=new Set(ROOMS.filter(r=>roomOpen(r,lv)).map(r=>r.id));
 if(announce){
  const fresh=ROOMS.filter(r=>n.opened.has(r.id)&&!prev.has(r.id));
  for(const r of fresh){
   try{FX.burst(r.cx,r.cy,28,['#6a4e36','#4a3626','#8a6a46','#2a1c14'],90,.8,2,{g:90});FX.shake=Math.max(FX.shake||0,3);Sfx.play('door')}catch(e){}
  }
  if(fresh.length)try{HUD.say('새 굴이 열렸습니다',fresh[0].col,fresh.map(r=>r.name).join(' · ')+' 개통')}catch(e){}
 }
}
const update0=HubScene.prototype.update;
HubScene.prototype.update=function(dt){
 const n=this._nest;
 if(n&&!UI.active){
  n.t+=dt;
  if(/[?&]dev=1(?:&|$)/.test(location.search||'')&&Input.hit('F8')){SHOW_ALL=!SHOW_ALL;refresh(this,levels(),false);try{HUD.say(SHOW_ALL?'전체 공개':'단계별 개통','#8fdcd1','F8 으로 전환')}catch(e){}}
  const lv=levels(),digVersion=window.__AZ_QUEEN_NEST261?.revision?.()||0;if((lv!==n.lv&&n.lv!==-1)||digVersion!==(n.digVersion||0)){refresh(this,lv,true)}n.lv=lv;n.digVersion=digVersion;
 }
 const alcSave=this.alc;this.alc=[];       // 구 알코브 개폐 연출 비활성
 try{return update0.apply(this,arguments)}finally{this.alc=alcSave}
};
/* 월드 그리기: 본진은 굴 단면 배경 사용 */
const render0=HubScene.prototype.render;
HubScene.prototype.render=function(c){
 const w=this.world,n=this._nest;
 if(!n||!n.bg)return render0.apply(this,arguments);
 const real=w.bg,hw=this.hiveWorkers,hl=this.__azHiveLife;w.bg=n.bg;this.hiveWorkers=[];this.__azHiveLife=[];
 try{return render0.apply(this,arguments)}finally{w.bg=real;this.hiveWorkers=hw;this.__azHiveLife=hl}
};

/* ═════════ 동적 조명·공기·전경 ═════════ */
const GLOW=new Map();
function glowSprite(col,R){const k=col+'|'+R;let c=GLOW.get(k);if(c)return c;c=mkc(R*2,R*2);const g=c.getContext('2d'),gr=g.createRadialGradient(R,R,0,R,R,R),h=hex(col);gr.addColorStop(0,`rgba(${h[0]},${h[1]},${h[2]},.55)`);gr.addColorStop(.4,`rgba(${h[0]},${h[1]},${h[2]},.18)`);gr.addColorStop(1,`rgba(${h[0]},${h[1]},${h[2]},0)`);g.fillStyle=gr;g.fillRect(0,0,R*2,R*2);GLOW.set(k,c);return c}
let FGC=null;
function fgLayer(){
 if(FGC)return FGC;
 const c=mkc(W0,H0),g=c.getContext('2d'),gr=g.createRadialGradient(W0/2,H0*.52,H0*.28,W0/2,H0*.52,W0*.62);
 gr.addColorStop(0,'rgba(8,4,10,0)');gr.addColorStop(1,'rgba(8,4,10,.62)');g.fillStyle=gr;g.fillRect(0,0,W0,H0);
 const rng=rngF(99);
 // 가장자리 전경 뿌리 (어두운 실루엣 + 한 줄 림라이트)
 for(const sx of [0,W0]){for(let i=0;i<5;i++){let x=sx+(sx?-1:1)*rng()*10,y=SURF+20+rng()*260;const dir=sx?-1:1,L=26+rng()*50;for(let k=0;k<L;k++){x+=dir*(.5+rng()*.3)*(-.4);y+=.9;const w=Math.max(1,3-k/L*2.4);P(g,x,y,'#0a0608',w+1,1);P(g,x-dir,y,'#3a2616',1,1)}}}
 FGC=c;return c;
}
function dynamicAir(c,n,t,dt){
 const D=deepestTier(n.lv);
 c.save();
 // 지표에서 내려오는 빛줄기
 c.globalCompositeOperation='lighter';
 const yEnd=TIER_Y[D]+8;
 for(let y=SURF;y<yEnd;y++){
  const u=(y-SURF)/(yEnd-SURF),idx=Math.min(D,Math.floor((y-SURF)/58)),x=lerp(SHAFT_X[idx],SHAFT_X[idx+1]||320,0);
  const w=lerp(11,5,u),a=(.075+.03*Math.sin(t*.8+y*.07))*(1-u*.78);
  c.globalAlpha=a;c.fillStyle='#ffe2a8';c.fillRect(Math.round(x-w),y,Math.round(w*2),1);
 }
 // 발광구 광휘(깜빡임)
 for(const o of n.orbs||[]){const fl=.8+.2*Math.sin(t*3.1+o.x*.37)+.08*Math.sin(t*9+o.y);c.globalAlpha=.34*fl;const R=o.y<SURF+12?20:16;c.drawImage(glowSprite(o.col,R),Math.round(o.x-R),Math.round(o.y-R))}
 // 먼지/포자
 if(!n.motes){n.motes=[];const rng=rngF(5);for(let i=0;i<46;i++){let x,y,k=0;do{x=rng()*W0;y=SURF+6+rng()*(H0-SURF-8);k++}while(k<40&&!walkNear(n,x,y));n.motes.push({x,y,vx:(rng()-.5)*3,vy:(rng()-.5)*2-.6,p:rng()*6})}}
 for(const m of n.motes){m.x+=m.vx*dt;m.y+=m.vy*dt+Math.sin(t*.7+m.p)*.01;if(!walkNear(n,m.x,m.y)){m.x=lerp(m.x,320,.02);m.y+=.15}
  if(m.x<4||m.x>W0-4||m.y<SURF||m.y>H0-4){m.x=60+Math.random()*520;m.y=SURF+10+Math.random()*(H0-SURF-14)}
  const tw=.35+.4*Math.sin(t*2+m.p);if(!walkNear(n,m.x,m.y))continue;c.globalAlpha=Math.max(0,tw)*.7;c.fillStyle='#ffe8b8';c.fillRect(Math.round(m.x),Math.round(m.y),1,1)}
 c.restore();
 // 물방울 + 파문
 c.save();
 if(!n.drips)n.drips=[];
 for(const r of ROOMS){
  if(!roomOpen(r,n.lv))continue;
  let d=n.drips.find(q=>q.id===r.id);
  if(!d){d={id:r.id,x:r.cx+(((r.cx*7)%50)-25),y:0,st:'wait',w:1+((r.cx*3+r.t)%5)*.9,r:0};n.drips.push(d)}
  if(d.st==='wait'){d.w-=dt;if(d.w<=0){d.st='fall';d.y=r.cy-r.ry+6;d.vy=0}}
  else if(d.st==='fall'){d.vy+=140*dt;d.y+=d.vy*dt;if(d.y>=r.floorY+1){d.st='ripple';d.r=0}c.globalAlpha=.9;c.fillStyle='#bfe8ff';c.fillRect(Math.round(d.x),Math.round(d.y),1,2)}
  else{d.r+=dt*14;c.globalAlpha=Math.max(0,.6-d.r/9);c.strokeStyle='#bfe8ff';c.lineWidth=1;c.beginPath();c.ellipse(d.x,r.floorY+2,d.r,d.r*.3,0,0,6.3);c.stroke();if(d.r>8){d.st='wait';d.w=2+Math.random()*4;d.x=r.cx+(Math.random()-.5)*r.rx*1.0}}
 }
 c.restore();
}
function walkNear(n,x,y){x|=0;y|=0;for(let dy=-8;dy<=8;dy+=4)for(let dx=-6;dx<=6;dx+=6){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<W0&&yy<H0&&n.cavity&&n.cavity[yy*W0+xx])return true}return false}
HubScene.prototype.drawBack=function(c){};
HubScene.prototype.drawFront=function(c){
 const n=this._nest;if(!n)return;const t=n.t||0,p=this.player;
 const dtF=Math.min(.05,Math.max(.001,(n._lt!==undefined?t-n._lt:1/60)));n._lt=t;
 c.save();c.imageSmoothingEnabled=false;
 dynamicAir(c,n,t,dtF);
 // 방 안 먼지·불티
 for(const r of ROOMS){
  if(!roomOpen(r,n.lv))continue;
  const fl=Math.sin(t*5+r.cx)*.5+.5;
  c.globalAlpha=.55+fl*.35;
  const lx=r.cx-r.rx*.86+10,rx2=r.cx+r.rx*.86-10,ly=r.cy-r.ry+11;
  for(const x of [lx,rx2]){c.fillStyle=r.col;c.globalAlpha=.25+fl*.2;c.fillRect(x-1,ly-1,3,3)}
  if(r.id==='forge'){for(let i=0;i<4;i++){const u=(t*.7+i*.27)%1;c.globalAlpha=1-u;c.fillStyle=i%2?'#ffb048':'#ff7a28';c.fillRect(Math.round(r.cx-34+Math.sin(u*9+i)*6),Math.round(r.floorY-20-u*26),1,1)}}
  if(r.id==='research'){for(let i=0;i<3;i++){const u=(t*.4+i*.33)%1;c.globalAlpha=Math.sin(u*3.14)*.8;c.fillStyle='#bff';c.fillRect(Math.round(r.cx+30+Math.sin(u*6+i)*5),Math.round(r.floorY-22-u*14),1,1)}}
  if(r.id==='nursery'){for(let i=0;i<3;i++){const u=(t*.3+i*.33)%1;c.globalAlpha=Math.sin(u*3.14)*.7;c.fillStyle='#ffd0dc';c.fillRect(Math.round(r.cx-30+i*30+Math.sin(u*5)*4),Math.round(r.floorY-14-u*20),1,1)}}
 }
 c.globalAlpha=1;
 // 일개미 (옆모습)
 for(const a of n.ants||[]){
  const pts=a.pts,L=pts.length-1;
  a.u+=a.dir*a.speed*(1/60);
  if(a.u>1){a.u=1;a.dir=-1}else if(a.u<0){a.u=0;a.dir=1}
  const s=a.u*L,i=Math.min(L-1,Math.floor(s)),f=s-i,A=pts[i],B=pts[i+1];
  const x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f,dx=(B[0]-A[0])*a.dir,dy=(B[1]-A[1])*a.dir;
  const climb=Math.abs(dy)>Math.abs(dx)*1.3?(dy<0?-1:1):0;
  shadowAt(c,x,y,5,.25);
  drawProf(c,'worker',x,y,{face:dx<0?-1:1,frame:Math.floor(t*7+a.phase),climb});
  if(a.cargo&&a.dir>0){c.fillStyle=a.cargo;c.fillRect(Math.round(x+(dx<0?-9:7)),Math.round(y-12),4,3);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(Math.round(x+(dx<0?-9:7)),Math.round(y-12),4,1)}
 }
 // NPC 개미 (옆모습, 플레이어 쪽을 바라봄)
 for(const np of this.npcs||[]){
  if(!np.room||!np.room.npc)continue;
  const near=np===this.near,face=(p.x<np.x?-1:1)*(near?1:(Math.sin(t*.2+np.x)>0?1:-1));
  const bob=Math.sin(t*2.2+np.x*.1)>.55?-1:0;
  shadowAt(c,np.x,np.y,7,.35);
  drawProf(c,np.room.npc,np.x,np.y+bob,{face,frame:0});
  accessory(c,np.id,np.x,np.y+bob+3,face,t);
  if(near){c.fillStyle=np.room.col;c.fillRect(Math.round(np.x-2),Math.round(np.y-24+Math.sin(t*6)),5,2);c.fillRect(Math.round(np.x-1),Math.round(np.y-22+Math.sin(t*6)),3,2)}
 }
 c.globalAlpha=1;c.drawImage(fgLayer(),0,0);
 c.restore();
};
/* ───────── HUD: 잠긴 방 청사진 라벨 ───────── */
const hud0=HubScene.prototype.hud;
HubScene.prototype.hud=function(g){
 const r=hud0.apply(this,arguments);
 const n=this._nest;if(!n||UI.active)return r;
 g.save();
 for(const rm of ROOMS){
  if(roomOpen(rm,n.lv))continue;
  const x=rm.cx*2,y=rm.cy*2;
  g.globalAlpha=.9;g.fillStyle='rgba(10,12,18,.72)';g.fillRect(x-70,y-17,140,34);g.strokeStyle=rm.col;g.globalAlpha=.6;g.strokeRect(x-70+.5,y-17+.5,139,33);g.globalAlpha=1;
  T(g,rm.name,x,y-3,{s:13,a:'center',c:rm.col});
  T(g,`시설 단계 ${rm.lv} 필요  (현재 ${n.lv})`,x,y+12,{s:11,a:'center',c:'#b8b2a0',b:false});
 }
 // 층 표지 (왼쪽 가장자리 깊이 눈금)
 g.globalAlpha=.8;
 const names=['지표','1층','2층','3층','4층','5층'];
 T(g,'지표',1256,SURF*2+14,{s:11,a:'right',c:'#9aa6c8',b:false});
 for(let i=0;i<5;i++)T(g,`${i+1}층`,20,TIER_Y[i]*2-34,{s:11,c:'#8a7a62',b:false});
 g.restore();
 return r;
};

/* 본진에서는 플레이어/동료를 옆모습 개미로 렌더 */
function profHook(proto,isPlayer){
 const d0=proto.draw;
 proto.draw=function(c){
  const sc=window.AZ&&AZ.scene;
  if(sc&&sc._nest&&sc instanceof HubScene){
   const t=sc._nest.t||0,m=motion(this,t);
   const role=isPlayer?'hero':HASHROLE(this.role||this.type||'x');
   shadowAt(c,this.x,this.y,isPlayer?7:6,.4);
   drawProf(c,role,this.x,this.y,m);
   return;
  }
  return d0.apply(this,arguments);
 };
}
profHook(Player.prototype,true);profHook(Companion.prototype,false);
window.__AZ_HUB_NEST260={version:'26.0',rooms:ROOMS,layout:{SURF,TIER_Y,TIER_LV},get showAll(){return SHOW_ALL},setShowAll(v){SHOW_ALL=!!v}};
})();
