#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'modules/native_cave_connections_v330.js'),'utf8');
const gate=path.join(root,'assets/caves/gates/earth_tunnel.png');
assert.ok(src.includes("const COMMON='earth_tunnel'"),'common gate source is not fixed');
assert.ok(src.includes('const choose=()=>COMMON'),'gate selection still varies by destination');
assert.ok(src.includes('const kind=COMMON,img=images[COMMON]'),'sprite renderer can no longer select legacy art');
assert.ok(src.includes("for(const key of [COMMON]"),'legacy gate images are still preloaded');
assert.ok(fs.existsSync(gate),'common gate pixel source missing');
const gateCheck=require('./check_pixel_art.cjs').checkImage(gate,require('./check_pixel_art.cjs').PROFILES.gate);
assert.equal(gateCheck.width,80);assert.equal(gateCheck.height,70);assert.equal(gateCheck.soft,0);assert.ok(gateCheck.colors.length<=6);assert.ok(gateCheck.errors.length===0,gateCheck.errors.join('; '));
console.log('S3-25 common gate art OK: one 80x70 neutral soil opening, 6-color hard-alpha pixel source, legacy variants inactive');
