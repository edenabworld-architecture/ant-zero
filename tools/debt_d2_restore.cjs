#!/usr/bin/env node
'use strict';
// Reverses D2 quarantine; opt-in only. Does not overwrite conflicts.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const m=JSON.parse(fs.readFileSync(path.join(root,'docs/debt/D2_QUARANTINE_MANIFEST.json'),'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
for (const i of m.items){
 const src=path.join(root,i.quarantined),dst=path.join(root,i.original);
 if(fs.existsSync(dst))throw new Error('Conflict, no overwrite: '+i.original);
 if(!fs.existsSync(src))throw new Error('Backup missing: '+i.quarantined);
 if(sha(fs.readFileSync(src))!==i.sha256)throw new Error('Checksum mismatch: '+i.name);
}
for(const i of m.items){fs.copyFileSync(path.join(root,i.quarantined),path.join(root,i.original));}
console.log('D2 original module paths restored (8 exact SHA-256 copies); archives retained.');
