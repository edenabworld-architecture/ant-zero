#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),exists=f=>fs.existsSync(path.join(root,f));
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
const imports=[...html.matchAll(/<script src="(modules\/[^"]+\.js)"><\/script>/g)].map(m=>m[1]);
assert.equal(imports.length,168,'expected 168 runtime modules');
assert.equal(imports.length,new Set(imports).size,'duplicate runtime module');
for(const file of imports){assert.ok(exists(file),'missing '+file);new vm.Script(read(file),{filename:file})}
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'main-html'});
assert.deepEqual(imports.slice(-3),['modules/player_anatomy_damage_v335.js','modules/code_ecology_art_v336.js','modules/damage_render_pipeline_v336.js']);
assert.ok(html.includes("AZ.version='30.36-code-native-damage-ecology'"),'release id not wired');
assert.ok(!html.includes('native_ecology_art_v334'),'generated ecology loader still active');
assert.ok(!exists('assets/ecology_v334'),'generated ecology image directory must be absent');
assert.ok(!exists('tools/build_native_ecology_v334.py'),'generated ecology builder must be absent');
const ecology=read('modules/code_ecology_art_v336.js'),damage=read('modules/damage_render_pipeline_v336.js');
for(const token of ['new Image','drawImage(','assets/ecology'])assert.ok(!ecology.includes(token),'ecology must remain code-native: '+token);
for(const kind of ['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden','resin_cache','acid_sac','spore_sac','silk_web','thorn_root','barricade','crystal_vein','fungal_tower','honeycomb','bone_pile','alarm_node','seal_amber','seal_cyan','vault_core','fossil_plate','sap_pillar'])assert.ok(ecology.includes("'"+kind+"'"),'missing ecology anatomy '+kind);
for(const token of ["e.state==='hurt'","e.state='chase'",'source-atop','function audit()','face of[0,Math.PI/2,Math.PI,Math.PI*1.5]'])assert.ok(damage.includes(token),'damage root fix missing: '+token);
assert.ok(read('tools/run_local.cjs').includes('30.36'));assert.ok(read('tools/run_local.py').includes('30.36'));
console.log(`ANT//ZERO v30.36 STATIC PASS: ${imports.length} modules; 24 code-native destructibles; generated PNG ecology removed; species-safe damage pipeline last.`);
