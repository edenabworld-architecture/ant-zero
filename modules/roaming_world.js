'use strict';
/* ANT//ZERO G1.09 — deterministic native cave room graphs for slice + main game.
   2x2, 3x2 and 3x3 native 640x360 chambers with a 640x360 tracking camera.
   Reuses original genRoom, Claude ecology pixels and enemy collision; the
   main-game integration keeps the existing 7-floor node/save architecture. */
const SliceRoamingWorld=(()=>{
 const CW=640,CH=360,WIDTH=1280,HEIGHT=720;
 const mix=(seed,salt)=>((seed|0)^Math.imul(salt+1,0x45d9f3b))|0;
 const rand=seed=>mulberry32(seed|0);
 function shapeOf(shape){
  const cols=shape?.cols===3?3:2,rows=shape?.rows===3?3:2;
  return {cols,rows,width:cols*CW,height:rows*CH,count:cols*rows};
 }
 function tileAt(id,cols=2){return{id,x:(id%cols)*CW,y:Math.floor(id/cols)*CH}}
 function layout(seed,startId=2,shape){
  const size=shapeOf(shape),{cols,rows,count}=size;
  const R=rand(mix(seed,493)),edges=[];
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const id=row*cols+col;
   if(col+1<cols)edges.push([id,id+1]);
   if(row+1<rows)edges.push([id,id+cols]);
  }
  // Seeded randomized spanning tree with bounded shortcuts. Every tile is
  // reachable; different seeds genuinely alter which connecting tunnels exist.
  const order=edges.map((e,i)=>({e,i,k:R()})).sort((a,b)=>a.k-b.k||a.i-b.i);
  const parent=Array.from({length:count},(_,i)=>i);
  const root=a=>{while(parent[a]!==a)a=parent[a];return a};
  const links=[];
  for(const {e} of order){const a=root(e[0]),b=root(e[1]);if(a!==b){parent[a]=b;links.push(e)}}
  const maxExtra=count===4?1:count===6?2:3;
  for(const {e} of order)if(links.length<count-1+maxExtra&&!links.some(l=>l[0]===e[0]&&l[1]===e[1])&&R()<.45)links.push(e);
  const start=Math.min(count-1,Math.max(0,Math.floor(Number(startId)||0)));
  // Keep traversal meaningful without making deep expeditions spend a whole
  // minute backtracking. Shortcuts are still actual linked cave mouths.
  const depthLimit=count>=9?5:count>=6?4:3;
  const distances=ls=>{const g=Array.from({length:count},()=>[]);
   for(const [a,b] of ls){g[a].push(b);g[b].push(a)}
   const d=Array(count).fill(-1),q=[start];d[start]=0;
   for(let i=0;i<q.length;i++)for(const n of g[q[i]])if(d[n]<0){d[n]=d[q[i]]+1;q.push(n)}
   return d;
  };
  while(Math.max(...distances(links))>depthLimit){
   let chosen=null,best=Infinity;
   for(const e of edges){
    if(links.some(l=>l[0]===e[0]&&l[1]===e[1]))continue;
    const score=Math.max(...distances([...links,e]));
    if(score<best){best=score;chosen=e}
   }
   if(!chosen)break;
   links.push(chosen);
  }
  const adj=Array.from({length:count},()=>[]);
  for(const [a,b] of links){adj[a].push(b);adj[b].push(a)}
  const dist=Array(count).fill(-1);dist[start]=0;
  const queue=[start];for(let i=0;i<queue.length;i++)for(const b of adj[queue[i]])if(dist[b]<0){dist[b]=dist[queue[i]]+1;queue.push(b)}
  const goal=Array.from({length:count},(_,i)=>i).filter(i=>i!==start)
   .sort((a,b)=>dist[b]-dist[a]||b-a)[0];
  return {...size,links,adj,goal,start,dist};
 }
 function create(kind,seed,player,options={}){
  const world=options.baseWorld||new World(kind,seed),plan=layout(seed,options.start===0?0:2,options.shape);
  const {cols,rows,width,height,count}=plan;
  const nativeFirst={bg:world.bg,inside:world.inside,bio:world.bio,B:world.B,obstacles:world.obstacles,hazards:world.hazards,props:world.props,lights:world.lights};
  world.obstacles=[];world.hazards=[];world.props=[];world.lights=[];
  const canvas=mkCanvas(width,height),g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
  const rooms=Array.from({length:count},(_,id)=>{
   const t=tileAt(id,cols),source=id===plan.start?nativeFirst:genRoom(kind,mix(seed,37+id*17));
   g.drawImage(source.bg,t.x,t.y);
   for(const item of source.lights||[]){world.lights.push({...item,x:item.x+t.x,y:item.y+t.y})}
   for(const item of source.obstacles){world.obstacles.push({...item,x:item.x+t.x,y:item.y+t.y})}
   for(const item of source.hazards){world.hazards.push({...item,x:item.x+t.x,y:item.y+t.y})}
   for(const item of source.props||[]){item.x+=t.x;item.y+=t.y;world.props.push(item)}
   return {...t,inside:source.inside,bio:source.bio,B:source.B,background:source.bg};
  });
  const paths=[];
  for(const [a,b] of plan.links){
   const ta=tileAt(a,cols),tb=tileAt(b,cols);
   if(ta.y===tb.y){
    const x=Math.max(ta.x,tb.x),y=ta.y+204;
    paths.push({orientation:'horizontal',x0:x-102,x1:x+102,y0:y-42,y1:y+42,from:a,to:b});
   }else{
    const x=ta.x+320,y=Math.max(ta.y,tb.y);
    paths.push({orientation:'vertical',x0:x-55,x1:x+55,y0:y-112,y1:y+112,from:a,to:b});
   }
  }
  // A liquid room's corridor must not copy painted hazards or solid rocks from its source chamber.
  const liquidGround=(window.__AZ_UI_BG5?.ready?.('env34_'+kind+'_ground')||kind==='acid'||kind==='flood')?mkCanvas(CW,CH):null;
  const cleanGround=liquidGround&&window.__AZ_UI_BG5?.ground?.(liquidGround.getContext('2d'),kind,seed)?liquidGround:null;
  function tunnel(path){
   const horizontal=path.orientation==='horizontal',pad=7,palette=rooms[plan.start].bio.floor;
   const nativeLip=!!window.__AZ_UI_BG5?.ready?.('terrain31_'+kind);if(!nativeLip){g.fillStyle='#110b17';g.fillRect(path.x0-pad,path.y0-pad,path.x1-path.x0+pad*2,path.y1-path.y0+pad*2);}
   // Patch the tunnel's earthen floor with pixel-identical native material
   // cropped from the parent genRoom; do not replace Claude art with flat boxes.
   const source=cleanGround||rooms[plan.start].background;
   const dw=path.x1-path.x0,dh=path.y1-path.y0;
   if(horizontal)g.drawImage(source,320-Math.floor(dw/2),204-Math.floor(dh/2),dw,dh,path.x0,path.y0,dw,dh);
   else for(let by=0;by<dh;by+=66){const h=Math.min(66,dh-by);
     g.drawImage(source,320-Math.floor(dw/2),181,dw,h,path.x0,path.y0+by,dw,h)}
   const T=rand(mix(seed,(path.x0*7+path.y0*19)|0));
   for(let i=0;i<90;i++){
    const x=path.x0+T()*(path.x1-path.x0),y=path.y0+T()*(path.y1-path.y0);
    P(g,x,y,palette[(T()*palette.length)|0],1+(T()*2|0),1+(T()*2|0));
   }
   if(nativeLip)return;
   g.fillStyle=rooms[0].bio.edge;
   if(horizontal){g.fillRect(path.x0,path.y0-2,path.x1-path.x0,2);g.fillRect(path.x0,path.y1,path.x1-path.x0,2)}
   else{g.fillRect(path.x0-2,path.y0,2,path.y1-path.y0);g.fillRect(path.x1,path.y0,2,path.y1-path.y0)}
   for(let i=0;i<8;i++){
    const t=(i+.5)/8;
    const x=horizontal?path.x0+(path.x1-path.x0)*t:path.x0+(i%2?6:-6),
     y=horizontal?path.y0+(i%2?4:2):path.y0+(path.y1-path.y0)*t;
    P(g,x,y,rooms[0].bio.edge,i%2?3:2,1);
   }
  }
  paths.forEach(path=>{tunnel(path);window.__AZ_UI_BG5?.tunnel(g,path,kind)});
  const goalTile=tileAt(plan.goal,cols),start=tileAt(plan.start,cols);
  // Keep obstacles out of narrow traversable passages and door spawns.
  world.obstacles=world.obstacles.filter(o=>!paths.some(p=>o.x>p.x0-20&&o.x<p.x1+20&&o.y>p.y0-20&&o.y<p.y1+20));
  const gate={x:goalTile.x+320,y:goalTile.y+118,r:8};
  world.obstacles=world.obstacles.filter(o=>Math.hypot(o.x-gate.x,o.y-gate.y)>o.r+30);
  world.bg=canvas;world.B={cx:start.x+320,cy:start.y+204,rx:286,ry:130,R:()=>1};
  world.__roam={...plan,rooms,paths,player,gate,cam:{x:0,y:0},spawnSerial:0,mainGame:!!options.baseWorld};
  world.spores=[];
  world.inside=function(x,y,pad=0){
   if(!Number.isFinite(x)||!Number.isFinite(y)||x<pad||y<pad||x>width-pad||y>height-pad)return false;
   for(const p of paths)if(x>=p.x0+pad&&x<=p.x1-pad&&y>=p.y0+pad&&y<=p.y1-pad)return true;
   // G1.14: rooms are a fixed regular grid; direct tile lookup is exactly
   // equivalent to scanning every chamber on every enemy collision check.
   const tx=Math.floor(x/CW),ty=Math.floor(y/CH);
   const t=tx>=0&&tx<cols&&ty>=0&&ty<rows?rooms[ty*cols+tx]:null;
   return !!t&&t.inside(x-t.x,y-t.y,pad);
  };
  // Deterministic wall recovery directions are invariant. Reusing them avoids
  // sin/cos allocations in the expensive out-of-bounds fallback.
  const recoveryDirs=Array.from({length:32},(_,i)=>({x:Math.cos(i*Math.PI/16),y:Math.sin(i*Math.PI/16)}));
  world.constrain=function(e,pad=0){
   const radius=(e.r||5)+pad;
   const valid=(x,y)=>this.inside(x,y,radius)&&!this.obstacles.some(o=>(x-o.x)**2+(y-o.y)**2<(o.r+radius)**2-1e-6);
   for(const o of this.obstacles){const dx=e.x-o.x,dy=e.y-o.y,d=Math.hypot(dx,dy),need=o.r+radius;
    if(d<need){const ux=d>1e-3?dx/d:1,uy=d>1e-3?dy/d:0;e.x=o.x+ux*need;e.y=o.y+uy*need;e.hitWall=true}}
   if(valid(e.x,e.y))return;
   const origin={x:e.x,y:e.y};let best=null;
   for(let r=2;r<=110;r+=4){for(let i=0;i<32;i++){const dir=recoveryDirs[i],x=origin.x+dir.x*r,y=origin.y+dir.y*r;
     if(!this.inside(x,y,radius)||this.obstacles.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+radius))continue;
     best={x,y};break}if(best)break}
   if(!best){let score=Infinity;for(const t of rooms)for(let y=60;y<CH-45;y+=16)for(let x=60;x<CW-45;x+=16){const X=t.x+x,Y=t.y+y,d=(X-origin.x)**2+(Y-origin.y)**2;if(d<score&&valid(X,Y)){score=d;best={x:X,y:Y}}}}
   if(!best){e.hitWall=true;return;}
   e.x=best.x;e.y=best.y;e.hitWall=true;
  };
  const originalLos=World.prototype.los;
  world.los=function(x0,y0,x1,y1){if(!originalLos.call(this,x0,y0,x1,y1))return false;
   const dist=Math.hypot(x1-x0,y1-y0),steps=Math.ceil(dist/17);
   for(let i=1;i<steps;i++){const t=i/steps;if(!this.inside(x0+(x1-x0)*t,y0+(y1-y0)*t,3))return false}return true;
  };
  // Precompute all-pairs first-hop routing once per chamber. Previously each
  // pursuing enemy built fresh BFS arrays every frame (up to 9 nodes/enemy).
  // Topology is immutable for the life of this world; zero frame-time BFS/GC.
  const nextHop=Array.from({length:count},(_,from)=>{
   const hop=new Int8Array(count);hop.fill(-1);hop[from]=from;
   const queue=[from];for(let i=0;i<queue.length;i++){
    const at=queue[i];for(const n of plan.adj[at])if(hop[n]===-1){
     hop[n]=at===from?n:hop[at];queue.push(n);
    }
   }
   return hop;
  });
  const spawnR=rand(mix(seed,171));
  const cellAt=(x,y)=>Math.min(rows-1,Math.max(0,Math.floor(y/CH)))*cols+
   Math.min(cols-1,Math.max(0,Math.floor(x/CW)));
  // FIX3: sticky portal crossing; never backtrack to the entry while inside.
  const crossing=new WeakMap();
  world.pursuitWaypoint=function(enemy,target){
   const from=cellAt(enemy.x,enemy.y),to=cellAt(target.x,target.y);
   const last=crossing.get(enemy);
   if(last?.aligned&&from===last.next&&to!==last.from){
    const a=tileAt(last.from,cols),b=tileAt(last.next,cols),h=a.y===b.y;
    const sign=h?Math.sign(b.x-a.x):Math.sign(b.y-a.y);
    const mx=h?Math.max(a.x,b.x):a.x+320,my=h?a.y+204:Math.max(a.y,b.y);
    if((h?enemy.x-mx:enemy.y-my)*sign<78)return h?{x:mx+sign*90,y:my}:{x:mx,y:my+sign*90};
    crossing.delete(enemy);
   }
   if(from===to){crossing.delete(enemy);return null;}
   const next=nextHop[from][to];if(next<0)return null;
   const fa=tileAt(from,cols),ta=tileAt(next,cols),h=fa.y===ta.y;
   const dir=h?Math.sign(ta.x-fa.x):Math.sign(ta.y-fa.y);
   const mx=h?Math.max(fa.x,ta.x):fa.x+320,my=h?fa.y+204:Math.max(fa.y,ta.y);
   const near=h?{x:mx-dir*76,y:my}:{x:mx,y:my-dir*76};
   const far=h?{x:mx+dir*90,y:my}:{x:mx,y:my+dir*90};
   let state=crossing.get(enemy);
   if(!state||state.from!==from||state.next!==next){state={from,next,aligned:false};crossing.set(enemy,state)}
   const axial=(h?enemy.x-mx:enemy.y-my)*dir,lateral=Math.abs(h?enemy.y-my:enemy.x-mx);
   if(Math.hypot(enemy.x-near.x,enemy.y-near.y)<=18||(axial>=-80&&lateral<=14))state.aligned=true;
   return state.aligned?far:near;
  };
  // FIX3: roaming navigation must use the entire world, not the original
  // 640x360 room-local navigation field. Cache radius-specific walkability
  // and bounded destination fields; retain native AI attack timing.
  const grid=16,gw=Math.ceil(width/grid),gh=Math.ceil(height/grid),gn=gw*gh;
  const directions=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  const navGrids=new Map(),navFields=new Map();
  let obstacleStamp='';
  function refreshNav(){const stamp=world.obstacles.map(o=>`${o.x},${o.y},${o.r}`).join(';');if(stamp!==obstacleStamp){obstacleStamp=stamp;navGrids.clear();navFields.clear()}}
  const gx=i=>(i%gw+.5)*grid,gy=i=>(Math.floor(i/gw)+.5)*grid;
  function clearAt(x,y,r){return world.inside(x,y,r)&&!world.obstacles.some(o=>(x-o.x)**2+(y-o.y)**2<(o.r+r)**2)}
  function clearLine(x,y,tx,ty,r){const n=Math.max(1,Math.ceil(Math.hypot(tx-x,ty-y)/6));for(let j=1;j<=n;j++)if(!clearAt(x+(tx-x)*j/n,y+(ty-y)*j/n,r))return false;return true}
  world.roamHeading=function(e,tx,ty){
   const r=Math.ceil(e.r||5),direct=Math.atan2(ty-e.y,tx-e.x);
   if(clearLine(e.x,e.y,tx,ty,r))return direct;
   refreshNav();
   let pass=navGrids.get(r);if(!pass){pass=new Uint8Array(gn);for(let i=0;i<gn;i++)pass[i]=clearAt(gx(i),gy(i),r+1)?1:0;navGrids.set(r,pass)}
   const ix=Math.max(0,Math.min(gw-1,Math.floor(tx/grid))),iy=Math.max(0,Math.min(gh-1,Math.floor(ty/grid)));
   const key=r+':'+ix+':'+iy;let f=navFields.get(key);
   if(!f){let dest=iy*gw+ix;if(!pass[dest]){let best=Infinity;for(let i=0;i<gn;i++)if(pass[i]){const d=(gx(i)-tx)**2+(gy(i)-ty)**2;if(d<best){best=d;dest=i}}}
    f=new Int16Array(gn).fill(-1);const queue=new Int32Array(gn);let tail=0,head=0;if(pass[dest]){f[dest]=0;queue[tail++]=dest}
    while(head<tail){const i=queue[head++],x=i%gw,y=(i/gw)|0;for(const [dx,dy] of directions){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=gw||Y>=gh)continue;const ni=Y*gw+X;if(!pass[ni]||f[ni]>=0||dx&&dy&&(!pass[y*gw+X]||!pass[Y*gw+x]))continue;f[ni]=f[i]+1;queue[tail++]=ni}}
    if(navFields.size>=20)navFields.delete(navFields.keys().next().value);navFields.set(key,f);
   }
   const ex=Math.floor(e.x/grid),ey=Math.floor(e.y/grid);let best=-1,score=Infinity;
   for(let y=Math.max(0,ey-2);y<=Math.min(gh-1,ey+2);y++)for(let x=Math.max(0,ex-2);x<=Math.min(gw-1,ex+2);x++){const i=y*gw+x;if(f[i]<0||!clearLine(e.x,e.y,gx(i),gy(i),r))continue;const d=Math.hypot(gx(i)-e.x,gy(i)-e.y);if(d<1.5)continue;const v=f[i]+d/grid*.3;if(v<score){score=v;best=i}}
   return best>=0?Math.atan2(gy(best)-e.y,gx(best)-e.x):null;
  };
  world.randomEdge=function(){
   const p=this.__roam.player,t=rooms.find(t=>p.x>=t.x&&p.x<t.x+CW&&p.y>=t.y&&p.y<t.y+CH)||rooms[plan.start];
   for(let i=0;i<65;i++){
    const a=spawnR()*TAU,r=140+spawnR()*135,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;
    if(x<t.x||x>=t.x+CW||y<t.y||y>=t.y+CH)continue;
    if(!this.inside(x,y,16)||!this.los(p.x,p.y,x,y))continue;
    if(this.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+16))continue;
    return{x,y,ang:a};
   }
   // Spawn as an accessible distant point in the player's own chamber.
   let candidate={x:t.x+320,y:t.y+140,ang:-Math.PI/2};
   if(Math.hypot(candidate.x-p.x,candidate.y-p.y)<90)candidate={x:t.x+180,y:t.y+180,ang:Math.PI};
   this.constrain(candidate,9);return candidate;
  };
  return world;
 }
 function camera(world,player,dt){const r=world.__roam,p=r.cam;
  const x=clamp(player.x-320,0,r.width-CW),y=clamp(player.y-180,0,r.height-CH),k=dt>=1?1:Math.min(1,dt*8.5);
  p.x+=(x-p.x)*k;p.y+=(y-p.y)*k;return p;
 }
 const headingNative=enemyNavigateHeading;
 enemyNavigateHeading=function(e,tx,ty,w){if(w?.__roam){const h=w.roamHeading(e,tx,ty);if(h!==null)return h;return Math.atan2(ty-e.y,tx-e.x)}return headingNative(e,tx,ty,w)};
 const steerNative=Enemy.prototype.steer;
 Enemy.prototype.steer=function(dt,tx,ty,spd){
  const w=G.sc?.world,p=w?.__roam?.player;
  const pursue=p&&Math.hypot(tx-p.x,ty-p.y)<85&&((tx-this.x)*(p.x-this.x)+(ty-this.y)*(p.y-this.y)>0);
  if(pursue){
   const next=w.pursuitWaypoint?.(this,p);
   if(next){tx=next.x;ty=next.y;}
  }
  this.__azRoamPursuit=!!p&&Math.hypot(arguments[1]-p.x,arguments[2]-p.y)<85;
  try{return steerNative.call(this,dt,tx,ty,spd)}finally{this.__azRoamPursuit=false}
 };
 return Object.freeze({create,layout,camera,W:WIDTH,H:HEIGHT,shapeOf});
})();
