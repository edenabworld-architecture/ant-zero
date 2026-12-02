'use strict';
/* ANT//ZERO v30.50 — physical 3x3 colony headquarters.
 * Code-rendered only. Reuses the existing four facility owners, economy,
 * actors and saves; adds no image asset, duplicate shop or hidden teleport.
 */
(()=>{
 if(window.__AZ_HIVE_3X3_350)return;
 const FOUR=window.__AZ_HIVE_FOUR346,NEST=window.__AZ_HUB_NEST260;
 if(!FOUR||!NEST||typeof HubScene!=='function'||typeof Enemy!=='function')throw Error('v350 requires v348 hub and four facilities');
 const VERSION='30.50-physical-hive-3x3',VW=640,VH=360,COLS=3,ROWS=3,WW=VW*COLS,WH=VH*ROWS,TAU2=Math.PI*2;
 const ROOMS=Object.freeze([
  {id:'waste',c:0,r:0,name:'폐기굴 · 균사 분해층',short:'폐기굴',color:'#8eae72',role:'폐기·분해',open:'always'},
  {id:'exit',c:1,r:0,name:'지표 출정 굴목',short:'출정구',color:'#d9b878',role:'원정 입장',open:'always'},
  {id:'expedition',c:2,r:0,name:'원정 작전실',short:'작전실',color:'#ebc688',role:'침공·전선·보급',open:'always'},
  {id:'depot',c:0,r:1,name:'원정 수액고',short:'수액고',color:'#d6a85f',role:'저장·제작·치료',open:'always'},
  {id:'queen',c:1,r:1,name:'여왕실 · 군체 중심',short:'여왕실',color:'#e3b5d0',role:'본진 중심',open:'always'},
  {id:'research',c:2,r:1,name:'형질 연구실',short:'연구실',color:'#91d6df',role:'DNA·진화·갑각',open:'research'},
  {id:'brood',c:0,r:2,name:'친위 번식실',short:'친위실',color:'#a8dcae',role:'친위 편성·훈련',open:'nursery'},
  {id:'nursery',c:1,r:2,name:'산실 · 유충 보육층',short:'산실',color:'#e7c49c',role:'산란·보육',open:'nursery'},
  {id:'archive',c:2,r:2,name:'기록 표본실',short:'표본실',color:'#b8a8e8',role:'도감·표본·저장',open:'archive'}
 ].map(q=>Object.freeze({...q,x:q.c*VW+VW/2,y:q.r*VH+VH/2,rx:246,ry:126})));
 const BY=Object.freeze(Object.fromEntries(ROOMS.map(r=>[r.id,r]))),FACILITY_ROOM=Object.freeze({expedition:'expedition',research:'research',brood:'brood',archive:'archive'});
 const stats={version:VERSION,entries:0,backgroundBuilds:0,cameraFrames:0,roomChanges:0,discoveries:0,
  interactions:0,blockedTunnels:0,legacyMigrations:0,routeCycles:0,routeDraws:0,savePositions:0,assetAdditions:0,
  topologyRebuilds:0,topologyCacheHits:0,collisionQueries:0,culledActors:0,culledWorkers:0,culledGlow:0,
  chunkBuilds:0,chunkHits:0,chunkEvictions:0,chunkDraws:0,chunkCulls:0,chunkWarmRequests:0,chunkWarmBuilds:0,peakChunkBytes:0};
 const chunkCache=new Map(),MAX_CHUNKS=6,CHUNK_BYTES=VW*VH*4;
 const warmPending=new Set(),warmJobs=[];let warmScheduled=false;
 const clamp350=(v,a,b)=>Math.max(a,Math.min(b,v));
 // Cache the excavated-cave graph as a whole. Previously every collision/LOS
 // sample rebuilt the array of open links (36 room pairs) and called the
 // excavation API many times. Fingerprint the actual saved digs on every
 // query so legacy save reloads and in-place mutations invalidate immediately.
 const nestById=Object.fromEntries(NEST.rooms.map(r=>[r.id,r]));
 let activeGraph=null;
 function graph(){
  const digs=Save?.data?.queenNest261?.digs;
  const fingerprint=(NEST.showAll?'all:':'digs:')+(Array.isArray(digs)?digs.join('|'):'');
  if(activeGraph?.fingerprint===fingerprint){stats.topologyCacheHits++;return activeGraph}
  const unlocked=new Set();
  for(const r of ROOMS){const target=nestById[r.open];
   if(r.open==='always'||NEST.showAll||(target&&(target.t===0||Array.isArray(digs)&&digs.includes(target.id))))unlocked.add(r.id);
  }
  const open=ROOMS.filter(r=>unlocked.has(r.id));
  const joined=[];for(let i=0;i<open.length;i++)for(let j=i+1;j<open.length;j++)if(adjacent(open[i],open[j]))joined.push([open[i],open[j]]);
  activeGraph={fingerprint,unlocked,rooms:open,links:joined,key:open.map(r=>r.id).join('|')};
  stats.topologyRebuilds++;return activeGraph;
 }
 const roomSourceOpen=id=>graph().unlocked.has(id);
 const topology=()=>graph().key;
 const adjacent=(a,b)=>Math.abs(a.c-b.c)+Math.abs(a.r-b.r)===1;
 const links=()=>graph().links;
 function inRoom(room,x,y,pad=0){
  // The native expedition floor has softly squared-off chamber corners,
  // unlike the removed giant oval painted above it. A superellipse tracks
  // those walls while preserving every formerly walkable ellipse point.
  const rx=Math.max(12,room.rx-pad),ry=Math.max(12,room.ry-pad*.72);
  const dx=Math.abs((x-room.x)/rx),dy=Math.abs((y-room.y)/ry);
  return dx**6+dy**6<=1;
 }
 function inTunnel(a,b,x,y,pad=0){const half=Math.max(8,25-pad*.55);
  if(a.r===b.r){const lo=Math.min(a.x,b.x),hi=Math.max(a.x,b.x);return x>=lo&&x<=hi&&Math.abs(y-a.y)<=half}
  const lo=Math.min(a.y,b.y),hi=Math.max(a.y,b.y);return y>=lo&&y<=hi&&Math.abs(x-a.x)<=half;
 }
 function inside(x,y,pad=0){stats.collisionQueries++;
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=WW||y>=WH)return false;
  const active=graph();
  for(const r of active.rooms)if(inRoom(r,x,y,pad))return true;
  for(const [a,b] of active.links)if(inTunnel(a,b,x,y,pad))return true;return false;
 }
 function nearestSafe(x,y){let best=BY.queen,bd=Infinity;for(const r of graph().rooms){const d=Math.hypot(x-r.x,y-r.y);if(d<bd){bd=d;best=r}}
  const dx=x-best.x,dy=y-best.y,k=Math.max(1,Math.hypot(dx/best.rx,dy/best.ry));return{x:best.x+dx/k*.72,y:best.y+dy/k*.72};
 }
 function installPhysics(hub){const w=hub.world;if(!w)return;
  w.inside=(x,y,m=0)=>inside(x,y,Math.min(10,Math.max(0,m||0)));
  w.constrain=function(e,pad=0){const r=Math.min(9,Math.max(0,(e.r||5)+pad));if(inside(e.x,e.y,r)){e.__h350x=e.x;e.__h350y=e.y;return}
   e.hitWall=true;const ox=e.__h350x,oy=e.__h350y;
   if(Number.isFinite(ox)&&inside(e.x,oy,r)){e.y=oy;e.__h350x=e.x;return}
   if(Number.isFinite(oy)&&inside(ox,e.y,r)){e.x=ox;e.__h350y=e.y;return}
   if(Number.isFinite(ox)&&Number.isFinite(oy)&&inside(ox,oy,r)){e.x=ox;e.y=oy;return}
   const q=nearestSafe(e.x,e.y);e.x=q.x;e.y=q.y;e.__h350x=q.x;e.__h350y=q.y;
  };
  w.los=(x0,y0,x1,y1)=>{const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/9));for(let i=0;i<=n;i++){const t=i/n;if(!inside(x0+(x1-x0)*t,y0+(y1-y0)*t,2))return false}return true};
  w.obstacles=[];w.spores=[];w.hazards=[];w.props=[];
 }
 function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
 function dirtChunk(g,col,row){const ox=col*VW,oy=row*VH,im=g.createImageData(VW,VH),d=im.data;for(let y=0;y<VH;y++)for(let x=0;x<VW;x++){
   const wx=ox+x,wy=oy+y,h=Math.imul((wx>>2)+101,(wy>>2)+313)>>>0,strata=((wy>>3)+(h&7))%17,v=(h^(h>>>9))&15,deep=wy/WH;
   const o=(y*VW+x)*4,base=strata<2?34:44+v,rr=base+Math.round((1-deep)*18),gg=Math.round(base*.66+(1-deep)*8),bb=Math.round(base*.46+deep*7);
   d[o]=rr;d[o+1]=gg;d[o+2]=bb;d[o+3]=255;
  }g.putImageData(im,0,0);
  const R=rng(350);g.save();g.translate(-ox,-oy);g.lineCap='round';for(let i=0;i<54;i++){let x=R()*WW,y=R()*WH,a=R()*TAU2;g.strokeStyle=i%3?'#55351f':'#704927';g.lineWidth=1+(i%3);g.beginPath();g.moveTo(x,y);
   for(let k=0;k<8;k++){a+=(R()-.5)*.9;x+=Math.cos(a)*(18+R()*18);y+=Math.sin(a)*(11+R()*15);g.lineTo(x,y)}g.stroke()}
  g.restore();
 }
 function tunnel(g,a,b){g.lineCap='round';g.strokeStyle='#0d090b';g.lineWidth=72;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
  g.strokeStyle='#201719';g.lineWidth=52;g.stroke();g.strokeStyle='#3a2922';g.lineWidth=2;g.setLineDash([5,9]);g.stroke();g.setLineDash([]);
 }
 function pixelEgg(g,x,y,s,col='#e8d4b2'){g.fillStyle='#1a1112';g.beginPath();g.ellipse(x,y+1,s+2,s*.72+2,0,0,TAU2);g.fill();g.fillStyle=col;g.beginPath();g.ellipse(x,y,s,s*.7,0,0,TAU2);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(Math.round(x-s*.35),Math.round(y-s*.35),Math.max(1,Math.round(s*.3)),1)}
 function roomDecor(g,r){const R=rng(700+r.c*31+r.r*97),floor=r.y+55;
  g.fillStyle='#100b0d';g.beginPath();g.ellipse(r.x,r.y,r.rx+15,r.ry+13,0,0,TAU2);g.fill();
  g.fillStyle='#1b1416';g.beginPath();g.ellipse(r.x,r.y,r.rx,r.ry,0,0,TAU2);g.fill();
  g.strokeStyle=r.color;g.globalAlpha=.32;g.lineWidth=3;g.beginPath();g.ellipse(r.x,r.y,r.rx-8,r.ry-7,0,0,TAU2);g.stroke();g.globalAlpha=1;
  g.fillStyle='#33251f';g.fillRect(r.x-r.rx+28,floor,r.rx*2-56,7);for(let x=r.x-r.rx+31;x<r.x+r.rx-31;x+=9){g.fillStyle=((x/9|0)&1)?'#4b3627':'#261a18';g.fillRect(x,floor,7,2)}
  for(let i=0;i<18;i++){const a=R()*TAU2,rr=.68+R()*.24,x=r.x+Math.cos(a)*r.rx*rr,y=r.y+Math.sin(a)*r.ry*rr;g.fillStyle=i%4===0?r.color:'#5b402c';g.globalAlpha=i%4===0?.5:.65;g.fillRect(x|0,y|0,1+(i%3),1+(i%2))}g.globalAlpha=1;
  if(r.id==='queen'){for(let i=0;i<13;i++){const a=i/13*TAU2;pixelEgg(g,r.x+Math.cos(a)*92,r.y+18+Math.sin(a)*42,5+(i%3),i%2?'#edc8d4':'#dcc8a4')}
   g.fillStyle='#6b3c58';g.beginPath();g.ellipse(r.x,r.y+26,48,25,0,0,TAU2);g.fill();g.fillStyle='#d9a6c2';g.fillRect(r.x-22,r.y+4,44,3);g.fillRect(r.x-3,r.y-12,6,20)}
  else if(r.id==='expedition'){g.strokeStyle='#d8b776';g.lineWidth=3;for(const off of[-1,0,1]){g.beginPath();g.moveTo(r.x-92,r.y+18);g.quadraticCurveTo(r.x+off*35,r.y-44,r.x+92,r.y+off*24);g.stroke()}
   for(const [x,y] of[[-92,18],[0,-38],[92,-24],[92,0],[92,24]]){g.fillStyle='#f0cf8a';g.beginPath();g.arc(r.x+x,r.y+y,5,0,TAU2);g.fill()}}
  else if(r.id==='research'){for(let i=0;i<18;i++){const y=r.y-63+i*7,x1=r.x-34+Math.sin(i*.72)*27,x2=r.x+34-Math.sin(i*.72)*27;g.fillStyle=i%2?'#77dbe0':'#c0a8ec';g.fillRect(x1|0,y|0,5,2);g.fillRect(x2|0,y|0,5,2);g.fillStyle='#557279';g.fillRect(Math.min(x1,x2)+4,y,Math.abs(x2-x1)-4,1)}}
  else if(r.id==='brood'){for(let i=0;i<7;i++){const x=r.x-105+i*35;g.fillStyle='#273c31';g.fillRect(x-2,r.y-50,4,88);g.fillStyle=i%2?'#9ed6aa':'#d5b27f';g.beginPath();g.ellipse(x,r.y-7,11,25,0,0,TAU2);g.fill()}}
  else if(r.id==='nursery'){for(let i=0;i<18;i++)pixelEgg(g,r.x-145+(i%9)*36,r.y+25+((i/9)|0)*22,7+(i%3),i%4?'#dec9a6':'#eab9c7')}
  else if(r.id==='archive'){for(let i=0;i<7;i++){const x=r.x-132+i*44;g.fillStyle='#3d304d';g.fillRect(x-13,r.y-47,26,81);g.strokeStyle='#9b87cf';g.strokeRect(x-12.5,r.y-46.5,25,80);g.fillStyle=i%2?'#d8b071':'#8bc6c9';g.beginPath();g.ellipse(x,r.y-7,6+(i%3),14,0,0,TAU2);g.fill()}}
  else if(r.id==='depot'){for(let i=0;i<10;i++){const x=r.x-135+(i%5)*67,y=r.y+14+((i/5)|0)*28;g.fillStyle=i%3?'#b98443':'#79a56d';g.beginPath();g.ellipse(x,y,20,13,0,0,TAU2);g.fill();g.fillStyle='#e0bd76';g.fillRect(x-4,y-4,7,2)}}
  else if(r.id==='waste'){for(let i=0;i<12;i++){const x=r.x-150+(i%6)*57,y=r.y+12+((i/6)|0)*35,s=8+i%4;g.fillStyle=i%2?'#758f5f':'#9f795e';g.fillRect(x-2,y,4,15);g.beginPath();g.ellipse(x,y,s,s*.52,0,Math.PI,TAU2);g.fill()}}
  else if(r.id==='exit'){g.strokeStyle='#7a5130';g.lineWidth=9;g.beginPath();g.arc(r.x,r.y-10,60,Math.PI,TAU2);g.stroke();for(let i=-2;i<=2;i++){g.fillStyle='#d8bd82';g.beginPath();g.moveTo(r.x+i*25-7,r.y-65);g.lineTo(r.x+i*25,r.y-44);g.lineTo(r.x+i*25+7,r.y-65);g.fill()}}
  // World-name plates violate the source Claude biological-cave rule.
  // Room names remain available in the top HUD and proximity interaction text.
 }
 function sealed(g,open,locked){const dx=locked.x-open.x,dy=locked.y-open.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,x=open.x+ux*(open.rx+43),y=open.y+uy*(open.ry+30);
  g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));g.fillStyle='#3c2730';g.beginPath();g.ellipse(0,0,11,30,0,0,TAU2);g.fill();g.strokeStyle='#c68b9c';g.lineWidth=2;for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(-8,i*8);g.quadraticCurveTo(0,i*8+(i%2?5:-5),8,i*8);g.stroke()}g.restore();stats.blockedTunnels++;
 }
 const chunkKey=(col,row)=>`${topology()}@${col},${row}`;
 function buildChunk(col,row){const key=chunkKey(col,row);if(chunkCache.has(key)){const hit=chunkCache.get(key);chunkCache.delete(key);chunkCache.set(key,hit);stats.chunkHits++;return hit}
  const cv=document.createElement('canvas');cv.width=VW;cv.height=VH;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;dirtChunk(g,col,row);g.save();g.translate(-col*VW,-row*VH);
  for(const [a,b] of links())tunnel(g,a,b);for(const r of ROOMS)if(roomSourceOpen(r.id)&&r.id!=='queen'&&r.id!=='exit')roomDecor(g,r); // H1 native caves own those two chambers entirely.
  for(const a of ROOMS)if(roomSourceOpen(a.id))for(const b of ROOMS)if(!roomSourceOpen(b.id)&&adjacent(a,b))sealed(g,a,b);g.restore();
  chunkCache.set(key,cv);while(chunkCache.size>MAX_CHUNKS){chunkCache.delete(chunkCache.keys().next().value);stats.chunkEvictions++}stats.chunkBuilds++;stats.backgroundBuilds++;stats.peakChunkBytes=Math.max(stats.peakChunkBytes,chunkCache.size*CHUNK_BYTES);return cv;
 }
 // H2 keeps only a lightweight topology marker on the scene. The old build
 // allocated a permanent 1920x1080 canvas even when one 640x360 view was used.
 function buildBackground(){return{chunked:true,key:topology()}}
 function pumpWarm(){warmScheduled=false;const job=warmJobs.shift();if(!job)return;warmPending.delete(job.key);if(!chunkCache.has(job.key)){buildChunk(job.col,job.row);stats.chunkWarmBuilds++}if(warmJobs.length){warmScheduled=true;(window.requestIdleCallback||((fn)=>setTimeout(fn,24)))(pumpWarm,{timeout:240})}}
 function scheduleWarm(x,y){const col=clamp350(Math.floor(x/VW),0,COLS-1),row=clamp350(Math.floor(y/VH),0,ROWS-1),order=[[col,row],[col-1,row],[col+1,row],[col,row-1],[col,row+1]];
  for(const [c,r] of order){if(c<0||r<0||c>=COLS||r>=ROWS)continue;const key=chunkKey(c,r);if(chunkCache.has(key)||warmPending.has(key))continue;warmPending.add(key);warmJobs.push({col:c,row:r,key});stats.chunkWarmRequests++}
  if(warmJobs.length&&!warmScheduled){warmScheduled=true;(window.requestIdleCallback||((fn)=>setTimeout(fn,24)))(pumpWarm,{timeout:240})}
 }
 function makeNpc(id,room,label,type='worker',ox=0){const e=new Enemy(type,room.x+ox,room.y+(id==='entrance'?-78:42),1);Object.assign(e,{spawnT:0,state:'chase',flash:0,invul:0,dead:false,walk:0});return{id,x:e.x,y:e.y,r:36,label,room350:room,actor:e};}
 function setupNpcs(h){h.npcs=[
  makeNpc('entrance',BY.exit,'[E] 지표 원정 굴목','worker'),makeNpc('facility_expedition',BY.expedition,'[E] 원정 작전실','soldier'),
  makeNpc('facility_depot',BY.depot,'[E] 원정 수액고','worker'),makeNpc('facility_research',BY.research,'[E] 형질 연구실','spitter'),
  makeNpc('home',BY.queen,'[E] 본진 4대 시설','worker',-62),makeNpc('facility_brood',BY.brood,'[E] 친위 번식실','soldier'),
  makeNpc('facility_archive',BY.archive,'[E] 기록 표본실','worker')
 ].filter(n=>roomSourceOpen(n.room350.id));}
 function routeRooms(from,to){const q=[from.id],parent={[from.id]:null};while(q.length){const id=q.shift();if(id===to.id)break;const a=BY[id];for(const b of ROOMS)if(roomSourceOpen(b.id)&&adjacent(a,b)&&!(b.id in parent)){parent[b.id]=id;q.push(b.id)}}
  if(!(to.id in parent))return[];const out=[];for(let id=to.id;id;id=parent[id])out.push(BY[id]);return out.reverse();
 }
 function routePoints(list){const out=[];for(let i=0;i<list.length-1;i++){const a=list[i],b=list[i+1],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/42);for(let j=0;j<n;j++){const t=j/n;out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})}}if(list.length)out.push({x:list.at(-1).x,y:list.at(-1).y});return out}
 function currentRoom(p){let best=BY.queen,bd=Infinity;for(const r of graph().rooms){const d=Math.hypot(p.x-r.x,p.y-r.y);if(d<bd){bd=d;best=r}}return best}
 function lockedPortal(p){let nearest=null,distance=78;const active=graph();for(const open of active.rooms)for(const locked of ROOMS){if(active.unlocked.has(locked.id)||!adjacent(open,locked))continue;
  const dx=Math.sign(locked.c-open.c),dy=Math.sign(locked.r-open.r),x=open.x+dx*(open.rx+19),y=open.y+dy*(open.ry+19),d=Math.hypot(p.x-x,p.y-y);
  if(d<distance){distance=d;nearest={room:locked,from:open,x,y}}}return nearest}
 const enter0=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const out=enter0.apply(this,arguments),saved=Save.data.hive350;this._hive350={camX:0,camY:0,current:'queen',discovered:new Set(['queen']),route:null,routeIndex:-1,t:0,saveT:0,bg:null,key:''};
  setupNpcs(this);installPhysics(this);let x=BY.queen.x,y=BY.queen.y+36;
  if(saved?.v===1&&inside(+saved.x,+saved.y,7)){x=+saved.x;y=+saved.y;for(const id of saved.discovered||[])if(BY[id])this._hive350.discovered.add(id)}else stats.legacyMigrations++;
  this.player.x=x;this.player.y=y;this.player.__h350x=x;this.player.__h350y=y;for(const [i,c] of (this.comps||[]).entries()){c.x=x-18+i*11;c.y=y+13;c.__h350x=c.x;c.__h350y=c.y}
  this._hive350.camX=clamp350(x-VW/2,0,WW-VW);this._hive350.camY=clamp350(y-VH/2,0,WH-VH);this._hive350.bg=buildBackground();this._hive350.key=topology();buildChunk(Math.floor(x/VW),Math.floor(y/VH));scheduleWarm(x,y);stats.entries++;
  document.documentElement.dataset.azHive3x3Audit=JSON.stringify(audit(this));
  return out;
 };
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){const h=this._hive350;if(!h)return update0.apply(this,arguments);installPhysics(this);const px=this.player.x,py=this.player.y,pressedF=!!Input.pressed.KeyF;Input.pressed.KeyF=false;const portal=!UI.active&&lockedPortal(this.player);if(portal&&Input.pressed.KeyE){Input.pressed.KeyE=false;window.__AZ_QUEEN_NEST261.openDig(this)}let out;
  try{out=update0.apply(this,arguments)}finally{if(pressedF)Input.pressed.KeyF=true}
  installPhysics(this);if(Math.hypot(this.player.x-px,this.player.y-py)>120&&inside(px,py,7)){this.player.x=px;this.player.y=py}
  h.t+=dt;h.saveT+=dt;const key=topology();if(key!==h.key){h.key=key;h.bg=buildBackground();scheduleWarm(this.player.x,this.player.y);if(h.route){const desired=h.route.desired,locked=!roomSourceOpen(desired.id),target=locked?BY.queen:desired;h.route={...h.route,locked,target,points:routePoints(routeRooms(currentRoom(this.player),target))}}}
  // Legacy source nest refreshes its own NPC array after tier changes. Restore
  // the 3x3 physical anchors whenever that source-owned refresh occurs.
  if(key!==h._npcKey||!this.npcs?.some(n=>n.id==='facility_expedition'&&n.room350)){setupNpcs(this);h._npcKey=key}
  const room=currentRoom(this.player);if(room.id!==h.current){h.current=room.id;stats.roomChanges++;scheduleWarm(this.player.x,this.player.y)}
  if(!h.discovered.has(room.id)){h.discovered.add(room.id);stats.discoveries++}
  if(!UI.active&&pressedF){const ids=['expedition','research','brood','archive'];h.routeIndex=(h.routeIndex+1)%ids.length;const id=ids[h.routeIndex],desired=BY[FACILITY_ROOM[id]],locked=!roomSourceOpen(desired.id),target=locked?BY.queen:desired,path=routeRooms(room,target);h.route=h.route?.id===id?null:{id,desired,locked,target,points:routePoints(path)};stats.routeCycles++}
  if(h.route&&!h.route.locked&&Math.hypot(this.player.x-h.route.target.x,this.player.y-h.route.target.y)<85)h.route=null;
  h.lockedNear=!UI.active?lockedPortal(this.player):null;
  const tx=clamp350(this.player.x-VW/2,0,WW-VW),ty=clamp350(this.player.y-VH/2,0,WH-VH),k=Math.min(1,dt*5.5);h.camX+=(tx-h.camX)*k;h.camY+=(ty-h.camY)*k;stats.cameraFrames++;
  if(h.saveT>.75){h.saveT=0;Save.data.hive350={v:1,x:Math.round(this.player.x),y:Math.round(this.player.y),discovered:[...h.discovered]};stats.savePositions++}
  return out;
 };
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){if(!this._hive350)return interact0.apply(this,arguments);stats.interactions++;
  if(id==='facility_expedition')return FOUR.openFacility('expedition');if(id==='facility_research')return FOUR.openFacility('research');
  if(id==='facility_brood')return FOUR.openFacility('brood');if(id==='facility_archive')return FOUR.openFacility('archive');if(id==='facility_depot')return FOUR.openDepot();
  return interact0.apply(this,arguments);
 };
 function drawRoute(c,h){if(!h.route)return;const col=h.route.target.color;for(let i=0;i<h.route.points.length;i+=2){const p=h.route.points[i];c.globalAlpha=.28+.25*Math.sin(h.t*5+i*.4);c.fillStyle=col;c.fillRect(Math.round(p.x)-2,Math.round(p.y)-1,5,2)}c.globalAlpha=1;stats.routeDraws++}
 function drawAmbient(c,h,sx,sy){
  // No art work for off-screen ant workers; the 3x3 world still simulates as before.
  for(let i=0;i<12;i++){
   const r=ROOMS[(i*5+2)%ROOMS.length];if(!roomSourceOpen(r.id))continue;
   const a=h.t*(.16+i*.008)+i*.71,x=r.x+Math.cos(a)*(.42*r.rx),y=r.y+42+Math.sin(a*1.7)*12;
   if(x<sx-32||x>sx+VW+32||y<sy-32||y>sy+VH+32){stats.culledWorkers++;continue}
   try{const s=Spr.ant('worker',a+Math.PI,Math.floor(h.t*7+i),false,true);if(s?.c)Spr.draw(c,s,x,y)}catch(_){}
  }
  for(const r of graph().rooms){
   // H1 queen and sortie are already lit by the native Claude pre-actor pass.
   // A legacy oval ambient lamp here covered the tunnel mouth like a portal
   // and washed out the queen silhouette. Avoid double-lighting and overdraw.
   if((r.id==='queen'||r.id==='exit')&&typeof h._nativeH1Lighting==='boolean'&&h._nativeH1Lighting)continue;
   if(r.x+64<sx||r.x-64>sx+VW||r.y+30<sy||r.y-30>sy+VH){stats.culledGlow++;continue}
   c.globalAlpha=.16+.09*Math.sin(h.t*2+r.x*.01);c.fillStyle=r.color;c.beginPath();c.ellipse(r.x,r.y,58,26,0,0,TAU2);c.fill();
  }c.globalAlpha=1;
 }
 HubScene.prototype.render=function(c){const h=this._hive350;if(!h)return;const sx=Math.round(h.camX),sy=Math.round(h.camY);if(!h.bg)h.bg=buildBackground();
  c.save();c.imageSmoothingEnabled=false;c.translate(-sx,-sy);const c0=clamp350(Math.floor(sx/VW),0,COLS-1),c1=clamp350(Math.floor((sx+VW-1)/VW),0,COLS-1),r0=clamp350(Math.floor(sy/VH),0,ROWS-1),r1=clamp350(Math.floor((sy+VH-1)/VH),0,ROWS-1);let drawn=0;
  for(let row=r0;row<=r1;row++)for(let col=c0;col<=c1;col++){c.drawImage(window.__AZ_HIVE_NATIVE_PARITY361?.getChunk(col,row)||buildChunk(col,row),col*VW,row*VH);drawn++}stats.chunkDraws+=drawn;stats.chunkCulls+=COLS*ROWS-drawn;
  // H1 source-native transparent chamber tiles: composite only visible tile regions.
  // Keep the 1920x1080 world cache unchanged; do not clone it for two small rooms.
  if(typeof this._hiveH1BackdropPass==='function')this._hiveH1BackdropPass(c,h,sx,sy);
  drawAmbient(c,h,sx,sy);drawRoute(c,h);
  // Native fungal illumination belongs behind characters, never over the ant silhouettes.
  if(typeof this._hiveH1LightPass==='function')this._hiveH1LightPass(c,h,sx,sy);
  const visible=(a)=>a&&a.x>=sx-48&&a.x<=sx+VW+48&&a.y>=sy-48&&a.y<=sy+VH+48;
  const actors=[];for(const n of this.npcs||[])if(n.actor){
   n.actor.x=n.x;n.actor.y=n.y;
   if(!visible(n.actor)){stats.culledActors++;continue}
   n.actor.face=Math.atan2(this.player.y-n.y,this.player.x-n.x);n.actor.walk=h.t*.3;actors.push(n.actor)
  }
  for(const q of this.comps||[]){if(visible(q))actors.push(q);else stats.culledActors++}
  // Facility ants and companions may stand below the player in world space;
  // keep the controlled ant's silhouette readable at every overlap.
  actors.push(this.player);actors.sort((a,b)=>a===this.player?1:b===this.player?-1:a.y-b.y);for(const a of actors)try{a.draw(c)}catch(_){}
  for(const n of this.npcs||[])if(n===this.near){c.globalAlpha=.7+.2*Math.sin(h.t*6);c.fillStyle=n.room350?.color||'#edcf91';c.fillRect(Math.round(n.x-5),Math.round(n.y-27),11,2)}
  c.globalAlpha=1;try{FX.draw(c);FX.drawText(c)}catch(_){}c.restore();
 };
 HubScene.prototype.hud=function(g){const h=this._hive350;if(!h)return;const p=this.player;
  box(g,22,12,264,54,{cut:7,bd:'#b78f77',f1:'#171b22',f2:'#10151c'});
  T(g,'제0군체',36,34,{s:14,c:'#e2c897'});HUD.bar(g,119,23,148,14,p.hp/p.maxhp,'#ff8a9a','#a02a40');T(g,`${Math.ceil(p.hp)}/${p.maxhp}`,193,35,{s:12,a:'center'});
  T(g,'보유 수액',1266,36,{s:14,a:'right',c:COL.dim});T(g,String(Save.data.resin),1266,64,{s:28,a:'right',c:COL.resin});
  const room=BY[h.current]||BY.queen;box(g,426,12,428,54,{cut:7,bd:room.color,f1:'#171118',f2:'#0d0a0e'});T(g,room.name,640,36,{s:19,a:'center',c:room.color});T(g,room.role,640,55,{s:12,a:'center',c:'#c4b8a5',b:false});
  const mx=28,my=90,cw=48,ch=31;g.save();for(const r of ROOMS){const seen=h.discovered.has(r.id),open=roomSourceOpen(r.id),x=mx+r.c*(cw+5),y=my+r.r*(ch+5);g.fillStyle=seen?(open?'#1e2927':'#251a20'):(open?'#0b090b':'#231820');g.fillRect(x,y,cw,ch);if(!open){g.strokeStyle='#493240';g.beginPath();g.moveTo(x+7,y+ch-7);g.lineTo(x+cw-7,y+7);g.stroke()}g.strokeStyle=r.id===h.current?r.color:seen?'#6f6558':open?'#2c2624':'#594053';g.lineWidth=r.id===h.current?2:1;g.strokeRect(x+.5,y+.5,cw-1,ch-1);if(seen){g.fillStyle=open?r.color:'#8d6370';g.fillRect(x+cw/2-2,y+ch/2-2,4,4)}}g.restore();T(g,'발견 굴 지도',mx,my-9,{s:11,c:'#b5a991',b:false});
  if(h.lockedNear){box(g,500,637,360,43,{cut:6,bd:h.lockedNear.room.color,f1:'#251820',f2:'#140e14'});T(g,`[E] ${h.lockedNear.room.short} 잠김 · 굴착`,680,665,{s:16,a:'center',c:h.lockedNear.room.color})}
  else if(this.near){const x=(this.near.x-h.camX)*SC,y=(this.near.y-h.camY)*SC;T(g,this.near.label,x,y-52,{s:16,a:'center',c:this.near.room350?.color||COL.gold});box(g,520,640,240,42,{cut:6});T(g,this.near.id==='entrance'?'[E] 원정 준비':'[E] 시설 이용',640,668,{s:17,a:'center'})}
  if(h.route){box(g,500,580,400,34,{cut:5,bd:h.route.desired.color,f1:'#17232b',f2:'#0e171f'});T(g,h.route.locked?`안내: ${h.route.desired.short} 잠김 · 여왕실 굴착`:`안내: ${h.route.target.short} · F 변경/해제`,700,603,{s:13,a:'center',c:h.route.desired.color})}
  const guide=h.route?`${h.route.desired.short} (${h.routeIndex+1}/4)`:'시설 순환';T(g,`WASD 이동 · SPACE/SHIFT 대시 · E 이용 · F ${guide} · B 굴착 · K 저장 · Esc 메뉴`,640,708,{s:13,a:'center',c:h.route?h.route.desired.color:COL.dim,b:false});
  const banner=HUD.banner;if(banner?.t>0&&!UI.active){box(g,22,614,470,56,{cut:6,bd:banner.col||COL.gold,f1:'#18212a',f2:'#0e141d'});T(g,String(banner.txt||'').slice(0,28),36,638,{s:15,c:banner.col||COL.gold});if(banner.sub)T(g,String(banner.sub).slice(0,58),36,657,{s:11,c:COL.dim,b:false})}
  SaveUX.buttonDraw(g);
 };
 function audit(hub=G.sc){const h=hub?._hive350,open=ROOMS.filter(r=>roomSourceOpen(r.id));let failures=[];for(const r of open)if(!inside(r.x,r.y,8))failures.push(r.id+':center');for(const [a,b] of links())for(let i=0;i<=12;i++){const t=i/12;if(!inside(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,5))failures.push(a.id+'>'+b.id+':'+i)}
  const facilities=Object.entries(FACILITY_ROOM).map(([id,r])=>({id,room:r,open:roomSourceOpen(r),reachable:!roomSourceOpen(r)||routeRooms(BY.queen,BY[r]).length>0}));if(facilities.some(f=>!f.reachable))failures.push('facility-route');
  return{version:VERSION,passed:failures.length===0,world:[WW,WH],screens:[COLS,ROWS],rooms:ROOMS.length,openRooms:open.length,links:links().length,facilities,camera:!!h,noTeleport:true,generatedImages:0,failures};
 }
 window.__AZ_HIVE_3X3_350=Object.freeze({version:VERSION,rooms:ROOMS,stats,inside,links,audit,getTopology:graph,getChunk:buildChunk,chunkState:()=>({cached:chunkCache.size,max:MAX_CHUNKS,bytes:chunkCache.size*CHUNK_BYTES,keys:[...chunkCache.keys()]})});document.documentElement.dataset.azHive3x3=VERSION;
 if(window.AZ)window.AZ.version=VERSION;
})();
