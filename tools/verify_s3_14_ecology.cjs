#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../modules/underground_ecology_s3_14.js'),'utf8');
const room={B:{cx:320,cy:204,rx:278,ry:130,R:()=>1},
 inside:(x,y,m=0)=>x>42+m&&x<598-m&&y>74+m&&y<334-m,
 obstacles:[{x:112,y:130,r:12}],hazards:[{x:490,y:160,r:18}],props:[{x:180,y:292,r:10}]};
const context={window:{},Save:{data:{opt:{reducedMotion:false}}},RunScene:function(){},genRoom:()=>room};
vm.runInNewContext(src,context);
const plan=context.window.__AZ_UNDERGROUND_ECOLOGY_S314.plan;
let total=0,signature=new Set(),insects=0;
for(let seed=0;seed<500;seed++){
 const a=plan(room,'combat',seed),b=plan(room,'combat',seed);
 assert.equal(JSON.stringify(a),JSON.stringify(b),'same seed changed decoration');
 assert.ok(a.length>=2&&a.length<=4,'cluster density out of range');
 signature.add(a.map(o=>`${o.type}:${o.x}:${o.y}`).join('|'));total+=a.length;insects+=a.filter(o=>o.life).length;
 for(const [i,o] of a.entries()){
  assert.ok(room.inside(o.x,o.y,18),'cluster outside floor');
  assert.ok(Math.hypot(o.x-320,o.y-204)>=102,'combat center covered');
  assert.ok(a.slice(i+1).every(p=>Math.hypot(p.x-o.x,p.y-o.y)>=80),'clusters touched');
  assert.ok(room.obstacles.every(p=>Math.hypot(p.x-o.x,p.y-o.y)>=p.r+27),'obstacle covered');
  assert.ok(room.hazards.every(p=>Math.hypot(p.x-o.x,p.y-o.y)>=p.r+23),'hazard covered');
  assert.ok(room.props.every(p=>Math.hypot(p.x-o.x,p.y-o.y)>=p.r+22),'breakable covered');
 }
}
assert.ok(signature.size>450&&insects<total,'insufficient seed variation or all clusters animate');
assert.equal(plan(room,'hub',42).length,0,'hive room changed');
const wide=fs.readFileSync(path.join(__dirname,'../modules/roaming_world.js'),'utf8');
assert.ok(wide.includes('undergroundEcology:world.undergroundEcology')&&wide.includes('ecology:(source.undergroundEcology||[])'),'room decoration lost in wide expedition');
console.log(`S3-14 ecology OK: 500 seeds, ${signature.size} layouts, ${total} clusters, ${insects} rare creature anchors`);
