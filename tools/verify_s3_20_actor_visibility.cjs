#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'modules/combat_entity_render_v84.js'),'utf8');
const hub=fs.readFileSync(path.join(root,'modules/hive_3x3_rebuild_v350.js'),'utf8');
const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
assert.ok(html.includes('src="modules/hive_3x3_rebuild_v350.js"'),'active hub must load the 3x3 renderer');
assert.match(hub,/actors\.sort\(\(a,b\)=>a===this\.player\?1:b===this\.player\?-1:a\.y-b\.y\)/,'active hub must prioritize the controlled ant');
function run(enabled){
 const order=[];
 const actor=(name,y)=>({name,x:100,y,draw(){order.push(name)}});
 const enemy=actor('enemy',115),companion=actor('companion',105),player=actor('player',100);
 const context={window:{__AZ_V84_ENTITY_COMPOSITOR:enabled},Spr:{shadow(){}},W:640,H:360,performance:{now:()=>0}};
 const renderer=vm.runInNewContext(source+'\nAZEntityRender84',context,{filename:'combat_entity_render_v84.js'});
 renderer.draw({}, {enemies:[enemy],comps:[companion]},player,[]);
 assert.deepEqual(order,['companion','enemy','player'],'the player must stay above lower-screen overlapping actors');
}
run(true);
run(false);
console.log('S3-20 actor visibility OK: active hub and both combat compositor modes keep the player on top');
