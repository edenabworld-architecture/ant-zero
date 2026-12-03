#!/usr/bin/env node
'use strict';
// Deterministic source for the single transition-hole sprite.
// It intentionally uses stepped rows instead of filtering or AI resampling.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const checker=require('./check_pixel_art.cjs');
const out=path.resolve(__dirname,'..','assets/caves/gates/common_cave_gate.png');
const width=80,height=70,rgba=Buffer.alloc(width*height*4);
const palette={outline:'#0d0815',shadow:'#1b1225',deep:'#12101c',soilDark:'#2f2324',soil:'#3e2e2b',soilMid:'#624a43',soilLight:'#776052',soilBright:'#856f5e',glint:'#a28d7a'};
const rgb=Object.fromEntries(Object.entries(palette).map(([k,v])=>[k,Buffer.from(v.slice(1),'hex')]));
function paint(x,y,color){if(x<0||y<0||x>=width||y>=height)return;const i=(y*width+x)*4;rgba[i]=color[0];rgba[i+1]=color[1];rgba[i+2]=color[2];rgba[i+3]=255}
function row(y,x1,x2,color){const c=typeof color==='string'?rgb[color]:color;for(let x=x1;x<=x2;x++)paint(x,y,c)}
function band(y1,y2,x1,x2,color){for(let y=y1;y<=y2;y++)row(y,x1,x2,color)}
// B final: compose the crater rim from the approved R04 wall sprites instead
// of repainting a generic ring. The center is a packed, recessed entrance
// chamber; the four native wall faces make it belong to the actual map.
band(15,18,29,50,'outline');band(19,23,23,56,'shadow');band(24,28,18,61,'deep');
band(29,43,15,64,'deep');band(44,48,21,58,'shadow');band(49,52,28,51,'outline');
row(23,27,34,'shadow');row(24,24,30,'soilDark');row(25,21,26,'shadow');
row(41,47,53,'shadow');row(42,51,57,'soilDark');row(43,55,60,'shadow');
function blit(file,x,y){const im=checker.decodePNG(path.join(__dirname,'..','assets','az_wall_r04_depth',file));for(let sy=0;sy<im.height;sy++)for(let sx=0;sx<im.width;sx++){const si=(sy*im.width+sx)*4;if(!im.rgba[si+3])continue;const dx=x+sx,dy=y+sy;if(dx<0||dy<0||dx>=width||dy>=height)continue;const di=(dy*width+dx)*4;rgba[di]=Math.round(im.rgba[si]*.88);rgba[di+1]=Math.round(im.rgba[si+1]*.89);rgba[di+2]=Math.round(im.rgba[si+2]*.90);rgba[di+3]=255}}
blit('soil_N.png',14,5);blit('soil_S.png',16,38);blit('soil_W.png',5,18);blit('soil_E.png',56,18);

const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=0xffffffff;for(const v of b)c=crcTable[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0};
const chunk=(type,data)=>{const t=Buffer.from(type),len=Buffer.alloc(4);len.writeUInt32BE(data.length);const body=Buffer.concat([t,data]),crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(body));return Buffer.concat([len,body,crc])};
const sig=Buffer.from('89504e470d0a1a0a','hex'),ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(width,0);ihdr.writeUInt32BE(height,4);ihdr[8]=8;ihdr[9]=6;
const raw=Buffer.alloc((width*4+1)*height);for(let y=0;y<height;y++){const r=y*(width*4+1);raw[r]=0;rgba.copy(raw,r+1,y*width*4,(y+1)*width*4)}
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.concat([sig,chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));
console.log(`built ${out}`);
