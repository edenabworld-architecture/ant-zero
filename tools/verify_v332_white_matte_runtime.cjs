#!/usr/bin/env node
'use strict';
// Deterministic runtime injection: a renderer paints a white opaque rectangle.
// Confirm first detection rolls it back and later frames bypass the faulty draw.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'modules/entity_visual_integrity_v331.js'),'utf8');
class FakeImage{constructor(){this.naturalWidth=0;this.naturalHeight=0}set src(value){this.naturalWidth=96;this.naturalHeight=96;if(this.onload)this.onload()}}
function fakeImageData(w,h,mode){const d=new Uint8ClampedArray(w*h*4);for(let i=0;i<d.length;i+=4){
 if(mode==='white'){d[i]=d[i+1]=d[i+2]=255;d[i+3]=255}
 else if(mode==='native'){d[i]=68;d[i+1]=36;d[i+2]=24;d[i+3]=255}
 }return{width:w,height:h,data:d};}
const fakeSpriteCanvas={width:48,height:48,getContext(){return{getImageData:(x,y,w,h)=>fakeImageData(w,h,'native')}}};
let draws=0;
function ctx(){let mode='clear';const canvas={width:640,height:360};return{canvas,
 getImageData:(x,y,w,h)=>fakeImageData(w,h,mode),putImageData(){mode='clear'},
 drawImage(){draws++}, save(){},restore(){},setTransform(){},translate(){},rotate(){},
 set imageSmoothingEnabled(v){},set globalAlpha(v){},set globalCompositeOperation(v){},set filter(v){},set shadowBlur(v){}
 ,paintWhite(){mode='white'}
};}
class Enemy{constructor(){this.x=320;this.y=201;this.r=17;this.hp=90;this.maxhp=90;this.spawnT=0;this.flash=.08;this.dead=false;this.face=0;this.type='leaf_worker';this.D={name:'leaf_worker',family:'leaf',r:17}}draw(g){this.paintCount=(this.paintCount||0)+1;g.paintWhite()}}
class Player{draw(){}}
class Companion{draw(){}}
const Spr={ant(){return{c:fakeSpriteCanvas,ox:24,oy:24}},draw(){}};
const G={time:1,sc:{constructor:{name:'RunScene'}}};
const document={documentElement:{dataset:{}},createElement(){const canvas={width:48,height:48,getContext(){return{
  getImageData:(x,y,w,h)=>fakeImageData(w,h,'native'),
  translate(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},ellipse(){},fill(){},quadraticCurveTo(){},fillRect(){},
  set fillStyle(v){},set strokeStyle(v){},set lineWidth(v){},set imageSmoothingEnabled(v){}
 }} };return canvas}};
const context={window:{},document,G,Enemy,Player,Companion,Spr,Image:FakeImage,HTMLImageElement:FakeImage,
 ENEMY:{leaf_worker:{r:17}},SPEC:{worker:{pal:{base:'#aa6644'}}},FX:{burst(){}},
 performance:{now:()=>2000},location:{search:''},URLSearchParams,setTimeout(){},
 console};
vm.createContext(context);vm.runInContext(source,context,{filename:'entity_visual_integrity_v331.js'});
const c=ctx(),e=new Enemy();e.draw(c);
const gate=context.window.__AZ_VISUAL329;
assert.ok(gate,'source integrity guard failed to install');
assert.equal(gate.stats.whiteBoxEntities,1,'opaque white actor card went undetected');
assert.equal(e.paintCount,1,'original actor did not draw');
assert.ok(gate.stats.restoredRegions>0&&gate.stats.nativeFallbackDraws>0,'matte was not restored with approved-native art');
G.time=1.15;e.draw(c);
assert.equal(e.paintCount,1,'quarantined matte renderer drew again');
assert.equal(gate.stats.quarantinedFrames,1,'quarantine was not exercised');
assert.ok(draws>=2,'approved ant PNG recovery not painted');
console.log('ANT//ZERO v30.32 WHITE MATTE RUNTIME PASS: opaque white detected, rollback, native PNG replacement, quarantine; 2 deterministic frames.');
