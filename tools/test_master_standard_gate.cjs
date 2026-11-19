#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),child=require('child_process'),assert=require('assert');
const ROOT=path.resolve(__dirname,'..');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'az-master-standard-test-'));
const copy=(relative)=>{const to=path.join(tmp,relative);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(ROOT,relative),to);};
const run=(args)=>child.spawnSync(process.execPath,['tools/studio_gate.cjs',...args],{cwd:tmp,encoding:'utf8'});
try{
 for(const relative of [
  'tools/studio_gate.cjs',
  'production/gates/approvals.json',
  'docs/studio/B0_APPLICABLE_STANDARDS_SHA256.json',
  'AGENTS.md',
  'ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx',
  'ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf'
 ])copy(relative);
 const clean=run(['standards']);
 assert.strictEqual(clean.status,0,clean.stderr||clean.stdout);
 assert.strictEqual(JSON.parse(clean.stdout).status,'PASS');
 fs.appendFileSync(path.join(tmp,'AGENTS.md'),'\nSIMULATED TAMPER\n');
 const altered=run(['standards']);
 assert.strictEqual(altered.status,2,altered.stderr||altered.stdout);
 assert(JSON.parse(altered.stdout).failed.some(item=>item.includes('AGENTS.md')));
 const blocked=run(['gate','B0']);
 assert.strictEqual(blocked.status,2,blocked.stderr||blocked.stdout);
 assert(JSON.parse(blocked.stdout).checks[0].result[1].includes('master standards integrity failed'));
 console.log(JSON.stringify({status:'PASS',test:'locked AGENTS/DOCX/PDF pass; altered AGENTS blocks standards and B0 gate'},null,2));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
