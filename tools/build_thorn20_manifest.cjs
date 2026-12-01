'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const ranks=['worker','soldier','commander','elite','midboss','queen'];
const poses=['idle','walk','attack','hurt'];
const sprites=[];
for(const rank of ranks)for(const pose of poses){
 const rel=`assets/targets_v202/thorn20/${rank}/${pose}.png`,buf=fs.readFileSync(path.join(root,rel));
 if(buf.toString('hex',0,8)!=='89504e470d0a1a0a'||buf.readUInt32BE(16)!==96||buf.readUInt32BE(20)!==96)throw Error('invalid PNG: '+rel);
 sprites.push({family:'thorn20',rank,pose,path:rel,sha256:crypto.createHash('sha256').update(buf).digest('hex')});
}
for(const pose of poses){
 const rank='lean_commander',rel=`assets/targets_v202/thorn20/${rank}/${pose}.png`,buf=fs.readFileSync(path.join(root,rel));
 if(buf.toString('hex',0,8)!=='89504e470d0a1a0a'||buf.readUInt32BE(16)!==96||buf.readUInt32BE(20)!==96)throw Error('invalid PNG: '+rel);
 sprites.push({family:'thorn20',rank,pose,path:rel,sha256:crypto.createHash('sha256').update(buf).digest('hex')});
}
const manifest={version:'22.0-golden-topdown',status:'approved-game-scale-baseline',size:[96,96],ranks,poses,variants:[{rank:'lean_commander',base:'commander',spawnChance:.25,stats:'commander'}],sprites};
fs.mkdirSync(path.join(root,'assets/targets_v202'),{recursive:true});
fs.writeFileSync(path.join(root,'assets/targets_v202/manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`thorn20 manifest: ${sprites.length} PNGs`);
