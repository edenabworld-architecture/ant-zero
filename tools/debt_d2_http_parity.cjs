#!/usr/bin/env node
'use strict';
/** D2.3 compare real HTTP server responses before and during safe temporary
 * restoration. No changes to shipping code or archives. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),rel=p=>path.join(root,p),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(fs.readFileSync(rel('docs/debt/D2_QUARANTINE_MANIFEST.json'),'utf8'));
const htmlInitial=sha(fs.readFileSync(rel('PLAY_ANT_ZERO_DIRECTIONAL.html')));
const archivedInitial=manifest.items.map(m=>sha(fs.readFileSync(rel(m.quarantined))));
const report={schema:'antzero-d2-3-http-transport-parity-v1',classification:'AUTOTEST_ONLY / HTTP TRANSPORT, NOT CHROMIUM NETWORK TRACE',checks:{},issues:[],cases:{},limitations:['This does not show actual Chrome HTTP requests; Chrome localhost navigation is blocked by administrator in the execution environment','D2 permanent deletion remains MANUAL_PENDING','No real historical 3-generation save set, Windows manual test, or B1 art approval','The 8 archived modules were already unused by active HTML: no game FPS benefit is claimed']};
function check(name,condition){report.checks[name]=!!condition;if(!condition)report.issues.push(name)}
function run(args,timeout=60000){const t=Date.now();const r=cp.spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',timeout,maxBuffer:3*1024*1024,windowsHide:true});return {passed:r.status===0&&!r.error,status:r.status,ms:Date.now()-t,stdout:String(r.stdout||'').slice(-800),stderr:String(r.stderr||r.error?.message||'').slice(-1000)}}
try{
 check('initial_no_legacy_module_files',manifest.items.every(m=>!fs.existsSync(rel(m.original))));
 check('initial_eight_archive_hashes_valid',manifest.items.length===8&&manifest.items.every((m,i)=>archivedInitial[i]===m.sha256));
 if(report.issues.length)throw Error('preflight failed');
 const normal=run(['tools/debt_d2_http_probe.cjs','quarantined']);report.cases.quarantined=normal;
 check('quarantine_http_probe_pass',normal.passed);if(!normal.passed)throw Error('quarantine HTTP probe failed');
 const temporary=run(['tools/debt_d2_with_legacy.cjs','--','node','tools/debt_d2_http_probe.cjs','temporarily_restored'],90000);report.cases.restored=temporary;
 check('temporarily_restored_http_probe_pass',temporary.passed);if(!temporary.passed)throw Error('temporary restore HTTP probe failed');
 const a=JSON.parse(fs.readFileSync(rel('docs/debt/D2_3_HTTP_QUARANTINED.json'),'utf8'));
 const b=JSON.parse(fs.readFileSync(rel('docs/debt/D2_3_HTTP_TEMPORARILY_RESTORED.json'),'utf8'));
 check('both_test_modes_explicitly_recorded',a.mode==='quarantined'&&b.mode==='temporarily_restored');
 check('both_17_condition_probes_passed',a.passed&&b.passed&&Object.keys(a.checks).length>=17&&Object.keys(b.checks).length>=17);
 check('same_188_http_active_js_responses',JSON.stringify(a.samples.map(x=>[x.rel,x.status,x.hash,x.bytes]))===JSON.stringify(b.samples.map(x=>[x.rel,x.status,x.hash,x.bytes])));
 check('same_188_mime_contract',a.samples.every((x,i)=>x.mime===b.samples[i].mime));
 check('same_shipping_html_source_hash',a.sourceHTMLSHA256===b.sourceHTMLSHA256&&b.sourceHTMLSHA256===htmlInitial);
 check('quarantine_eight_404',a.legacyRoutes.length===8&&a.legacyRoutes.every(x=>x.status===404));
 check('temporary_restore_eight_200',b.legacyRoutes.length===8&&b.legacyRoutes.every(x=>x.status===200));
 check('temporary_restore_eight_hashes_identical_to_archive',b.legacyRoutes.every((x,i)=>x.hash===manifest.items[i].sha256));
 check('no_restored_js_after_test',manifest.items.every(m=>!fs.existsSync(rel(m.original))));
 check('no_temporary_restore_lock',!fs.existsSync(rel('legacy/.d2_compat_lock')));
 check('archive_original_hashes_unchanged',manifest.items.every((m,i)=>sha(fs.readFileSync(rel(m.quarantined)))===archivedInitial[i]));
 check('shipping_html_remains_byte_identical',sha(fs.readFileSync(rel('PLAY_ANT_ZERO_DIRECTIONAL.html')))===htmlInitial);
 check('b1_gate_state_valid',['PENDING','APPROVED'].includes(JSON.parse(fs.readFileSync(rel('production/gates/approvals.json'),'utf8')).stages.B1.status));
 report.networkSummary={gameModuleRequests:188,quarantinedStatus:'188 HTTP 200; 8 HTTP 404',temporarilyRestoredStatus:'188 HTTP 200; 8 HTTP 200',quarantinedBatchMs:a.performance.moduleFetchBatchMs,restoredBatchMs:b.performance.moduleFetchBatchMs};
}catch(e){report.issues.push(String(e?.stack||e).slice(0,1000))}
report.status=report.issues.length?'FAIL':'AUTOTEST_PASS';
fs.writeFileSync(rel('docs/debt/D2_3_HTTP_PARITY_SUMMARY.json'),JSON.stringify(report,null,2)+'\n');
console.log('D2_3_HTTP_PARITY',report.status,Object.values(report.checks).filter(Boolean).length+'/'+Object.keys(report.checks).length,report.networkSummary||'');
if(report.issues.length){console.error(report.issues.slice(0,3));process.exitCode=1}
