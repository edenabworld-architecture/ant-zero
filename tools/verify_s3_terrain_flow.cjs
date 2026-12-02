'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
const start=html.indexOf('function moveCombatActor('),end=html.indexOf('\nclass World{',start);
assert(start>0&&end>start,'movement source missing');
const move=vm.runInNewContext(html.slice(start,end)+'\nmoveCombatActor',{Math});
const obstacle={x:100,y:100,r:13},world={obstacles:[obstacle],inside:(x,y,r)=>x>=r&&y>=r&&x<=240-r&&y<=180-r};
const actor={x:70,y:88,r:10,hitWall:false};let blocked=0,min=Infinity,maxStep=0;
for(let i=0;i<105;i++){const x=actor.x,y=actor.y;if(move(world,actor,1.8,.65))blocked++;const d=Math.hypot(actor.x-obstacle.x,actor.y-obstacle.y);min=Math.min(min,d);maxStep=Math.max(maxStep,Math.hypot(actor.x-x,actor.y-y));}
assert(blocked>0,'obstacle path did not collide');
assert(min>=actor.r+obstacle.r-1e-4,'actor passed through obstacle');
assert(maxStep<=Math.hypot(1.8,.65)+1e-4,'actor snapped while sliding');
assert(actor.x>130,'actor stuck on obstacle shoulder');
const noSlide={x:70,y:88,r:10};for(let i=0;i<105;i++)move(world,noSlide,1.8,.65,false);
assert(noSlide.x<actor.x-12,'dash stop semantics were lost');
const wall=require('../modules/az_wall_r03r04_strata.js'),dims={naturalWidth:32,naturalHeight:32},ims={N:dims,S:dims,E:dims,W:dims,inner_NE:dims,inner_SE:dims,inner_SW:dims,inner_NW:dims,outer_NE:dims,outer_SE:dims,outer_SW:dims,outer_NW:dims};
const poly=[[40,40],[180,40],[180,120],[40,120]],plan=wall.adaptivePlan(240,160,poly,ims,.25,8,0);
const straight=plan.filter(p=>!p.key.includes('_')),corners=plan.filter(p=>p.key.includes('_'));
assert(straight.length>=8&&corners.length>=4,'native wall pieces missing');
for(const p of straight){const axis=p.key==='N'||p.key==='S'?p.px:p.py,lo=p.key==='N'||p.key==='S'?40:40,hi=p.key==='N'||p.key==='S'?180:120;
 assert(axis>lo+10&&axis<hi-10,'straight wall overlaps right-angle corner');}
console.log(`S3 terrain flow OK: obstacle glide x=${actor.x.toFixed(1)}, minimum clearance=${min.toFixed(2)}, maximum step=${maxStep.toFixed(2)}; ${straight.length} trimmed wall pieces, ${corners.length} corner pieces`);
