'use strict';
/* S3-14: seeded, non-interactive cave life. Native pixels are painted once per
 * chamber; rare insects are the only animated layer. Nothing enters collision,
 * loot, enemy, or save state. */
(()=>{
 if(window.__AZ_UNDERGROUND_ECOLOGY_S314)return;
 const types=['fungus','roots','mineral','moss'];
 const colors={
  soil:['#30271e','#69543b','#a38455','#c5ab74'],sand:['#352719','#82623c','#c49856','#dfbf78'],
  mud:['#302923','#635b4a','#9a9872','#c3c5a0'],gravel:['#2c2928','#625b55','#a59a81','#d2c4a0'],
  rock:['#232d30','#4c6468','#84a7a1','#c1d2bd'],mixed:['#302b27','#6c6152','#a79473','#d1c2a0'],
  combat:['#433448','#786079','#ad90a5','#c7b5b1'],elite:['#4e3038','#8f5b61','#c2887c','#d9b3a1'],
  acid:['#294931','#608450','#9ab979','#cae2a2'],flood:['#27474b','#53868b','#8bc3bf','#b9e8d8'],
  ancient:['#514333','#8d7853','#c2a578','#e5d2a4'],relic:['#514333','#8d7853','#c2a578','#e5d2a4'],
  rest:['#294b47','#5a9385','#9cceb1','#d1ead5'],royal:['#4e3b51','#8c6688','#c298b0','#dec9c8'],
  heart:['#543348','#956072','#c78da0','#eac0bc'],boss:['#543348','#956072','#c78da0','#eac0bc']};
 const stats={rooms:0,clusters:0,animatedFrames:0,flies:0,crawlers:0};
 function random(seed){let s=(seed|0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
 const px=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 function plan(room,kind,seed){
  if(!room?.B||typeof room.inside!=='function'||kind==='hub')return[];
  const rng=random((seed|0)^0x314ec0),B=room.B,list=[],count=2+Math.floor(rng()*3);
  for(let attempt=0;attempt<96&&list.length<count;attempt++){
   const a=rng()*Math.PI*2,depth=.73+rng()*.14,r=B.R(a)*depth;
   const x=Math.round(B.cx+Math.cos(a)*B.rx*r),y=Math.round(B.cy+Math.sin(a)*B.ry*r);
   if(!room.inside(x,y,18)||Math.hypot(x-B.cx,y-B.cy)<102)continue;
   if(Math.abs(x-B.cx)<72&&(y<B.cy-B.ry*.57||y>B.cy+B.ry*.57))continue;
   if(Math.abs(y-B.cy)<52&&(x<B.cx-B.rx*.62||x>B.cx+B.rx*.62))continue;
   if(list.some(o=>Math.hypot(o.x-x,o.y-y)<80))continue;
   if((room.obstacles||[]).some(o=>Math.hypot(o.x-x,o.y-y)<o.r+27))continue;
   if((room.hazards||[]).some(o=>Math.hypot(o.x-x,o.y-y)<o.r+23))continue;
   if((room.props||[]).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||10)+22))continue;
   list.push({x,y,type:types[(list.length+Math.floor(rng()*types.length))%types.length],variant:Math.floor(rng()*16),phase:rng()*40,
    life:rng()<.38?'fly':rng()<.26?'crawler':null,wallBug:rng()<.22,
    wallX:Math.round(B.cx+Math.cos(a)*B.rx*B.R(a)*.94),wallY:Math.round(B.cy+Math.sin(a)*B.ry*B.R(a)*.94)});
  }
  return list;
 }
 function fungus(c,o,p){const {x,y,variant}=o;for(let i=0;i<4;i++){
  const dx=[-16,-5,7,17][i]+((variant>>i)&1),h=[8,15,11,7][i]+((variant>>(i+2))&1)*2,
   cap=i===1?12:i===2?10:8;
  px(c,x+dx,y-h+3,2,h-2,p[1]);px(c,x+dx-Math.floor(cap/2),y-h,cap,4,p[0]);
  px(c,x+dx-Math.floor(cap/2)+1,y-h-2,cap-2,3,p[2]);
  px(c,x+dx-2,y-h-2,2,1,p[3]);px(c,x+dx+2,y-h-1,1,1,p[3]);
 }px(c,x-20,y+3,41,2,p[0]);}
 function roots(c,o,p){const {x,y,variant}=o,sg=variant&1?1:-1;
  for(let i=0;i<4;i++){const sx=x-17+i*11,ey=y-2-i%2*4;
   px(c,sx,ey-19,3,11,p[0]);px(c,sx+sg*2,ey-10,10,3,p[1]);px(c,sx+sg*9,ey-7,2,8,p[0]);
   px(c,sx+sg*3,ey-10,6,1,p[2]);px(c,sx+sg*7,ey-13,2,4,p[0]);
  }px(c,x-21,y+2,43,2,p[0]);}
 function mineral(c,o,p){const {x,y,variant}=o;for(let i=0;i<4;i++){
  const dx=[-15,-5,5,14][i]+((variant>>i)&1)*2,h=[5,12,8,4][i]+((variant>>(i+1))&1)*2;
  px(c,x+dx-2,y-3,9,4,p[0]);px(c,x+dx,y-h+3,5,h-3,p[1]);
  px(c,x+dx+1,y-h+1,3,3,p[0]);px(c,x+dx+2,y-h,1,2,p[2]);
  px(c,x+dx+4,y-h+4,1,Math.max(1,h-7),p[0]);
 }px(c,x-19,y+1,6,1,p[0]);px(c,x+8,y+2,12,1,p[0]);}
 function moss(c,o,p){const {x,y,variant}=o;
  for(let i=0;i<12;i++){const dx=-19+i*3+((i*5+variant)%3),h=2+(i*7+variant)%6;
   px(c,x+dx,y-h,2,h,p[i%4===0?2:1]);if(i%5===0)px(c,x+dx,y-h,1,1,p[3]);
   if(i%3===0)px(c,x+dx-1,y+1,5,1,p[0]);
  }}
 function paint(room,kind,seed){const clusters=plan(room,kind,seed),c=room.bg.getContext('2d'),ground=window.__AZ_RANDOM_GROUND_R02?.stats?.last;
  const tone=kind==='combat'&&ground?.seed===seed&&ground?.kind==='combat'?ground.theme:kind,p=colors[tone]||colors.combat;
  for(const o of clusters)o.tone=tone;
  c.save();c.imageSmoothingEnabled=false;
  if(room.poly?.length){c.beginPath();room.poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip()}
  for(const o of clusters){({fungus,roots,mineral,moss})[o.type](c,o,p)}c.restore();
  room.undergroundEcology=clusters;stats.rooms++;stats.clusters+=clusters.length;return room;
 }
 const previous=genRoom;genRoom=function(kind,seed){const room=previous.apply(this,arguments);return kind==='hub'?room:paint(room,kind,seed)};
 function animate(c,world){if(Save.data?.opt?.reducedMotion)return;
  const roam=world.__roam,cam=roam?.cam;
  const t=world.t||0;c.save();c.imageSmoothingEnabled=false;
  for(let ri=0;ri<(roam?roam.rooms.length:1);ri++)for(const o of (roam?roam.rooms[ri].ecology:world.undergroundEcology)||[]){if(cam&&(o.x<cam.x-30||o.x>cam.x+670||o.y<cam.y-30||o.y>cam.y+390))continue;
   const p=colors[o.tone]||colors.combat;
   if(o.type==='fungus'&&Math.sin(t*2.1+o.phase)>.64){px(c,o.x-1,o.y-10,2,1,p[3]);px(c,o.x+8,o.y-7,1,1,p[3]);}
   if(o.wallBug&&Math.sin(t*4.3+o.phase)>.84){px(c,o.wallX-1,o.wallY,3,2,p[0]);px(c,o.wallX,o.wallY,1,1,p[3])}
   if(!o.life)continue;
   const cycle=(t+o.phase)%39,fly=o.life==='fly';if(cycle>(fly?2.5:1.7))continue;
   const x=o.x+(fly?Math.sin(t*2.6+o.phase)*9:Math.sin(t*.9+o.phase)*5),y=o.y-(fly?11+Math.cos(t*3.1+o.phase)*5:1);
   const blink=fly?Math.sin(t*12+o.phase)>-.3:true;
   if(fly&&blink){px(c,x-2,y-1,5,3,p[0]);px(c,x,y,2,2,p[3]);stats.flies++}
   else if(!fly){px(c,x,y,3,1,p[0]);px(c,x+1,y-1,1,1,p[2]);stats.crawlers++}
  }c.restore();stats.animatedFrames++;
 }
 const drawBack=RunScene.prototype.drawBack;RunScene.prototype.drawBack=function(c){const out=drawBack?.apply(this,arguments);if(this.world)animate(c,this.world);return out};
 window.__AZ_UNDERGROUND_ECOLOGY_S314={plan,stats};
})();
