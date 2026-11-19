#!/usr/bin/env node
'use strict';
/** Technical gate for perspective study only; never certifies art or human sign-off. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.resolve(__dirname,'..');
const read=(p)=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const hash=(p)=>crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,p))).digest('hex');
const report=read('docs/studio/evidence/ADR001_LAYOUT_VALIDATION.json');
const approvals=read('production/gates/approvals.json');
const adrs=read('production/gates/adr_status.json');
const fails=[];
for(const f of report.evidence){
  const p=path.join(ROOT,f.path);
  if(!fs.existsSync(p)){fails.push('missing '+f.path);continue;}
  const b=fs.readFileSync(p);
  if(b.length<24||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')fails.push('non-PNG '+f.path);
  if(b.readUInt32BE(16)!==f.size[0]||b.readUInt32BE(20)!==f.size[1])fails.push('dimension '+f.path);
  if(hash(f.path)!==f.sha256)fails.push('hash mismatch '+f.path);
}
if(approvals.stages.B0.status!=='APPROVED')fails.push('B0 not recorded approved');
if(approvals.stages.B1.status!=='PENDING')fails.push('B1 must remain pending in preproduction');
if(adrs['ADR-001'].status!=='PROPOSED')fails.push('ADR-001 proposal must not self-approve');
if(!report.variant_A.navigable)fails.push('variant A walkable path did not validate');
for(const f of ['AGENTS.md','ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx','ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf'])
 if(!fs.existsSync(path.join(ROOT,f)))fails.push('missing master '+f);
console.log(JSON.stringify({technical_gate:fails.length?'FAIL':'PASS',art_gate:'NOT EVALUATED',stage_B0:'RECORDED USER SIGNOFF',stage_B1:'BLOCKED',adr_001:'PROPOSED',verified_images:report.evidence.length,errors:fails},null,2));
process.exitCode=fails.length?2:0;
