#!/usr/bin/env node
/* Deterministic ant-cave passages: 1000 complete maps, deliberate E travel,
 * no auto-forward, saved-room return, reachable cardinal doors, sprite API.
 * Runs offline; does not claim a full Windows manual playthrough.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),source=name=>fs.readFileSync(path.join(root,name),'utf8');
const template=()=>{const layers=[];let idx=0;for(let i=0;i<7;i++){
  const row=[];for(let j=0;j<(i===0?1:i===6?2:4);j++){
   const type=i===6&&j===0?'boss':i===5&&j===0?'midboss':j===1?'rest':'combat';
   row.push({id:'room_'+idx,idx:idx++,layer:i,type,seed:idx*33,next:[],visited:false,secret:false});
  }layers.push(row);}
  const byId=Object.fromEntries(layers.flat().map(n=>[n.id,n]));return {layers,byId};};
const segmentClear=(x1,y1,x2,y2,x,y,r)=>{const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)));
 const a=x1+t*dx,b=y1+t*dy;return Math.hypot(a-x,b-y)>r+12;};
const mkWorld=()=>({B:{cx:320,cy:180,rx:265,ry:123,R:()=>1},
 obstacles:[{x:180,y:175,r:24},{x:465,y:145,r:16}],hazards:[{x:425,y:244,r:11}],props:[],pickups:[],enemies:[],projs:[],tele:[],slashes:[],rushMarks:[],t:0,
 inside(x,y,r){return Number.isFinite(x)&&Number.isFinite(y)&&x>=42+r&&x<=598-r&&y>=35+r&&y<=325-r},
 los(x,y,a,b){return this.obstacles.every(q=>segmentClear(x,y,a,b,q.x,q.y,q.r))},
 constrain(p,pad=10){p.x=Math.max(52,Math.min(588,p.x));p.y=Math.max(45,Math.min(315,p.y))}});
class RunScene{
 constructor(map){this.map=map;this.node=null;this.world=mkWorld();this.player={x:320,y:180,r:8,inv:0};this.comps=[];
  this.clearT=5;this.cleared=false;this.rooms=0;this.clock=0;this.secretClues=4;this.done=false;this.won=false;this.training=false;this.active=true;this.target='thorn_savanna';}
 enterNode(n,opts={}){this.node=n;this.world=mkWorld();n.visited=true;this.rooms++;this.cleared=false;this.clearT=0;return n;}
 enterResume(r){this.map=r.map;this.node=this.map.byId[r.node];this.cleared=true;this.clearT=5;return true;}
 snapshot(){this.snapshots=(this.snapshots||0)+1;return true;}
 update(dt){this.clock+=dt;return true;}
 drawBack(){return 1;}
 drawFront(){return 1;}
 openMap(){return 1;}
 hud(){return 1;}
}
const ctx={window:{},RunScene,genMap:()=>template(),Image:class{set src(v){this.path=v;this.complete=true;this.naturalWidth=80;this.onload?.()}},
 UI:{active:false,modal:null,draw_map(){},open(m){this.active=true;this.modal=m},close(){this.active=false;this.modal=null}},
 Input:{down:null,hit(k){return this.down===k},move(){return{x:1,y:0}}},
 HUD:{say(){}},Sfx:{play(){}},FX:{ring(){}},T(){},box(){},AZ:{},
 ROOMS:{combat:{c:'#ddd'},rest:{c:'#aaa'}},COL:{gold:'#fff'},
 RunState:{obj(type,v){return{type,v:structuredClone(v)}}},BREAKABLE_PROP_DATA:{ore:{hp:10}},makeBreakableProp(kind,x,y){return{kind,x,y,r:6}},
 Pickup:class{constructor(type,x,y,val){Object.assign(this,{type,x,y,val})}}};
vm.createContext(ctx);
vm.runInContext(source('modules/native_cave_connections_v330.js'),ctx,{filename:'native_cave_connections_v330.js'});
vm.runInContext(source('modules/isaac_grid_dungeon_v326.js'),ctx,{filename:'isaac_grid_dungeon_v326.js'});
vm.runInContext(source('modules/native_cave_route_integrity_v342.js'),ctx,{filename:'native_cave_route_integrity_v342.js'});
const grid=ctx.window.__AZ_GRID326,cave=ctx.window.__AZ_CAVE330;
assert.ok(grid&&cave,'gate and grid runtimes registered');
assert.equal(cave.TYPES.length,5);
let maps=0,links=0,checkedDoors=0;
const t0=Date.now();
for(let seed=1;seed<=1000;seed++){
 const m=ctx.genMap(1,seed);
 assert.ok(grid.verify(m),'unreachable map at seed '+seed);
 assert.ok(grid.spatial(m));
 const m2=ctx.genMap(1,seed);
 const coordinates=m.layers.flat().map(n=>[n.id,n.gridX,n.gridY,[...n.next].sort()]);
 assert.equal(JSON.stringify(coordinates),JSON.stringify(m2.layers.flat().map(n=>[n.id,n.gridX,n.gridY,[...n.next].sort()])), 'non deterministic '+seed);
 const sc=new RunScene(m);sc.node=m.layers[0][0];sc.cleared=true;
 if(seed%25===0){
  for(const n of m.layers.flat()){
   sc.node=n;sc.__azDoorsNode=null;
   const ds=grid.doors(sc);
   assert.equal(ds.length,new Set(ds.map(d=>d.id)).size);
   for(const d of ds){
    assert.ok(Number.isFinite(d.x)&&Number.isFinite(d.y)&&sc.world.inside(d.x,d.y,8),'door outside chamber '+seed);
    assert.ok(sc.world.obstacles.every(o=>Math.hypot(d.x-o.x,d.y-o.y)>o.r+18),'door placed on rock '+seed);
    assert.ok(sc.world.hazards.every(o=>Math.hypot(d.x-o.x,d.y-o.y)>o.r+18),'door placed in hazard '+seed);
    assert.ok(grid.dir(n,m.byId[d.id]),'no cardinal destination '+seed);
    const opposite={node:m.byId[d.id],target:sc.target},original=cave.choose(sc,m.byId[d.id]);
    assert.equal(original,cave.choose(opposite,n),'two ends of same passage disagree '+seed);
    checkedDoors++;
   }
   links+=ds.length;
  }
 }
 maps++;
}
// Enter from a cleared room with *movement input* and confirm zero forced travel.
let map=ctx.genMap(1,77),sc=new RunScene(map),start=map.layers[0][0];sc.enterNode(start);sc.cleared=true;sc.clearT=5;
sc.world.props=[{kind:'ore',x:330,y:182,r:6,hp:7}];sc.world.pickups=[new ctx.Pickup('resin',321,178,8)];
const doors=grid.doors(sc);assert.ok(doors.length>0);const first=doors[0];
sc.player.x=first.x;sc.player.y=first.y;
ctx.Input.down='ArrowRight';sc.update(.016);sc.update(.016);assert.equal(sc.node.id,start.id,'movement auto-passed entrance');
ctx.Input.down='KeyE';sc.__azTransitCd=0;sc.update(.5);assert.equal(sc.node.id,first.id,'E did not enter neighboring room');
assert.equal(grid.stat.doorPassages,1);
assert.ok(sc.__azRoomCache?.[start.id]?.props?.length===1,'left chamber prop state not cached');
assert.ok(sc.__azRoomCache?.[start.id]?.pickups?.length===1,'left chamber loot not cached');
sc.cleared=true;sc.clearT=5;sc.__azTransitCd=0;
const reverse=grid.doors(sc).find(d=>d.id===start.id);assert.ok(reverse,'missing return passage');
sc.player.x=reverse.x;sc.player.y=reverse.y;ctx.Input.down='KeyE';sc.update(.5);
assert.equal(sc.node.id,start.id,'failed to physically backtrack');
assert.equal(sc.cleared,true,'visited chamber re-triggered combat');
assert.equal(sc.rooms,2,'revisit incorrectly increments clear count');
assert.equal(sc.world.props.length,1,'destroyable object not restored');
assert.equal(sc.world.pickups.length,1,'uncollected resin disappeared');
assert.equal(sc.world.pickups[0].val,8,'loot value changed on backtrack');
assert.equal(grid.stat.doorPassages,2);
const cache=structuredClone(sc.__azRoomCache);
const resumed=new RunScene(map);resumed.enterResume({map,node:start.id,azRooms:cache});
assert.deepEqual(Object.keys(resumed.__azRoomCache).sort(),Object.keys(cache).sort(),'room cache lost on resume');
assert.ok(resumed.cleared&&grid.doors(resumed).length>0,'cleared room has no doors after resume');
assert.equal(cave.stats.loads,5,'one or more art sources not initialized');
const c={save(){},restore(){},translate(){},drawImage(){this.draws=(this.draws||0)+1},fillRect(){},set imageSmoothingEnabled(v){}};
cave.drawSprite(c,sc,grid.doors(sc)[0],true,map.byId[grid.doors(sc)[0].id]);
assert.equal(c.draws,1,'native source image was not drawn');

// v30.42: all four cardinal passages are unobstructed and reachable from a
// deterministic origin, even when the direct center-to-door LOS is blocked.
const nav=ctx.window.__AZ_ROUTE342;
assert.ok(nav,'v30.42 route service missing');
let routeRooms=0,routeMouths=0,travelSpawns=0;
for(let seed=1;seed<=12;seed++){
 const m=ctx.genMap(1,seed),sc=new RunScene(m);sc.secretClues=4;
 for(const n of m.layers.flat()){
  sc.node=n;sc.world=mkWorld();sc.cleared=true;sc.__azDoorsNode=null;
  if(seed%3===1){
   sc.world.obstacles.push({x:326,y:135,r:21},{x:385,y:190,r:16});
  }else if(seed%3===2){
   sc.world.obstacles.push({x:273,y:168,r:17},{x:330,y:240,r:19});
   sc.world.props.push({kind:'ore',x:380,y:196,r:13,hp:15});
  }
  const ds=grid.doors(sc),rep=nav.diagnose(sc);
  assert.ok(rep.ok,'reachable mouth failed '+seed+': '+n.id+': '+JSON.stringify(rep));
  assert.equal(ds.length,rep.exits);
  for(const d of ds){assert.ok(nav.safe(sc.world,d.x,d.y,10,true,true),'unsafely placed '+seed);
   assert.ok(grid.dir(n,m.byId[d.id]));routeMouths++}
  routeRooms++;
 }
}
// Save coordinates are keyed by room ID + destination ID. A corrupt entry
// must never be accepted as a physical destination or as runnable JS keys.
const originalCoords=JSON.parse(JSON.stringify(sc.__azPassages342));
const corrupt=JSON.parse(JSON.stringify(originalCoords));
const roomKey=String(sc.node.id),neighborKey=String(grid.doors(sc)[0]?.id||'__none');
corrupt[roomKey] ||= {};
corrupt[roomKey][neighborKey]={x:NaN,y:150};
corrupt[roomKey].__proto__={polluted:true};
const sanitised=nav.validateSave(sc,corrupt);
assert.notEqual(sanitised[roomKey]?.[neighborKey]?.x,NaN);
assert.equal(Object.getPrototypeOf(sanitised),null);
assert.equal({}.polluted,undefined);
const restoreCopy=JSON.parse(JSON.stringify(originalCoords));
const accepted=nav.validateSave(sc,restoreCopy);
assert.ok(Object.keys(accepted).length>0);
for(let seed=120;seed<=126;seed++){
 const m=ctx.genMap(1,seed),s=new RunScene(m);s.enterNode(m.layers[0][0]);s.cleared=true;
 const d=grid.doors(s)[0];assert.ok(d,'no first passage for arrival');
 s.__azEntryMove=d;
 s.enterNode(m.byId[d.id]);
 assert.ok(nav.safe(s.world,s.player.x,s.player.y,9,true,true),'arrival spawn inside hazard/prop/rock '+seed);
 assert.ok(s.player.inv>=1.15,'arrival must give protection');
 travelSpawns++;
}
assert.equal(nav.stats.unreachable,0,'unexpected forced fallback');
assert.equal(nav.stats.spawnFailures,0,'some arrivals lacked a safe landing');
console.log('ANT//ZERO 30.42 ROUTE PASS',JSON.stringify({routeRooms,routeMouths,travelSpawns,planCount:nav.stats.plans,
 cacheHits:nav.stats.cacheHits,maxCells:nav.stats.maxCells,restored:nav.stats.restored,fallback:nav.stats.fallback}));

console.log(`ANT//ZERO v30.31 PASS: ${maps} deterministic connected maps, ${links} cardinal edge references, ${checkedDoors} viable/symmetric mouths, E-only travel, reverse travel, world prop/loot cache, resume and all 5 native sprite variants (${Date.now()-t0} ms).`);
