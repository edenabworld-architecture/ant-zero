#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../modules/isaac_grid_dungeon_v326.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
assert.ok(html.includes('const routes=grid.miniModel(sc)'),'active focus HUD must use the physical door model');
function RunScene(){}
for(const name of ['snapshot','enterNode','enterResume','update','drawBack','drawFront','openMap','hud'])RunScene.prototype[name]=function(){};
const c={RunScene,UI:{draw_map(){}},genMap:()=>({}),FX:{ring(){}},HUD:{say(){}},Input:{hit:()=>false},Sfx:{play(){}},Save:{},RunState:{},BREAKABLE_PROP_DATA:{},Pickup:function(){}};
c.window=c;c.__AZ_ROUTE342={plan(_sc,edges){return edges.map(({d})=>({x:320+d.dx*160,y:180+d.dy*95}))}};
c.__AZ_CAVE330={choose:()=> 'common_cave_gate'};
vm.runInNewContext(source,c,{filename:'isaac_grid_dungeon_v326.js'});
const specs=[['north',0,-1],['east',1,0],['south',0,1],['west',-1,0]];
const center={id:'center',gridX:0,gridY:0,layer:0,type:'combat',next:specs.map(v=>v[0]),visited:true};
const neighbors=specs.map(([id,gridX,gridY])=>({id,gridX,gridY,layer:1,type:'combat',next:[],visited:false,secret:id==='west'}));
const map={layers:[[center],neighbors],byId:Object.fromEntries([center,...neighbors].map(n=>[n.id,n]))};
const sc={map,node:center,secretClues:0,cleared:false,clearT:0,world:{B:{cx:320,cy:180,rx:250,ry:120}},target:'origin'};
const api=c.__AZ_GRID326;
assert.equal(api.spatial(map),true);
assert.deepEqual(Array.from(api.miniModel(sc),r=>r.id),['north','east','south'],'unrevealed secret must stay hidden');
assert.ok(api.miniModel(sc).every(r=>!r.open&&!r.mouth),'combat must keep physical mouths closed');
sc.secretClues=4;sc.cleared=true;sc.clearT=.2;
const opening=api.miniModel(sc);assert.equal(opening.length,4);assert.ok(opening.every(r=>r.mouth&&!r.open),'clear delay must not announce an enterable mouth');
sc.clearT=5;neighbors[0].visited=true;sc.__azMarkedRoom='east';
const routes=api.miniModel(sc),doors=api.doors(sc);
assert.equal(routes.length,4);assert.ok(routes.every(r=>r.open));
for(const r of routes){const d=doors.find(v=>v.id===r.id);assert.ok(d);assert.equal(r.dx,d.dx);assert.equal(r.dy,d.dy);assert.equal(r.mouth.x,d.x);assert.equal(r.mouth.y,d.y)}
assert.equal(routes.find(r=>r.id==='north').visited,true);assert.equal(routes.find(r=>r.id==='east').marked,true);
console.log('S3-25 minimap OK: secret lock, four cardinal mouths, clear delay, revisit and marker match physical doors');
