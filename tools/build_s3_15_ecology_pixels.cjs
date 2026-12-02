#!/usr/bin/env node
'use strict';
// Native 16x16 source pixels. No source illustration, scaling or filtering.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'art_sources/ecology_s3_15/native16');fs.mkdirSync(dir,{recursive:true});
const size=16,table=Array.from({length:256},(_,n)=>{let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc(b){let c=0xffffffff;for(const v of b)c=table[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0}
function chunk(type,data){const t=Buffer.from(type),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(data.length);sum.writeUInt32BE(crc(Buffer.concat([t,data])));return Buffer.concat([len,t,data,sum])}
function png(rgba){const ih=Buffer.alloc(13);ih.writeUInt32BE(size,0);ih.writeUInt32BE(size,4);ih[8]=8;ih[9]=6;const rows=[];
 for(let y=0;y<size;y++){rows.push(Buffer.from([0]));rows.push(rgba.subarray(y*size*4,(y+1)*size*4))}
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))])}
function make(name,palette,draw){const data=Buffer.alloc(size*size*4),cols=Object.fromEntries(Object.entries(palette).map(([k,h])=>[k,[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))]));
 function dot(x,y,k){x=Math.round(x);y=Math.round(y);if(x<1||y<1||x>14||y>14)throw Error(`${name}: cropped pixel ${x},${y}`);const q=(y*size+x)*4,c=cols[k];if(!c)throw Error(`${name}: palette ${k}`);for(let i=0;i<3;i++)data[q+i]=c[i];data[q+3]=255}
 function rect(x,y,w,h,k){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)dot(xx,yy,k)}
 function line(x0,y0,x1,y1,k){let dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx-dy;
  for(let i=0;i<40;i++){dot(x0,y0,k);if(x0===x1&&y0===y1)break;const e=err*2;if(e>-dy){err-=dy;x0+=sx}if(e<dx){err+=dx;y0+=sy}}}
 draw({dot,rect,line});const out=path.join(dir,name+'.png'),raw=png(data);fs.writeFileSync(out,raw);
 return{name,path:path.relative(root,out).replaceAll('\\','/'),width:size,height:size,sha256:crypto.createHash('sha256').update(raw).digest('hex').toUpperCase()}}
const out=[];
out.push(make('fungus',{ink:'#382b30',earth:'#665345',stem:'#b2a292',cap:'#9b788c',light:'#d2b5bf'},({dot,rect,line})=>{
 rect(2,12,12,2,'ink');rect(4,11,9,1,'earth');rect(4,8,1,4,'stem');rect(10,7,1,5,'stem');rect(7,10,1,2,'stem');
 rect(2,7,5,2,'ink');rect(3,6,4,2,'cap');rect(4,5,2,1,'light');dot(3,7,'light');
 rect(8,6,6,2,'ink');rect(9,5,5,2,'cap');rect(10,4,3,1,'light');dot(9,6,'light');
 rect(6,10,4,1,'ink');rect(7,9,3,1,'cap');dot(8,9,'light');
}));
out.push(make('roots',{ink:'#352a23',bark:'#654b37',grain:'#967451',tip:'#af9469',moss:'#6d7656'},({dot,rect,line})=>{
 line(2,9,13,8,'ink');line(3,8,12,7,'bark');line(3,7,8,7,'grain');line(7,8,5,3,'bark');line(8,7,10,3,'bark');
 line(9,8,12,11,'ink');line(6,9,4,12,'ink');line(12,8,14,6,'grain');dot(5,3,'tip');dot(10,3,'tip');
 dot(4,12,'grain');dot(12,11,'grain');dot(3,8,'moss');dot(13,7,'moss');
}));
out.push(make('moss',{ink:'#303c32',deep:'#4e654b',leaf:'#78936c',light:'#a7bc91'},({dot,rect,line})=>{
 rect(2,13,12,1,'ink');line(5,12,5,6,'deep');line(9,12,9,4,'deep');line(12,12,12,7,'deep');
 for(const [x,y] of [[4,8],[6,9],[4,10],[6,7],[8,6],[10,7],[8,8],[10,5],[11,9],[13,10],[11,11]]){dot(x,y,'leaf');dot(x,y-1,'light')}
 dot(5,5,'light');dot(9,3,'light');dot(12,6,'light');
}));
out.push(make('mineral',{ink:'#263d40',deep:'#3b6a70',face:'#6b9ea0',light:'#a9cec4'},({dot,rect,line})=>{
 rect(2,12,12,2,'ink');rect(3,11,10,1,'deep');
 line(5,11,5,6,'deep');line(6,11,6,5,'face');dot(6,4,'light');dot(7,6,'light');
 line(9,11,9,4,'deep');line(10,11,10,3,'face');dot(10,2,'light');dot(11,5,'light');
 line(12,11,12,8,'face');dot(12,7,'light');dot(4,11,'light');
}));
out.push(make('water',{ink:'#283b3e',deep:'#385c63',wet:'#5d8c92',light:'#9ac2bd'},({dot,rect,line})=>{
 line(2,10,5,9,'ink');line(5,9,8,10,'ink');line(8,10,13,8,'ink');
 line(3,9,6,8,'deep');line(6,8,9,9,'wet');line(9,9,12,7,'deep');
 for(const [x,y] of [[4,8],[7,8],[10,8],[12,6],[6,10]])dot(x,y,'light');
 dot(3,11,'deep');dot(13,9,'wet');
}));
out.push(make('soil',{ink:'#3b3028',deep:'#634c3b',loam:'#917253',light:'#b89a70'},({dot,rect,line})=>{
 rect(2,11,12,3,'ink');rect(3,10,10,2,'deep');rect(4,9,4,2,'loam');rect(9,8,4,3,'loam');
 rect(5,8,2,1,'light');rect(10,7,2,1,'light');dot(3,10,'light');dot(8,11,'light');dot(12,10,'light');
}));
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({contract:'ANT-ZERO-ECOLOGY-NATIVE16-V1',source:'native-pixel-drawing',status:'CANDIDATE',sprites:out},null,2)+'\n');
console.log('Built '+out.length+' native pixel ecology sources in '+dir);
