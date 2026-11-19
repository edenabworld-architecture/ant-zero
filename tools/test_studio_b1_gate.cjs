#!/usr/bin/env node
'use strict';
// Test-only forged fixtures deliberately live in os.tmpdir(), not in the game tree.
const fs=require('fs'),path=require('path'),os=require('os'),child=require('child_process'),assert=require('assert');
const ROOT=path.resolve(__dirname,'..');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'az-studio-b1-test-'));
const cp=(src,dest)=>{fs.mkdirSync(path.dirname(path.join(tmp,dest)),{recursive:true});fs.copyFileSync(path.join(ROOT,src),path.join(tmp,dest));};
const wr=(dest,content)=>{const destFull=path.join(tmp,dest);fs.mkdirSync(path.dirname(destFull),{recursive:true});fs.writeFileSync(destFull,content);};
const run=(stage)=>{const r=child.spawnSync(process.execPath,['tools/studio_gate.cjs','gate',stage],{cwd:tmp,encoding:'utf8'});
 assert.strictEqual(r.status===null?3:r.status,2,`${stage} must be BLOCKED in test fixture`);
 return JSON.parse(r.stdout);
};
try {
 cp('tools/studio_gate.cjs','tools/studio_gate.cjs');
 cp('tools/b1_art_preflight.py','tools/b1_art_preflight.py');
 cp('docs/studio/B0_APPLICABLE_STANDARDS_SHA256.json','docs/studio/B0_APPLICABLE_STANDARDS_SHA256.json');
 cp('AGENTS.md','AGENTS.md');
 cp('ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx','ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx');
 cp('ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf','ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf');
 // Old implementation accepted arbitrary 1280x720 PNG headers as art proof.
 for(const target of ['docs/studio/evidence/B1_queen_room_keyart.png','docs/studio/evidence/B1_vs_expedition.png'])
  cp('docs/hub/H1_expedition.png',target);
 wr('docs/studio/evidence/human_b0.txt','SIMULATED NOT USER AUTHORIZATION '.repeat(3));
 wr('docs/studio/evidence/human_b1.txt','SIMULATED NOT USER AUTHORIZATION '.repeat(3));
 wr('docs/studio/evidence/human_adr.txt','SIMULATED NOT USER AUTHORIZATION '.repeat(3));
 wr('production/gates/approvals.json',JSON.stringify({stages:{B0:{status:'APPROVED',reviewer:'test',review_evidence:'docs/studio/evidence/human_b0.txt',date:'test'},B1:{status:'APPROVED',reviewer:'test',review_evidence:'docs/studio/evidence/human_b1.txt',date:'test'}}}));
 wr('production/gates/adr_status.json',JSON.stringify({'ADR-001':{status:'APPROVED',selected_option:'A',decision_evidence:'docs/studio/evidence/human_adr.txt'}}));
 const b1=run('B1');
 const why=b1.checks.find(x=>x.stage==='B1').result[1];
 assert(why.toLowerCase().includes('pixel'),`Expected independent pixel check to block (reason: ${why})`);
 const release=run('RELEASE');
 assert.strictEqual(release.status,'BLOCKED');
 console.log(JSON.stringify({status:'PASS',test:'fake 1280x720 header + spoofed approval files cannot bypass B1 code/asset validation',rejection_reason:why,release:'BLOCKED'},null,2));
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
