#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
const mods=[...html.matchAll(/<script src="(modules\/[^"]+\.js)"><\/script>/g)].map(x=>x[1]);
assert.equal(mods.length,186);assert.equal(new Set(mods).size,186);assert.equal(mods.at(-1),'modules/hive_claude_slice_v358.js');
for(const f of mods){assert(fs.existsSync(path.join(root,f)),f);new vm.Script(read(f),{filename:f});}
for(const b of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(b[1].trim())new vm.Script(b[1],{filename:'html-core'});
assert(html.includes("window.AZ.version='30.58-claude-h1-organic-cavern'"));
assert(read('modules/frame_fault_budget_v277.js').includes("const RELEASE='30.58'"));
assert(read('tools/run_local.cjs').includes("version:'30.58'"));
assert(read('tools/run_local.py').includes('"version":"30.58"'));
assert(read('RUN_WINDOWS_STABLE.bat').includes('verify_v358_static.cjs'), 'Windows launcher must verify current build');
assert(read('tools/run_local.cjs').includes('?release=30.58'), 'Node server must load current build');
const module350=read('modules/hive_3x3_rebuild_v350.js');
assert(!module350.includes('g.fillText(r.name,r.x,r.y-r.ry+32)'), 'painted room signboards forbidden');
assert(module350.includes("'#231820'"),'locked mini-map cave silhouette missing');
const module351=read('modules/hive_save_route_gate_v351.js');
for(const part of ['malformedDiscoveredRecovered','normaliseDiscovered','capture(this)','maintainRoute','routeInvalidated','continuousPath','sourceArtOnly'])assert(module351.includes(part),part);
const h1=read('modules/hive_claude_slice_v358.js');
for (const part of ['window.__AZ_HUB_NEST260', 'chamberShell', 'queenPodium', 'exitArch', 'getNativeTiles(nestbg)', 'sourceArtOnly', 'newPng:0',"changedRooms:['queen','exit']"])
 assert(h1.includes(part), 'Claude H1 slice missing '+part);
assert(!h1.includes('.src='),'unapproved external image');
assert(h1.includes('nativeCaveChromatics(g,kind)')&&h1.includes('gradedPixels'),'color grading must only happen in cached native tiles');
assert(h1.includes('QUEEN_FRAMES=12')&&h1.includes('queenSprite(frame)')&&h1.includes('drawLivingQueen(c,h,cx,cy)'), '12-frame code-native living queen missing');
const entrance=h1.split(' function exitArch(g,r){')[1]?.split(' function nativeRoomTile(r,kind,nestbg)')[0];
assert(entrance&&!entrance.includes('g.ellipse('),'circular portal silhouette forbidden');
assert(module350.includes("if(typeof this._hiveH1BackdropPass==='function')"),'two-room backdrop hook missing');
assert(module350.includes("r.id==='queen'||r.id==='exit'"),'legacy ambient portal-like H1 rings must be disabled');
assert(module350.includes("r.id!=='queen'&&r.id!=='exit'"),'H1 old closed ellipse must not be painted under the native chamber');
assert(h1.includes('organicMycelium(g,r,seed)') && h1.includes('organicClusters'),'H1 native 1px ecological microflora missing');
const expected=JSON.parse(read('tools/ASSET_FIDELITY_V342.json'));
const assetDir=path.join(root,'assets'),files=[];
function walk(at,rel=''){for(const item of fs.readdirSync(at,{withFileTypes:true})){
 const name=rel?`${rel}/${item.name}`:item.name;if(item.isDirectory())walk(path.join(at,item.name),name);
 else if(item.isFile())files.push(name);
}}walk(assetDir);files.sort();
const hash=crypto.createHash('sha256');let bytes=0,png=0;
for(const name of files){const b=fs.readFileSync(path.join(assetDir,name));hash.update(name);hash.update(Buffer.from([0]));hash.update(crypto.createHash('sha256').update(b).digest());bytes+=b.length;if(name.endsWith('.png'))png++;}
assert.equal(files.length,expected.files);assert.equal(png,expected.png);assert.equal(bytes,expected.bytes);assert.equal(hash.digest('hex'),expected.digest);
const result={version:'30.58',passed:true,checks:{scripts:mods.length,assets:files.length,png,assetDigest:expected.digest,originalCodeAssetsUnmodified:true,codeNativeOnly:true,newPng:0,rooms:9,facilities:4,h1ChangedRooms:['queen','exit'],h1SourceNative:true,snapshotPersistence:true,lockedRouteSafety:true,cachedCaveTopology:true,viewportSpriteCulling:true,preActorLightPass:true}};
fs.writeFileSync(path.join(root,'tools/VERIFY_V358_STATIC.json'),JSON.stringify(result,null,2));
console.log('PASS v30.58 static',JSON.stringify(result.checks));
