#!/usr/bin/env node
'use strict';

const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');

const root=path.resolve(__dirname,'..');
const reportRel='docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json';
const reportPath=path.join(root,reportRel);
const startedAt=new Date();
const mode=(process.argv.includes('--quick')?'quick':'full');

function hash(rel){return crypto.createHash('sha256').update(fs.readFileSync(path.join(root,rel))).digest('hex')}
function tail(value,limit=5000){const text=String(value||'').replace(/\r\n/g,'\n');return text.length<=limit?text:text.slice(-limit)}
function probe(program,args){const r=spawnSync(program,args,{cwd:root,encoding:'utf8',windowsHide:true,timeout:15000});return !r.error&&r.status===0}
function findPython(){
 const sibling=path.resolve(path.dirname(process.execPath),'..','..','python',process.platform==='win32'?'python.exe':'python');
 const candidates=[[process.env.AZ_PYTHON,[]],[sibling,[]]];
 const launcher=path.join(root,'VERIFY_B2_QA13.bat');
 if(fs.existsSync(launcher)){
  const match=fs.readFileSync(launcher,'utf8').match(/set\s+"AZ_PY=([^"]+)"/i);
  if(match)candidates.push([match[1],[]]);
 }
 if(process.platform==='win32'){
  const apps=path.join(process.env.ProgramFiles||'C:\\Program Files','WindowsApps');
  try{
   for(const runtime of fs.readdirSync(apps).filter(n=>n.startsWith('OpenAI.CodexPrimaryRuntime.')).sort().reverse())
    candidates.push([path.join(apps,runtime,'dependencies','python','python.exe'),[]]);
  }catch{}
  candidates.push(['py',['-3']],['python',[]],['python3',[]]);
 }else candidates.push(['python3',[]],['python',[]]);
 for(const [program,prefix] of candidates)if(program&&probe(program,[...prefix,'--version'])&&probe(program,[...prefix,'-c','import PIL']))return{program,prefix};
 return null;
}

const python=findPython();
const node=(script,...args)=>({program:process.execPath,args:[script,...args]});
const py=(script,...args)=>python?({program:python.program,args:[...python.prefix,script,...args]}):({missing:'Python 3'});
const suites=[
 {id:'standards_integrity',group:'governance',...node('tools/studio_gate.cjs','standards')},
 {id:'baseline_source_lock',group:'governance',...node('tools/studio_gate.cjs','source')},
 {id:'source_inventory',group:'governance',...node('tools/studio_gate.cjs','inventory')},
 {id:'b0_recorded_approval',group:'governance',...node('tools/studio_gate.cjs','gate','B0')},
 {id:'b1_recorded_approval',group:'governance',...node('tools/studio_gate.cjs','gate','B1')},
 {id:'b2_recorded_approval',group:'governance',...node('tools/studio_gate.cjs','gate','B2')},
 {id:'b3_expected_block',group:'governance',expect:'BLOCKED',...node('tools/studio_gate.cjs','gate','B3')},
 {id:'master_standard_tamper_test',group:'governance',...node('tools/test_master_standard_gate.cjs')},
 {id:'b1_gate_bypass_test',group:'governance',...node('tools/test_studio_b1_gate.cjs')},
 {id:'b2_direct_visual_evidence',group:'b2_runtime_art',...node('tools/visual_review_gate.cjs','B2')},
 {id:'b3_direct_visual_evidence',group:'b3_hive_space',...node('tools/visual_review_gate.cjs','B3')},
 {id:'qa2_isolated_save_and_memory',group:'stability',...node('tools/verify_qa2_stability.cjs'),timeout:120000},
 {id:'b3_1_room_layout_contract',group:'b3_hive_space',...node('tools/verify_b3_1_layout.cjs'),timeout:30000},
 {id:'current_source_static',group:'current_build',...node('tools/verify_v361_static.cjs'),timeout:180000},
 {id:'current_windows_browser',group:'current_build',...node('tools/verify_v361_visual.cjs','--b3'),timeout:240000},
 {id:'production_map_1000_seeds',group:'expedition',...node('tools/verify_v331_production_maps.cjs'),timeout:180000},
 {id:'native_route_1000_seeds',group:'expedition',...node('tools/verify_v342_native_route.cjs'),timeout:180000},
 {id:'rect_room_2048_seeds',group:'expedition',...node('tools/verify_v331_rect_rooms.cjs'),timeout:180000},
 {id:'white_matte_runtime',group:'combat_integrity',...node('tools/verify_v332_white_matte_runtime.cjs'),timeout:180000},
 {id:'d1_regression_behavior_lock',group:'debt',...node('tools/debt_d1_contract_guard.cjs'),timeout:180000},
 {id:'d2_2_quarantine_runtime_parity',group:'debt',...node('tools/debt_d2_runtime_parity.cjs'),timeout:180000},
 {id:'d2_3_shipping_http_transport_parity',group:'debt',...node('tools/debt_d2_http_parity.cjs'),timeout:150000},
 {id:'d2_4_isolated_game_pixel_parity',group:'debt',...node('tools/debt_d2_visual_parity.cjs'),timeout:180000},
 {id:'a0_reference_lock',group:'b1_technical_only',...py('tools/b1_a0_reference_lock.py','verify'),timeout:120000},
 {id:'a0_reference_lock_tests',group:'b1_technical_only',...py('tools/test_b1_a0_reference_lock.py'),timeout:120000},
 {id:'b1_preflight',group:'b1_technical_only',...py('tools/b1_art_preflight.py','verify'),timeout:120000},
 {id:'b1_preflight_tests',group:'b1_technical_only',...py('tools/test_b1_art_preflight.py'),timeout:180000},
 {id:'b1_keyart_reproducibility',group:'b1_technical_only',...py('tools/test_b1_keyart_repro.py'),timeout:180000},
 {id:'b1_ordered_layout_contract',group:'b1_technical_only',...py('tools/test_b1_ordered_layout.py'),timeout:120000},
 {id:'b1_queen_anatomy_contract',group:'b1_technical_only',...py('tools/test_b1_queen_anatomy.py'),timeout:120000},
 {id:'b1_environment_morphology_contract',group:'b1_technical_only',...py('tools/test_b1_environment_morphology.py'),timeout:120000},
 {id:'b2_qa13_claude_runtime_art_technical',group:'b2_runtime_art',...py('tools/test_b2_qa13_runtime_art.py'),timeout:120000},
 {id:'b2_qa13_source_preservation',group:'b2_runtime_art',...py('tools/verify_qa13_source_preservation.py'),timeout:240000}
];

const selected=mode==='quick'?suites.filter(s=>['governance','current_build'].includes(s.group)):suites;
const results=[];
for(const suite of selected){
 const t0=process.hrtime.bigint();
 let item={id:suite.id,group:suite.group,status:'FAIL',exitCode:null,durationMs:0,command:null,stdout:'',stderr:''};
 if(suite.missing){item.status='FAIL';item.stderr=suite.missing;}
 else{
  item.command=[suite.program,...suite.args].join(' ');
  const run=spawnSync(suite.program,suite.args,{cwd:root,encoding:'utf8',windowsHide:true,timeout:suite.timeout||120000,maxBuffer:32*1024*1024});
  item.exitCode=run.status;
  item.stdout=tail(run.stdout);
  item.stderr=tail(run.stderr||run.error?.stack||run.error?.message||'');
  if(suite.expect==='BLOCKED'){
   const blocked=run.status!==0&&/"status"\s*:\s*"BLOCKED"/.test(String(run.stdout));
   item.status=blocked?'EXPECTED_BLOCK':'FAIL';
   if(run.status===0)item.stderr=tail(item.stderr+`\n${suite.id} unexpectedly passed despite its pending user approval.`);
  }else item.status=run.status===0&&!run.error?'PASS':'FAIL';
 }
 item.durationMs=Number(process.hrtime.bigint()-t0)/1e6;
 results.push(item);
 console.log(`${item.status.padEnd(14)} ${item.id} ${item.durationMs.toFixed(1)} ms`);
}

let stabilityEvidence=null;
try{stabilityEvidence=JSON.parse(fs.readFileSync(path.join(root,'docs/studio/evidence/logs/QA2_STABILITY_REPORT.json'),'utf8'))}catch{}
let browserEvidence=null;
const browserReport=path.join(root,'tools/VERIFY_B3_BROWSER_REPORT.json');
try{browserEvidence=JSON.parse(fs.readFileSync(browserReport,'utf8'))}catch{}
const failed=results.filter(r=>r.status==='FAIL');
const finishedAt=new Date();
const report={
 schema:'antzero-qa-orchestrator-v1',
 build:'30.61',
 axis:'B3 organic 3x3 hive chambers',
 mode,
 startedAt:startedAt.toISOString(),
 finishedAt:finishedAt.toISOString(),
 elapsedMs:finishedAt-startedAt,
 environment:{platform:process.platform,release:os.release(),arch:process.arch,node:process.version,python:python?`${python.program} ${python.prefix.join(' ')}`.trim():'MISSING',cpu:os.cpus()[0]?.model||'unknown',logicalCpus:os.cpus().length,totalMemoryBytes:os.totalmem()},
 source:{htmlSha256:hash('PLAY_ANT_ZERO_DIRECTIONAL.html'),agentsSha256:hash('AGENTS.md'),runnerSha256:hash('tools/verify_latest.cjs')},
 summary:{autoGate:failed.length?'FAIL':'PASS',passed:results.filter(r=>r.status==='PASS').length,expectedBlocked:results.filter(r=>r.status==='EXPECTED_BLOCK').length,failed:failed.length,total:results.length,releaseReady:false},
 classification:{art:'B1_APPROVED; B2_APPROVED; B3.1_INTERIOR_CHANGE_USER_VISUAL_PENDING',gameplay:'B3_3X3_NAVIGATION_CAMERA_MINIMAP_AUTOMATED_PASS',save:'SYNTHETIC_FIXTURES_ONLY; THREE_REAL_GENERATIONS_NOT_RUN',performance:'WORK_AUTOMATION_ONLY; LONG_PLAY_EXTERNAL_QA',windowsManualPlay:'OUT_OF_SCOPE_BY_DIRECTOR',release:'BLOCKED_BY_B3_USER_APPROVAL'},
 optimization:{duplicateHistoricalSuitesSkipped:true,obsoleteExactVersionSuitesSkipped:true,rejectedB1CandidateRebuildsSkipped:['QA9','QA10','QA11'],approvedQA12ComparedDirectlyByB2Suite:true,serialExecutionPreventsPortCollision:true,outputTailLimit:5000,gameRuntimeFilesModified:true,authorizedRuntimeFiles:['modules/hive_claude_slice_v359.js','modules/hive_native_parity_v361.js']},
 browserEvidence:browserEvidence?{passed:browserEvidence.passed,performance:browserEvidence.performance,failures:browserEvidence.failures,errors:browserEvidence.errors}:null,
 stabilityEvidence:stabilityEvidence?{passed:stabilityEvidence.passed,checks:stabilityEvidence.checks,acceleratedRenderFrames:stabilityEvidence.acceleratedRenderFrames,stats:stabilityEvidence.stats,classification:stabilityEvidence.classification}:null,
 results
};
fs.mkdirSync(path.dirname(reportPath),{recursive:true});
fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
console.log(`REPORT ${reportRel}`);
console.log(`AUTO ${report.summary.autoGate}; RELEASE ${report.classification.release}; ${report.summary.passed}/${report.summary.total} pass, ${report.summary.expectedBlocked} expected block, ${report.summary.failed} fail`);
process.exitCode=failed.length?1:0;

