'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p));
const source=read('modules/target_native_art_v201.js').toString(),ecology=read('modules/faction_ecology_encounters_v282.js').toString();
const block=ecology.split('const DATA={')[1]?.split('\n };')[0]||'';
const factions=[...block.matchAll(/^  ([a-z_]+):\[/gm)].map(m=>m[1]);
assert.equal(factions.length,23,'target colony roster changed');
const shipped=['thorn20','tide20','ossuary20'],roles=['worker','soldier','commander','elite','midboss','queen'],poses=['idle','walk','attack','hurt'];
assert(source.includes("const shipped=new Set(['thorn20','tide20','ossuary20'])"),'actual sprite ownership changed');
const retired=new Set(['tide20_worker','ossuary20_worker','ossuary20_soldier']);
const retiredBlock=source.match(/const retired=new Set\(\[([^\]]+)\]\)/)?.[1]||'';
for(const id of retired){assert(retiredBlock.includes("'"+id+"'"),'rejected actor was re-enabled: '+id);
 const [family,role]=id.split('_');for(const pose of poses)assert(!fs.existsSync(path.join(root,'assets/targets_v201',family,role,pose+'.png')),'rejected sprite file returned: '+id+'/'+pose);}
for(const role of roles)for(const pose of poses)assert(!fs.existsSync(path.join(root,'assets/targets_v201/thorn20',role,pose+'.png')),'rejected thorn legacy sprite returned');
function alphaBounds(b){
 const w=b.readUInt32BE(16),h=b.readUInt32BE(20),stride=w*4;assert.equal(b[24],8);assert.equal(b[25],6,'sprite must be RGBA');
 const chunks=[];for(let p=8;p+12<=b.length;){const n=b.readUInt32BE(p),tag=b.toString('ascii',p+4,p+8);if(tag==='IDAT')chunks.push(b.subarray(p+8,p+8+n));p+=n+12;if(tag==='IEND')break}
 const raw=zlib.inflateSync(Buffer.concat(chunks)),out=Buffer.alloc(stride*h);let count=0;const colors=new Set(),alphas=new Set();
 for(let y=0;y<h;y++){const base=y*(stride+1),filter=raw[base],off=y*stride;assert(filter>=0&&filter<=4);
  for(let x=0;x<stride;x++){const a=x>=4?out[off+x-4]:0,b=y?out[off-stride+x]:0,c=y&&x>=4?out[off-stride+x-4]:0;
   const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);
   const prior=filter===1?a:filter===2?b:filter===3?((a+b)>>1):filter===4?(pa<=pb&&pa<=pc?a:pb<=pc?b:c):0;
   out[off+x]=(raw[base+x+1]+prior)&255;
  }
  for(let x=3;x<stride;x+=4){const a=out[off+x];alphas.add(a);if(a){count++;colors.add(out.subarray(off+x-3,off+x).toString('hex'))}}
 }
 assert.equal(out[3],0,'top-left must be transparent');assert.equal(out[(w*h-1)*4+3],0,'bottom-right must be transparent');
 return{count,colors:colors.size,alphas:[...alphas]};
}
const hashes=new Set();
for(const family of ['tide20','ossuary20'])for(const role of roles)if(!retired.has(family+'_'+role))for(const pose of poses){
 const file=`assets/targets_v201/${family}/${role}/${pose}.png`,b=read(file);
 assert.equal(b.toString('hex',0,8),'89504e470d0a1a0a',file+' signature');
 assert.equal(b.readUInt32BE(16),96,file+' width');assert.equal(b.readUInt32BE(20),96,file+' height');
 const pixels=alphaBounds(b);assert(pixels.count>30&&pixels.count<96*96*.8,file+' transparent cutout');
 hashes.add(crypto.createHash('sha256').update(b).digest('hex'));
}
assert.equal(hashes.size,36,'duplicate or retired legacy target sprite content');
const manifest=JSON.parse(read('assets/targets_v201/manifest.json').toString());
assert.equal(manifest.sprites.length,36,'rejected entries remain in legacy manifest');
for(const item of manifest.sprites)assert(!retired.has(item.family+'_'+item.rank),'rejected manifest entry: '+item.path);
const next=JSON.parse(read('assets/targets_v202/manifest.json').toString());
assert.equal(next.sprites.length,28,'thorn20 rank/pose plus lean variant set incomplete');
for(const marker of ['worker:1.089','soldier:1.053','commander:1.071','lean_commander:1.125','elite:1.17','midboss:1.053','queen:1.044'])
 assert(source.includes(marker),'golden thorn display scale missing: '+marker);
for(const role of roles)for(const pose of poses){
 const file=`assets/targets_v202/thorn20/${role}/${pose}.png`,b=read(file),item=next.sprites.find(x=>x.rank===role&&x.pose===pose);
 assert(item&&item.path===file,'manifest missing '+file);
 assert.equal(b.readUInt32BE(16),96,file+' width');assert.equal(b.readUInt32BE(20),96,file+' height');
 const p=alphaBounds(b);assert(p.count>100&&p.count<96*96*.8,file+' opaque coverage');
 assert(p.colors<=5,file+' exceeds golden palette');assert(p.alphas.every(a=>a===0||a===255),file+' soft alpha');
 const hash=crypto.createHash('sha256').update(b).digest('hex');assert.equal(item.sha256,hash,file+' hash');hashes.add(hash);
}
assert.equal(hashes.size,60,'duplicate target pose content');
const leanHashes=new Set();
for(const pose of poses){
 const file=`assets/targets_v202/thorn20/lean_commander/${pose}.png`,b=read(file),item=next.sprites.find(x=>x.rank==='lean_commander'&&x.pose===pose);
 assert(item&&item.path===file,'variant manifest missing '+file);
 assert.equal(b.readUInt32BE(16),96,file+' width');assert.equal(b.readUInt32BE(20),96,file+' height');
 const p=alphaBounds(b);assert(p.count>100&&p.count<96*96*.8,file+' opaque coverage');
 assert(p.colors<=5,file+' exceeds golden palette');assert(p.alphas.every(a=>a===0||a===255),file+' soft alpha');
 const hash=crypto.createHash('sha256').update(b).digest('hex');assert.equal(item.sha256,hash,file+' hash');leanHashes.add(hash);
}
assert.equal(leanHashes.size,4,'duplicate lean commander pose content');
assert.equal(next.variants?.[0]?.rank,'lean_commander','lean variant runtime rule missing');
assert(source.includes("bySpr.set('thorn20_lean_commander'"),'lean variant art is not registered');
assert(source.includes('return prior.apply(this,arguments)'),'non-shipped actor fallback missing');
console.log('S1-04 art coverage: 23 factions; thorn20 6 ranks/24 golden-palette poses plus 4 live lean-commander poses, 36 legacy poses, 20 procedural families');
