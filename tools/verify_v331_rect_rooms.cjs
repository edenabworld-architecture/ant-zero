#!/usr/bin/env node
'use strict';
/* Audit the actual shipped genRoom collision/paint contour, not a mock outline.
 * Screenshots and Windows manual full-play remain a separate gate.
 */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
const start=html.indexOf(" B.shape=kind==='hub'?'ancestral':(seed>>>0)%8;");
const end=html.indexOf(' const bg=mkCanvas(W,H)',start);
assert.ok(start>0&&end>start&&end-start<2200,'cannot find shipped geometry contract');
const actual=html.slice(start,end);
const statement=`(function(kind,seed){
 const B={cx:320,cy:204,rx:286,ry:140,p1:0,p2:0,p3:0,a1:.05,a2:.035,a3:.028};
 B.R=t=>1+B.a1*Math.sin(3*t+B.p1)+B.a2*Math.sin(5*t+B.p2)+B.a3*Math.sin(2*t+B.p3);
 ${actual}
 return B;
})`;
const make=vm.runInNewContext(statement);
const inRoom=(B,x,y,margin=0)=>{const nx=(x-B.cx)/B.rx,ny=(y-B.cy)/B.ry,a=Math.atan2(ny,nx);
 const radius=Math.hypot(nx,ny),screenRadius=Math.hypot(B.rx*Math.cos(a),B.ry*Math.sin(a));
 return radius<B.R(a)-margin/screenRadius;
};
let samples=0,totalCells=0,profiles=new Set(),silhouettes=new Set(),smallest=Infinity,largest=0;
for(let seed=0;seed<2048;seed++){
 const B=make('acid',seed);profiles.add(B.shapeName);
 if(seed<8)silhouettes.add(Array.from({length:32},(_,i)=>Math.round(B.R(i*Math.PI/16)*1000)).join(','));
 assert.equal(B.roomProfile,'burrow-chamber-v390');
 assert.ok(B.rx>=250&&B.rx<=285&&B.ry>=115&&B.ry<=135,'bounded view and physical floor');
 assert.ok(inRoom(B,320,292,9),'player spawn cut off');
 assert.ok(inRoom(B,320,110,14),'guardian spawn cut off');
 assert.ok(inRoom(B,320,204,24),'room centre not reachable');
 for(const d of [[0,-1],[1,0],[0,1],[-1,0]]){
  let ok=false;
  for(const r of [.82,.77,.72,.66,.56,.45,.31]){
   const a=Math.atan2(d[1],d[0]);
   const x=B.cx+Math.cos(a)*B.rx*B.R(a)*r;
   const y=B.cy+Math.sin(a)*B.ry*B.R(a)*r;
   if(inRoom(B,x,y,23)){ok=true;break}
  }
  assert.ok(ok,'one cardinal door lacks a margin-safe mouth');
 }
 let occupied=0,grid=0;
 for(let x=40;x<600;x+=8)for(let y=56;y<345;y+=8){grid++;occupied+=inRoom(B,x,y)?1:0}
 const area=occupied*64,box=4*B.rx*B.ry,coverage=area/box;
 smallest=Math.min(smallest,coverage);largest=Math.max(largest,coverage);
 assert.ok(coverage>.91&&coverage<1.05,'room has an oval/small playfield: '+seed+' '+coverage);
 assert.ok(!inRoom(B,B.cx+B.rx*.995,B.cy+B.ry*.995,0),'unclipped corner: '+seed);
 assert.ok(inRoom(B,B.cx+B.rx*.50,B.cy+B.ry*.85,0),'side bay cuts too deep: '+seed);
 const straight=[[-1,0],[1,0],[0,-1],[0,1]].every(([dx,dy])=>inRoom(B,B.cx+dx*B.rx*.78,B.cy+dy*B.ry*.78,23));
 assert.ok(straight,'cardinal tunnel approach blocked: '+seed);
 samples++;totalCells+=occupied;
}
assert.equal(profiles.size,8,'eight distinct seeded room size plans not found');
assert.equal(silhouettes.size,8,'eight room contours are not distinct');
const hub=make('hub',1234);assert.equal(hub.shape,'ancestral');
assert.ok(hub.rx===286&&hub.ry===140,'hub art footprint modified');
const arts=['assets/player/atlases/player.png',
 'assets/ant_art_v90/leaf_drone/idle.png','assets/ant_art_v90/jaw_drone/idle.png',
 'assets/ant_art_v90/fire_drone/idle.png','assets/ant_art_v90/army_drone/idle.png',
 'assets/ant_art_v90/weave_drone/idle.png'];
for(const name of arts)assert.ok(fs.statSync(path.join(root,name)).size>1000,'original art missing: '+name);
const hiveBody=fs.readFileSync(path.join(root,'assets/player/base/hive_base_a1.png'));
assert.equal(hiveBody.readUInt32BE(16),64,'shared hive body width');
assert.equal(hiveBody.readUInt32BE(20),64,'shared hive body height');
const playerPath=fs.readFileSync(path.join(root,'modules/player_directional.js'),'utf8');
assert.ok(playerPath.includes('assets/player/base/hive_base_a1.png'),'hive body not connected to directional renderer');
assert.ok(html.includes('modules/player_hive_base_parity_v364.js')&&html.includes("get sprite(){return 'player'}"),'shared hive player runtime missing');
const sizes=fs.readFileSync(path.join(root,'modules/combat_visual_harmony_v294.js'),'utf8');
assert.ok(sizes.includes('heroMultiplier:1.32')&&sizes.includes("name.startsWith('thorn20_')"),'readable hero or golden thorn size not applied');
const integrity=fs.readFileSync(path.join(root,'modules/entity_visual_integrity_v331.js'),'utf8');
for(const feature of ['quarantinedFrames','nativeFallbackDraws','approvedRoots','SAMPLE_EVERY=0.95','kind===\'white-box\''])
 assert.ok(integrity.includes(feature),'visual integrity feature not installed: '+feature);
console.log(`ANT//ZERO v30.31 RECT CHAMBERS PASS: ${samples} actual room profiles, 8 sizes, 4-way doors, player/guardian spawns, unchanged hub, visual size and native fallback; floor coverage ${smallest.toFixed(3)}–${largest.toFixed(3)}.`);
