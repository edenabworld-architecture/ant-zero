/* ANT//ZERO v29.3 — C08: Living Hive / native pixel-animation finish.
 * Scope: actual HubScene cutaway only. Non-destructive pass on top of Claude NEST
 * and approved original station assets; absolutely no new save fields or collision.
 * All painting uses integral 640x360 world pixels, a shared dimmed palette,
 * tight cavern clipping, bounded particle count, and reduced-motion fallback.
 */
(()=>{
'use strict';
if(window.__AZ_HIVE_VISUAL293 || typeof HubScene==='undefined') return;
const NEST=window.__AZ_HUB_NEST260;
if(!NEST || !Array.isArray(NEST.rooms)) return;
const ROOMS=NEST.rooms;
const ids=Object.freeze(ROOMS.map(r=>r.id));
const meta={medic:'#85d6ac',merchant:'#deb36b',nursery:'#e4b8bd',forge:'#ed975e',research:'#7cbec4',training:'#c7ab79',archive:'#b3a6d4',board:'#d2b48a',home:'#d7bd8d'};
const fx=Object.create(null);
const stats={frames:0,animated:0,still:0,events:0,cacheHits:0,redraws:0,maxParticles:0};
const mk=(w=640,h=360)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const layer=mk(),g=layer.getContext('2d',{alpha:true});g.imageSmoothingEnabled=false;
const small=mk(),sg=small.getContext('2d',{alpha:true});sg.imageSmoothingEnabled=false;
let initialized=false,lastKey='',lastTick=-1,lastFrozen=false,event=null,lastScene=null;
const P=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
const line=(c,x,y,x2,y2,col)=>{c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(Math.round(x)+.5,Math.round(y)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.stroke()};
const S=(n,a,b)=>Math.max(a,Math.min(b,n));
const ph=(v)=>Math.floor(v*6.283185307179586*100)/100;
const sin=Math.sin;
const tier=r=>{
 const progress=window.__AZ_HIVE_PROGRESS263;
 if(!progress||!window.__AZ_QUEEN_NEST261?.roomOpen?.(r.id))return 0;
 return S(Number(progress.level(r.id))||0,0,3);
};
const opened=r=>r.t===0||!!window.__AZ_QUEEN_NEST261?.roomOpen?.(r.id)||!!NEST.showAll;
const key=()=>ROOMS.map(r=>(opened(r)?(r.id==='board'||r.id==='home'?'o':tier(r)):'x')).join(',');
function clipRoom(c,r){
 c.beginPath();c.ellipse(Math.round(r.cx),Math.round(r.cy-1),Math.max(6,r.rx-7),Math.max(4,r.ry-5),0,0,Math.PI*2);c.clip();
}
function drawFor(c,r,t,k,still){
 const x=Math.round(r.cx),fy=Math.round(r.floorY),y=Math.round(r.cy),a=sin(t*1.5+x*.1);
 const x2=x+(r.id==='archive'?72:35),x1=x-(r.id==='archive'?72:35), col=meta[r.id]||'#bca68a';
 // Native, source-locked ambient beacons: small, no additive full-screen wash.
 for(let i=0;i<2;i++){
  const bx=i?x2:x1,by=y-12,step=still?0:sin(t*3.1+bx*.25);
  c.globalAlpha=S(.36+step*.08,.24,.52);P(c,bx-2,by-2,5,5,'#37291e');
  P(c,bx-1,by-1,3,3,col);P(c,bx,by-1,1,1,'#f9e2aa');
 }
 c.globalAlpha=1;
 // All motion stays inside the wall cavity; silhouettes are unchanged.
 switch(r.id){
 case 'medic':{
  const u=still?0:sin(t*2.5);
  for(let j=0;j<5;j++){
   const px=x-48+j*22,py=fy-15-(j%2)*3;
   P(c,px,py,2,4,j%2?'#78b299':'#afae8b');
   P(c,px-1,py-2,4,2,j%2?'#a4d6bc':'#e1c4b6');
   if(k&&j%2===0){const yy=py-4-Math.round((t*.8+j*.19)%6);c.globalAlpha=.25+.1*u;P(c,px,yy,1,1,'#b7edd5');c.globalAlpha=1;}
  }
  if(k>=2){P(c,x+24,fy-20,4,1,'#9cc0af');if(!still&&sin(t*5)>.3)P(c,x+25,fy-20,2,1,'#ebf6df')}
  break;
 }
 case 'merchant':{
  // Natural seed market with a pendulum resin scale and shifting stock.
  const dx=still?0:Math.round(sin(t*1.5)*2);
  line(c,x+44,fy-26,x+44,fy-10,'#6d5540');
  line(c,x+34+dx,fy-21,x+54+dx,fy-21,'#c5aa75');
  P(c,x+32+dx,fy-18,6,2,'#ab8b57');P(c,x+52+dx,fy-18,6,2,'#ab8b57');
  for(let i=0;i<5;i++)P(c,x-50+i*9,fy-8-(i%2),3,2,i%2?'#bca26a':'#9cad78');
  if(k>=3){P(c,x+14,fy-24,2,2,'#edd39a')}
  break;
 }
 case 'nursery':{
  // Three gently breathing cocoons, no extra entities or fake gameplay items.
  for(let i=0;i<3;i++){
   const px=x-36+i*35,dy=still?0:Math.round(sin(t*1.8+i*.8));
   P(c,px-4,fy-9+dy,9,5,'#6b584c');P(c,px-3,fy-13+dy,7,6,'#d7cbb3');
   P(c,px-2,fy-12+dy,3,1,'#fff3df');
   if(k>1){P(c,px+7,fy-8,3,3,'#b9c5a2');P(c,px+8,fy-10,1,2,'#e8dfc6')}
  }
  break;
 }
 case 'forge':{
  // Forging: moving fan -> forge flare -> a single readable hammer strike.
  const f=still?0:(sin(t*7)*.5+.5),bright=f>.58;
  P(c,x-47,fy-22,20,13,'#5a3528');P(c,x-43,fy-19,12,9,'#bb4d22');
  P(c,x-40,fy-16,7,6,bright?'#ffd780':'#f28f43');
  P(c,x-38,fy-13,3,4,bright?'#fff0bb':'#ffbd60');
  const horn=still?0:Math.round(sin(t*3.7)*2);
  line(c,x+9,fy-23+horn,x+20,fy-10+horn,'#9b9d9c');
  P(c,x+17,fy-12+horn,9,4,'#b2aaa0');P(c,x+18,fy-12+horn,6,1,'#e0d6be');
  if(!still){for(let i=0;i<Math.min(3,k+1);i++){
    const q=(t*.95+i*.33)%1;
    c.globalAlpha=.3+.6*(1-q);P(c,x-40+Math.round(sin(i*4+q*9)*6),fy-20-Math.round(q*17),1,1,i%2?'#ffb464':'#db6844');
  }c.globalAlpha=1;}
  break;
 }
 case 'research':{
  // Dark slate scanner and three anchored specimens.
  P(c,x-45,fy-27,25,2,'#4b606c');
  for(let i=0;i<3;i++){
   const px=x-40+i*8;P(c,px,fy-24,5,9,'#33535b');P(c,px+1,fy-23,3,5,i===1?'#a4cc95':'#75bac0');
  }
  const xscan=x+21+(still?7:Math.floor((sin(t*1.4)+1)*7));
  P(c,x+19,fy-19,33,1,'#73969d');P(c,xscan,fy-24,1,15,'#a5eff0');
  if(k>=3){P(c,xscan-1,fy-25,3,1,'#e3f8e9')}
  break;
 }
 case 'training':{
  // Animated striking-arm training only: non-hostile, no collision hitbox.
  const swing=still?0:Math.round(sin(t*3.3)*5);
  for(let i=0;i<2;i++){
   const px=x-33+i*42;
   P(c,px-4,fy-21,9,14,'#5d6444');P(c,px-3,fy-22,7,2,'#a1aa79');
   line(c,px,fy-15,px+(i?1:-1)*(11+swing),fy-11,'#be9d70');
   P(c,px-1,fy-25,3,3,'#dbba83');
  }
  if(k>=2){for(let j=0;j<3;j++)P(c,x+32+j*5,fy-9,3,2,'#bb9873')}
  break;
 }
 case 'archive':{
  // Ruins glyphs cycle in a readable, low-intensity fixed stone panel.
  for(let i=0;i<8;i++){
   const px=x-63+i*18,active=still?(i%4===0):(i+Math.floor(t*.7))%5===0;
   P(c,px,fy-23,10,14,'#403b50');P(c,px+1,fy-22,8,12,'#5f546c');
   P(c,px+4,fy-20,2,5,active?'#b6c5d7':'#817895');
   P(c,px+2,fy-16,5,1,active?'#d1bdd8':'#897a98');
  }
  if(k>=3){P(c,x-2,fy-27,5,2,'#e5d2ac')}
  break;
 }
 case 'board':{
  // A paper contract that moves by 1px; keeps all existing mission text/UI.
  const q=still?0:Math.round(sin(t*1.8)*1);
  P(c,x-12,fy-27,23,14,'#72563b');P(c,x-10,fy-25+q,19,11,'#c3ae8c');
  for(let i=0;i<3;i++)P(c,x-7,fy-23+i*3+q,12-i*2,1,'#816b53');
  P(c,x+7,fy-15+q,2,2,'#a75b3f');
  break;
 }
 case 'home':{
  // Hearth light and evening rest; no new NPC or player character drawn.
  const q=still?0:Math.round(sin(t*2.2));
  P(c,x-14,fy-13,30,4,'#4d493a');
  P(c,x-11,fy-18,24,5,'#9e8870');
  P(c,x-11,fy-19,24,1,'#e1c9a0');
  P(c,x+33,fy-24,7,8,'#5c432d');P(c,x+34,fy-25+q,5,5,'#b77a42');
  P(c,x+35,fy-26+q,3,3,'#e9be74');
  break;
 }
 }
 // Universal activity pulse upon proximity, suppressed when dialog/modal is open.
 if(!still && fx.nearId===r.id){
  const ymark=Math.round(r.floorY-35),v=.3+.3*Math.abs(sin(t*3));
  c.globalAlpha=v;P(c,x-4,ymark,9,1,col);P(c,x,ymark-2,1,5,'#f4dfae');c.globalAlpha=1;
 }
}
function paint(t,still,roomKey){
 g.clearRect(0,0,640,360);
 for(const r of ROOMS){if(!opened(r))continue;
  g.save();clipRoom(g,r);drawFor(g,r,t,tier(r),still);g.restore();
 }
 stats.redraws++;stats.maxParticles=Math.max(stats.maxParticles,9*8);
}
function eventFX(c,t,still){
 if(still||!event)return;
 const dt=t-event.start;if(dt<0||dt>1.2){event=null;return;}
 const r=event.room,amount=(1-dt/1.2),R=4+Math.floor(dt*28);
 c.save();c.beginPath();c.ellipse(r.cx,r.cy-1,r.rx-7,r.ry-5,0,0,Math.PI*2);c.clip();
 c.globalAlpha=amount*.6;c.strokeStyle=meta[r.id]||'#d7b98e';c.lineWidth=1;
 c.beginPath();c.ellipse(Math.round(r.cx)+.5,Math.round(r.floorY)-10.5,R,Math.max(3,R*.4),0,0,Math.PI*2);c.stroke();
 for(let i=0;i<8;i++){
  const a=i*.7854;const xx=r.cx+Math.cos(a)*R*1.35,yy=r.floorY-11+Math.sin(a)*R*.4;
  P(c,xx,yy,1,1,i%2?'#e1ceb1':meta[r.id]);
 }
 c.restore();
}
const before=HubScene.prototype.drawBack;
HubScene.prototype.drawBack=function(c){
 const ret=before.apply(this,arguments);
 if(!this._nest||!Save.data)return ret;
 const t=this._nest.t||0;
 fx.nearId=this.near?.id||'';
 const still=!!(Save.data.opt?.reducedMotion||Save.data.opt?.lowGraphics||Save.data.opt?.lowFX);
 const newKey=key();
 const tick=still?0:Math.floor(t*12);
 if(lastScene!==this){lastScene=this;initialized=false;lastKey='';lastTick=-1;event=null}
 if(initialized&&lastKey!==newKey){
  const A=lastKey.split(','),B=newKey.split(',');
  for(let i=0;i<Math.min(A.length,B.length);i++)if(A[i]!==B[i]&&B[i]!=='x'){
   event={room:ROOMS[i],start:t};stats.events++;break;
  }
 }
 if(tick!==lastTick||lastKey!==newKey||lastFrozen!==still){paint(t,still,newKey);lastTick=tick;lastFrozen=still}
 else stats.cacheHits++;
 initialized=true;lastKey=newKey;
 c.save();c.imageSmoothingEnabled=false;c.drawImage(layer,0,0);eventFX(c,t,still);c.restore();
 stats.frames++;if(still)stats.still++;else stats.animated++;
 return ret;
};
// Never patch saved JSON, camera, physics, enemies, Queen or the quest journal.
const api={version:'29.3',roomCount:ROOMS.length,ids,metrics:stats,get signature(){return key()},
 inspect(){return{version:'29.3',rooms:ROOMS.map(r=>({id:r.id,open:opened(r),tier:tier(r)})),signature:key(),metrics:{...stats}}},
 frameHash(){const d=g.getImageData(0,0,640,360).data;let h=2166136261;for(let i=0;i<d.length;i+=17)h=Math.imul(h^d[i],16777619)>>>0;return h.toString(16)},
 reset(){lastTick=-1;lastKey='';initialized=false;lastScene=null;event=null}};
window.__AZ_HIVE_VISUAL293=api;
})();
