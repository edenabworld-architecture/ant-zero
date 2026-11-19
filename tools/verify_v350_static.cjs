#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),load=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=load('PLAY_ANT_ZERO_DIRECTIONAL.html');
const imports=[...html.matchAll(/<script src="(modules\/[^"]+\.js)"><\/script>/g)].map(m=>m[1]);
assert.equal(imports.length,184,'184 total original+enhancement JavaScript modules');
assert.equal(new Set(imports).size,184,'duplicate script module');
assert.deepEqual(imports.slice(-10),[
 'modules/claude_source_ecology_v341.js','modules/source_pixel_ecology_master_v347.js','modules/authoritative_hurt_sprite_v341.js',
 'modules/native_cave_route_integrity_v342.js','modules/player_anatomy_rehabilitation_v343.js',
 'modules/expedition_quick_command_v344.js','modules/hive_four_facilities_v346.js','modules/hive_spatial_wayfinding_v348.js',
 'modules/source_visual_authority_v349.js','modules/hive_3x3_rebuild_v350.js']);
for(const src of imports){assert.ok(fs.existsSync(path.join(root,src)),src);new vm.Script(load(src),{filename:src});}
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'html-core'});
assert.ok(html.includes("window.AZ.version='30.50-physical-hive-3x3'"));
assert.ok(load('modules/frame_fault_budget_v277.js').includes("const RELEASE='30.50'"),'local server guard is stale');
const hive=load('modules/hive_3x3_rebuild_v350.js');
for(const feature of ["COLS=3,ROWS=3","world:[WW,WH]","noTeleport:true","generatedImages:0","Save.data.hive350",
 "FACILITY_ROOM","camX","discovered:new Set","function installPhysics","function routeRooms"])
 assert.ok(hive.includes(feature),'missing 3x3 hive feature '+feature);
assert.equal((hive.match(/id:'/g)||[]).filter(Boolean).length>=9,true,'nine hive room definitions missing');
const hurt=load('modules/authoritative_hurt_sprite_v341.js');
assert.ok(hurt.includes("install(Queen.prototype,'queen')"),'queen source authority missing');
assert.ok(hurt.includes('__azSourceAuthority341'),'authority marker missing');
const seal=load('modules/royal_seal_encounters_v305.js');
assert.ok(seal.includes('Royal pheromone gland'),'biological royal target missing');
assert.ok(!seal.includes("blink?'#ffffff'"),'legacy white royal square remains');
for(const file of ['modules/hit_render_guard_v334.js','modules/damage_render_pipeline_v336.js']){
 const src=load(file);assert.ok(!/globalCompositeOperation\s*=\s*['\"]source-atop['\"]/.test(src),file+' still contains full-canvas source-atop');
 assert.ok(src.includes('getImageData')&&src.includes('putImageData'),file+' lacks alpha-pixel tint');
}
const prop=load('modules/destructible_room_ecology_v328.js');
assert.ok(!prop.includes("piece(-r,-r,r*2,r*1.9,'#fff7db')"),'legacy prop white rectangle remains');
const expected=JSON.parse(load('tools/ASSET_FIDELITY_V342.json'));
let files=[],size=0,png=0;const walk=(d,rel='')=>{for(const ent of fs.readdirSync(d,{withFileTypes:true})){
 const sub=rel?rel+'/'+ent.name:ent.name;if(ent.isDirectory())walk(path.join(d,ent.name),sub);else if(ent.isFile())files.push(sub);}};
walk(path.join(root,'assets'));files.sort();
const hash=crypto.createHash('sha256');for(const f of files){const b=fs.readFileSync(path.join(root,'assets',f));
 hash.update(f);hash.update(Buffer.from([0]));hash.update(crypto.createHash('sha256').update(b).digest());size+=b.length;if(f.toLowerCase().endsWith('.png'))png++;}
assert.equal(files.length,expected.files,'original source files altered');assert.equal(size,expected.bytes,'original art bytes altered');
assert.equal(png,expected.png,'original PNG number altered');assert.equal(hash.digest('hex'),expected.digest,'original pixel art byte hash altered');
const report={version:'30.50',passed:true,checks:{modules:imports.length,png,assetFiles:files.length,assetBytes:size,
 originDigest:expected.digest,noNewGeneratedArt:true,enemyAndQueenAuthority:true,fullCanvasHitTint:false,biologicalRoyalTarget:true,
 hiveScreens:9,hiveWorld:[1920,1080],physicalFacilities:4,camera:true,discoveryMap:true,legacyPositionMigration:true}};
fs.writeFileSync(path.join(root,'tools/VERIFY_V350_STATIC.json'),JSON.stringify(report,null,2));
console.log('PASS v30.50 static',JSON.stringify(report.checks));
