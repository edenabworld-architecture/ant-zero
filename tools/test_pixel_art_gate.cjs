#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib');
const gate=require('./check_pixel_art.cjs'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'az-pixel-gate-'));
const source=gate.decodePNG(path.resolve(__dirname,'../assets/targets_v202/thorn20/worker/idle.png'));
function crc(buf){let c=0xffffffff;for(const v of buf){c^=v;for(let i=0;i<8;i++)c=c&1?0xedb88320^(c>>>1):c>>>1}return(c^0xffffffff)>>>0}
function chunk(type,data){const name=Buffer.from(type),out=Buffer.alloc(data.length+12);out.writeUInt32BE(data.length,0);name.copy(out,4);data.copy(out,8);out.writeUInt32BE(crc(Buffer.concat([name,data])),data.length+8);return out}
function write(name,im){const ih=Buffer.alloc(13);ih.writeUInt32BE(im.width,0);ih.writeUInt32BE(im.height,4);ih[8]=8;ih[9]=6;
 const rows=[];for(let y=0;y<im.height;y++){rows.push(Buffer.from([0]));rows.push(im.rgba.subarray(y*im.width*4,(y+1)*im.width*4))}
 const file=path.join(temp,name);fs.writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))]));return file}
function clone(){return{width:source.width,height:source.height,rgba:Buffer.from(source.rgba)}}
try{
 assert.equal(gate.approved().errors.length,0,'approved pixels');
 const base=write('base.png',clone());assert.equal(gate.checkImage(base).errors.length,0);
 const soft=clone();for(let i=3;i<soft.rgba.length;i+=4)if(soft.rgba[i]===255){soft.rgba[i]=120;break}
 assert.match(gate.checkImage(write('soft.png',soft)).errors.join(' '),/반투명/);
 const many=clone();let colors=0;for(let i=0;i<many.rgba.length&&colors<7;i+=4)if(many.rgba[i+3]===255){many.rgba[i]=10+colors*13;many.rgba[i+1]=20+colors*7;many.rgba[i+2]=30+colors*11;colors++}
 assert.match(gate.checkImage(write('many.png',many)).errors.join(' '),/불투명 색/);
 const cut=clone();cut.rgba.set([255,220,50,255],0);assert.match(gate.checkImage(write('cut.png',cut)).errors.join(' '),/잘림/);
 const blank=clone();blank.rgba.fill(0);assert.match(gate.checkImage(write('blank.png',blank)).errors.join(' '),/몸체/);
 const bad=Buffer.from(fs.readFileSync(base));bad[60]^=1;const corrupt=path.join(temp,'corrupt.png');fs.writeFileSync(corrupt,bad);
 assert.throws(()=>gate.decodePNG(corrupt),/CRC/);
 const dir=path.join(temp,'set');fs.mkdirSync(dir);for(const pose of ['idle','walk','attack'])fs.copyFileSync(base,path.join(dir,pose+'.png'));
 assert.match(gate.checkSet(dir).errors.join(' '),/포즈 누락/);
 const shifted=clone();shifted.rgba.fill(0);for(let y=0;y<96;y++)for(let x=0;x<80;x++)source.rgba.copy(shifted.rgba,(y*96+x+16)*4,(y*96+x)*4,(y*96+x+1)*4);
 write('shifted.png',shifted);fs.copyFileSync(path.join(temp,'shifted.png'),path.join(dir,'hurt.png'));
 assert.match(gate.checkSet(dir).errors.join(' '),/몸체 중심 편차/);
 const atlas={width:192,height:96,rgba:Buffer.alloc(192*96*4)};
 for(let y=0;y<96;y++)for(let x=0;x<96;x++)source.rgba.copy(atlas.rgba,(y*192+x)*4,(y*96+x)*4,(y*96+x+1)*4);
 assert.match(gate.checkAtlas(write('atlas.png',atlas)).errors.join(' '),/빈 셀/);
 assert.match(gate.checkAtlas(write('atlas.png',atlas),gate.PROFILES.actor,{width:64,height:96}).errors.join(' '),/셀 크기/);
 console.log('Pixel art gate: approved 30 files pass; soft alpha, excess colors, clipped edge, empty pose, missing pose, pose drift, CRC and atlas cell errors rejected');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
