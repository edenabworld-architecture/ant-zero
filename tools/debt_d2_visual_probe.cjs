#!/usr/bin/env node
'use strict';
/** D2.4 — pixel-stable isolated Chromium capture of currently loaded game modules.
 * This is an OFFLINE QA capture, not native HTTP browser navigation, not art approval.
 * Game HTML, JavaScript modules, assets and player saves are never modified.
 */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const mode=process.argv[2];
if(!['quarantined','temporarily_restored'].includes(mode)){console.error('Use: node tools/debt_d2_visual_probe.cjs quarantined|temporarily_restored');process.exit(2)}
const source=p=>fs.readFileSync(path.join(root,p));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifest=JSON.parse(source('docs/debt/D2_QUARANTINE_MANIFEST.json'));
const htmlSource=source('PLAY_ANT_ZERO_DIRECTIONAL.html').toString();
const includes=[...htmlSource.matchAll(/<script\s+src="(modules\/[^"<>]+\.js)"><\/script>/g)].map(x=>x[1]);
const file=`docs/debt/D2_4_VISUAL_${mode.toUpperCase()}.json`;
const report={schema:'antzero-debt-d2-4-isolated-pixel-probe-v1',mode,status:'PENDING',environment:{platform:process.platform,node:process.version,cpu:os.cpus()[0]?.model,chromium:null},sourceHTMLSHA256:sha(Buffer.from(htmlSource)),scriptCount:includes.length,checks:{},capture:{},errors:[],caveats:['This capture uses the 188 unchanged game scripts in production script order, inlined into a private about:blank Chromium test page','Snapshots are scene.render() at fixed seeds with synthetic isolated storage, not a manual gameplay recording or local HTTP-navigation trace','Some external-file-only resources may not load in about:blank; these captures prove narrow source/render parity only','No user image/art approval, no Windows continuous play, no three real historical save generations','Performance metrics here are QA runtime observations, NOT real game FPS optimization']};
let child=null,ws=null,profile=null,seq=0;const pending=new Map(),wait=t=>new Promise(r=>setTimeout(r,t));
function ck(k,v){report.checks[k]=Boolean(v);if(!v)report.errors.push(k)}
function browser(){return [process.env.CHROME_BIN,process.platform==='win32'?path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'):null,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'].find(x=>x&&fs.existsSync(x))}
function command(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
async function evaluate(expr){const m=await command('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(m.exceptionDetails)throw Error('Runtime exception: '+String(m.exceptionDetails.exception?.description||m.exceptionDetails.text||'').slice(0,600));return m.result.value}
function inlineHTML(){let n=0;const patched=htmlSource.replace(/<script\s+src="(modules\/[^"<>]+\.js)"><\/script>/g,(_,p)=>{n++;return '<script>\n'+source(p).toString().replaceAll('</script>','<\\/script>')+'\n</script>'});ck('exactly_188_scripts_inlined',n===188&&includes.length===188&&new Set(includes).size===188);
 const shim='<script>window.__AZ_D2_STORAGE=new Map();Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__AZ_D2_STORAGE.get(k)??null,setItem:(k,v)=>window.__AZ_D2_STORAGE.set(k,String(v)),removeItem:k=>window.__AZ_D2_STORAGE.delete(k),key:i=>Array.from(window.__AZ_D2_STORAGE.keys())[i]??null,clear:()=>window.__AZ_D2_STORAGE.clear(),get length(){return window.__AZ_D2_STORAGE.size}}});</script>';
 return shim+patched;
}
function snapScript(kind){return `(()=>{try{
 let n=${kind==='hub'?1486:43210};Math.random=()=>((n=(n*1664525+1013904223)>>>0)/4294967296);
 window.__AZ_D2_STORAGE.clear();Save.load();UI.close();G.time=0;FX.reset();
 let sc=${kind==='hub'?'new HubScene()':"new RunScene({training:true,weapon:'jaw',hard:false,contract:'none',seed:43210})"};sc.enter();G.sc=sc;UI.close();
 if(sc instanceof HubScene)sc.t=0;else sc.elapsed=0;
 const canvas=document.getElementById('az-world'),cx=canvas.getContext('2d');cx.imageSmoothingEnabled=false;cx.clearRect(0,0,640,360);sc.render(cx);
 const pixel=cx.getImageData(0,0,640,360).data;let h=2166136261,opaque=0,colorSet=new Set();for(let i=0;i<pixel.length;i++){h=Math.imul((h^pixel[i]),16777619)>>>0;if((i&3)===3&&pixel[i]===255)opaque++;
 if(i%256===0)colorSet.add((pixel[i]<<16)|(pixel[i+1]<<8)|pixel[i+2]);}
 return {scene:sc.constructor.name,width:canvas.width,height:canvas.height,pixelCount:pixel.length,pixelFnv32:h.toString(16).padStart(8,'0'),opaquePixels:opaque,coarseColors:colorSet.size,png:canvas.toDataURL('image/png'),testStorage:window.__AZ_D2_STORAGE instanceof Map,bootErrors:window.__AZ_BOOT_ERRORS?.slice(0,4)||[]};
 }catch(e){return {error:String(e?.stack||e).slice(0,1000)}}})()`}
(async()=>{try{
 ck('manifest_eight_archive_hashes',manifest.items.length===8&&manifest.items.every(m=>sha(source(m.quarantined))===m.sha256));
 ck('archive_absent_from_active_html',manifest.items.every(m=>!includes.includes(m.original)));
 ck('legacy_mode_matches_disk',manifest.items.every(m=>fs.existsSync(path.join(root,m.original))===(mode==='temporarily_restored')));
 const html=inlineHTML();if(report.errors.length)throw Error('preflight checks failed');
 const bin=browser();if(!bin)throw Error('Chromium not found');report.environment.chromium=bin;
 profile=fs.mkdtempSync(path.join(os.tmpdir(),'az-d2-visual-'));
 const args=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--window-size=1280,720','about:blank'];if(process.platform!=='win32')args.unshift('--no-sandbox');
 child=spawn(bin,args,{stdio:'ignore',windowsHide:true});let port;
 for(let i=0;i<140;i++){try{port=+fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0];if(port)break}catch{}await wait(100)}if(!port)throw Error('Chromium CDP failed to start');
 let tab;for(let i=0;i<100;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(p=>p.type==='page');if(tab)break}catch{}await wait(100)}if(!tab)throw Error('No Chromium test tab');
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const v=pending.get(m.id);pending.delete(m.id);m.error?v.reject(Error(m.error.message||String(m.error))):v.resolve(m.result)}};
 await command('Runtime.enable');await command('Performance.enable');
 const t0=process.hrtime.bigint();await evaluate('document.open();document.write('+JSON.stringify(html)+');document.close();true');
 let ready=false;for(let i=0;i<150;i++){ready=await evaluate('!!window.AZ&&!!Save.data&&typeof HubScene===\'function\'&&typeof RunScene===\'function\'');if(ready)break;await wait(100)}
 report.environment.isolatedBootMs=Number(process.hrtime.bigint()-t0)/1e6;ck('boot_game_classes',ready);if(!ready)throw Error('isolated script-inlined boot did not finish');
 for(const kind of ['hub','run']){
  const out=await evaluate(snapScript(kind));if(out?.error)throw Error(kind+' '+out.error);
  const encoded=Buffer.from(out.png.split(',')[1],'base64');const screenshot=`docs/debt/evidence/D2_4_${mode.toUpperCase()}_${kind.toUpperCase()}.png`;
  fs.mkdirSync(path.dirname(path.join(root,screenshot)),{recursive:true});fs.writeFileSync(path.join(root,screenshot),encoded);
  report.capture[kind]={scene:out.scene,width:out.width,height:out.height,pixelCount:out.pixelCount,pixelFnv32:out.pixelFnv32,opaquePixels:out.opaquePixels,coarseColors:out.coarseColors,pngBytes:encoded.length,pngSha256:sha(encoded),screenshot,testStorage:out.testStorage,bootErrors:out.bootErrors};
  ck(kind+'_dimensions_640x360',out.width===640&&out.height===360&&out.pixelCount===640*360*4);
  ck(kind+'_visible_not_blank',out.coarseColors>=20&&out.opaquePixels>640*360*.7&&encoded.length>10000);
  ck(kind+'_synthetic_storage_only',out.testStorage);
  ck(kind+'_no_boot_errors',out.bootErrors.length===0);
 }
 const perf=await command('Performance.getMetrics');report.environment.qaHeap=Object.fromEntries((perf.metrics||[]).filter(v=>['JSHeapUsedSize','JSHeapTotalSize'].includes(v.name)).map(v=>[v.name,v.value]));
 ck('b1_gate_state_valid',['PENDING','APPROVED'].includes(JSON.parse(source('production/gates/approvals.json')).stages.B1.status));
 }catch(e){report.errors.push(String(e?.stack||e).slice(0,1500))}finally{
 try{ws?.close()}catch{}if(child&&child.exitCode===null){child.kill('SIGKILL');await wait(200)}if(profile)try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:4,retryDelay:150})}catch(e){report.errors.push('Temporary test profile not cleaned: '+e.message)}
 report.status=report.errors.length?'FAIL':'AUTOTEST_PASS';fs.writeFileSync(path.join(root,file),JSON.stringify(report,null,2)+'\n');
 console.log('D2_4_VISUAL',mode,report.status,Object.values(report.checks).filter(Boolean).length+'/'+Object.keys(report.checks).length,report.capture.hub?.pixelFnv32||'',report.capture.run?.pixelFnv32||'');
 if(report.errors.length)console.error(report.errors.slice(0,3));process.exitCode=report.errors.length?1:0;
 }
})();
