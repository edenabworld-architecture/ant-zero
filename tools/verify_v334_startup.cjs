#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
const src=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(x=>x[1]);
assert.ok(src.length>=166,'missing runtime modules');
assert.equal(new Set(src).size,src.length,'duplicate runtime modules');
for(const file of src){assert.ok(fs.existsSync(path.join(ROOT,file)),file);new vm.Script(read(file),{filename:file})}
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1]);
const a='modules/native_ecology_art_v334.js',h='modules/hit_render_guard_v334.js',base='modules/destructible_room_ecology_v328.js',integ='modules/entity_visual_integrity_v331.js';
for(const f of [a,h,base,integ,'modules/isaac_grid_dungeon_v326.js','modules/native_cave_connections_v330.js'])assert.ok(src.includes(f),'missing '+f);
assert.ok(src.indexOf(base)<src.indexOf(a)&&src.indexOf(a)<src.indexOf(integ),'ecology layering invalid');
assert.ok(src.indexOf(integ)<src.indexOf(h)&&src.at(-1)===h,'actor guard must be last');
for(const old of ['modules/native_breakable_art_v333.js','modules/hit_isolation_native_v333.js','modules/native_breakable_art_v332.js'])assert.ok(!src.includes(old),'obsolete renderer still active '+old);
assert.ok(html.includes("AZ.version='30.34-native-hurt-ecology-rebuild'"));
assert.ok(html.includes('azRooms:this.__azRoomCache||{}'),'room return snapshots missing');
assert.ok(html.includes('r.rooms<=48'),'room graph validation missing');
assert.ok(read(h).includes('originalHurtPoses')&&!read(h).includes("this.state='chase'"),'actual hurt pose must be preserved');
assert.ok(read(h).includes("'opaque-card'")&&read(h).includes("'white-card'"),'white / colored matte detection missing');
assert.ok(read(h).includes("g.fillStyle='#ffd1a1'"),'original white flash still present');
assert.ok(read(a).includes('assets/ecology_v334/'),'new art not wired to game');
assert.ok(read('tools/run_local.cjs').includes("version:'30.34'"));
assert.ok(read('tools/run_local.py').includes('release=30.34'));
assert.ok(read('modules/frame_fault_budget_v277.js').includes("RELEASE='30.34'"));
assert.ok(read('tools/build_native_ecology_v334.py').includes("def make(kind):"));
assert.ok(!read('tools/build_native_ecology_v334.py').includes('ecology_v332'),'previous low-quality silhouette dependency');
for(const f of ['assets/hive/colony_cutaway_candidate_v70.png','assets/player/atlases/player.png','assets/ant_art_v90/leaf_drone/idle.png'])assert.ok(fs.statSync(path.join(ROOT,f)).size>1000,f);
console.log(`ANT//ZERO 30.34 STARTUP PASS: ${src.length} modules, immutable existing visuals, actual-pose render isolation, independent ecology.`);
