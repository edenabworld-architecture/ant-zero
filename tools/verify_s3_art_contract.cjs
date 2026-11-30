'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),doc=JSON.parse(fs.readFileSync(path.join(root,'docs/S3_ART_CONTRACT.json'),'utf8'));
assert.equal(doc.world.width,640);assert.equal(doc.world.height,360);assert.equal(doc.display.scale,2);assert.equal(doc.display.filter,'nearest');
for(const [role,spec] of Object.entries(doc.assets)){const p=path.join(root,spec.path),b=fs.readFileSync(p);assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a',role+' PNG signature');assert.equal(b.readUInt32BE(16),spec.width,role+' width');assert.equal(b.readUInt32BE(20),spec.height,role+' height');assert.equal(crypto.createHash('sha256').update(b).digest('hex').toUpperCase(),spec.sha256,role+' hash')}
const manifest=JSON.parse(fs.readFileSync(path.join(root,'assets/hive_shared/queen_frail_priestess_pf80.manifest.json'),'utf8'));
assert.equal(manifest.outputSha256,doc.assets.queen.sha256);assert(manifest.opaqueRgbColors<=doc.roles.queen.maxOpaqueColors);
const hive=fs.readFileSync(path.join(root,'modules/hive_native_parity_v361.js'),'utf8'),ground=fs.readFileSync(path.join(root,'modules/az_random_ground_r02.js'),'utf8'),wall=fs.readFileSync(path.join(root,'modules/az_wall_r03r04_strata.js'),'utf8');
assert(hive.includes("queenPixel.src='"+doc.assets.queen.path+"'"));assert(hive.includes("ground.themeFor('thorn_savanna',0)"));assert(ground.includes("assets/az_random_ground_r02/"));assert(wall.includes("assets/az_wall_r04_depth/"));
console.log('S3 art contract OK: 4 approved assets, sizes, hashes, queen palette, runtime ownership');
