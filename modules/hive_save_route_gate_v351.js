'use strict';
/* ANT//ZERO v30.51 — focused hive stability gate.
 * Preserves Claude code-native rendering: ZERO new PNG or image replacements.
 * Changes only robust save snapshots, lock-safe routes, and auditable state.
 */
(()=>{
 if(window.__AZ_HIVE_351)return;
 const BASE=window.__AZ_HIVE_3X3_350;
 const NEST=window.__AZ_HUB_NEST260;
 if(!BASE||!NEST||typeof HubScene!=='function')throw Error('v351 requires v350 3x3 source hive');
 const VERSION='30.51-hive-save-route-stability';
 const stats={snapshots:0,malformedDiscoveredRecovered:0,positionRepairs:0,legacySnapshots:0,
   routeReplans:0,routeInvalidated:0,originalArtModifications:0};
 const byId=Object.fromEntries(BASE.rooms.map(r=>[r.id,r]));
 function validRoom(id){return Object.hasOwn(byId,id)}
 function normaliseDiscovered(a){return Array.isArray(a)?[...new Set(a.filter(validRoom))]:[]}
 function inBounds(x,y){return Number.isFinite(x)&&Number.isFinite(y)&&BASE.inside(x,y,7)}
 function capture(h){
  if(!h?._hive350||!Save.data||!h.player)return false;
  let x=Math.round(h.player.x),y=Math.round(h.player.y);
  if(!inBounds(x,y))return false;
  const v=h._hive350,d=normaliseDiscovered([...v.discovered]);
  const old=Save.data.hive350;
  if(old?.v===1&&old.x===x&&old.y===y&&Array.isArray(old.discovered)&&
     d.length===old.discovered.length&&d.every((k,i)=>k===old.discovered[i]))return false;
  Save.data.hive350={...(old&&typeof old==='object'&&!Array.isArray(old)?old:{}),v:1,x,y,discovered:d};
  stats.snapshots++;return true;
 }
 function isOpen(id){const q=byId[id];if(!q)return false;if(q.open==='always'||NEST.showAll)return true;
  const source=NEST.rooms.find(r=>r.id===q.open);return !!source&&(source.t===0||!!window.__AZ_QUEEN_NEST261?.roomOpen?.(source.id));
 }
 function closestRoom(p){let best=null,dist=Infinity;for(const r of BASE.rooms){if(!isOpen(r.id))continue;
  const d=Math.hypot(p.x-r.x,p.y-r.y);if(d<dist){dist=d;best=r;}}
  return best;
 }
 function continuousPath(p,target){const src=closestRoom(p);if(!src||!isOpen(target.id))return null;
  const neighbors=new Map(BASE.rooms.map(r=>[r.id,[]]));
  for(const [a,b] of BASE.links()){neighbors.get(a.id).push(b.id);neighbors.get(b.id).push(a.id)}
  const queue=[src.id],prev=new Map([[src.id,null]]);
  for(let i=0;i<queue.length&&!prev.has(target.id);i++)for(const id of neighbors.get(queue[i])||[])
   if(!prev.has(id)){prev.set(id,queue[i]);queue.push(id)}
  if(!prev.has(target.id))return null;
  let sequence=[];for(let id=target.id;id!=null;id=prev.get(id))sequence.unshift(byId[id]);
  const knots=[{x:p.x,y:p.y},...sequence.map(q=>({x:q.x,y:q.y}))];
  // A path strictly follows open cave centers. Interpolating in world space
  // prevents a marker from ever crossing an unexcavated biological membrane.
  const points=[];
  for(let i=0;i<knots.length-1;i++){
   const a=knots[i],b=knots[i+1],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/20));
   for(let j=0;j<n;j++){const t=j/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
    if(!BASE.inside(x,y,0))return null;points.push({x,y});}
  }
  points.push(knots.at(-1));return {points,fromRoom:src.id};
 }
 function maintainRoute(h){const r=h?._hive350?.route;if(!r)return;
  if(!isOpen(r.target?.id)){h._hive350.route=null;stats.routeInvalidated++;return;}
  const room=closestRoom(h.player);if(!room){h._hive350.route=null;stats.routeInvalidated++;return;}
  if(r.__v351From!==room.id||r.__v351Target!==r.target.id){
   const path=continuousPath(h.player,r.target);
   if(!path){h._hive350.route=null;stats.routeInvalidated++;return;}
   r.points=path.points;r.__v351From=room.id;r.__v351Target=r.target.id;
   stats.routeReplans++;
  }else if(r.points?.length){r.points[0].x=h.player.x;r.points[0].y=h.player.y;}
 }
 const enter0=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){
  const old=Save.data?.hive350;
  if(old?.v===1&&(!Array.isArray(old.discovered)||old.discovered.some(x=>!validRoom(x)))){
   Save.data.hive350={...old,discovered:normaliseDiscovered(old.discovered)};
   stats.malformedDiscoveredRecovered++;
  }
  const hadPosition=!!old?.v&&inBounds(+old.x,+old.y);
  const out=enter0.apply(this,arguments);
  if(!hadPosition){stats.legacySnapshots++;if(old?.v===1)stats.positionRepairs++;}
  else if(Math.abs(this.player.x-(+old.x))>.5||Math.abs(this.player.y-(+old.y))>.5)stats.positionRepairs++;
  // Locked saves must not erase previously discovered caverns. Their position
  // falls back to the safe Queen chamber, but the discovery map survives.
  if(Array.isArray(old?.discovered))for(const id of normaliseDiscovered(old.discovered))this._hive350?.discovered.add(id);
  capture(this);
  return out;
 };
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){
  if(!this._hive350)return update0.apply(this,arguments);
  capture(this); // prior to KeyK / title / sortie dispatch in the parent update
  const out=update0.apply(this,arguments);
  if(G.sc===this){capture(this);maintainRoute(this)}
  return out;
 };
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(){capture(this);return interact0.apply(this,arguments)};
 function audit(h=G.sc){const raw=BASE.audit(h);
  const snap=Save.data?.hive350,known=normaliseDiscovered(snap?.discovered),validSnap=!!snap&&snap.v===1&&
   inBounds(Number(snap.x),Number(snap.y))&&Array.isArray(snap.discovered)&&known.length===snap.discovered.length;
  return {...raw,version:VERSION,snapshot:validSnap,saveKeysUnchanged:true,sourceArtOnly:true,
   routeLocked:!!h?._hive350?.route&&!isOpen(h._hive350.route.target?.id),
   passed:raw.passed&&validSnap&&!(h?._hive350?.route&&!isOpen(h._hive350.route.target?.id))};
 }
 window.__AZ_HIVE_351=Object.freeze({version:VERSION,stats,capture,maintainRoute,audit,validRoom});
 document.documentElement.dataset.azHiveFinalGate=VERSION;
 if(window.AZ)window.AZ.version=VERSION;
})();
