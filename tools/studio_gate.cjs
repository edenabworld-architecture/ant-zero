#!/usr/bin/env node
'use strict';
// ANT//ZERO studio governance gate. No game JS/assets are modified.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),child=require('child_process');
const root=path.resolve(__dirname,'..');
const readJSON=(p)=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const exists=(p)=>fs.existsSync(path.join(root,p));
const hash=(p)=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const current=readJSON('production/gates/approvals.json');
function pythonCandidates(args){
 const rows=[];
 const add=(program,prefix=[])=>{if(program&&!rows.some(([p])=>p===program))rows.push([program,[...prefix,...args]])};
 add(process.env.AZ_PYTHON);
 const launcher=path.join(root,'VERIFY_B2_QA13.bat');
 if(fs.existsSync(launcher)){
  const match=fs.readFileSync(launcher,'utf8').match(/set\s+"AZ_PY=([^"]+)"/i);
  if(match)add(match[1]);
 }
 if(process.platform==='win32'){
  const apps=path.join(process.env.ProgramFiles||'C:\\Program Files','WindowsApps');
  try{
   const runtimes=fs.readdirSync(apps).filter(n=>n.startsWith('OpenAI.CodexPrimaryRuntime.')).sort().reverse();
   for(const runtime of runtimes)add(path.join(apps,runtime,'dependencies','python','python.exe'));
  }catch{}
  add(path.join(process.env.LOCALAPPDATA||'', 'Python','bin','python.exe'));
  add('py',['-3']);
  add('python');
  add('python3');
 }else{
  add('python3');
  add('python');
 }
 return rows;
}
function standardsCheck(){
 const manifestPath='docs/studio/B0_APPLICABLE_STANDARDS_SHA256.json';
 const required=['AGENTS.md','ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx','ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.pdf'];
 const failed=[];
 if(!exists(manifestPath))return ['MISSING '+manifestPath];
 let manifest;
 try{manifest=readJSON(manifestPath)}catch(e){return ['INVALID '+manifestPath+': '+e.message]}
 for(const p of required){
  const expected=manifest[p];
  if(!expected||!expected.sha256||!Number.isInteger(expected.bytes)){failed.push('UNDECLARED '+p);continue}
  if(!exists(p)){failed.push('MISSING '+p);continue}
  const actualBytes=fs.statSync(path.join(root,p)).size;
  if(actualBytes!==expected.bytes)failed.push(`SIZE ${p}: ${actualBytes} != ${expected.bytes}`);
  if(hash(p)!==String(expected.sha256).toLowerCase())failed.push('CHANGED '+p);
 }
 return failed;
}
function gate(n){
 const standardsFailed=standardsCheck();
 if(standardsFailed.length)return ['BLOCKED',`absolute master standards integrity failed: ${standardsFailed.join('; ')}`];
 const k=current.stages[n];
 if(!k){return ['BLOCKED',`unknown stage ${n}`]}
 const v=String(k.status||'').toUpperCase();
 if(v!=='APPROVED')return ['BLOCKED',`${n} approval is ${v||'missing'}; user sign-off required`];
 // B1+ gate also requires a separate explicit viewpoint/topology ADR. B0 acceptance
 // does not confer this authorization, nor subjective art acceptance.
 if(n!=='B0'){
  if(!exists('production/gates/adr_status.json'))return ['BLOCKED','ADR-001 status registry missing'];
  const adr=readJSON('production/gates/adr_status.json')['ADR-001'];
  if(!adr||adr.status!=='APPROVED'||!['A','B'].includes(adr.selected_option)||!adr.decision_evidence||!exists(adr.decision_evidence))return ['BLOCKED','ADR-001 viewpoint/topology requires explicit user approval evidence'];
 }
 if(!k.reviewer||!k.review_evidence||!k.date)return ['BLOCKED',`${n} approval needs reviewer, dated evidence`];
 if(!exists(k.review_evidence))return ['BLOCKED',`${n} evidence file missing: ${k.review_evidence}`];
 const evidence=fs.readFileSync(path.join(root,k.review_evidence),'utf8');
 if(evidence.trim().length<30)return ['BLOCKED',`${n} evidence file is empty/placeholder`];
 if(n==='B1'||n==='B2'){
  for(const p of n==='B1'?['docs/studio/evidence/B1_queen_room_keyart.png','docs/studio/evidence/B1_vs_expedition.png']:['docs/studio/evidence/B2_runtime_queen.png']){
   if(!exists(p))return ['BLOCKED',`missing ${p}`];
   const h=fs.readFileSync(path.join(root,p));
   if(h.length<24||h.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')return ['BLOCKED',`invalid PNG ${p}`];
   const w=h.readUInt32BE(16),hh=h.readUInt32BE(20);if(w<1280||hh<720)return ['BLOCKED',`image resolution under 1280x720: ${p} (${w}x${hh})`];
  }
 }
 // The previous PNG-header-only check could accept a resized or retouched mockup.
 // A B1 gate must also pass the independent reference-locked pixel/art-source check.
 if(n==='B1'){
  const validator=path.join(root,'tools','b1_art_preflight.py');
  if(!fs.existsSync(validator))return ['BLOCKED','B1 pixel-evidence validator missing'];
  const candidates=pythonCandidates([validator,'verify']);
  let result=null;
  for(const [program,args] of candidates){
   if(!program)continue;
   const prefix=args.slice(0,-2),probe=child.spawnSync(program,[...prefix,'-c','import PIL'],{cwd:root,encoding:'utf8',timeout:15000,maxBuffer:1024*1024});
   if(probe.error||probe.status!==0)continue;
   const r=child.spawnSync(program,args,{cwd:root,encoding:'utf8',timeout:90000,maxBuffer:1024*1024});
   if(r.error&&['ENOENT','EACCES','EPERM'].includes(r.error.code))continue;
   result=r;break;
  }
  if(!result)return ['BLOCKED','Python 3 unavailable; B1 pixel evidence not verified'];
  if(result.error)return ['BLOCKED',`B1 pixel audit error: ${result.error.message}`];
  if(result.status!==0)return ['BLOCKED',`B1 pixel evidence failed or incomplete (exit ${result.status}); run python tools/b1_art_preflight.py verify`];
  try {const obj=JSON.parse(result.stdout);if(obj.status!=='TECHNICAL_EVIDENCE_PRESENT_ONLY')return ['BLOCKED','B1 independent pixel audit did not pass'];}
  catch(e){return ['BLOCKED','B1 pixel audit did not return valid JSON'];}
 }
 return ['RECORDED_APPROVAL',`${n}: verified evidence presence, NOT human identity or subjective art quality`];
}
function showInventory(){
 let arr=fs.readdirSync(path.join(root,'modules')).filter(n=>n.endsWith('.js'));
 const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
 const loaded=(html.match(/<script\b[^>]*\bsrc=["']modules\//g)||[]).length;
 const hv=arr.filter(n=>/^(?:hive_|hub_|claude_home_)/.test(n));
 const versions=arr.filter(n=>/^hive_claude_slice_v\d+\.js$/.test(n));
 return {modulesOnDisk:arr.length,loadedScriptTags:loaded,hubAdjacent:hv.length,hiveSliceVersions:versions.sort(),sourceVersion:current.schema};
}
function sourceCheck(){const b=readJSON('production/gates/source_fingerprints.json'); const fails=[];
 for(const [p,expected] of Object.entries(b.sha256)){if(!exists(p))fails.push('MISSING '+p);else if(hash(p)!==expected)fails.push('CHANGED '+p)}
 return fails;
}
function output(ok,obj,exitCode=0){console.log(JSON.stringify(obj,null,2));process.exitCode=exitCode;}
const cmd=(process.argv[2]||'help').toLowerCase();
if(cmd==='inventory')output(true,{status:'OBSERVATION_ONLY',...showInventory()});
else if(cmd==='source'){const failed=sourceCheck();output(!failed.length,{status:failed.length?'FAIL':'PASS',description:'7 selected baseline source files unchanged (does not prove art quality)',failed},failed.length?2:0)}
else if(cmd==='standards'){const failed=standardsCheck();output(!failed.length,{status:failed.length?'FAIL':'PASS',description:'AGENTS/DOCX/PDF absolute master standards match the locked size and SHA-256 manifest',failed},failed.length?2:0)}
else if(cmd==='gate'){
 const stage=(process.argv[3]||'B0').toUpperCase(); const required=stage==='RELEASE'?Array.from({length:9},(_,i)=>'B'+i):Array.from({length:Math.max(0,Math.min(8,Number(stage.slice(1))))+1},(_,i)=>'B'+i);
 if(stage!=='RELEASE'&&!/^B[0-8]$/.test(stage)){output(false,{status:'ERROR',message:'stage must be B0..B8 or RELEASE'},2)}
 else {const evidence=required.map(s=>({stage:s,result:gate(s)}));const blocked=evidence.some(i=>i.result[0]!=='RECORDED_APPROVAL');output(!blocked,{status:blocked?'BLOCKED':'RECORDED_APPROVALS_ONLY',note:'Does not authenticate reviewer or certify aesthetic/Windows test. No auto-approval.',checks:evidence},blocked?2:0)}
}else {console.log('Usage: node tools/studio_gate.cjs inventory | source | standards | gate B0..B8 | gate RELEASE')}
