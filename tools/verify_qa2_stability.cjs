#!/usr/bin/env node
'use strict';
/* QA2: isolated and non-destructive Chrome persistence / accelerated render probe.
 * This test NEVER uses the user's browser profile or writes into their real saves.
 * It is NOT a historical-save, real Windows playthrough, or long-play certification.
 */
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const reportRelative='docs/studio/evidence/logs/QA2_STABILITY_REPORT.json';
const reportPath=path.join(root,reportRelative);
const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
const report={schema:'antzero-qa2-isolated-stability-v1',version:'30.61',platform:process.platform,
 mode:'synthetic_save_fixtures_and_accelerated_render',checks:{},samples:[],exceptions:[],errors:[],
 caveats:['NOT real historical save files','NOT a real-time continuous play session','NOT Windows manual play',
 'ART remains NOT APPROVED (B1 PENDING)','JavaScript heap samples are GC-conditioned observations, not a leak verdict'],
 runtimeModified:false,realUserStorageTouched:false};
let chrome,ws,profile;
function findBrowser(){const paths=process.platform==='win32'?[process.env.CHROME_BIN,
 path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),
 path.join(process.env.LOCALAPPDATA||'','Google','Chrome','Application','chrome.exe'),
 path.join(process.env['PROGRAMFILES(X86)']||'C:\\Program Files (x86)','Microsoft','Edge','Application','msedge.exe')]:[
 process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'];
 const p=paths.find(s=>s&&fs.existsSync(s));if(!p)throw Error('Chromium/Chrome/Edge not found');return p;}
function inlineGame(){let count=0;let html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
 html=html.replace(/<script src="(modules\/[^\"]+\.js)"><\/script>/g,(_,rel)=>{count++;
  return '<script>\n'+fs.readFileSync(path.join(root,rel),'utf8').replaceAll('</script>','<\\/script>')+'\n</script>';});
 if(count!==188)throw Error('Unexpected game module count: '+count);
 const storage='<script>window.__AZ_TEST_STORAGE=new Map();Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>window.__AZ_TEST_STORAGE.get(k)??null,setItem:(k,v)=>window.__AZ_TEST_STORAGE.set(k,String(v)),removeItem:k=>window.__AZ_TEST_STORAGE.delete(k),key:i=>Array.from(window.__AZ_TEST_STORAGE.keys())[i]??null,get length(){return window.__AZ_TEST_STORAGE.size}}});</script>';
 return storage+html;}
async function main(){let index=0;const pending=new Map();
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++index;pending.set(id,{resolve,reject});
  ws.send(JSON.stringify({id,method,params}));});
 const evaluate=async(code)=>{const out=await call('Runtime.evaluate',{expression:code,returnByValue:true,awaitPromise:true});
  if(out.exceptionDetails)throw Error('Browser evaluate failed: '+JSON.stringify(out.exceptionDetails).slice(0,800));return out.result.value;};
 try{
  profile=fs.mkdtempSync(path.join(os.tmpdir(),'antzero-qa2-'));
  const binary=findBrowser();report.browserBinary=path.basename(binary);
  const args=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',
   '--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','--window-size=1280,720','about:blank'];
  if(process.platform!=='win32')args.unshift('--no-sandbox');
  chrome=spawn(binary,args,{stdio:'ignore',windowsHide:true});
  let port=null;for(let i=0;i<120;i++){
   try{port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break;}catch{}await wait(100);
  }
  if(!port)throw Error('Chrome DevTools port not available');
  let tab;for(let i=0;i<80;i++){
   try{const pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();tab=pages.find(x=>x.type==='page');if(tab)break;}catch{}await wait(100);
  }
  if(!tab)throw Error('No browser tab');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,bad)=>{ws.onopen=ok;ws.onerror=bad;});
  ws.onmessage=e=>{const m=JSON.parse(e.data);
   if(m.method==='Runtime.exceptionThrown')report.exceptions.push(m.params?.exceptionDetails?.exception?.description||m.params?.exceptionDetails?.text||'unknown');
   if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(m.error):p.resolve(m.result);}
  };
  await call('Runtime.enable');await call('Performance.enable');await call('HeapProfiler.enable');
  await evaluate('document.open();document.write('+JSON.stringify(inlineGame())+');document.close();true');
  for(let i=0;i<100;i++){
   if(await evaluate('typeof Save!=="undefined"&&!!Save.data&&typeof HubScene==="function"&&!!window.__AZ_HIVE_NATIVE_PARITY361'))break;
   if(i===99)throw Error('Game did not boot');await wait(100);
  }
  const save=await evaluate(`(()=>{
   const out={};const store=window.__AZ_TEST_STORAGE;
   out.storageIsolated=store instanceof Map&&store.size===0;
   Save.data.resin=357;Save.data.shards=123;Save.data.upg.dmg=2;
   out.initialSave=Save.save();out.slotWrite=Save.slotSave(1);
   out.initialEnvelope=!!Save.unpack(localStorage.getItem(Save.primary));
   Save.data.resin=358;out.secondSave=Save.save();
   out.hasBackup=!!Save.readBackup()&&Save.readBackup().data.resin===357;
   localStorage.setItem(Save.primary,'{INTENTIONALLY CORRUPT FOR TEST ONLY');Save.load();
   out.corruptPrimaryRecovered=Save.data.resin===357&&Save.data.shards===123&&Save.data.upg.dmg===2&&Save.recoveredFrom==='자동 백업';
   out.slotRead=Save.slotRead(1)?.data?.resin===357;
   out.slotRestore=Save.slotRestore(1)&&Save.data.resin===357;
   const previous=Save.def();previous.resin=211;previous.shards=17;previous.upg.dmg=3;previous.startEquip=true;
   store.clear();localStorage.setItem(Save.key,JSON.stringify(previous));Save.load();
   out.legacyV1SyntheticRead=Save.data.resin===211&&Save.data.forge.starter===1&&Save.data.upg.dmg===3;
   out.legacyMigratesToV2=Save.save();Save.load();
   out.legacySyntheticRoundTrip=Save.data.resin===211&&Save.data.forge.starter===1&&Save.data.upg.dmg===3&&!!Save.unpack(localStorage.getItem(Save.primary));
   store.clear();Save.load();out.blankFreshStart=Save.data.resin===0&&Save.recoveredFrom==='새 게임';
   return out;
  })()`);
  for(const [id,ok]of Object.entries(save))report.checks[id]=!!ok;
  const initialized=await evaluate(`(()=>{__AZ_HUB_NEST260.setShowAll(true);Save.data.hive350=null;
   const h=new HubScene();h.enter();G.sc=h;UI.close();window.__AZQA2H=h;
   return{rooms:__AZ_HIVE_3X3_350.rooms.length,cacheMax:__AZ_HIVE_NATIVE_PARITY361.audit().maxCached||9}})()`);
  report.checks.sceneEntered=initialized.rooms===9;
  const counts=[0,720,720,720,720,720];
  for(let i=0;i<counts.length;i++){
   let stat=null;
   if(counts[i])stat=await evaluate(`(()=>{const h=__AZQA2H,rs=__AZ_HIVE_3X3_350.rooms;
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;const c=canvas.getContext('2d');
    const frames=${counts[i]},t0=performance.now();
    for(let j=0;j<frames;j++){const r=rs[(j+${i}*3)%rs.length];
     h._hive350.camX=Math.max(0,Math.min(1280,r.x-320));h._hive350.camY=Math.max(0,Math.min(720,r.y-180));h.render(c);}
    return{frames,elapsedMs:performance.now()-t0,cache:__AZ_HIVE_NATIVE_PARITY361.audit().cacheSize};})()`);
   await call('HeapProfiler.collectGarbage');
   const perf=await call('Performance.getMetrics');
   const obj=Object.fromEntries((perf.metrics||[]).map(m=>[m.name,m.value]));
   report.samples.push({stage:i,renderedFrames:stat?.frames||0,renderElapsedMs:stat?.elapsedMs??null,
    jsHeapUsedBytes:obj.JSHeapUsedSize??null,jsHeapTotalBytes:obj.JSHeapTotalSize??null,
    nodes:obj.Nodes??null,documents:obj.Documents??null,cacheSize:stat?.cache??null});
  }
  report.acceleratedRenderFrames=counts.reduce((a,b)=>a+b,0);
  report.totalRenderMs=report.samples.reduce((a,s)=>a+(s.renderElapsedMs||0),0);
  report.checks.noBrowserExceptions=report.exceptions.length===0;
  report.checks.heapSamplesCollected=report.samples.length===counts.length&&report.samples.every(s=>Number.isFinite(s.jsHeapUsedBytes));
  report.stats={heapStartBytes:report.samples[0]?.jsHeapUsedBytes,heapEndBytes:report.samples.at(-1)?.jsHeapUsedBytes,
   heapDeltaBytes:(report.samples.at(-1)?.jsHeapUsedBytes||0)-(report.samples[0]?.jsHeapUsedBytes||0)};
 }catch(ex){report.errors.push(String(ex?.stack||ex));}finally{
  try{ws?.close();}catch{}
  if(chrome&&chrome.exitCode===null){
   const exited=new Promise(resolve=>chrome.once('exit',resolve));
   try{chrome.kill('SIGKILL');}catch{}
   await Promise.race([exited,wait(2500)]);
  }
  if(profile){
   let cleanupError=null;
   for(let attempt=0;attempt<8;attempt++){
    try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:2,retryDelay:80});cleanupError=null;break;}
    catch(ex){cleanupError=ex;await wait(100*(attempt+1));}
   }
   if(cleanupError)report.errors.push('Profile cleanup after bounded retries: '+String(cleanupError));
  }
 }
 report.passed=report.errors.length===0&&report.exceptions.length===0&&Object.values(report.checks).every(Boolean);
 report.classification={save:'SYNTHETIC_FIXTURES_ONLY',performance:'ACCELERATED_RENDER_SAMPLE_ONLY',
  art:'NOT_APPROVED',windowsManual:'OUT_OF_SCOPE_BY_DIRECTOR',historicalThreeGenerations:'NOT_RUN',release:'BLOCKED_B1'};
 fs.mkdirSync(path.dirname(reportPath),{recursive:true});fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
 console.log(`QA2 ${report.passed?'PASS':'FAIL'} ${Object.values(report.checks).filter(Boolean).length}/${Object.keys(report.checks).length} checks, ${report.acceleratedRenderFrames||0} synthetic frames; report=${reportRelative}`);
 if(report.errors.length)console.error(report.errors.join('\n'));if(report.exceptions.length)console.error(report.exceptions.slice(0,3));
 process.exitCode=report.passed?0:1;
}
main();
