#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),load=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=load('PLAY_ANT_ZERO_DIRECTIONAL.html');
const imports=[...html.matchAll(/<script src="(modules\/[^"]+\.js)"><\/script>/g)].map(x=>x[1]);
assert.equal(imports.length,176,'v30.41 must inherit all 172 v30.39 modules + 2');
assert.equal(new Set(imports).size,176,'duplicate module import');
assert.deepEqual(imports.slice(-7),['modules/dynamic_destructible_ecology_v338.js','modules/colony_ecology_layout_v339.js','modules/ecology_reaction_network_v339.js','modules/pixel_ecology_atlas_v340.js','modules/native_hurt_integrity_v340.js','modules/claude_source_ecology_v341.js','modules/authoritative_hurt_sprite_v341.js']);
for(const file of imports)new vm.Script(load(file),{filename:file});
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'html-core'});
assert.ok(html.includes("AZ.version='30.41-code-locked-biological-pixel-hurt'"));
const art=load('modules/pixel_ecology_atlas_v340.js'),hit=load('modules/native_hurt_integrity_v340.js');
for(const k of ['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden','resin_cache','acid_sac','spore_sac','silk_web',
 'thorn_root','barricade','crystal_vein','fungal_tower','honeycomb','bone_pile','alarm_node','seal_amber','seal_cyan','vault_core','fossil_plate','sap_pillar'])
 assert.ok(art.includes("'"+k+"'"),'missing source code art: '+k);
for(const word of ['maskLayer','globalCompositeOperation','sprite(kind,stage)','imageSmoothingEnabled=false','createImageData'])assert.ok(art.includes(word),'missing pixel production feature '+word);
assert.ok(hit.includes('neutral(e,fn)')&&hit.includes('function inspect')&&hit.includes('getImageData')&&hit.includes('putImageData'));
assert.ok(!/c\.fillRect\(.*\b(?:this\.x|e\.x)\b/.test(hit),'no white world rectangles');
assert.ok(fs.existsSync(path.join(root,'RUN_WINDOWS_V341.bat')));
for(const file of ['modules/claude_source_ecology_v341.js','modules/authoritative_hurt_sprite_v341.js'])assert.ok(imports.includes(file));
console.log('ANT//ZERO 30.41 STATIC PASS:',imports.length,'modules; existing art preserved; source-pixel ecology 24x3; shape-only hit gating.');
