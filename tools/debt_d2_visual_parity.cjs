#!/usr/bin/env node
'use strict';
/** D2.4 — compare real, isolated Chromium pixel buffers + PNG byte SHA-256
 * for the same runtime module chain, with/without the 8 reversible archives.
 * Does not approve art, a game version, or permanent deletion. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
const rel=p=>path.join(root,p),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const man=JSON.parse(fs.readFileSync(rel('docs/debt/D2_QUARANTINE_MANIFEST.json')));
const checks={},errors=[],runs={},initial={html:sha(fs.readFileSync(rel('PLAY_ANT_ZERO_DIRECTIONAL.html'))),
  modules:[...fs.readFileSync(rel('PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8').matchAll(/<script\s+src="(modules\/[^"<>]+\.js)"><\/script>/g)].map(m=>({name:m[1],sha:sha(fs.readFileSync(rel(m[1])))})),
  archived:man.items.map(m=>sha(fs.readFileSync(rel(m.quarantined))))};
const report={schema:'antzero-debt-d2-4-visual-parity-v1',status:'PENDING',sourceHtmlSha256:initial.html,checks,errors,runs,comparison:{},constraints:['Narrow isolated browser scene-render parity only: NOT Chrome HTTP navigation, Windows manual play, art approval, or FPS optimization','Game runtime source and all assets are protected and unchanged','The eight quarantined modules remain preserved; permanent deletion requires human acceptance','The reference screenshots are QA artifacts from the current game renderer, not new B1 art or approved golden images']};
const ck=(k,v)=>{checks[k]=Boolean(v);if(!v)errors.push(k)};
function run(name,args){const now=process.hrtime.bigint(),p=cp.spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',timeout:180000,maxBuffer:2*1024*1024,windowsHide:true});const r={status:p.status,passed:p.status===0&&!p.error,durationMs:Math.round(Number(process.hrtime.bigint()-now)/1e6),stdout:String(p.stdout||'').slice(-600),stderr:String(p.stderr||p.error?.message||'').slice(-700)};runs[name]=r;return r.passed}
try{
 ck('exactly_188_active_modules',initial.modules.length===188&&new Set(initial.modules.map(m=>m.name)).size===188);
 ck('eight_verified_archived_modules',man.items.length===8&&man.items.every((m,i)=>initial.archived[i]===m.sha256));
 ck('no_archived_files_in_live_modules',man.items.every(m=>!fs.existsSync(rel(m.original))));
 if(errors.length)throw Error('D2.4 preflight rejected');
 ck('quarantined_isolated_chromium_probe_pass',run('quarantined',['tools/debt_d2_visual_probe.cjs','quarantined']));
 if(errors.length)throw Error('Quarantine probe failed');
 ck('temporarily_restored_isolated_chromium_probe_pass',run('temporarily_restored',['tools/debt_d2_with_legacy.cjs','--','node','tools/debt_d2_visual_probe.cjs','temporarily_restored']));
 if(errors.length)throw Error('Restored probe failed');
 const a=JSON.parse(fs.readFileSync(rel('docs/debt/D2_4_VISUAL_QUARANTINED.json'))),b=JSON.parse(fs.readFileSync(rel('docs/debt/D2_4_VISUAL_TEMPORARILY_RESTORED.json')));
 ck('both_probes_passed_their_fourteen_checks',a.status==='AUTOTEST_PASS'&&b.status==='AUTOTEST_PASS'&&Object.keys(a.checks).length>=14&&Object.keys(b.checks).length>=14);
 ck('same_active_html_source',a.sourceHTMLSHA256===initial.html&&b.sourceHTMLSHA256===initial.html);
 ck('same_script_count_188',a.scriptCount===188&&b.scriptCount===188);
 for(const kind of ['hub','run']){
  const x=a.capture[kind],y=b.capture[kind];
  report.comparison[kind]={quarantinedPixelFnv32:x.pixelFnv32,restoredPixelFnv32:y.pixelFnv32,quarantinedPNGsha256:x.pngSha256,restoredPNGsha256:y.pngSha256,pixelBufferSize:x.pixelCount,sourceImages:[x.screenshot,y.screenshot]};
  ck(kind+'_pixel_hash_identical',x.pixelFnv32===y.pixelFnv32&&x.pixelCount===y.pixelCount&&x.pixelCount===640*360*4);
  ck(kind+'_png_sha256_identical',x.pngSha256===y.pngSha256);
  ck(kind+'_screenshot_files_match_reports',sha(fs.readFileSync(rel(x.screenshot)))===x.pngSha256&&sha(fs.readFileSync(rel(y.screenshot)))===y.pngSha256);
  ck(kind+'_different_real_scene_images',a.capture.hub.pngSha256!==a.capture.run.pngSha256);
 }
 ck('all_active_runtime_modules_unchanged',initial.modules.every(m=>sha(fs.readFileSync(rel(m.name)))===m.sha));
 ck('original_html_unchanged',sha(fs.readFileSync(rel('PLAY_ANT_ZERO_DIRECTIONAL.html')))===initial.html);
 ck('archive_originals_still_intact',man.items.every((m,i)=>sha(fs.readFileSync(rel(m.quarantined)))===initial.archived[i]));
 ck('no_legacy_restored_after_test',man.items.every(m=>!fs.existsSync(rel(m.original))));
 ck('no_restore_lock_after_test',!fs.existsSync(rel('legacy/.d2_compat_lock')));
 ck('B1_gate_state_valid',['PENDING','APPROVED'].includes(JSON.parse(fs.readFileSync(rel('production/gates/approvals.json'))).stages.B1.status));
}catch(e){errors.push(String(e?.stack||e).slice(0,1200))}
report.status=errors.length?'FAIL':'AUTOTEST_PASS';fs.writeFileSync(rel('docs/debt/D2_4_VISUAL_PARITY.json'),JSON.stringify(report,null,2)+'\n');
console.log('D2_4_ISOLATED_RENDER_PIXEL_PARITY',report.status,Object.values(checks).filter(Boolean).length+'/'+Object.keys(checks).length);
if(errors.length)console.error(errors.slice(0,4));process.exitCode=errors.length?1:0;
