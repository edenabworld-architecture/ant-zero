const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),base=path.join(root,'assets');
const files=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else files.push(p)}}walk(base);
const groups={},extensions={},sizes={},hashes=new Map(),badPng=[];
for(const file of files){
 const rel=path.relative(base,file).replaceAll('\\','/'),group=rel.split('/')[0],ext=path.extname(file).toLowerCase();
 groups[group]=(groups[group]||0)+1;extensions[ext]=(extensions[ext]||0)+1;
 const data=fs.readFileSync(file),hash=crypto.createHash('sha256').update(data).digest('hex');
 const prior=hashes.get(hash)||[];prior.push(rel);hashes.set(hash,prior);
 if(ext==='.png'){
  if(data.length<24||data.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'){badPng.push(rel);continue}
  const dim=data.readUInt32BE(16)+'x'+data.readUInt32BE(20);sizes[dim]=(sizes[dim]||0)+1;
 }
}
const duplicates=[...hashes.values()].filter(v=>v.length>1);
const sort=o=>Object.fromEntries(Object.entries(o).sort((a,b)=>b[1]-a[1]));
const report={schema:'ant-zero-s3-asset-inventory-v1',assetFiles:files.length,extensions:sort(extensions),groups:sort(groups),pngDimensions:sort(sizes),invalidPng:badPng,exactDuplicateGroups:duplicates.length,exactDuplicateFiles:duplicates.reduce((n,v)=>n+v.length,0),largestDuplicateGroups:duplicates.sort((a,b)=>b.length-a.length).slice(0,12)};
fs.writeFileSync(path.join(root,'S3_ASSET_INVENTORY.json'),JSON.stringify(report,null,2)+'\n');
console.log(`S3 inventory: ${files.length} files, ${badPng.length} invalid PNG, ${duplicates.length} exact duplicate groups`);
