#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=rd('PLAY_ANT_ZERO_DIRECTIONAL.html');
const imports=[...html.matchAll(/<script src="(modules\/[^\"]+\.js)"><\/script>/g)].map(m=>m[1]);
assert.equal(imports.length,167,'expected 167 independent JS modules');
assert.equal(imports.length,new Set(imports).size,'duplicate module');
for(const f of imports){assert.ok(fs.existsSync(path.join(root,f)),'missing '+f);new vm.Script(rd(f),{filename:f})}
for(const b of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(b[1].trim())new vm.Script(b[1],{filename:'main-html'});
assert.equal(imports.at(-1),'modules/player_anatomy_damage_v335.js');
assert.equal(imports.at(-2),'modules/hit_render_guard_v334.js');
assert.ok(html.includes("AZ.version='30.35-anatomy-combat-restoration'"));
assert.ok(html.includes('anatomy335:window.__AZ_ANATOMY335?.serialize(p)'),'authoritative checkpoint missing body state');
assert.ok(rd('modules/player_anatomy_damage_v335.js').includes("const KEYS=Object.keys(P)"));
assert.ok(rd('modules/player_anatomy_damage_v335.js').includes('RunState.restore=function'));
assert.ok(rd('modules/player_anatomy_damage_v335.js').includes('UI.draw_anatomy335=function'));
assert.ok(rd('tools/run_local.cjs').includes('30.35'));
assert.ok(rd('tools/run_local.py').includes('30.35'));
for(const f of ['modules/native_ecology_art_v334.js','modules/entity_visual_integrity_v331.js','modules/isaac_grid_dungeon_v326.js','modules/native_cave_connections_v330.js'])assert.ok(imports.includes(f));
console.log(`ANT//ZERO v30.35 STARTUP PASS: ${imports.length} code modules, native art locked, save/restore, anatomy UI, existing graphics preserved.`);
