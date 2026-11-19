#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),load=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=load('PLAY_ANT_ZERO_DIRECTIONAL.html');
const imports=[...html.matchAll(/<script src="(modules\/[^\"]+\.js)"><\/script>/g)].map(m=>m[1]);
assert.equal(imports.length,179,'179 total original+enhancement JavaScript modules');
assert.equal(new Set(imports).size,179,'duplicate script module');
assert.deepEqual(imports.slice(-5),[
 'modules/claude_source_ecology_v341.js','modules/authoritative_hurt_sprite_v341.js',
 'modules/native_cave_route_integrity_v342.js','modules/player_anatomy_rehabilitation_v343.js',
 'modules/expedition_quick_command_v344.js']);
for(const src of imports){assert.ok(fs.existsSync(path.join(root,src)),src);new vm.Script(load(src),{filename:src});}
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'html-core'});
assert.ok(html.includes("window.AZ.version='30.44-expedition-quick-command'"));
const js=load('modules/expedition_quick_command_v344.js');
for(const s of ['function recommend()','function transaction(','function dispatch(','function commitStart(','function resume()',
  'function openRecommended()','function openPreparation()','function openHome()','Save.validRun','stats.rollbacks++',
  'S.run=null','PICKER.open()','BOARD.openBoard()','openExpeditionBoard=openHome'])assert.ok(js.includes(s),'missing sortie feature '+s);
const expected=JSON.parse(load('tools/ASSET_FIDELITY_V342.json'));
let files=[],size=0,png=0;const walk=(d,rel='')=>{for(const ent of fs.readdirSync(d,{withFileTypes:true})){
 const sub=rel?rel+'/'+ent.name:ent.name;if(ent.isDirectory())walk(path.join(d,ent.name),sub);
 else if(ent.isFile())files.push(sub);}};
walk(path.join(root,'assets'));files.sort();
const hash=crypto.createHash('sha256');for(const f of files){const b=fs.readFileSync(path.join(root,'assets',f));
 hash.update(f);hash.update(Buffer.from([0]));hash.update(crypto.createHash('sha256').update(b).digest());size+=b.length;if(f.toLowerCase().endsWith('.png'))png++;}
assert.equal(files.length,expected.files,'original source files altered');
assert.equal(size,expected.bytes,'original art bytes altered');
assert.equal(png,expected.png,'original PNG number altered');
assert.equal(hash.digest('hex'),expected.digest,'original pixel art byte hash altered');
const report={version:'30.44',passed:true,checks:{modules:imports.length,png,assetFiles:files.length,assetBytes:size,originDigest:expected.digest,
  noNewGeneratedArt:true},message:'Original artwork 100% byte-identical. Game source modules parse.'};
fs.writeFileSync(path.join(root,'tools/VERIFY_V344_STATIC.json'),JSON.stringify(report,null,2));
console.log('PASS v30.44 static',JSON.stringify(report.checks));
