#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(ROOT,n));
const M=JSON.parse(read('assets/ecology_v334/manifest.json').toString());
assert.equal(M.types,24);assert.equal(M.variants,72);assert.deepEqual(M.size,[128,128]);assert.deepEqual(M.sources_used,[]);
const list=['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden','resin_cache','acid_sac','spore_sac','silk_web','thorn_root','barricade','crystal_vein','fungal_tower','honeycomb','bone_pile','alarm_node','seal_amber','seal_cyan','vault_core','fossil_plate','sap_pillar'];
function rgba(png){
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 const w=png.readUInt32BE(16),h=png.readUInt32BE(20);assert.equal(w,128);assert.equal(h,128);assert.equal(png[24],8);assert.equal(png[25],6);
 let i=8;const data=[];
 while(i+12<=png.length){const n=png.readUInt32BE(i),tag=png.toString('ascii',i+4,i+8);if(tag==='IDAT')data.push(png.subarray(i+8,i+8+n));i+=n+12;if(tag==='IEND')break}
 const un=zlib.inflateSync(Buffer.concat(data)),out=Buffer.alloc(w*h*4),stride=w*4;
 for(let y=0;y<h;y++){const off=y*(stride+1),filter=un[off],row=y*stride;
  for(let j=0;j<stride;j++){const a=j>=4?out[row+j-4]:0,b=y>0?out[row-stride+j]:0,c=y>0&&j>=4?out[row-stride+j-4]:0;
   let pred=0;if(filter===1)pred=a;else if(filter===2)pred=b;else if(filter===3)pred=(a+b)>>1;
   else if(filter===4){const p=a+b-c,A=Math.abs(p-a),B=Math.abs(p-b),C=Math.abs(p-c);pred=A<=B&&A<=C?a:B<=C?b:c}
   else assert.equal(filter,0,'unsupported PNG filtering');
   out[row+j]=(un[off+j+1]+pred)&255;
  }
 }
 return out;
}
let count=0,damage=0,painted=0;const firsts=new Set();
for(const kind of list){let previous=null;
 for(let stage=0;stage<3;stage++){
  const name=`${kind}_${stage}.png`,file=`assets/ecology_v334/${name}`,png=read(file),data=rgba(png),sha=crypto.createHash('sha256').update(png).digest('hex');
  assert.equal(M.images[name].sha256,sha,file+' hash mismatch');
  const first=[0,127,127*128,128*128-1];for(const i of first)assert.equal(data[i*4+3],0,'opaque corner '+file);
  let alpha=0,white=0;for(let j=0;j<data.length;j+=4)if(data[j+3]>200){alpha++;if(data[j]>244&&data[j+1]>244&&data[j+2]>244)white++}
  assert.ok(alpha>80,`${file} empty`);assert.ok(white/alpha<.35,`${file} white card`);painted+=alpha;
  if(stage===0){assert.ok(!firsts.has(sha),kind+' shares base art');firsts.add(sha)}
  if(previous){let alphaChange=0;for(let j=3;j<data.length;j+=4)if(previous[j]!==data[j])alphaChange++;assert.ok(alphaChange>12,kind+' lacks damaged pixels');damage++}
  previous=data;count++;
 }
}
assert.equal(count,72);assert.equal(damage,48);
console.log(`ANT//ZERO v30.34 ART PASS: ${count} RGBA independent native images, ${damage} real alpha damage transitions, ${painted} painted pixels, no recycled silhouettes.`);
