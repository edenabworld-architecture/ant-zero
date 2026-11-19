#!/usr/bin/env node
'use strict';
/* B3.2 contract: static assertions only; actual renders and user approval are separate. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const code=read('modules/hive_native_parity_v361.js');
const manifest=JSON.parse(read('production/gates/source_fingerprints.json'));
const approvals=JSON.parse(read('production/gates/approvals.json'));
const expected=manifest.sha256['modules/hive_native_parity_v361.js'];
const actual=crypto.createHash('sha256').update(code).digest('hex');
assert.equal(actual,expected,'B3.1 source lock mismatch');
const m=code.match(/const B3_ROOM_INTERIORS=Object\.freeze\((\{[^\n]*\})\);/);
assert(m,'declarative B3 room layout absent from active native renderer');
const layouts=JSON.parse(m[1]);
const rooms=['depot','research','brood','nursery','archive','waste','expedition'];
assert.deepEqual(Object.keys(layouts),rooms,'B3 layout needs exactly seven rooms');
let totalProps=0,segments=0;
for(const id of rooms){
 const plan=layouts[id];
 assert(plan&&plan.p&&plan.r&&plan.l,id+':missing plan');
 assert(plan.p.length>=9&&plan.p.length<=12,id+':fixture density');
 assert(plan.p.filter(([,x,y,size])=>size>=49).length>=2,id+':missing dominant native biology silhouettes');
 for(const [kind,x,y,size] of plan.p){
  assert(typeof kind==='string'&&kind.length>0,id+':missing source sprite');
  assert(x>100&&x<540&&y>70&&y<285,id+':prop outside safe wall');
  assert(!(x>=250&&x<=390&&y>=130&&y<=233),id+':centre route obstructed');
  assert(size>=16&&size<=60,id+':unexpected sprite size');
  totalProps++;
 }
 for(const nodes of plan.r){
  assert(nodes.length>=2&&nodes.length<=3,id+':long root chain');
  for(let i=1;i<nodes.length;i++){
   const segment=Math.hypot(nodes[i][0]-nodes[i-1][0],nodes[i][1]-nodes[i-1][1]);
   assert(segment<=47,id+':stretched root line');
   segments++;
  }
 }
 assert(plan.l.length<=2,id+':over-lighting risk');
}
assert.equal(totalProps,72);
assert.equal(approvals.stages.B2.status,'APPROVED','B2 permission not present');
assert.equal(approvals.stages.B3.status,'PENDING','never approve B3 automatically');
assert(code.includes("if(id==='queen'||id==='exit')"),'approved B1/B2 renderer must retain source branch');
assert(code.includes("root(g,0,[[224,83],[252,112],[266,172],[262,247]],9)"),'original exit scene lost');
assert(code.includes("root(g,0,[[118,118],[140,77],[183,68],[221,80]],8)"),'original queen scene lost');
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
assert(html.includes('modules/hive_native_parity_v361.js'),'active renderer missing from game entrypoint');
console.log(JSON.stringify({status:'PASS_STATIC_ONLY_B3_2',rooms:rooms.length,sourceSprites:totalProps,shortRootSegments:segments,queenExitPreserved:true,b3UserApproval:'PENDING',warning:'Browser screenshots, movement, FPS, save and user visual review NOT tested here'},null,2));
