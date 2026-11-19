#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),exists=f=>fs.existsSync(path.join(root,f));
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html'),moduleFile='modules/biological_arsenal_morphology_v337.js',bio=read(moduleFile);
const imports=[...html.matchAll(/<script src="(modules\/[^"]+\.js)"><\/script>/g)].map(x=>x[1]);
assert.equal(imports.length,169,'expected 169 runtime modules');assert.equal(imports.length,new Set(imports).size,'duplicate runtime module');
for(const file of imports){assert.ok(exists(file),'missing '+file);new vm.Script(read(file),{filename:file})}
for(const block of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))if(block[1].trim())new vm.Script(block[1],{filename:'main-html'});
assert.equal(imports.at(-1),moduleFile,'biological arsenal must be final wrapper');assert.ok(html.includes("AZ.version='30.37-biological-arsenal-morphology'"));
for(const token of ['탄성 큰턱','산성 분비낭','방패머리 충각','신경독 바늘턱'])assert.ok(html.includes(token)&&bio.includes(token),'missing biological identity '+token);
for(const old of ['강철 턱','가시 곤봉','신경 충격창'])assert.ok(!html.includes(old),'human weapon name remains: '+old);
for(const token of ['new Image','drawImage(','assets/'])assert.ok(!bio.includes(token),'arsenal art must remain code-native: '+token);
for(const token of ['counterProjectiles','reflected-venom','acid-glob','__AZ_ANATOMY335','__AZ_GROWTH_MORPH307','bioArsenal337','function audit('])assert.ok(bio.includes(token),'missing integration '+token);
assert.ok(read('tools/run_local.cjs').includes('30.37'));assert.ok(read('tools/run_local.py').includes('30.37'));
assert.ok(!exists('assets/ecology_v334'),'removed generated ecology must not return');
console.log(`ANT//ZERO v30.37 STATIC PASS: ${imports.length} modules; four code-native organs; growth, injury, counterplay and saves linked.`);
