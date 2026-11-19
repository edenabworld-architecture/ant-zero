'use strict';
/* ANT//ZERO v8.9 — clustered-pillar route recovery for actual enemy AI.
 * The original unit AI still chooses its target, speed, timing, attack and
 * telegraphs. Only the heading of a CHASING SMALL UNIT behind obstructing
 * stone can be replaced by a shared, cached 8-neighbour navigation field.
 * No teleportation, forced damage, invulnerability or free room clearing.
 */
(()=>{
 const original=enemyNavigateHeading;
 const CELL=16,COLS=Math.ceil(640/CELL),ROWS=Math.ceil(360/CELL),SIZE=COLS*ROWS;
 const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
 const fields=new WeakMap();
 const stats={version:'8.9',fieldsBuilt:0,reuse:0,routesUsed:0,unreachable:0,blocked:0,originalCalls:0};
 const index=(x,y)=>y*COLS+x;
 const cell=(v,max)=>Math.max(0,Math.min(max-1,Math.floor(v/CELL)));
 const cx=i=>(i%COLS+.5)*CELL,cy=i=>(Math.floor(i/COLS)+.5)*CELL;
 function hits(ex,ey,tx,ty,w,r){
  let dx=tx-ex,dy=ty-ey,len2=dx*dx+dy*dy;
  if(len2<1)return false;
  for(const o of w.obstacles){
   const t=Math.max(0,Math.min(1,((o.x-ex)*dx+(o.y-ey)*dy)/len2));
   if(t<=0||t>=1)continue;
   const px=ex+dx*t-o.x,py=ey+dy*t-o.y,s=o.r+r;
   if(px*px+py*py<s*s)return true;
  }
  return false;
 }
 function field(w,target){
  const gx=cell(target.x,COLS),gy=cell(target.y,ROWS),previous=fields.get(w);
  if(previous&&previous.gx===gx&&previous.gy===gy){stats.reuse++;return previous}
  const pass=new Uint8Array(SIZE),distance=new Int16Array(SIZE).fill(-1);
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
   const X=(x+.5)*CELL,Y=(y+.5)*CELL;
   if(!w.inside(X,Y,10))continue;
   if((w.obstacles||[]).some(o=>Math.hypot(X-o.x,Y-o.y)<o.r+10))continue;
   pass[index(x,y)]=1;
  }
  let destination=index(gx,gy);
  if(!pass[destination]){
   let min=Infinity;
   for(let i=0;i<SIZE;i++)if(pass[i]){
    const d=(cx(i)-target.x)**2+(cy(i)-target.y)**2;
    if(d<min){min=d;destination=i}
   }
  }
  const queue=new Int32Array(SIZE);let head=0,tail=0;
  if(pass[destination]){queue[tail++]=destination;distance[destination]=0}
  while(head<tail){
   const i=queue[head++],x=i%COLS,y=(i/COLS)|0;
   for(const [dx,dy] of DIRS){const xx=x+dx,yy=y+dy;
    if(xx<0||xx>=COLS||yy<0||yy>=ROWS)continue;
    const ni=index(xx,yy);
    if(!pass[ni]||distance[ni]>=0)continue;
    // Never cut diagonally through two touching walls.
    if(dx&&dy&&(!pass[index(x+dx,y)]||!pass[index(x,y+dy)]))continue;
    distance[ni]=distance[i]+1;queue[tail++]=ni;
   }
  }
  const result={gx,gy,pass,distance,targetX:target.x,targetY:target.y};
  fields.set(w,result);stats.fieldsBuilt++;return result;
 }
 enemyNavigateHeading=function(e,tx,ty,w){
  stats.originalCalls++;
  if(!w?.obstacles?.length||!w.inside||!e||e.r>15||e.type==='queen'||e.state==='charge'||e.state==='dash')return original(e,tx,ty,w);
  const player=G.sc?.player;
  // The ordinary AI can intentionally flee or orbit; do not rewrite its intent.
  if(!player||Math.hypot(tx-player.x,ty-player.y)>70)return original(e,tx,ty,w);
  if(!hits(e.x,e.y,tx,ty,w,e.r+5))return original(e,tx,ty,w);
  stats.blocked++;
  const f=field(w,player),ix=cell(e.x,COLS),iy=cell(e.y,ROWS),self=index(ix,iy);
  if(!f.pass[self]||f.distance[self]<0){stats.unreachable++;return original(e,tx,ty,w)}
  let best=-1,bestScore=1e9;
  for(const [dx,dy] of DIRS){
   const x=ix+dx,y=iy+dy;if(x<0||x>=COLS||y<0||y>=ROWS)continue;
   const i=index(x,y);if(!f.pass[i]||f.distance[i]<0||f.distance[i]>=f.distance[self])continue;
   if(dx&&dy&&(!f.pass[index(ix+dx,iy)]||!f.pass[index(ix,iy+dy)]))continue;
   const X=cx(i),Y=cy(i);
   if(hits(e.x,e.y,X,Y,w,e.r+3))continue;
   const score=f.distance[i]+.12*Math.hypot(X-e.x,Y-e.y)/CELL;
   if(score<bestScore){best=i;bestScore=score}
  }
  if(best<0){stats.unreachable++;return original(e,tx,ty,w)}
  stats.routesUsed++;
  return Math.atan2(cy(best)-e.y,cx(best)-e.x);
 };
 window.__AZ_NAV89={stats,cellSize:CELL};
})();
