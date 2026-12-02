'use strict';
/* S3-14: seeded, non-interactive cave life. Native pixels are painted once per
 * chamber; rare insects are the only animated layer. Nothing enters collision,
 * loot, enemy, or save state. */
(()=>{
 if(window.__AZ_UNDERGROUND_ECOLOGY_S314)return;
 // S3-15 art gate: the previous motifs sat outside the actual wall and failed
 // pixel-style review. Retain deterministic planning for rework, but never
 // paint an unapproved candidate into playable rooms.
 const ART_APPROVED=false;
 const types=['fungus','roots','mineral','moss','water','soil'];
 const colors={
  soil:['#30271e','#69543b','#a38455','#c5ab74'],sand:['#352719','#82623c','#c49856','#dfbf78'],
  mud:['#302923','#635b4a','#9a9872','#c3c5a0'],gravel:['#2c2928','#625b55','#a59a81','#d2c4a0'],
  rock:['#232d30','#4c6468','#84a7a1','#c1d2bd'],mixed:['#302b27','#6c6152','#a79473','#d1c2a0'],
  combat:['#433448','#786079','#ad90a5','#c7b5b1'],elite:['#4e3038','#8f5b61','#c2887c','#d9b3a1'],
  acid:['#294931','#608450','#9ab979','#cae2a2'],flood:['#27474b','#53868b','#8bc3bf','#b9e8d8'],
  ancient:['#514333','#8d7853','#c2a578','#e5d2a4'],relic:['#514333','#8d7853','#c2a578','#e5d2a4'],
  rest:['#294b47','#5a9385','#9cceb1','#d1ead5'],royal:['#4e3b51','#8c6688','#c298b0','#dec9c8'],
  heart:['#543348','#956072','#c78da0','#eac0bc'],boss:['#543348','#956072','#c78da0','#eac0bc']};
 const stats={rooms:0,clusters:0,wallPatches:0,wallCoverage:0,animatedFrames:0,flies:0,crawlers:0};
 function random(seed){let s=(seed|0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
 const px=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)};
 function plan(room,kind,seed){
  if(!room?.B||typeof room.inside!=='function'||kind==='hub')return[];
  const rng=random((seed|0)^0x314ec0),B=room.B,list=[],count=5+Math.floor(rng()*3);
  for(let attempt=0;attempt<96&&list.length<count;attempt++){
   const a=rng()*Math.PI*2,depth=.73+rng()*.14,r=B.R(a)*depth;
   const x=Math.round(B.cx+Math.cos(a)*B.rx*r),y=Math.round(B.cy+Math.sin(a)*B.ry*r);
   if(!room.inside(x,y,18)||Math.hypot(x-B.cx,y-B.cy)<102)continue;
   if(Math.abs(x-B.cx)<72&&(y<B.cy-B.ry*.57||y>B.cy+B.ry*.57))continue;
   if(Math.abs(y-B.cy)<52&&(x<B.cx-B.rx*.62||x>B.cx+B.rx*.62))continue;
   if(list.some(o=>Math.hypot(o.x-x,o.y-y)<58))continue;
   if((room.obstacles||[]).some(o=>Math.hypot(o.x-x,o.y-y)<o.r+27))continue;
   if((room.hazards||[]).some(o=>Math.hypot(o.x-x,o.y-y)<o.r+23))continue;
   if((room.props||[]).some(o=>Math.hypot(o.x-x,o.y-y)<(o.r||10)+22))continue;
   list.push({x,y,type:types[(list.length+Math.floor(rng()*types.length))%types.length],variant:Math.floor(rng()*16),phase:rng()*40,
    life:rng()<.09?'fly':rng()<.06?'crawler':null,wallBug:rng()<.06,
    wallX:Math.round(B.cx+Math.cos(a)*B.rx*B.R(a)*.94),wallY:Math.round(B.cy+Math.sin(a)*B.ry*B.R(a)*.94)});
  }
  return list;
 }
 const ec={dark:'#28211e',soil:'#765d45',soilHi:'#a18762',moss:'#566b52',leaf:'#8aa27b',cap:'#a98ba7',capHi:'#d0b6c0',ore:'#538f95',oreHi:'#a2d2c4',water:'#315d66',waterHi:'#75b1af'};
 const motifImages={};for(const [kind,file] of Object.entries({fungus:'fungal_cluster_32.png',roots:'root_cluster_32.png'})){
  if(typeof Image==='function'){const im=new Image();im.src='assets/ecology_s3_15/'+file;motifImages[kind]=im}
 }
 // Small top-down material marks. A motif is 10–27px, not a resized source painting.
 function specimen(c,type,x,y,v){
  const source=motifImages[type];
  if(source?.complete&&source.naturalWidth===32){c.save();c.imageSmoothingEnabled=false;c.drawImage(source,Math.round(x-16),Math.round(y-16));c.restore();return}
  if(type==='mineral'){
   for(const [dx,dy,w,h,col] of [[-11,5,22,3,ec.dark],[-8,-4,5,12,ec.ore],[-6,-9,3,6,ec.oreHi],[-1,-1,6,13,ec.ore],[1,-8,3,6,ec.oreHi],[7,1,4,9,ec.ore],[8,-5,2,7,ec.oreHi]])px(c,x+dx,y+dy,w,h,col);
   return;
  }
  if(type==='moss'){for(let i=0;i<18;i++){const dx=((i*11+v*3)%25)-12,dy=((i*7+v)%15)-7;
   px(c,x+dx,y+dy,2+(i%3===0?1:0),2,ec.moss);if(i%4===0)px(c,x+dx+1,y+dy-1,2,1,ec.leaf)}return}
  if(type==='water'){
   for(const [dy,w,shift] of [[-10,4,-3],[-9,8,-2],[-8,11,-2],[-7,14,-1],[-6,17,-1],[-5,19,0],[-4,21,0],[-3,22,1],[-2,22,1],[-1,21,1],[0,20,0],[1,19,0],[2,18,1],[3,17,2],[4,15,2],[5,13,2],[6,11,3],[7,8,3],[8,5,4],[9,2,4]]){
    px(c,x-Math.floor(w/2)+shift,y+dy,w,1,dy===-10||dy===9?ec.dark:ec.water)}
   px(c,x-6,y-5,3,1,ec.waterHi);px(c,x+3,y+2,2,1,ec.oreHi);return}
  for(let i=0;i<8;i++){const dx=-12+i*3,dy=((v+i*7)%8)-4;
   px(c,x+dx,y+dy,4,2,i%3?ec.soil:ec.dark);if(i%3===0)px(c,x+dx+1,y+dy-1,2,1,ec.soilHi)}
 }
 function groundMotif(c,o,p){const {x,y,variant:v}=o,rng=random((v+1)*131+Math.round(x)*17+Math.round(y)*29);
  // Patchy wet soil under organisms merges them into the existing R02 floor.
  for(let i=0;i<35;i++){const dx=Math.round((rng()-.5)*36),dy=Math.round((rng()-.5)*22);
   if((dx/19)**2+(dy/12)**2>1)continue;px(c,x+dx,y+dy,2+rng()*3|0,1+rng()*2|0,rng()<.38?ec.dark:p[rng()*2|0])}
  specimen(c,o.type,x-9,y-2,v);specimen(c,types[(types.indexOf(o.type)+2+v%3)%types.length],x+10,y+5,v+3);
 }
 function wallPlan(room,seed){
  const poly=room?.poly;if(!poly?.length)return{patches:[],coverage:0,perimeter:0};
  const segments=[];let perimeter=0;
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,start:perimeter,len});perimeter+=len}
  const span=52,slots=Math.floor(perimeter/span),rng=random((seed|0)^0x314a11),candidates=[];
  for(let i=0;i<slots;i++){
   const d=(i+.5)*perimeter/slots,s=segments.find(q=>d<q.start+q.len)||segments.at(-1),f=(d-s.start)/s.len;
   const x=Math.round(s.a[0]+(s.b[0]-s.a[0])*f),y=Math.round(s.a[1]+(s.b[1]-s.a[1])*f),B=room.B;
   const nx=(x-B.cx)/B.rx,ny=(y-B.cy)/B.ry,side=Math.abs(nx)>Math.abs(ny)?nx>0?'right':'left':ny>0?'bottom':'top';
   if((side==='top'||side==='bottom')&&Math.abs(x-B.cx)<70)continue;
   if((side==='left'||side==='right')&&Math.abs(y-B.cy)<52)continue;
   // No dominant plant family: only crawling and flying insects are rare.
   const type=types[Math.floor(rng()*types.length)];
   candidates.push({x,y,side,slot:i,variant:Math.floor(rng()*16),phase:rng()*6.28,type});
  }
  const target=Math.ceil(perimeter*.6/span),selected=[];let active=true,run=2+Math.floor(rng()*4);
  for(const o of candidates){if(active)selected.push(o);if(--run<=0){active=!active;run=active?2+Math.floor(rng()*4):1}}
  if(selected.length>target)selected.length=target;
  if(selected.length<target){const chosen=new Set(selected.map(o=>o.slot));
   for(const o of candidates)if(selected.length<target&&!chosen.has(o.slot)){selected.push(o);chosen.add(o.slot)}}
  selected.sort((a,b)=>a.slot-b.slot);
  return{patches:selected,coverage:selected.length*span/perimeter,perimeter};
 }
 function wallMotif(c,o,p){
  c.save();c.translate(o.x,o.y);c.rotate({top:0,right:Math.PI/2,bottom:Math.PI,left:-Math.PI/2}[o.side]);
  const v=o.variant,rng=random((o.slot+1)*1711+v*37);
  // Soil freckles occupy irregular rock cracks rather than a solid topper strip.
  c.globalAlpha=.85;for(let i=0;i<42;i++){const x=Math.round((rng()-.5)*48),y=-20+Math.round(rng()*25);
   if(Math.abs(x)>23-Math.max(0,y+13)*.2)continue;
   px(c,x,y,1+(rng()*3|0),1+(rng()*2|0),rng()<.55?ec.dark:p[rng()*3|0])}
  const a=types.indexOf(o.type),secondary=types[(a+2+v%3)%types.length];
  const onWall=(type,x,y,n)=>{if(type!=='water'){specimen(c,type,x,y,n);return}
   // Seepage follows the cut face; a complete round puddle belongs on the floor.
   for(let d=-20;d<=3;d+=2){const xx=x+Math.round(Math.sin(d*.38+n)*3);
    px(c,xx,d,2,d%4===0?3:2,ec.water);if(d%8===0)px(c,xx+1,d,1,1,ec.waterHi)}
   px(c,x-3,2,9,2,ec.dark);px(c,x-2,2,6,1,ec.water)};
  onWall(o.type,-11+v%4,-10,v);onWall(secondary,12-v%4,-4,v+4);
  c.restore();
 }
 function paint(room,kind,seed){
  if(!ART_APPROVED){room.undergroundEcology=[];room.undergroundWalls=[];stats.rooms++;return room}
  const clusters=plan(room,kind,seed),c=room.bg.getContext('2d'),ground=window.__AZ_RANDOM_GROUND_R02?.stats?.last;
  const tone=kind==='combat'&&ground?.seed===seed&&ground?.kind==='combat'?ground.theme:kind,p=colors[tone]||colors.combat;
  for(const o of clusters)o.tone=tone;
  c.save();c.imageSmoothingEnabled=false;
  if(room.poly?.length){c.beginPath();room.poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip()}
  for(const o of clusters)groundMotif(c,o,p);c.restore();
  const wall=wallPlan(room,seed);for(const o of wall.patches)o.tone=tone;
  for(const o of wall.patches)wallMotif(c,o,p);
  room.undergroundEcology=clusters;room.undergroundWalls=wall.patches;
  stats.rooms++;stats.clusters+=clusters.length;stats.wallPatches+=wall.patches.length;stats.wallCoverage+=wall.coverage;return room;
 }
 const previous=genRoom;genRoom=function(kind,seed){const room=previous.apply(this,arguments);return kind==='hub'?room:paint(room,kind,seed)};
 function animate(c,world){if(Save.data?.opt?.reducedMotion)return;
  const roam=world.__roam,cam=roam?.cam;
  const t=world.t||0;c.save();c.imageSmoothingEnabled=false;
  for(let ri=0;ri<(roam?roam.rooms.length:1);ri++)for(const o of (roam?roam.rooms[ri].walls:world.undergroundWalls)||[]){
   if(cam&&(o.x<cam.x-30||o.x>cam.x+670||o.y<cam.y-30||o.y>cam.y+390))continue;
   const p=colors[o.tone]||colors.combat,v=Math.sin(t*2.3+o.phase),dx=o.side==='left'?1:o.side==='right'?-1:0,dy=o.side==='top'?1:o.side==='bottom'?-1:0;
   if(o.type==='fungus'||o.type==='moss'){const sway=Math.round(v*2);
    for(const shift of [-12,1,14]){const along=o.side==='top'||o.side==='bottom'?{x:shift,y:0}:{x:0,y:shift};
     px(c,o.x+along.x+dx*(7+sway)-1,o.y+along.y+dy*(7+sway)-1,3,3,p[1]);
     if(v>.35&&shift===1)px(c,o.x+along.x+dx*(10+sway),o.y+along.y+dy*(10+sway),2,2,p[3]);
    }
   }else if(o.type==='roots')for(const shift of [-13,0,12]){const sway=Math.round(Math.sin(t*1.8+o.phase+shift)*2),horizontal=o.side==='top'||o.side==='bottom';
    px(c,o.x+(horizontal?shift+sway:dx*11)-1,o.y+(horizontal?dy*11:shift+sway)-1,horizontal?2:5,horizontal?5:2,p[1]);
    if(v>.65&&shift===0)px(c,o.x+(horizontal?sway:dx*15),o.y+(horizontal?dy*15:sway),2,2,p[2]);
   }
   else if(o.type==='mineral'&&v>.86)px(c,o.x+dx*6,o.y+dy*6,1,2,p[3]);
  }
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
 window.__AZ_UNDERGROUND_ECOLOGY_S314={plan,wallPlan,stats,artApproved:ART_APPROVED};
})();
