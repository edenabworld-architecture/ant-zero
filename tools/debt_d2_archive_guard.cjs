#!/usr/bin/env node
'use strict';
// ANT//ZERO D2 reproducible audit (not an art approval and not a release gate).
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p));
const man=JSON.parse(read('docs/debt/D2_QUARANTINE_MANIFEST.json').toString('utf8'));
const htmlBytes=read('PLAY_ANT_ZERO_DIRECTIONAL.html');
const baseline=JSON.parse(read('production/gates/source_fingerprints.json').toString('utf8'));
assert.equal(crypto.createHash('sha256').update(htmlBytes).digest('hex'),baseline.sha256['PLAY_ANT_ZERO_DIRECTIONAL.html'],'HTML hash changed');
const html=htmlBytes.toString('utf8');
const loaded=[...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["'](modules\/[^"']+\.js)["']/gi)].map(m=>m[1]);
const files=fs.readdirSync(path.join(root,'modules')).filter(x=>x.endsWith('.js'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(man.items.length,8); assert.equal(loaded.length,188);
assert.equal(new Set(loaded).size,188); assert.equal(files.length,188);
assert.deepEqual(files.map(n=>'modules/'+n).sort(),loaded.slice().sort());
for(const item of man.items){
  assert(!fs.existsSync(path.join(root,item.original)),item.original+' not quarantined');
  assert(!loaded.includes(item.original),item.original+' still loaded');
  const data=read(item.quarantined);
  assert.equal(data.length,item.bytes,item.name+' size mismatch');
  assert.equal(sha(data),item.sha256,item.name+' hash mismatch');
}
// No new source/asset/approval edits during the quarantine itself.
assert.equal(JSON.parse(read('production/gates/approvals.json')).stages.B1.status,'PENDING');
const checks={passed:true,loadedScriptCount:loaded.length,activeModuleCount:files.length,quarantinedModules:man.items.length,quarantinedBytes:man.items.reduce((sum,x)=>sum+x.bytes,0),allArchivedHashesMatch:true,htmlUnaffected:sha(htmlBytes)===baseline.sha256['PLAY_ANT_ZERO_DIRECTIONAL.html'],b1ArtApproved:false};
console.log('D2_QUARANTINE_GUARD PASS',JSON.stringify(checks));
