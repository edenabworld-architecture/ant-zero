#!/usr/bin/env node
'use strict';
/** D2.2 automated regression proof: archived legacy modules cannot influence the
 * currently loaded HTML's behavior. Both runs use the actual game JS + isolated
 * Chromium regression harness, not simulated gameplay and not human approval.
 * No game source, saved player data, assets or approval state are modified.
 */
const fs=require('node:fs');
const path=require('node:path');
const cp=require('node:child_process');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const fsRel=p=>path.join(root,p);
const man=JSON.parse(fs.readFileSync(fsRel('docs/debt/D2_QUARANTINE_MANIFEST.json'),'utf8'));
const baseline=JSON.parse(fs.readFileSync(fsRel('docs/debt/D1_expected_behavior.json'),'utf8'));
const reportFile='docs/debt/D2_2_RUNTIME_PARITY.json';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=fs.readFileSync(fsRel('PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
const includes=[...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["'](modules\/[^"']+\.js)["']/gi)].map(m=>m[1]);
const run=(args,timeout=180000)=>{
 const start=process.hrtime.bigint();
 const p=cp.spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',timeout,windowsHide:true,maxBuffer:2*1024*1024});
 return {exit:p.status,error:p.error?.message||'',durationMs:Math.round(Number(process.hrtime.bigint()-start)/1e6),stdout:p.stdout?.slice(-1000)||'',stderr:p.stderr?.slice(-1000)||''};
};
const checks={};
const issues=[];
function check(name,condition){checks[name]=Boolean(condition);if(!condition)issues.push(name);}
function state(){
 const r=JSON.parse(fs.readFileSync(fsRel('docs/debt/D1_behavior_lock_results.json'),'utf8'));
 const g=JSON.parse(fs.readFileSync(fsRel('docs/debt/D1_guard_results.json'),'utf8'));
 const extracted={};
 for(const [name,value] of Object.entries(baseline.stableObservedFields)){
  const i=name.indexOf('.');const v=r.observations?.[name.slice(0,i)]?.observed?.[name.slice(i+1)];
  extracted[name]=v;
 }
 return {passed:r.passed,checks:r.checks,exceptions:r.exceptions,observations:extracted,total:r.totalChecks,guard:g.passed,deltaHp:g.knownHpDelta,scriptCount:r.scriptLoadedCount};
}
const initialSourceHash=sha(html);
const originalHashes=man.items.map(item=>sha(fs.readFileSync(fsRel(item.quarantined))));
const activeHashes=includes.map(p=>sha(fs.readFileSync(fsRel(p))));
let normal=null,withLegacy=null;
try{
 check('exactly_188_runtime_scripts',includes.length===188&&new Set(includes).size===188);
 check('exactly_eight_archived',man.items.length===8);
 check('no_archived_module_in_html',man.items.every(item=>!includes.includes(item.original)));
 check('no_restored_modules_before',man.items.every(item=>!fs.existsSync(fsRel(item.original))));
 check('archive_hashes_match_manifest',man.items.every((item,i)=>item.sha256===originalHashes[i]));
 if(issues.length)throw Error('preflight refused '+issues.join(','));
 const normalRun=run(['tools/debt_d1_contract_guard.cjs']);
 check('normal_browser_regression_exit_pass',normalRun.exit===0&&!normalRun.error);
 if(normalRun.exit!==0)throw Error('normal regression failed: '+normalRun.stderr);
 normal=state();
 check('normal_58_plus_23_observations',normal.guard&&normal.passed&&normal.total>=58&&Object.keys(normal.observations).length===23);
 check('normal_no_uncaught_browser_exceptions',Array.isArray(normal.exceptions)&&normal.exceptions.length===0);
 const legacyRun=run(['tools/debt_d2_with_legacy.cjs','--','node','tools/debt_d1_contract_guard.cjs']);
 check('temporary_legacy_browser_regression_exit_pass',legacyRun.exit===0&&!legacyRun.error);
 if(legacyRun.exit!==0)throw Error('temporary restored regression failed: '+legacyRun.stderr);
 withLegacy=state();
 check('restored_58_plus_23_observations',withLegacy.guard&&withLegacy.passed&&withLegacy.total>=58&&Object.keys(withLegacy.observations).length===23);
 check('restored_no_uncaught_browser_exceptions',Array.isArray(withLegacy.exceptions)&&withLegacy.exceptions.length===0);
 check('same_pass_fail_map',JSON.stringify(normal.checks)===JSON.stringify(withLegacy.checks));
 check('same_23_golden_fields',JSON.stringify(normal.observations)===JSON.stringify(withLegacy.observations));
 check('same_exact_hp_checkpoint',normal.deltaHp===0&&withLegacy.deltaHp===0);
 check('same_script_count_188',normal.scriptCount===188&&withLegacy.scriptCount===188);
 check('no_restored_modules_after',man.items.every(item=>!fs.existsSync(fsRel(item.original))));
 check('no_legacy_lock_after',!fs.existsSync(fsRel('legacy/.d2_compat_lock')));
 check('archive_original_hashes_intact',man.items.every((item,i)=>sha(fs.readFileSync(fsRel(item.quarantined)))===originalHashes[i]));
 check('html_byte_identity',sha(fs.readFileSync(fsRel('PLAY_ANT_ZERO_DIRECTIONAL.html')))===initialSourceHash);
 check('188_runtime_source_hashes_intact',includes.every((p,i)=>sha(fs.readFileSync(fsRel(p)))===activeHashes[i]));
 check('b1_gate_state_valid',['PENDING','APPROVED'].includes(JSON.parse(fs.readFileSync(fsRel('production/gates/approvals.json'),'utf8')).stages.B1.status));
 const report={schema:'antzero-d2-2-runtime-parity-v1',source:'D2.1 compatibility-safe ZIP',status:issues.length?'FAIL':'AUTOTEST_PASS',checks,regression:{normal:{ms:normalRun.durationMs,assertions:normal.total},temporaryRestored:{ms:legacyRun.durationMs,assertions:withLegacy.total}},scriptCount:includes.length,archiveCount:man.items.length,gameHTMLSha256:initialSourceHash,knownLimitations:['Chromium uses inline game scripts with isolated in-memory storage; not a true HTTP network request trace','No historical 3-generation save files were supplied','No Windows human manual play','B1 art review and D2 permanent deletion require human signoff'],issues};
 fs.writeFileSync(fsRel(reportFile),JSON.stringify(report,null,2)+'\n');
 console.log('D2_2_RUNTIME_PARITY',report.status,Object.values(checks).filter(Boolean).length+'/'+Object.keys(checks).length,'checks; restored modules must not change the observed 58+ gameplay checks / 23 locked fields');
} catch(e){
 issues.push(e.message||String(e));
 const report={schema:'antzero-d2-2-runtime-parity-v1',status:'FAIL',checks,issues};
 fs.writeFileSync(fsRel(reportFile),JSON.stringify(report,null,2)+'\n');
 console.error('D2_2_RUNTIME_PARITY_FAIL',issues);
} finally {
 if(issues.length)process.exitCode=1;
}
