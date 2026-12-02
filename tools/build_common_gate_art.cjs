#!/usr/bin/env node
'use strict';
// Deterministic source for the single transition-hole sprite.
// It intentionally uses stepped rows instead of filtering or AI resampling.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const out=path.resolve(__dirname,'..','assets/caves/gates/common_cave_gate.png');
const width=80,height=70,rgba=Buffer.alloc(width*height*4);
const palette={outline:'#171116',shadow:'#2b1b1d',deep:'#0f0b11',soilDark:'#432824',soil:'#6c402b',soilMid:'#955a35',soilLight:'#bc7742',glint:'#e0a257'};
const rgb=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,Buffer.from(v.slice(1),'hex')]));
function paint(x,y,color){if(x<0||y<0||x>=width||y>=height)return;const i=(y*width+x)*4;rgba[i]=color[0];rgba[i+1]=color[1];rgba[i+2]=color[2];rgba[i+3]=255}
function row(y,x1,x2,color){const c=typeof color==='string'?rgb[color]:color;for(let x=x1;x<=x2;x++)paint(x,y,c)}
function band(y1,y2,x1,x2,color){for(let y=y1;y<=y2;y++)row(y,x1,x2,color)}
// Stepped outer lip; the 3px transparent perimeter keeps the sprite from clipping.
band(8,9,28,51,'outline');band(10,12,21,58,'outline');band(13,16,15,64,'outline');
band(17,20,10,69,'outline');band(21,26,6,73,'outline');band(27,44,3,76,'outline');
band(45,50,7,72,'outline');band(51,55,13,66,'outline');band(56,59,22,57,'outline');band(60,61,30,49,'outline');
// Layered soil lip; every band remains contiguous with the mouth.
band(11,13,27,52,'soilDark');band(14,17,20,59,'soilDark');band(18,22,14,65,'soil');
band(23,27,10,69,'soilMid');band(28,42,8,71,'soil');band(43,47,12,67,'soilMid');
band(48,52,18,61,'soil');band(53,56,25,54,'soilDark');
// Recessed opening: shadowed upper arch, near-black cavity, stepped lower depth.
band(16,18,29,50,'shadow');band(19,22,23,56,'shadow');
band(23,26,18,61,'deep');band(27,42,13,66,'deep');
band(43,46,19,60,'shadow');band(47,49,27,52,'shadow');
// Broken pixel highlights and soil strata give the rim a readable, non-flat rhythm.
band(14,15,25,31,'soilLight');row(16,20,26,'soilMid');row(17,17,22,'glint');
row(19,12,16,'soilLight');row(20,10,14,'soilMid');row(22,7,11,'soilLight');
row(24,6,9,'glint');row(25,5,8,'soilLight');row(28,4,7,'soilMid');
band(18,19,57,63,'soilMid');row(20,62,67,'glint');row(21,65,69,'soilLight');
row(23,68,72,'soilMid');row(26,70,74,'glint');band(29,30,71,75,'soilLight');
row(43,68,71,'soilMid');row(45,65,69,'glint');row(47,62,67,'soilLight');
band(49,50,57,63,'soilMid');row(52,52,60,'glint');row(53,55,58,'soilLight');
row(55,25,31,'soilMid');row(56,27,35,'glint');row(57,31,39,'soilLight');
// Compact strata blocks break up the ring like the approved wall tiles.
band(11,12,33,39,'soil');row(13,30,35,'soilLight');row(14,32,36,'glint');
row(15,42,48,'soilMid');row(16,45,51,'soilLight');row(17,49,55,'glint');
band(27,30,4,7,'soilDark');row(31,4,8,'soilLight');row(34,5,9,'soilMid');
row(37,4,7,'glint');band(40,42,5,9,'soilDark');row(44,8,13,'soilLight');
band(27,29,72,75,'soilDark');row(31,70,75,'soilLight');row(34,71,74,'soilMid');
row(37,70,75,'glint');band(40,42,71,74,'soilDark');row(44,67,72,'soilLight');
row(50,22,28,'soilDark');row(51,24,30,'soilLight');row(52,29,34,'glint');
row(50,51,49,55,'soilDark');row(52,48,53,'soilLight');row(53,44,50,'glint');
// Small interior strata, kept inside the cavity so the opening still reads as depth.
row(25,24,28,'shadow');row(26,21,24,'shadow');row(27,18,20,'soilDark');
row(40,56,59,'shadow');row(41,52,56,'soilDark');row(42,47,51,'shadow');

const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=0xffffffff;for(const v of b)c=crcTable[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0};
const chunk=(type,data)=>{const t=Buffer.from(type),len=Buffer.alloc(4);len.writeUInt32BE(data.length);const body=Buffer.concat([t,data]),crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(body));return Buffer.concat([len,body,crc])};
const sig=Buffer.from('89504e470d0a1a0a','hex'),ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(width,0);ihdr.writeUInt32BE(height,4);ihdr[8]=8;ihdr[9]=6;
const raw=Buffer.alloc((width*4+1)*height);for(let y=0;y<height;y++){const r=y*(width*4+1);raw[r]=0;rgba.copy(raw,r+1,y*width*4,(y+1)*width*4)}
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.concat([sig,chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));
console.log(`built ${out}`);
