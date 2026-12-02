'use strict';
/* Native mushroom pixels at the playable floor edge. This only extends the
 * existing small genRoom clusters; it never paints outside the room polygon. */
(()=>{
 if(window.__AZ_EDGE_ECOLOGY_S31501)return;
 const stats={rooms:0,pockets:0,drawn:0};
 const random=seed=>{let s=(seed^0x315ed601)|0;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}};
 function plan(room,kind,seed){
  if(kind==='hub'||!room?.B||typeof room.inside!=='function')return[];
  const B=room.B,rng=random(seed|0),out=[];
  const corners=[.72,2.42,3.87,5.58],start=Math.floor(rng()*4);
  for(let i=0;i<4&&out.length<3;i++){
   const a=corners[(i+start)%4]+(rng()-.5)*.16,depth=.79+rng()*.055;
   const x=Math.round(B.cx+Math.cos(a)*B.rx*B.R(a)*depth);
   const y=Math.round(B.cy+Math.sin(a)*B.ry*B.R(a)*depth);
   if(!room.inside(x,y,17)||Math.hypot(x-B.cx,y-B.cy)<100)continue;
   if(Math.abs(x-B.cx)<76&&Math.abs(y-B.cy)>B.ry*.55)continue;
   if(Math.abs(y-B.cy)<55&&Math.abs(x-B.cx)>B.rx*.58)continue;
   if(out.some(o=>Math.hypot(o.x-x,o.y-y)<100))continue;
   if((room.obstacles||[]).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||10)+24))continue;
   if((room.hazards||[]).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||10)+26))continue;
   if((room.props||[]).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||10)+24))continue;
   out.push({x,y,variant:Math.floor(rng()*4)});
  }
  return out;
 }
 function paint(room,pockets){
  const c=room.bg.getContext('2d');c.save();c.imageSmoothingEnabled=false;
  if(room.poly?.length){c.beginPath();room.poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip()}
  for(const o of pockets){
   const {x,y,variant:v}=o;
   // Soil contact stays beneath the caps; never a floating full-size object.
   c.fillStyle='#241b20';for(const [dx,dy,w] of [[-9,3,5],[-4,4,7],[4,3,5]])c.fillRect(x+dx,y+dy,w,1);
   c.fillStyle='#3d4234';for(const [dx,dy] of [[-8,2],[-6,4],[0,4],[7,3]])c.fillRect(x+dx,y+dy,2,1);
   for(const [dx,dy,size] of [[-6,-1,2+v%2],[1,-3,3],[7,0,2]])drawMushroom(c,x+dx,y+dy,size,room.bio.mush);
   if(Array.isArray(room.lights))room.lights.push({x,y:y-3,r:21,col:room.bio.glow,a:.12,fl:v});
   stats.drawn++;
  }
  c.restore();
 }
 const previous=genRoom;genRoom=function(kind,seed){const room=previous.apply(this,arguments);const pockets=plan(room,kind,seed);
  room.edgePockets315=pockets;if(pockets.length)paint(room,pockets);
  stats.rooms++;stats.pockets+=pockets.length;return room};
 window.__AZ_EDGE_ECOLOGY_S31501={plan,stats};
})();
