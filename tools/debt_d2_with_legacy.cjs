#!/usr/bin/env node
'use strict';
// ANT//ZERO D2.1 -- opt-in, short-lived legacy path compatibility.
// This does not change HTML or runtime load order. It restores only verified
// quarantined modules for the duration of a single child process, then re-quarantines.
// Historical tests may still have version-specific assertions that cannot pass
// against v30.61 even with legacy source files temporarily restored.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'docs/debt/D2_QUARANTINE_MANIFEST.json'),'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const entries=manifest.items;
const restorePath=item=>path.join(root,item.original);
const archivePath=item=>path.join(root,item.quarantined);
const lock=path.join(root,'legacy','.d2_compat_lock');
const added=[];
let locked=false, childResult=null;
const argv=process.argv.slice(2);
function fail(message){throw new Error('[D2.1] '+message);}
function audit(){
 if(!Array.isArray(entries)||entries.length!==8)fail('manifest must enumerate 8 files');
 for(const item of entries){
  if(!/^modules\/[\w.-]+\.js$/.test(item.original)||!/^legacy\/d2_quarantine_modules\/[\w.-]+\.js$/.test(item.quarantined))fail('unexpected path in manifest');
  if(fs.existsSync(restorePath(item)))fail('existing module path (will not overwrite): '+item.original);
  const file=archivePath(item);
  if(!fs.existsSync(file))fail('missing archive: '+item.quarantined);
  const contents=fs.readFileSync(file);
  if(contents.length!==item.bytes||sha(contents)!==item.sha256)fail('archive mismatch: '+item.quarantined);
 }
}
function cleanup(){
 const problems=[];
 for(const item of added.slice().reverse()){
  const file=restorePath(item);
  if(!fs.existsSync(file))continue;
  if(sha(fs.readFileSync(file))!==item.sha256){problems.push('restored copy changed; preserve for investigation: '+item.original);continue;}
  try{fs.unlinkSync(file)}catch(e){problems.push('unable to remove restored copy: '+e.message)}
 }
 if(locked && problems.length===0){try{fs.unlinkSync(lock)}catch(e){problems.push('unable to clear lock: '+e.message)}}
 // Retain the lock for explicit investigation if a restored copy was changed.
 return problems;
}
let error=null;
try{
 if(argv[0]!=='--'||argv.length<2)fail('usage: node tools/debt_d2_with_legacy.cjs -- node <read-only-script> [args]');
 const program=argv[1]==='node'?process.execPath:null;
 if(!program)fail('only `node` subprocesses supported; arbitrary programs forbidden');
 const childArgs=argv.slice(2);
 if(!childArgs.length)fail('missing child command');
 // Require explicit self-test/evidence commands; other scripts are permitted only via
 // relative paths inside tools. No shell, no executable path substitution.
 if(childArgs[0]==='-e'){
  // The -e form is for the dedicated D2 self-test and runs with a timeout.
  if(childArgs.length!==2||!childArgs[1].startsWith('const fs=require('))fail('inline -e reserved for D2 self-test');
 } else {
  const filename=childArgs[0].replaceAll('\\','/');
  if(!/^tools\/[\w.-]+\.cjs$/.test(filename))fail('child must be a repository tools/*.cjs');
 }
 audit();
 try{const fd=fs.openSync(lock,'wx',0o600);fs.writeFileSync(fd,JSON.stringify({purpose:'D2.1 transient restore',pid:process.pid})+'\n');fs.closeSync(fd);locked=true}
 catch(e){fail('compatibility lock unavailable: '+e.message)}
 for(const item of entries){
  fs.copyFileSync(archivePath(item),restorePath(item),fs.constants.COPYFILE_EXCL);
  added.push(item);
  if(sha(fs.readFileSync(restorePath(item)))!==item.sha256)fail('restore hash mismatch: '+item.original);
 }
 childResult=spawnSync(program,childArgs,{cwd:root,stdio:'inherit',windowsHide:true,timeout:180000});
 if(childResult.error)fail('child execution error: '+childResult.error.message);
} catch(e){error=e}
const cleanupProblems=cleanup();
if(cleanupProblems.length){for(const p of cleanupProblems)console.error('[D2.1 CLEANUP BLOCKED] '+p);process.exit(9)}
if(error){console.error(error.message);process.exit(8)}
console.log('D2.1_TRANSIENT_RESTORE_CLEAN_PASS: 8 restored modules removed, original archives preserved.');
process.exit(childResult?.status??8);
