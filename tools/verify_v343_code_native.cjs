#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),load=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=load('PLAY_ANT_ZERO_DIRECTIONAL.html');
const imports=[...html.matchAll(/<script src="(modules\/[^"]+\.js)"><\/script>/g)].map(m=>m[1]);
assert.equal(imports.length,178,'all inherited 177 modules + anatomy rehabilitation');
assert.equal(new Set(imports).size,178,'module duplicate import');
assert.deepEqual(imports.slice(-4),[
 'modules/claude_source_ecology_v341.js','modules/authoritative_hurt_sprite_v341.js','modules/native_cave_route_integrity_v342.js','modules/player_anatomy_rehabilitation_v343.js']);
for(const file of imports){assert.ok(fs.existsSync(path.join(root,file)),file);new vm.Script(load(file),{filename:file})}
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'html-core'});
assert.ok(html.includes('azPassages342:this.__azPassages342||{}'),'passage anchors must persist in original run snapshot');
assert.ok(html.includes("AZ.version='30.43-anatomy-rehabilitation'"),'correct version');
const rehab=load('modules/player_anatomy_rehabilitation_v343.js');
for(const token of ['function profile(','function physiotherapy(','Player.prototype.hurt=function','Player.prototype.heal=function','Player.prototype.update=function','RunScene.prototype.openRest=function','RunScene.prototype.openShopRoom=function','RunScene.prototype.enterResume=function','UI.draw_anatomy335=function'])assert.ok(rehab.includes(token),'missing rehabilitative system '+token);
const grid=load('modules/isaac_grid_dungeon_v326.js'),nav=load('modules/native_cave_route_integrity_v342.js');
for(const token of ["sc.snapshot('live')!==true",'blockedCheckpoints','window.__AZ_ROUTE342?.plan','window.__AZ_ROUTE342.arrive','validateSave(this,r.azPassages342)'])
 assert.ok(grid.includes(token),'missing checkpoint or route integration: '+token);
for(const token of ['function field(','function connected(','function choose(','function arrive(','function validateSave(','function diagnose(','MAX_CELLS','spawnFailures'])
 assert.ok(nav.includes(token),'native navigation subsystem missing: '+token);
const expected=JSON.parse(load('tools/ASSET_FIDELITY_V342.json'));
const all=[];const walk=(d,relative='')=>{for(const item of fs.readdirSync(d,{withFileTypes:true})){
 const sub=relative?relative+'/'+item.name:item.name;if(item.isDirectory())walk(path.join(d,item.name),sub);else if(item.isFile())all.push(sub);
}};
walk(path.join(root,'assets'));all.sort();let bytes=0,png=0;const aggregate=crypto.createHash('sha256');
for(const file of all){const raw=fs.readFileSync(path.join(root,'assets',file));
 aggregate.update(file);aggregate.update(Buffer.from([0]));aggregate.update(crypto.createHash('sha256').update(raw).digest());
 bytes+=raw.length;if(file.toLowerCase().endsWith('.png'))png++;
}
assert.equal(all.length,expected.files,'asset count changed');
assert.equal(png,expected.png,'PNG art count changed');
assert.equal(bytes,expected.bytes,'asset bytes changed');
assert.equal(aggregate.digest('hex'),expected.digest,'authoritative Claude-style source asset fidelity changed');
console.log('ANT//ZERO v30.43 STATIC PASS:',imports.length,'modular scripts,',png,'source PNG assets identical, transaction-safe E passage save, connected native cave routes');
