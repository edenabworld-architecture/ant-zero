#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../modules/edge_ecology_s3_15_01.js'),'utf8');
const room={B:{cx:320,cy:200,rx:278,ry:130,R:()=>1},inside:(x,y,m=0)=>x>42+m&&x<598-m&&y>70+m&&y<330-m,
 obstacles:[{x:118,y:140,r:12}],hazards:[{x:500,y:155,r:15}],props:[{x:470,y:265,r:12}],poly:[[42,70],[598,70],[598,330],[42,330]]};
const context={window:{},genRoom:()=>room,drawMushroom:()=>{}};vm.runInNewContext(src,context);
const plan=context.window.__AZ_EDGE_ECOLOGY_S31501.plan;let total=0,nonempty=0;
for(let seed=0;seed<500;seed++){
 const a=plan(room,'combat',seed),b=plan(room,'combat',seed);
 assert.equal(JSON.stringify(a),JSON.stringify(b),'same seed moved a pocket');
 assert.ok(a.length<=3,'too many pockets');if(a.length)nonempty++;total+=a.length;
 for(const [i,o] of a.entries()){
  assert.ok(room.inside(o.x,o.y,17),'pocket left walkable floor');
  assert.ok(Math.hypot(o.x-320,o.y-200)>=100,'pocket entered central combat area');
  assert.ok(!(Math.abs(o.x-320)<76&&Math.abs(o.y-200)>130*.55),'pocket covered a vertical doorway');
  assert.ok(!(Math.abs(o.y-200)<55&&Math.abs(o.x-320)>278*.58),'pocket covered a horizontal doorway');
  assert.ok(a.slice(i+1).every(p=>Math.hypot(p.x-o.x,p.y-o.y)>=100),'pockets merged');
  for(const [list,gap] of [[room.obstacles,24],[room.hazards,26],[room.props,24]])assert.ok(list.every(p=>Math.hypot(p.x-o.x,p.y-o.y)>=p.r+gap),'pocket covered gameplay object');
 }
}
assert.equal(plan(room,'hub',202).length,0,'hub art changed');
assert.ok(nonempty>450&&total<1500,'edge pocket density unexpected');
console.log(`S3-15-01 edge pockets OK: 500 seeds, ${total} pockets, ${nonempty} rooms decorated`);
