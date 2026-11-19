#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),child=require('node:child_process');
const root=path.resolve(__dirname,'..');
const cmds=[
 {name:'locked_standards',args:['tools/studio_gate.cjs','standards']},
 {name:'protected_game_source',args:['tools/studio_gate.cjs','source']},
 {name:'baseline_source_static',args:['tools/verify_v361_static.cjs'],timeout:90000},
 {name:'isolated_save_and_render_smoke',args:['tools/verify_qa2_stability.cjs'],timeout:90000},
 {name:'chromium_hub_smoke',args:['tools/verify_v361_visual.cjs'],timeout:90000},
 {name:'d1_behavior_characterization_and_golden_guard',args:['tools/debt_d1_contract_guard.cjs'],timeout:90000},
 {name:'b1_approval_still_blocked',args:['tools/studio_gate.cjs','gate','B1'],expectedBlock:true}
];
const reports=[];for(const c of cmds){const t0=process.hrtime.bigint();const r=child.spawnSync(process.execPath,c.args,{cwd:root,encoding:'utf8',timeout:c.timeout||20000,maxBuffer:2*1024*1024});
 const ok=c.expectedBlock?r.status!==0&&/"status"\s*:\s*"BLOCKED"/.test(String(r.stdout)):r.status===0;
 reports.push({name:c.name,status:ok?(c.expectedBlock?'EXPECTED_BLOCK':'PASS'):'FAIL',exitCode:r.status,durationMs:Number(process.hrtime.bigint()-t0)/1e6,stdoutTail:String(r.stdout||'').slice(-1300),stderrTail:String(r.stderr||r.error?.message||'').slice(-1300)});
 console.log(`${ok?(c.expectedBlock?'EXPECTED_BLOCK':'PASS'):'FAIL'} ${c.name}`);
}
const output={schema:'antzero-d1-targeted-verification-v1',result:reports.some(r=>r.status==='FAIL')?'FAIL':'PASS',environment:{platform:process.platform,node:process.version},results:reports,fullSuite:'NOT_COMPLETED: prior full run timed out in native_route_1000_seeds; no full-suite PASS claimed',gameModulesModified:false,artApproval:'B1 PENDING',windowsManual:'NOT_RUN'};
fs.writeFileSync(path.join(root,'docs/debt/D1_targeted_results.json'),JSON.stringify(output,null,2)+'\n');process.exitCode=output.result==='PASS'?0:1;
