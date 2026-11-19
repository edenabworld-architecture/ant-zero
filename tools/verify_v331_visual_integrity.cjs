#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
const scripts=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m=>m[1]);
assert.strictEqual(scripts.at(-1),'modules/entity_visual_integrity_v331.js','visual guard must load last');
assert.ok(html.includes("AZ.version='30.31-rectilinear-claude-integrity'"),'wrong v30.31 boot version');
const guard=read('modules/entity_visual_integrity_v331.js');new vm.Script(guard,{filename:'entity_visual_integrity_v331.js'});
for(const token of ['white-box','invisibleEntities','drawFallback','getImageData','putImageData'])
 assert.ok(guard.includes(token),'visual integrity capability missing: '+token);

const sources=['PLAY_ANT_ZERO_DIRECTIONAL.html',...scripts].map(p=>({p,s:read(p)}));
const refs=new Set();
for(const {s} of sources)for(const m of s.matchAll(/assets\/[A-Za-z0-9_./-]+\.(?:png|webp|json)/g))refs.add(m[0]);
const missing=[...refs].filter(p=>!fs.existsSync(path.join(root,p)));
assert.deepStrictEqual(missing,[],'missing static assets:\n'+missing.join('\n'));

const actorRoots=new Set(['ant_art_v90','brood','expedition','golden','lineages_v110','lineages_v170','midboss','midboss_candidate_v74',
 'midboss_view67','player','queen_phase_v221','royal_38_complete_motion_v314','royal_adapted_species_motion_v322',
 'royal_adapted_species_v321','royal_animations_v258','royal_f10_species_motion_v315','royal_f10_species_v315','species_v284','targets_v201']);
const pngSig=Buffer.from([137,80,78,71,13,10,26,10]);
const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c};
function inspectPng(file){
 const buf=fs.readFileSync(file);if(buf.length<33||!buf.subarray(0,8).equals(pngSig))return{bad:'signature'};
 let off=8,w=0,h=0,depth=0,type=0,interlace=0,palette=null,trns=null;const ids=[];
 while(off+12<=buf.length){const len=buf.readUInt32BE(off),kind=buf.toString('ascii',off+4,off+8),data=buf.subarray(off+8,off+8+len);off+=12+len;
  if(kind==='IHDR'){w=data.readUInt32BE(0);h=data.readUInt32BE(4);depth=data[8];type=data[9];interlace=data[12]}
  else if(kind==='IDAT')ids.push(data);else if(kind==='PLTE')palette=data;else if(kind==='tRNS')trns=data;else if(kind==='IEND')break;
 }
 if(!w||!h||!ids.length)return{bad:'structure'};if(depth!==8||interlace!==0)return{skip:true,w,h};
 const channels={0:1,2:3,3:1,4:2,6:4}[type];if(!channels)return{skip:true,w,h};
 let raw;try{raw=zlib.inflateSync(Buffer.concat(ids))}catch(_){return{bad:'inflate'}}
 const stride=w*channels,rowBytes=stride+1;if(raw.length<rowBytes*h)return{bad:'truncated'};
 let prev=Buffer.alloc(stride),cur=Buffer.alloc(stride),seen=0,bright=0,border=0,borderOpaque=0,borderBright=0;
 for(let y=0;y<h;y++){
  const base=y*rowBytes,filter=raw[base];for(let x=0;x<stride;x++){const v=raw[base+1+x],a=x>=channels?cur[x-channels]:0,b=prev[x]||0,c=x>=channels?prev[x-channels]:0;
   cur[x]=(v+(filter===0?0:filter===1?a:filter===2?b:filter===3?Math.floor((a+b)/2):filter===4?paeth(a,b,c):0))&255}
  for(let x=0;x<w;x++){
   const i=x*channels;let r,g,b,a=255;if(type===6){r=cur[i];g=cur[i+1];b=cur[i+2];a=cur[i+3]}
   else if(type===4){r=g=b=cur[i];a=cur[i+1]}else if(type===2){r=cur[i];g=cur[i+1];b=cur[i+2]}
   else if(type===0){r=g=b=cur[i]}else{const pi=cur[i],j=pi*3;r=palette?.[j]||0;g=palette?.[j+1]||0;b=palette?.[j+2]||0;a=trns&&pi<trns.length?trns[pi]:255}
   const edge=x===0||y===0||x===w-1||y===h-1;if(edge)border++;
   if(a>12){seen++;const white=r>242&&g>242&&b>242;if(white)bright++;if(edge){borderOpaque++;if(white)borderBright++;}}
  }
  const t=prev;prev=cur;cur=t;cur.fill(0);
 }
 const total=w*h;if(seen<3)return{bad:'transparent',w,h};
 if(seen/total>.92&&bright/seen>.86&&borderOpaque/Math.max(1,border)>.9&&borderBright/Math.max(1,borderOpaque)>.84)
  return{bad:'white-box',w,h};
 return{ok:true,w,h};
}
function walk(dir,out=[]){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p,out);else if(e.name.toLowerCase().endsWith('.png'))out.push(p)}return out}
const files=walk(path.join(root,'assets')),bad=[];let checked=0,actors=0,skipped=0;
for(const file of files){const rel=path.relative(path.join(root,'assets'),file),top=rel.split(path.sep)[0],actor=actorRoots.has(top),r=inspectPng(file);checked++;if(actor)actors++;if(r.skip)skipped++;if(r.bad&&(actor||['signature','structure','inflate','truncated'].includes(r.bad)))bad.push(`${r.bad}: assets/${rel.replaceAll('\\','/')}`)}
assert.deepStrictEqual(bad,[],'invalid actor art:\n'+bad.slice(0,80).join('\n'));
console.log(`ANT//ZERO v30.31: visual integrity PASS (${scripts.length} modules, ${refs.size} static refs, ${actors}/${checked} actor PNGs, ${skipped} skipped formats).`);
