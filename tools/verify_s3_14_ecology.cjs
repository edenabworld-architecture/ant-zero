#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../modules/underground_ecology_s3_14.js'),'utf8');
for(const file of ['fungal_cluster_32.png','root_cluster_32.png']){
 const png=fs.readFileSync(path.join(__dirname,'../assets/ecology_s3_15',file));
 assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a',`${file}: invalid PNG`);
 assert.equal(png.readUInt32BE(16),32,`${file}: source width changed`);
 assert.equal(png.readUInt32BE(20),32,`${file}: source height changed`);
 assert.equal(png[25],6,`${file}: transparent RGBA required`);
}
assert.ok(!src.includes('__AZ_ECO_ATELIER347'), 'rejected legacy source gallery used in underground decoration');
const room={B:{cx:320,cy:204,rx:278,ry:130,R:()=>1},
 inside:(x,y,m=0)=>x>42+m&&x<598-m&&y>74+m&&y<334-m,
 obstacles:[{x:112,y:130,r:12}],hazards:[{x:490,y:160,r:18}],props:[{x:180,y:292,r:10}],
 poly:[[42,74],[598,74],[598,334],[42,334]]};
const context={window:{},Save:{data:{opt:{reducedMotion:false}}},RunScene:function(){},genRoom:()=>room};
vm.runInNewContext(src,context);
const plan=context.window.__AZ_UNDERGROUND_ECOLOGY_S314.plan;
const wallPlan=context.window.__AZ_UNDERGROUND_ECOLOGY_S314.wallPlan;
let total=0,signature=new Set(),insects=0;
for(let seed=0;seed<500;seed++){
 const a=plan(room,'combat',seed),b=plan(room,'combat',seed);
 const wall=wallPlan(room,seed),wallAgain=wallPlan(room,seed);
 assert.equal(JSON.stringify(wall),JSON.stringify(wallAgain),'same seed changed wall ecology');
 assert.ok(wall.coverage>=.55&&wall.coverage<=.65,'wall coverage outside 55–65%: '+wall.coverage);
 assert.ok(wall.patches.every(o=>o.side==='top'||o.side==='bottom'?Math.abs(o.x-320)>=70:Math.abs(o.y-204)>=52),'wall art covered a doorway');
 assert.equal(JSON.stringify(a),JSON.stringify(b),'same seed changed decoration');
 assert.ok(a.length>=4&&a.length<=7,'integrated floor cluster density out of range: '+a.length);
 signature.add(a.map(o=>`${o.type}:${o.x}:${o.y}`).join('|'));total+=a.length;insects+=a.filter(o=>o.life).length;
 for(const [i,o] of a.entries()){
  assert.ok(room.inside(o.x,o.y,18),'cluster outside floor');
  assert.ok(Math.hypot(o.x-320,o.y-204)>=102,'combat center covered');
  assert.ok(a.slice(i+1).every(p=>Math.hypot(p.x-o.x,p.y-o.y)>=58),'clusters touched');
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
