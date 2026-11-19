#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
const scripts=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);
assert.ok(scripts.length>=150,'game modules list incomplete');
assert.strictEqual(new Set(scripts).size,scripts.length,'game module duplicated');
for(const file of scripts){assert.ok(fs.existsSync(path.join(root,file)),'Missing: '+file);new vm.Script(read(file),{filename:file})}
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
for(const file of ['isaac_map_and_colony_picker_v323.js','isaac_room_backtrack_v325.js',
 'isaac_grid_dungeon_v326.js','colony_picker_quality_v326.js','isaac_expedition_variety_v327.js','destructible_room_ecology_v328.js'])
 assert.ok(scripts.includes('modules/'+file),'Map/colony module unavailable: '+file);
assert.ok(html.includes('azRooms:this.__azRoomCache||{}'),'Visit-state snapshots missing');
assert.ok(html.includes('gridX:n.gridX,gridY:n.gridY'),'Spatial checkpoint fields missing');
assert.ok(html.includes('azRole:n.azRole'),'Room label checkpoints missing');
assert.ok(html.includes('r.rooms<=48'),'Multi-chamber checkpoint validation missing');
assert.ok(html.includes("AZ.version='30.28-destructible-chambers'"),'wrong game version');
assert.ok(html.includes('B.shapeName=types[B.shape]'),'Seeded cave profile missing');
assert.ok(read('modules/destructible_room_ecology_v328.js').includes('seal_amber'),'Breakable room ecology missing');
const art=path.join(root,'assets');assert.ok(fs.statSync(art).isDirectory(),'Original game art missing');
const mainAssets=['assets/hive/colony_cutaway_candidate_v70.png','assets/player/atlases'];
for(const file of mainAssets)assert.ok(fs.existsSync(path.join(root,file)),'Original art missing: '+file);
console.log(`ANT//ZERO v30.28: startup structure PASS (${scripts.length} runtime modules).`);
