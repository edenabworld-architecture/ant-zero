#!/usr/bin/env node
'use strict';
/** Fails on a changed observed behavior or failing browser invariant. Baseline is immutable by default. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
const e=JSON.parse(fs.readFileSync(path.join(root,'docs/debt/D1_expected_behavior.json'),'utf8'));
const t0=process.hrtime.bigint();
const test=cp.spawnSync(process.execPath,['tools/debt_d1_behavior_lock.cjs'],{cwd:root,encoding:'utf8',timeout:180000,maxBuffer:2*1024*1024});
const location='docs/debt/D1_behavior_lock_results.json';
const r=JSON.parse(fs.readFileSync(path.join(root,location),'utf8'));
const failures=[];
if(test.error)failures.push('browser runner '+String(test.error));
if(test.status!==0)failures.push('behavior runner nonzero exit '+test.status);
if(!r.passed||r.totalChecks<e.expectedAssertionsAtLeast)failures.push('browser assertions '+r.passedChecks+'/'+r.totalChecks);
for(const [name,value] of Object.entries(e.stableObservedFields)){
 const split=name.indexOf('.'),group=name.slice(0,split),field=name.slice(split+1),actual=r.observations?.[group]?.observed?.[field];
 if(JSON.stringify(actual)!==JSON.stringify(value))failures.push(`${name}: expected ${JSON.stringify(value)} got ${JSON.stringify(actual)}`);
}
const hpDelta=r.observations?.checkpoint_resume?.observed?.deltaHp;
if(!Number.isFinite(hpDelta)||Math.abs(hpDelta)>e.allowedLiveHpRestorationDeltaAbs)failures.push('checkpoint HP discrepancy over allowed bound: '+hpDelta);
const out={schema:'antzero-d1-contract-guard-v1',passed:failures.length===0,baselineSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'docs/debt/D1_expected_behavior.json'))).digest('hex'),observedSourceSha256:r.sourceSha256,baselineSourceSha256:e.sourceSha256,expectedFields:Object.keys(e.stableObservedFields).length,assertions:r.totalChecks,assertionsPassed:r.passedChecks,knownHpDelta:hpDelta,elapsedMs:Number(process.hrtime.bigint()-t0)/1e6,regressionFailures:failures,classification:{gameplay:'AUTOMATED_CHARACTERIZATION_ONLY',save:'SYNTHETIC_FIXTURES_ONLY',art:'B1_NOT_APPROVED',windowsManual:'NOT_RUN',release:'BLOCKED'}};
fs.writeFileSync(path.join(root,'docs/debt/D1_guard_results.json'),JSON.stringify(out,null,2)+'\n');
console.log(`D1 contract-guard ${out.passed?'PASS':'FAIL'}; ${out.assertionsPassed}/${out.assertions} invariants; ${out.expectedFields} golden fields; ${out.elapsedMs.toFixed(1)} ms`);
if(failures.length)console.error(failures.slice(0,18));process.exitCode=failures.length?1:0;
