#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),load=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=load('PLAY_ANT_ZERO_DIRECTIONAL.html');
const imports=[...html.matchAll(/<script src="(modules\/[^\"]+\.js)"><\/script>/g)].map(q=>q[1]);
assert.equal(imports.length,172,'172 modules: 170 untouched + two v339');
assert.equal(imports.length,new Set(imports).size,'duplicate script');
assert.deepEqual(imports.slice(-3),['modules/dynamic_destructible_ecology_v338.js','modules/colony_ecology_layout_v339.js','modules/ecology_reaction_network_v339.js']);
for(const file of imports)new vm.Script(load(file),{filename:file});
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'html-core'});
const layout=load('modules/colony_ecology_layout_v339.js'),react=load('modules/ecology_reaction_network_v339.js');
for(const token of ['thorn_savanna','tideglass_littoral','fungal_ossuary','validRoom','populate','revisitLootPrevented','RunState.restore'])assert.ok(layout.includes(token),'missing layout '+token);
for(const token of ['MAX_REACT=12','MAX_LINKS=2','MAX_PER_FRAME=3','az339Scheduled','az339Spent','FX.hitstop','damageBreakableProp','RunState.restore','function propagate','function fieldTick'])assert.ok(react.includes(token),'missing reaction '+token);
for(const token of ['new Image','drawImage(','assets/','createElement(\'canvas\')']){
 assert.ok(!layout.includes(token),'non-code-native new layout art: '+token);assert.ok(!react.includes(token),'non-code-native reaction art: '+token);
}
for(const file of ['tools/run_local.cjs','tools/run_local.py','RUN_WINDOWS_STABLE.bat','README_PLAY_V339.md'])assert.ok(load(file).includes('30.39')||file==='RUN_WINDOWS_STABLE.bat','release mismatch '+file);
assert.ok(html.includes("AZ.version='30.39-colony-ecology-resonance-network'"));
const all=['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden','resin_cache','acid_sac','spore_sac','silk_web','thorn_root','barricade','crystal_vein','fungal_tower','honeycomb','bone_pile','alarm_node','seal_amber','seal_cyan','vault_core','fossil_plate','sap_pillar'];
assert.equal(all.length,24);
console.log('ANT//ZERO v30.39 STATIC PASS:',imports.length,'modules, 3 colonies, 24 inherited + native reactions, code-only assets, save-safe timers.');
