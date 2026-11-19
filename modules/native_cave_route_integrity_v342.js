'use strict';
/* ANT//ZERO 30.42 — route integrity of the five existing native cave mouths.
 * No generated image assets, no UI placeholders and no combat/save schema rewrite.
 * A bounded four-neighbor flood field is built at room entry/clear only;
 * normal frame rendering/controls never run pathfinding.
 */
(()=>{
 if(window.__AZ_ROUTE342)return;
 const V='30.42-native-cave-route-integrity';
 const CELL=9, MAX_CELLS=12000, MAX_SAVED_ROOMS=96;
 const stats={plans:0,cacheHits:0,restored:0,invalidSaves:0,reachable:0,unreachable:0,
  fallback:0,spawnRepairs:0,spawnFailures:0,checks:0,maxCells:0,msTotal:0};
 const finite=n=>typeof n==='number'&&Number.isFinite(n);
 const sq=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const safe=(w,x,y,rad=12,props=true,hazards=true)=>{
  if(!finite(x)||!finite(y)||!w?.inside?.(x,y,rad))return false;
  if((w.obstacles||[]).some(o=>finite(o.x)&&finite(o.y)&&finite(o.r)&&Math.hypot(x-o.x,y-o.y)<o.r+rad+3))return false;
  if(props&&(w.props||[]).some(o=>!o.dead&&finite(o.r)&&finite(o.x)&&finite(o.y)&&Math.hypot(x-o.x,y-o.y)<o.r+rad+2))return false;
  if(hazards&&(w.hazards||[]).some(o=>finite(o.r)&&finite(o.x)&&finite(o.y)&&Math.hypot(x-o.x,y-o.y)<o.r+rad+1))return false;
  return true;
 };
 function field(w,origin){
  const B=w.B,loX=Math.floor(B.cx-B.rx-32),hiX=Math.ceil(B.cx+B.rx+32),
   loY=Math.floor(B.cy-B.ry-32),hiY=Math.ceil(B.cy+B.ry+32),
   nx=Math.ceil((hiX-loX)/CELL)+1,ny=Math.ceil((hiY-loY)/CELL)+1,total=nx*ny;
  if(total>MAX_CELLS||total<=0)return null;
  stats.maxCells=Math.max(total,stats.maxCells);
  const coords=i=>({x:loX+(i%nx)*CELL,y:loY+Math.floor(i/nx)*CELL});
  const active=new Uint8Array(total),visited=new Uint8Array(total),distance=new Uint16Array(total),q=new Int32Array(total);
  for(let i=0;i<total;i++){const p=coords(i);active[i]=safe(w,p.x,p.y,12,true,false)?1:0}
  const originPt=origin&&finite(origin.x)&&finite(origin.y)?origin:{x:B.cx,y:B.cy};
  let start=-1,best=Infinity;
  for(let i=0;i<total;i++)if(active[i]){const p=coords(i),d=sq(p,originPt);if(d<best){best=d;start=i}}
  if(start<0)return null;
  let h=0,t=0;q[t++]=start;visited[start]=1;
  while(h<t){const v=q[h++],col=v%nx,row=Math.floor(v/nx);
   for(const k of [col? v-1:-1,col<nx-1?v+1:-1,row?v-nx:-1,row<ny-1?v+nx:-1]){
    if(k<0||visited[k]||!active[k])continue;
    visited[k]=1;distance[k]=distance[v]+1;q[t++]=k;
   }
  }
  return{coords,active,visited,distance,count:t,total,nx,ny,loX,loY,start,origin:coords(start)};
 }
 function choose(w,f,d,occupied){
  const B=w.B;let selected=null,score=-Infinity;
  for(let i=0;i<f.total;i++)if(f.visited[i]){
   const p=f.coords(i),parallel=d.dx*(p.x-B.cx)/Math.max(1,B.rx)+d.dy*(p.y-B.cy)/Math.max(1,B.ry),
    lateral=Math.abs(d.dx?(p.y-B.cy)/Math.max(1,B.ry):(p.x-B.cx)/Math.max(1,B.rx));
   if(parallel<.22||lateral>.77||!safe(w,p.x,p.y,13,true,true)||occupied.some(v=>sq(v,p)<62))continue;
   // Favor a real mouth near the cave wall, a clear inward approach, and a
   // cardinal silhouette. Long winding-but-reachable paths remain accepted.
   const s=parallel*150-lateral*45-Math.max(0,f.distance[i]-70)*.16;
   if(s>score){score=s;selected={x:Math.round(p.x),y:Math.round(p.y)}}
  }
  return selected;
 }
 function connected(f,p){
  if(!f||!p)return false;
  const col=Math.round((p.x-f.loX)/CELL),row=Math.round((p.y-f.loY)/CELL);
  for(let y=row-1;y<=row+1;y++)for(let x=col-1;x<=col+1;x++){
   if(x<0||y<0||x>=f.nx||y>=f.ny)continue;
   const i=y*f.nx+x;
   if(f.visited[i]&&sq(f.coords(i),p)<=CELL*1.7)return true;
  }
  return false;
 }
 function validSaved(sc,entry,used,f){
  if(!entry||!finite(entry.x)||!finite(entry.y)||!safe(sc.world,entry.x,entry.y,11,true,true))return false;
  return connected(f,entry)&&used.every(v=>sq(entry,v)>58);
 }
 function plan(sc,edges,force=false){
  if(!sc?.world?.B||!sc.node||!Array.isArray(edges)||edges.length>4)return null;
  const map=sc.__azPassages342||(sc.__azPassages342=Object.create(null));
  const room=map[String(sc.node.id)]||(map[String(sc.node.id)]=Object.create(null));
  const used=[],result=[],missing=[];
  // Saved positions must still be reachable from the actual chamber center.
  // Do not blindly trust valid-looking coordinates from an old/tampered save.
  const hasCache=edges.some(e=>!!room[String(e.n.id)]);
  let f=hasCache?field(sc.world,{x:sc.world.B.cx,y:sc.world.B.cy}):null;
  for(const e of edges){const key=String(e.n.id),v=room[key];
   if(!force&&validSaved(sc,v,used,f)){
    result.push({x:v.x,y:v.y});used.push(v);stats.cacheHits++;
   }else{if(v)stats.invalidSaves++;result.push(null);missing.push({e,i:result.length-1})}
  }
  if(missing.length){
   const start=(typeof performance!=='undefined'&&performance.now)?performance.now():0;
   // Fixed center seed keeps entrances stable across varying player motion.
   if(!f)f=field(sc.world,{x:sc.world.B.cx,y:sc.world.B.cy});
   stats.plans++;
   for(const {e,i} of missing){const p=f?choose(sc.world,f,e.d,used):null;
    if(p){result[i]=p;room[String(e.n.id)]={x:p.x,y:p.y};used.push(p);stats.reachable++}
    else{stats.unreachable++;stats.fallback++;delete room[String(e.n.id)]}
   }
   if(start)stats.msTotal+=Math.max(0,performance.now()-start);
  }
  return result;
 }
 // A destination's own reverse passage is the only valid arrival anchor;
 // never spawn by guessing a wall position from the room just left.
 function arrive(sc,sourceId,move){
  const grid=window.__AZ_GRID326;
  if(!grid?.adj||!sc?.world||!sc.player||sourceId==null)return false;
  const n=grid.adj(sc.map,sc.node).find(v=>String(v.id)===String(sourceId));
  if(!n)return false;
  const edges=grid.adj(sc.map,sc.node).filter(v=>!v.secret||sc.secretClues>=4)
   .map(v=>({n:v,d:grid.dir(sc.node,v)})).filter(v=>v.d);
  const points=plan(sc,edges),index=edges.findIndex(v=>String(v.n.id)===String(sourceId));
  const p=points?.[index];if(!p)return false;
  const d=edges[index].d;
  const w=sc.world;
  const candidates=[];
  for(const step of [20,27,35,44,54,66])for(const off of [0,-9,9,-18,18]){
   // Inward displacement from the aperture. Orthogonal variation prevents
   // tight caves from placing the player into a resource or acid pool.
   candidates.push({x:p.x-d.dx*step-d.dy*off,y:p.y-d.dy*step+d.dx*off});
  }
  const reachable=field(w,{x:w.B.cx,y:w.B.cy});
  const dest=candidates.find(q=>safe(w,q.x,q.y,10,true,true)&&connected(reachable,q)&&
   (typeof w.los!=='function'||w.los(p.x,p.y,q.x,q.y)));
  if(!dest){stats.spawnFailures++;return false}
  sc.player.x=dest.x;sc.player.y=dest.y;
  w.constrain?.(sc.player,9);sc.player.inv=Math.max(1.2,sc.player.inv||0);
  for(const [i,c] of (sc.comps||[]).entries()){
   const angle=(i+1)*Math.PI*2/Math.max(2,sc.comps.length+1),at={x:sc.player.x+Math.cos(angle)*14,y:sc.player.y+Math.sin(angle)*14};
   c.x=at.x;c.y=at.y;w.constrain?.(c,8);
  }
  stats.spawnRepairs++;return true;
 }
 function validateSave(sc,data){
  const out=Object.create(null);if(!data||typeof data!=='object'||Array.isArray(data))return out;
  const grid=window.__AZ_GRID326;if(!grid?.adj||!sc?.map)return out;
  const keys=Object.keys(data).slice(0,MAX_SAVED_ROOMS);
  for(const id of keys){const n=sc.map.byId?.[id];if(!n)continue;
   const adjacent=new Set(grid.adj(sc.map,n).map(v=>String(v.id))),entry=data[id];
   if(!entry||typeof entry!=='object'||Array.isArray(entry))continue;
   const row=Object.create(null);
   for(const target of Object.keys(entry).slice(0,4)){
    const p=entry[target];if(!adjacent.has(String(target))||!p||!finite(p.x)||!finite(p.y)||Math.abs(p.x)>10000||Math.abs(p.y)>10000){stats.invalidSaves++;continue}
    row[target]={x:p.x,y:p.y};stats.restored++;
   }
   if(Object.keys(row).length)out[id]=row;
  }
  return out;
 }
 function diagnose(sc){
  const g=window.__AZ_GRID326;
  const edges=g.adj(sc.map,sc.node).filter(n=>!n.secret||sc.secretClues>=4).map(n=>({n,d:g.dir(sc.node,n)})).filter(e=>e.d);
  const points=plan(sc,edges),f=field(sc.world,{x:sc.world.B.cx,y:sc.world.B.cy});
  const failures=[];
  for(let i=0;i<edges.length;i++){
   const p=points?.[i];if(!p){failures.push(edges[i].n.id);continue}
   if(!f||!safe(sc.world,p.x,p.y,10,true,true)){failures.push(edges[i].n.id);continue}
   // Saved positions can be off the flood lattice: compare to any adjacent
   // reachable grid cell (bounded by one cell's diagonal).
   if(!connected(f,p))failures.push(edges[i].n.id);
  }
  stats.checks++;return{ok:failures.length===0,exits:edges.length,failures,visitedCells:f?.count||0};
 }
 window.__AZ_ROUTE342={version:V,stats,CELL,safe,field,connected,choose,plan,arrive,validateSave,diagnose};
})();
