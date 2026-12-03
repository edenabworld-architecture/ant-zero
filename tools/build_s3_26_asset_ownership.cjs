#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),htmlFile=path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html');
const html=fs.readFileSync(htmlFile,'utf8');
const modules=[...html.matchAll(/<script\b([^>]*)>/gi)].map(m=>m[1].match(/\bsrc=["']([^"']+\.js)["']/i)?.[1]).filter(Boolean).map(s=>s.split('?')[0]);
const sources=[['PLAY_ANT_ZERO_DIRECTIONAL.html',html],...modules.map(rel=>[rel,fs.readFileSync(path.resolve(root,rel),'utf8')])];
const staticRefs=new Map(),dynamicRoots=new Map();
const add=(map,key,owner)=>{if(!map.has(key))map.set(key,new Set());map.get(key).add(owner)};
for(const [owner,src] of sources){
  for(const m of src.matchAll(/assets\/[A-Za-z0-9_./$+{}-]+/g)){
    const raw=m[0];
    const dynamic=/\$\{|\+|\}/.test(raw)||!/[.]([a-z0-9]{2,5})$/i.test(raw);
    if(dynamic){
      const cut=raw.search(/\$\{|\+|\}/); let rootPath=(cut>=0?raw.slice(0,cut):raw);
      if(!rootPath.endsWith('/'))rootPath=rootPath.slice(0,rootPath.lastIndexOf('/')+1);
      if(rootPath) add(dynamicRoots,rootPath,owner);
    } else add(staticRefs,raw,owner);
  }
}
const assetRoot=path.join(root,'assets'),files=[];
function walk(dir){for(const ent of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,ent.name);if(ent.isDirectory())walk(p);else files.push(p)}}
walk(assetRoot);
const rel=p=>path.relative(root,p).replaceAll('\\','/');
const existing=new Set(files.map(rel));
const missingAll=[...staticRefs.keys()].filter(p=>!existing.has(p)).sort();
const missingOptional=missingAll.filter(p=>/\.(ttf|woff2?|otf)$/i.test(p));
const missingStatic=missingAll.filter(p=>!missingOptional.includes(p));
const dynamicRootList=[...dynamicRoots.keys()].sort();
const owned=new Set([...staticRefs.keys()].filter(p=>existing.has(p)));
for(const p of existing)if(dynamicRootList.some(r=>p.startsWith(r)))owned.add(p);
const excludedRoots=['assets/player_candidates/','art_sources/','previews/'];
const orphanCandidates=[...existing].filter(p=>!owned.has(p)&&!excludedRoots.some(r=>p.startsWith(r))).sort();
const hashes=new Map();
for(const file of files){const r=rel(file),h=crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');const list=hashes.get(h)||[];list.push(r);hashes.set(h,list)}
const exactDuplicateGroups=[...hashes.values()].filter(v=>v.length>1).sort((a,b)=>b.length-a.length);
const report={schema:'ant-zero-s3-asset-ownership-v1',entry:'PLAY_ANT_ZERO_DIRECTIONAL.html',moduleCount:modules.length,modules,staticReferences:[...staticRefs.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([asset,owners])=>({asset,owners:[...owners].sort()})),dynamicRoots:dynamicRootList.map(rootPath=>({root:rootPath,owners:[...dynamicRoots.get(rootPath)].sort()})),missingStatic,missingOptional,assetFiles:existing.size,ownedAssetFiles:owned.size,orphanCandidates,excludedRoots,exactDuplicateGroups,summary:{missingStatic:missingStatic.length,missingOptional:missingOptional.length,orphanCandidates:orphanCandidates.length,exactDuplicateGroups:exactDuplicateGroups.length}};
fs.writeFileSync(path.join(root,'S3_ASSET_OWNERSHIP.json'),JSON.stringify(report,null,2)+'\n');
console.log(`S3-26 ownership: ${modules.length} modules, ${existing.size} assets, ${missingStatic.length} mandatory missing, ${missingOptional.length} optional font refs, ${orphanCandidates.length} orphan candidates, ${exactDuplicateGroups.length} duplicate groups`);
