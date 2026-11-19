#!/usr/bin/env node
'use strict';
// Explicit recovery after an interrupted D2.1 compatibility command.
// Removes only byte-for-byte verified temporary copies and only for a stale lock.
// Intentionally refuses to overwrite/modify archive contents or unknown edits.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const man=JSON.parse(fs.readFileSync(path.join(root,'docs/debt/D2_QUARANTINE_MANIFEST.json'),'utf8'));
const lock=path.join(root,'legacy/.d2_compat_lock');
function fail(msg){console.error('[D2.1 RECOVERY BLOCKED] '+msg);process.exit(8)}
if(!fs.existsSync(lock))fail('no ownership lock; manually investigate before deleting possible user files');
let owner;
try{owner=JSON.parse(fs.readFileSync(lock,'utf8'))}catch{fail('invalid lock, manual investigation needed')}
if(!Number.isInteger(owner.pid)||owner.pid<1)fail('invalid owning pid');
try{process.kill(owner.pid,0);fail('owner process still exists; do not recover concurrently')}
catch(e){if(e.code==='EPERM')fail('owner process access denied; presumed alive');if(e.code!=='ESRCH')throw e}
const restored=[];
for(const i of man.items){
 const archive=path.join(root,i.quarantined),original=path.join(root,i.original);
 if(!fs.existsSync(archive)||sha(fs.readFileSync(archive))!==i.sha256)fail('archive integrity mismatch: '+i.name);
 if(fs.existsSync(original)){
  if(sha(fs.readFileSync(original))!==i.sha256)fail('modified original; preserve: '+i.name);
  restored.push(original);
 }
}
for(const original of restored)fs.unlinkSync(original);
fs.unlinkSync(lock);
console.log('D2_1_STALE_LOCK_RECOVERED',JSON.stringify({restoredCopiesRemoved:restored.length,archiveCount:man.items.length}));
