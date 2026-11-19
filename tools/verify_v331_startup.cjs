#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
const scripts=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);
assert.ok(scripts.length>=164,'game modules list incomplete');
assert.strictEqual(new Set(scripts).size,scripts.length,'game module duplicated');
for(const file of scripts){assert.ok(fs.existsSync(path.join(root,file)),'Missing: '+file);new vm.Script(read(file),{filename:file})}
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
for(const file of ['isaac_map_and_colony_picker_v323.js','isaac_room_backtrack_v325.js','isaac_grid_dungeon_v326.js',
 'native_cave_connections_v330.js','colony_picker_quality_v326.js','isaac_expedition_variety_v327.js','destructible_room_ecology_v328.js','entity_visual_integrity_v331.js'])
 assert.ok(scripts.includes('modules/'+file),'Required module unavailable: '+file);
assert.strictEqual(scripts.at(-1),'modules/entity_visual_integrity_v331.js','visual integrity guard must be final');
assert.ok(scripts.indexOf('modules/native_cave_connections_v330.js')<scripts.indexOf('modules/isaac_grid_dungeon_v326.js'),'cave art must load before grid');
assert.ok(html.includes('azRooms:this.__azRoomCache||{}'),'Visit-state snapshots missing');
assert.ok(html.includes('gridX:n.gridX,gridY:n.gridY'),'Spatial checkpoint fields missing');
assert.ok(html.includes('azRole:n.azRole'),'Room label checkpoints missing');
assert.ok(html.includes('r.rooms<=48'),'Multi-chamber checkpoint validation missing');
assert.ok(html.includes("window.AZ={version:'30.31-rectilinear-claude-integrity'"),'runtime AZ version is stale');
assert.ok(html.includes("AZ.version='30.31-rectilinear-claude-integrity'"),'wrong game version');
assert.ok(html.includes("B.roomProfile='rect-chamber-v331'"),'Seeded cave profile missing');
assert.ok(read('modules/destructible_room_ecology_v328.js').includes('seal_amber'),'Breakable room ecology missing');
const cave=read('modules/native_cave_connections_v330.js'), grid=read('modules/isaac_grid_dungeon_v326.js');
assert.ok(cave.includes('guard_head_gate')&&cave.includes('mycelium_membrane')&&cave.includes('root_corridor')&&cave.includes('resin_seal'),'five native ant-cave gate types missing');
assert.ok(grid.includes("if(Input.hit('KeyE'))for(const d of active)"),'deliberate E-key passage missing');
assert.ok(grid.includes('drawSprite(c,this,d,near,n)')&&grid.includes('drawLabel(c,this,d,near,n)'),'natural cave art not actually wired to the runtime');
for(const variant of ['earth_tunnel','root_corridor','resin_seal','mycelium_membrane','guard_head_gate']){
 const buf=fs.readFileSync(path.join(root,'assets/caves/gates',variant+'.png'));
 assert.ok(buf.length>1000&&buf.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')),'missing RGBA PNG: '+variant);
 assert.equal(buf.readUInt32BE(16),80,'gate width mismatch');assert.equal(buf.readUInt32BE(20),70,'gate height mismatch');
 assert.equal(buf[25],6,'gate image must be RGBA');
}
const visual=read('modules/entity_visual_integrity_v331.js');
assert.ok(visual.includes("kind:'white-box'")&&visual.includes("kind:'invisible'"),'visual failure detection missing');
assert.ok(visual.includes('drawFallback(ctx,this,isPlayer)'),'ant fallback missing');
assert.ok(visual.includes('dataset.azVisualIntegrity=VERSION'),'browser-visible visual diagnostics missing');
assert.ok(visual.includes('runRosterAudit')&&visual.includes('dataset.azRosterResult'),'full roster visual audit missing');
assert.ok(!read('modules/expedition_species.js').includes('f:[],draw:true'),'EX1 fallback still reserves draw as a boolean');
assert.ok(read('modules/claude_super_elites_v77.js').includes("F[e.D.family]&&e.type===id(e.D.family)"),'legacy super-elite renderer is not family-scoped');
assert.ok(read('modules/frame_fault_budget_v277.js').includes("RELEASE='30.31'"),'browser build identity is stale');
assert.ok(read('tools/run_local.cjs').includes("version:'30.31'"),'Node server build identity is stale');
const art=path.join(root,'assets');assert.ok(fs.statSync(art).isDirectory(),'Original game art missing');
for(const file of ['assets/hive/colony_cutaway_candidate_v70.png','assets/player/atlases'])
 assert.ok(fs.existsSync(path.join(root,file)),'Original art missing: '+file);
console.log(`ANT//ZERO v30.31: startup structure PASS (${scripts.length} runtime modules).`);
