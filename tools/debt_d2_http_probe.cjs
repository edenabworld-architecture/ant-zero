#!/usr/bin/env node
'use strict';
/** D2.3 real production HTTP SERVER transport audit, NOT a browser request trace.
 * Uses the unchanged run_local.cjs, fetches every current <script src> module,
 * verifies actual HTTP response bytes, old module routes and source hashes.
 * Does not use user browser profiles or touch game saves.
 */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const mode=process.argv[2];
if(!['quarantined','temporarily_restored'].includes(mode)){console.error('Usage: node tools/debt_d2_http_probe.cjs quarantined|temporarily_restored');process.exit(2)}
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const man=JSON.parse(fs.readFileSync(path.join(root,'docs/debt/D2_QUARANTINE_MANIFEST.json'),'utf8'));
const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'));
const scripts=[...html.toString().matchAll(/<script\b[^>]*\bsrc\s*=\s*["'](modules\/[^"']+\.js)["']/gi)].map(m=>m[1]);
const reportRel=`docs/debt/D2_3_HTTP_${mode.toUpperCase()}.json`;
const report={schema:'antzero-d2-3-http-transport-audit-v1',mode,transport:'Node.js HTTP fetch through tools/run_local.cjs (NOT browser network requests)',sourceHTMLSHA256:sha(html),expectedScripts:scripts.length,checks:{},issues:[],samples:[],legacyRoutes:[],performance:{},caveats:['This verifies the real shipping HTTP server, not a Chromium network trace','Chromium HTTP navigation blocked by administrator in analysis environment','Existing D1.2 regression is independent isolated Chromium with inline modules','Windows manual gameplay and real historical saves remain untested']};
const origin='http://127.0.0.1:8765/';
let server,output='',ready=false;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function check(k,val){report.checks[k]=!!val;if(!val)report.issues.push(k)}
function ms(){return Number(process.hrtime.bigint())/1e6}
async function fetchFile(rel){const t=ms();const res=await fetch(origin+rel,{signal:AbortSignal.timeout(20000),cache:'no-store'});const data=Buffer.from(await res.arrayBuffer());return {rel,status:res.status,bytes:data.length,hash:sha(data),ms:Math.round((ms()-t)*100)/100,mime:res.headers.get('content-type')||''}}
async function pool(items,worker,n=12){let pos=0;const results=Array(items.length);await Promise.all(Array.from({length:Math.min(n,items.length)},async()=>{while(pos<items.length){const i=pos++;results[i]=await worker(items[i])}}));return results}
(async()=>{try{
 check('expected_188_loaded_modules',scripts.length===188&&new Set(scripts).size===188);
 check('all_loaded_modules_exist',scripts.every(p=>fs.existsSync(path.join(root,p))));
 check('archive_manifest_exact_eight',man.items.length===8);
 check('all_legacy_archive_hashes_match',man.items.every(item=>sha(fs.readFileSync(path.join(root,item.quarantined)))===item.sha256));
 check('legacy_restoration_state_matches',man.items.every(item=>fs.existsSync(path.join(root,item.original))===(mode==='temporarily_restored')));
 const activeSources=scripts.map(rel=>({rel,hash:sha(fs.readFileSync(path.join(root,rel)))}));
 const activeText=activeSources.map(a=>fs.readFileSync(path.join(root,a.rel),'utf8')).join('\n');
 check('no_literal_legacy_js_reference_in_runtime',man.items.every(item=>!activeText.includes(item.name)));
 if(report.issues.length)throw Error('preflight rejected');
 let occupied=false;const net=require('node:net');await new Promise(done=>{const s=net.connect({host:'127.0.0.1',port:8765});s.once('connect',()=>{occupied=true;s.destroy();done()});s.once('error',()=>done());s.setTimeout(1000,()=>{s.destroy();done()})});
 if(occupied)throw Error('Port 8765 occupied; refuse to test another game instance');
 server=spawn(process.execPath,['tools/run_local.cjs','--no-open'],{cwd:root,stdio:['ignore','pipe','pipe'],windowsHide:true});
 server.stdout.on('data',b=>{output+=b.toString();if(output.includes('Opened:'))ready=true});server.stderr.on('data',b=>{output+='\nERR '+b.toString()});
 for(let i=0;i<100&&!ready;i++){if(server.exitCode!==null)throw Error('server exited: '+output);await sleep(100)}
 if(!ready)throw Error('server startup timeout: '+output);
 const health=await fetchFile('__az_build.json');const meta=JSON.parse((await(await fetch(origin+'__az_build.json')).text()));
 check('production_http_health',health.status===200&&meta.version==='30.61');
 const servedHtml=await fetchFile('PLAY_ANT_ZERO_DIRECTIONAL.html');check('production_html_200_exact_hash',servedHtml.status===200&&servedHtml.hash===sha(html));
 const started=ms();const received=await pool(scripts,fetchFile);report.performance.moduleFetchBatchMs=+(ms()-started).toFixed(2);
 report.samples=received;const times=received.map(x=>x.ms).sort((a,b)=>a-b);
 report.performance.moduleHTTP={count:received.length,bytes:received.reduce((a,b)=>a+b.bytes,0),meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(2),p95Ms:times[Math.floor(.95*(times.length-1))],maxMs:times.at(-1),concurrency:12};
 check('exactly_188_http_module_responses',received.length===188);
 check('all_module_responses_http_200',received.every(r=>r.status===200));
 check('all_module_bytes_identical_to_on_disk_source',received.every((r,i)=>r.hash===activeSources[i].hash));
 check('all_module_responses_javascript_mime',received.every(r=>r.mime.includes('text/javascript')));
 check('http_modules_were_loaded_in_expected_manifest_order',received.every((r,i)=>r.rel===scripts[i]));
 const old=await pool(man.items,async x=>fetchFile(x.original),4);report.legacyRoutes=old;
 check('archived_routes_expected_http_status',old.every(x=>x.status===(mode==='quarantined'?404:200)));
 check('restored_legacy_http_payload_matches_sha256',mode==='quarantined'||old.every((x,i)=>x.hash===man.items[i].sha256));
 check('legacy_routes_not_part_of_active_manifest',man.items.every(x=>!scripts.includes(x.original)));
 check('approved_art_gate_valid',['PENDING','APPROVED'].includes(JSON.parse(fs.readFileSync(path.join(root,'production/gates/approvals.json'),'utf8')).stages.B1.status));
 }catch(e){report.issues.push(String(e?.stack||e).slice(0,1500))}finally{
  if(server&&server.exitCode===null){server.kill('SIGTERM');await sleep(200);if(server.exitCode===null)server.kill('SIGKILL')}
  report.passed=report.issues.length===0&&Object.values(report.checks).every(Boolean);
  fs.writeFileSync(path.join(root,reportRel),JSON.stringify(report,null,2)+'\n');
  console.log('D2_3_HTTP_TRANSPORT',mode,report.passed?'PASS':'FAIL',Object.values(report.checks).filter(Boolean).length+'/'+Object.keys(report.checks).length,'module HTTP',report.performance.moduleHTTP?.count||0);
  for(const x of report.issues)console.error(x);
  process.exitCode=report.passed?0:1;
 }
})();
