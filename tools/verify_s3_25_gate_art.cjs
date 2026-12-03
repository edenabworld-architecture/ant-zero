#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'modules/native_cave_connections_v330.js'),'utf8');
const gate=path.join(root,'assets/caves/gates/common_cave_gate.png');
const legacy=['earth_tunnel','root_corridor','resin_seal','mycelium_membrane','guard_head_gate'];
assert.ok(src.includes("const COMMON='common_cave_gate'"),'common gate source is not fixed');
assert.ok(src.includes('const choose=()=>COMMON'),'gate selection still varies by destination');
assert.ok(src.includes('const kind=COMMON,img=images[COMMON]'),'sprite renderer can no longer select legacy art');
assert.ok(src.includes('d.dx===1?0:d.dy===1?Math.PI/2:d.dx===-1?Math.PI:-Math.PI/2'),'common gate is not oriented by the physical cardinal door');
assert.ok(src.includes("for(const key of [COMMON]"),'common gate image is not the only preload');
assert.ok(fs.readFileSync(path.join(root,'tools/build_common_gate_art.cjs'),'utf8').includes("assets','az_wall_r04_depth"),'gate builder is not using the runtime R04 wall source');
assert.ok(fs.existsSync(gate),'common gate pixel source missing');
for(const name of legacy)assert.ok(!fs.existsSync(path.join(root,'assets/caves/gates',name+'.png')),'rejected legacy gate still exists: '+name);
const gateCheck=require('./check_pixel_art.cjs').checkImage(gate,require('./check_pixel_art.cjs').PROFILES.gate);
assert.equal(gateCheck.width,80);assert.equal(gateCheck.height,70);assert.equal(gateCheck.soft,0);assert.ok(gateCheck.colors.length>=24&&gateCheck.colors.length<=128);assert.ok(gateCheck.errors.length===0,gateCheck.errors.join('; '));
console.log(`S3-25 common gate art OK: one 80x70 B crater assembled from runtime R04 depth pixels (${gateCheck.colors.length} colors), hard alpha, five rejected variants removed`);
