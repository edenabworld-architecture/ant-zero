#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'PLAY_ANT_ZERO_DIRECTIONAL.html'), 'utf8');
const missing = [], invalid = [];
for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  const src = match[1].match(/\bsrc=["']([^"']+)["']/i)?.[1];
  if (src) {
    const file = path.resolve(root, src.split('?')[0]);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) missing.push(src);
  } else {
    try { new vm.Script(match[2]); } catch (error) { invalid.push('HTML script: ' + error.message); }
  }
}
for (const name of fs.readdirSync(path.join(root, 'modules')).filter(x => x.endsWith('.js'))) {
  try { new vm.Script(fs.readFileSync(path.join(root, 'modules', name), 'utf8')); }
  catch (error) { invalid.push(name + ': ' + error.message); }
}
const png = Buffer.from([137,80,78,71,13,10,26,10]);
for (const theme of ['soil','sand','mud','gravel','rock','mixed']) {
  const rel = `assets/az_random_ground_r02/${theme}_ground.png`;
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) missing.push(rel);
  else if (!fs.readFileSync(file).subarray(0,8).equals(png)) invalid.push(rel + ': invalid PNG');
}
for (const dir of ['az_wall_r04_depth','az_wall_r04_side_faces','az_wall_r04_strata']) {
  if (!fs.existsSync(path.join(root, 'assets', dir))) missing.push('assets/' + dir);
}
const queenRel='assets/hive_shared/queen_brood_pf80.png';
const queenFile=path.join(root,queenRel),queenManifest=path.join(root,'assets/hive_shared/queen_brood_pf80.manifest.json');
if(!fs.existsSync(queenFile))missing.push(queenRel);
if(!fs.existsSync(queenManifest))missing.push('assets/hive_shared/queen_brood_pf80.manifest.json');
if(fs.existsSync(queenFile)&&fs.existsSync(queenManifest)){
  try{const raw=fs.readFileSync(queenFile),m=JSON.parse(fs.readFileSync(queenManifest,'utf8'));
    if(!raw.subarray(0,8).equals(png)||raw.readUInt32BE(16)!==80||raw.readUInt32BE(20)!==64)invalid.push(queenRel+': invalid dimensions/PNG');
    if(m.outputSha256!==crypto.createHash('sha256').update(raw).digest('hex').toUpperCase())invalid.push(queenRel+': manifest hash mismatch');
  }catch(error){invalid.push(queenRel+': '+error.message)}
}
if (missing.length || invalid.length) {
  console.error('ANT//ZERO package failed preflight.');
  for (const item of missing) console.error('MISSING', item);
  for (const item of invalid) console.error('INVALID', item);
  process.exit(1);
}
require('./verify_s3_art_contract.cjs');
require('./verify_s1_01_species.cjs');
require('./verify_s1_02_03_hierarchy.cjs');
require('./verify_s1_04_visual.cjs');
require('./verify_s1_06_royal_attacks.cjs');
require('./verify_s3_20_actor_visibility.cjs');
require('./verify_s3_25_minimap.cjs');
require('./verify_s3_25_map_style.cjs');
require('./verify_s3_25_gate_art.cjs');
require('./build_s3_26_asset_ownership.cjs');
require('./verify_s3_26_asset_ownership.cjs');
require('./verify_s3_27_performance_contract.cjs');
const pixelGate=require('./check_pixel_art.cjs').approved();
if(pixelGate.errors.length)throw Error('Approved pixel art failed: '+pixelGate.errors.join('; '));
console.log('Pixel art gate OK: '+pixelGate.frames.length+' approved frames');
for(const type of ['fungus','roots','moss','mineral','water','soil']){
 const file=path.join(root,'assets/ecology_s3_15/native16',type+'.png');
 if(!fs.existsSync(file))throw Error('Missing ecology sprite: '+file);
 const audit=require('./check_pixel_art.cjs').checkImage(file,require('./check_pixel_art.cjs').PROFILES.ecology);
 if(audit.errors.length)throw Error(type+' ecology pixel gate: '+audit.errors.join('; '));
}
console.log('Ecology native pixel gate OK: 6 materials');
require('./verify_s3_terrain_flow.cjs');
require('./verify_s3_room_routes.cjs');
require('./verify_v331_rect_rooms.cjs');
require('./verify_s3_14_ecology.cjs');
require('./verify_s3_15_edge_pockets.cjs');
console.log('ANT//ZERO package preflight OK');
