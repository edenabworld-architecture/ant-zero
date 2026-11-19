#!/usr/bin/env node
'use strict';
// Contract test: correct temporary restore, failure cleanup, collision guard,
// source/archive integrity and current runtime load-graph consistency.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'docs/debt/D2_QUARANTINE_MANIFEST.json'),'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const original=i=>path.join(root,i.original),archive=i=>path.join(root,i.quarantined);
const compat=path.join(root,'tools/debt_d2_with_legacy.cjs');
const summary={axis:'D2.1 transient compatibility',passed:false,tests:{}};
const run=(code)=>spawnSync(process.execPath,[compat,'--','node','-e',`const fs=require('node:fs'),path=require('node:path');${code}`],{cwd:root,encoding:'utf8',timeout:20000});
function check(cond,label){assert(cond,label);summary.tests[label]='PASS'}
function noneRestored(){return manifest.items.every(i=>!fs.existsSync(original(i)))}
function runTests(){
 check(noneRestored(),'preflight_no_restored_modules');
 const before=manifest.items.map(i=>sha(fs.readFileSync(archive(i))));
 const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
 const loaded=[...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["'](modules\/[^"']+\.js)["']/gi)].map(m=>m[1]);
 check(loaded.length===188&&new Set(loaded).size===188&&loaded.every(rel=>fs.existsSync(path.join(root,rel))),'runtime_188_scripts_exist');
 check(manifest.items.every(i=>!loaded.includes(i.original)),'archived_modules_not_loaded');
 const active=fs.readdirSync(path.join(root,'modules')).filter(f=>f.endsWith('.js'));
 check(active.length===188,'physical_modules_188');
 for(const name of active){
  const contents=fs.readFileSync(path.join(root,'modules',name),'utf8');
  for(const i of manifest.items)assert(!contents.includes(i.name),`${name} directly references archived ${i.name}`);
 }
 summary.tests['no_runtime_archived_filename_references']='PASS';
 const test=run("if(!['entity_visual_integrity_v329.js','hive_claude_slice_v358.js'].every(n=>fs.existsSync(path.join('modules',n))))process.exit(7);");
 check(test.status===0,'temporary_restore_reads_successfully');
 check(noneRestored(),'cleanup_after_success');
 const fail=run('process.exit(7);');
 check(fail.status===7,'child_nonzero_propagated');
 check(noneRestored(),'cleanup_after_child_failure');
 // Deliberate existing-file conflict must block without overwrite or partial restore.
 const collision=original(manifest.items[0]);const marker='D2.1 do not overwrite user-owned path';
 try{
  fs.writeFileSync(collision,marker,{flag:'wx'});
  const conflict=run('process.exit(0);');
  check(conflict.status!==0,'existing_path_blocks_execution');
  check(fs.readFileSync(collision,'utf8')===marker,'existing_path_never_overwritten');
  check(manifest.items.slice(1).every(i=>!fs.existsSync(original(i))),'existing_path_blocks_all_restore');
 } finally {if(fs.existsSync(collision)&&fs.readFileSync(collision,'utf8')===marker)fs.unlinkSync(collision)}
 check(noneRestored(),'cleanup_after_conflict');
 check(manifest.items.every((i,k)=>sha(fs.readFileSync(archive(i)))===before[k]),'eight_archives_unchanged');
 check(!fs.existsSync(path.join(root,'legacy/.d2_compat_lock')),'lock_cleared');
 // Simulate an interrupted command: archive-hash-matching copies and stale PID.
 const lock=path.join(root,'legacy/.d2_compat_lock');
 const stale={purpose:'D2.1 simulated interruption',pid:2147483647};
 const two=manifest.items.slice(0,2);
 try{
  fs.writeFileSync(lock,JSON.stringify(stale)+'\n',{flag:'wx'});
  for(const i of two)fs.copyFileSync(archive(i),original(i),fs.constants.COPYFILE_EXCL);
  const recovery=spawnSync(process.execPath,['tools/debt_d2_recover.cjs'],{cwd:root,encoding:'utf8',timeout:15000});
  check(recovery.status===0,'stale_lock_recovery_succeeds');
  check(noneRestored()&&!fs.existsSync(lock),'stale_lock_recovery_cleans_all');
 }finally{
  for(const i of two)if(fs.existsSync(original(i))&&sha(fs.readFileSync(original(i)))===i.sha256)fs.unlinkSync(original(i));
  if(fs.existsSync(lock)&&fs.readFileSync(lock,'utf8')===JSON.stringify(stale)+'\n')fs.unlinkSync(lock);
 }
 summary.passed=true;console.log('D2_1_COMPAT_CONTRACT_PASS',JSON.stringify(summary));
}
try{runTests()}catch(e){console.error('D2_1_COMPAT_CONTRACT_FAIL',e.stack||e);process.exitCode=1}
