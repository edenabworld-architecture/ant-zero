#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const grid=fs.readFileSync(path.join(root,'modules/isaac_grid_dungeon_v326.js'),'utf8');
const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
assert.ok(grid.includes('function caveGlyph'),'map nodes must use stepped cave silhouettes');
assert.ok(grid.includes("g.strokeStyle='#3d2d28';g.lineWidth=9"),'map passages need a dark soil wall core');
assert.ok(grid.includes("g.strokeStyle='#09070b';g.lineWidth=15"),'map passages need a readable outer wall');
assert.ok(grid.includes("g.fillStyle='#0f0b11';g.fillRect(0,0,1280,720)"),'map backdrop must use the game soil-black');
assert.ok(grid.includes("bd:'#b08b5e'"),'map frame must use the warm soil-gold accent');
assert.ok(!grid.includes("rgba(2,7,12,.95)"),'old generic blue-black map wash must be removed');
assert.ok(html.includes('panel(g,1152,14,114,104,teal)'),'active minimap must use the expedition pixel panel');
assert.ok(html.includes('text(g,\'N\',mx,my-28'),'active minimap must expose cardinal orientation');
assert.ok(html.includes('grid.miniModel(sc)'),'active minimap must consume the physical door model');
console.log('S3-25 map style contract OK: soil palette, stepped cave glyphs, thick tunnel walls, cardinal minimap, shared door state');
