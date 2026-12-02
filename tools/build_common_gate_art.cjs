#!/usr/bin/env node
'use strict';
// Deterministic source for the single transition-hole sprite.
// It intentionally uses stepped rows instead of filtering or AI resampling.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const out=path.resolve(__dirname,'..','assets/caves/gates/common_cave_gate.png');
const width=80,height=70,rgba=Buffer.alloc(width*height*4);
const palette={outline:'#171116',shadow:'#28191d',deep:'#0f0b11',soilDark:'#3d2524',soil:'#5e3528',soilMid:'#7c452d',soilLight:'#a85d36',soilBright:'#c77742',glint:'#e1a05a'};
const rgb=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,Buffer.from(v.slice(1),'hex')]));
function paint(x,y,color){if(x<0||y<0||x>=width||y>=height)return;const i=(y*width+x)*4;rgba[i]=color[0];rgba[i+1]=color[1];rgba[i+2]=color[2];rgba[i+3]=255}
function row(y,x1,x2,color){const c=typeof color==='string'?rgb[color]:color;for(let x=x1;x<=x2;x++)paint(x,y,c)}
function band(y1,y2,x1,x2,color){for(let y=y1;y<=y2;y++)row(y,x1,x2,color)}
// A vertical, stepped cave mouth. The 3px transparent perimeter prevents clipping.
band(5,7,29,50,'outline');band(8,11,22,57,'outline');band(12,16,17,62,'outline');
band(17,22,12,67,'outline');band(23,48,8,71,'outline');band(49,54,12,67,'outline');
band(55,59,18,61,'outline');band(60,63,25,54,'outline');band(64,65,31,48,'outline');
// Inner soil strata form one continuous lip rather than floating decorations.
band(8,10,30,49,'soilDark');band(11,14,24,55,'soilDark');band(15,19,19,60,'soil');
band(20,24,15,64,'soilMid');band(25,46,11,68,'soil');band(47,51,15,64,'soilMid');
band(52,56,21,58,'soil');band(57,60,27,52,'soilDark');
// Recessed vertical opening with three depth steps.
band(13,16,31,48,'shadow');band(17,21,26,53,'shadow');
band(22,27,21,58,'deep');band(28,45,18,61,'deep');
band(46,50,22,57,'shadow');band(51,54,28,51,'shadow');
// Top rim facets: broken, directional highlights matching the wall palette.
band(9,10,29,34,'soilLight');row(11,25,31,'soilBright');row(12,22,27,'glint');
row(13,19,24,'soilLight');row(14,17,22,'soilMid');row(15,15,19,'soilBright');
row(9,45,50,'soilMid');row(10,48,53,'soilBright');row(11,52,56,'glint');
row(13,56,60,'soilLight');row(15,59,63,'soilMid');row(17,62,66,'soilBright');
// Left/right wall facets keep the opening from reading as a flat oval.
band(21,24,9,14,'soilDark');row(25,8,14,'soilBright');row(28,8,12,'glint');
band(31,34,8,13,'soilMid');row(36,8,12,'soilLight');row(39,9,14,'soilBright');
row(43,11,16,'glint');band(46,48,12,17,'soilDark');row(50,15,21,'soilLight');
band(21,23,65,70,'soilDark');row(25,65,71,'soilBright');row(28,67,71,'glint');
band(31,34,66,71,'soilMid');row(36,67,71,'soilLight');row(39,65,70,'soilBright');
row(43,63,68,'glint');band(46,48,62,67,'soilDark');row(50,58,64,'soilLight');
// Lower lip catches the warmest light and closes the silhouette as a real hole.
row(51,19,25,'soilDark');row(52,22,29,'soilBright');row(53,26,33,'glint');
row(54,33,39,'soilLight');row(55,41,47,'soilBright');row(56,47,54,'glint');
row(57,52,58,'soilLight');row(58,55,60,'soilMid');
// A few interior striations make the cavity read as depth without filling it.
row(25,27,32,'shadow');row(26,24,28,'soilDark');row(27,22,25,'shadow');
row(42,50,55,'shadow');row(43,53,58,'soilDark');row(44,57,60,'shadow');

const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=0xffffffff;for(const v of b)c=crcTable[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0};
const chunk=(type,data)=>{const t=Buffer.from(type),len=Buffer.alloc(4);len.writeUInt32BE(data.length);const body=Buffer.concat([t,data]),crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(body));return Buffer.concat([len,body,crc])};
const sig=Buffer.from('89504e470d0a1a0a','hex'),ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(width,0);ihdr.writeUInt32BE(height,4);ihdr[8]=8;ihdr[9]=6;
const raw=Buffer.alloc((width*4+1)*height);for(let y=0;y<height;y++){const r=y*(width*4+1);raw[r]=0;rgba.copy(raw,r+1,y*width*4,(y+1)*width*4)}
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.concat([sig,chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));
console.log(`built ${out}`);
