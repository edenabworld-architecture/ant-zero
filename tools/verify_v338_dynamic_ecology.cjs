#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),exists=f=>fs.existsSync(path.join(root,f));
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html'),moduleFile='modules/dynamic_destructible_ecology_v338.js',eco=read(moduleFile),damage=read('modules/damage_render_pipeline_v336.js');
const imports=[...html.matchAll(/<script src="(modules\/[^"]+\.js)"><\/script>/g)].map(x=>x[1]);
assert.equal(imports.length,170,'expected 170 runtime modules');assert.equal(imports.length,new Set(imports).size,'duplicate runtime module');
for(const file of imports){assert.ok(exists(file),'missing '+file);new vm.Script(read(file),{filename:file})}
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'main-html'});
assert.equal(imports.at(-1),moduleFile,'dynamic ecology must be final wrapper');assert.ok(html.includes("AZ.version='30.38-dynamic-ecology-render-certification'"));
for(const token of ['new Image','drawImage(','assets/'])assert.ok(!eco.includes(token),'dynamic ecology must remain code-native: '+token);
for(const token of ['mineral:new Set','fluid:new Set','fiber:new Set','fungal:new Set','brood:new Set','remains:new Set','gland:new Set','function deathArt','function livingDetail','hitAngle','breakAt','function audit('])assert.ok(eco.includes(token),'missing ecology completion '+token);
for(const kind of ['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden','resin_cache','acid_sac','spore_sac','silk_web','thorn_root','barricade','crystal_vein','fungal_tower','honeycomb','bone_pile','alarm_node','seal_amber','seal_cyan','vault_core','fossil_plate','sap_pillar'])assert.ok(eco.includes("'"+kind+"'"),'missing dynamic kind '+kind);
for(const mode of ["'healthy'","'flash'","'invul'","'hurt'","'poison'","'stun'"])assert.ok(damage.includes(mode),'expanded monster render audit missing '+mode);
assert.ok(!exists('assets/ecology_v334'),'removed generated ecology must not return');assert.ok(read('tools/run_local.cjs').includes('30.38'));assert.ok(read('tools/run_local.py').includes('30.38'));
console.log(`ANT//ZERO v30.38 STATIC PASS: ${imports.length} modules; 24 dynamic code-native structures; six-state monster render certification wired.`);
