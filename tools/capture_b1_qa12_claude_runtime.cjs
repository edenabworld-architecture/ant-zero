#!/usr/bin/env node
'use strict';

/* Capture an isolated B1 art candidate from the real Claude-owned game
 * renderer. No new drawing API or generated imagery is introduced here. */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),port=9462;
const outDir=path.join(root,'production/art/b1_qa12_claude_source_fidelity');
const evidence=path.join(root,'docs/studio/evidence/qa12');
const output=path.join(outDir,'B1_QA12_SOURCE_FIDELITY_640x360.png');
const reportPath=path.join(evidence,'QA12_RUNTIME_CAPTURE.json');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function browserExecutable(){
 const candidates=process.platform==='win32'?[process.env.PROGRAMFILES+'\\Google\\Chrome\\Application\\chrome.exe',process.env['PROGRAMFILES(X86)']+'\\Google\\Chrome\\Application\\chrome.exe',process.env.LOCALAPPDATA+'\\Google\\Chrome\\Application\\chrome.exe',process.env.PROGRAMFILES+'\\Microsoft\\Edge\\Application\\msedge.exe']:[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/google-chrome'];
 const found=candidates.find(p=>p&&!p.startsWith('undefined')&&fs.existsSync(p));
 if(!found)throw Error('Chrome/Edge not found');return found;
}
function htmlInline(){
 let html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8'),count=0;
 html=html.replace(/<script src="(modules\/[^"]+\.js)"><\/script>/g,(_,p)=>{count++;return '<script>\n'+fs.readFileSync(path.join(root,p),'utf8').replaceAll('</script>','<\\/script>')+'\n</script>'});
 if(count!==188)throw Error('unexpected module count '+count);
 const shim=`<script>window.__AZ_TEST_STORAGE=new Map();let __azQa12Seed=0x30f12;Math.random=()=>{__azQa12Seed=(Math.imul(1664525,__azQa12Seed)+1013904223)>>>0;return __azQa12Seed/4294967296};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__AZ_TEST_STORAGE.get(k)||null,setItem:(k,v)=>window.__AZ_TEST_STORAGE.set(k,String(v)),removeItem:k=>window.__AZ_TEST_STORAGE.delete(k),clear:()=>window.__AZ_TEST_STORAGE.clear(),key:i=>Array.from(window.__AZ_TEST_STORAGE.keys())[i]||null,get length(){return window.__AZ_TEST_STORAGE.size}}});</script>`;
 return shim+html;
}

async function main(){
 fs.mkdirSync(outDir,{recursive:true});fs.mkdirSync(evidence,{recursive:true});
 let chrome,ws;const profile=fs.mkdtempSync(path.join(os.tmpdir(),'azqa12-'));
 const report={schema:'antzero-b1-qa12-runtime-capture-v1',status:'PENDING',errors:[],pageErrors:[]};
 try{
  const args=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'--hide-scrollbars','--no-first-run','--no-default-browser-check','--window-size=640,360','about:blank'];
  if(process.platform!=='win32')args.unshift('--no-sandbox');
  chrome=spawn(browserExecutable(),args,{stdio:'ignore',windowsHide:true});
  let tab;for(let i=0;i<120;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');if(tab)break}catch{}await sleep(100)}
  if(!tab)throw Error('browser tab did not start');
  ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((ok,bad)=>{ws.onopen=ok;ws.onerror=bad});
  let seq=0;const pending=new Map();
  ws.onmessage=event=>{const message=JSON.parse(event.data);if(message.method==='Runtime.exceptionThrown')report.pageErrors.push(message.params?.exceptionDetails?.exception?.description||message.params?.exceptionDetails?.text||'unknown');if(message.id&&pending.has(message.id)){const p=pending.get(message.id);pending.delete(message.id);message.error?p.bad(message.error):p.ok(message.result)}};
  const cdp=(method,params={})=>new Promise((ok,bad)=>{const id=++seq;pending.set(id,{ok,bad});ws.send(JSON.stringify({id,method,params}))});
  await cdp('Runtime.enable');await cdp('Page.enable');
  const run=async expression=>{const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails).slice(0,2000));return r.result.value};
  await run('document.open();document.write('+JSON.stringify(htmlInline())+');document.close();true');
  for(let i=0;i<120;i++){if(await run("!!window.__AZ_HIVE_NATIVE_PARITY361&&!!window.__AZ_CLAUDE_H1_359&&typeof Save!=='undefined'&&!!Save.data"))break;if(i===119)throw Error('game boot timeout');await sleep(100)}
  const capture=await run(`(()=>{
    __AZ_HUB_NEST260.setShowAll(true);Save.data.hive350=null;
    const h=new HubScene();h.enter();G.sc=h;UI.close();
    const room=__AZ_HIVE_3X3_350.rooms.find(r=>r.id==='queen');
    h._hive350.camX=Math.min(1280,Math.max(0,room.x-320));
    h._hive350.camY=Math.min(720,Math.max(0,room.y-180));
    h._hive350.t=0;h.t=0;G.time=0;
    if(h.player){h.player.x=room.x;h.player.y=room.y+112;h.player.vx=0;h.player.vy=0}
    const cv=document.createElement('canvas');cv.width=640;cv.height=360;
    const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
    h.render(ctx);
    const pixels=ctx.getImageData(0,0,640,360).data;let opaque=0,colors=new Set();
    for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]>220)opaque++;if(i%64===0)colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2])}
    return{png:cv.toDataURL('image/png'),room:{id:room.id,x:room.x,y:room.y},player:{x:h.player?.x,y:h.player?.y},native:__AZ_HIVE_NATIVE_PARITY361.audit(),claude:__AZ_CLAUDE_H1_359.audit(h),opaque,coarseColors:colors.size,modules:188};
  })()`);
  fs.writeFileSync(output,Buffer.from(capture.png.split(',')[1],'base64'));
  report.status='SOURCE_RUNTIME_CAPTURED';report.gameApplied=false;report.B1Approved=false;
  report.capture={...capture,png:undefined,nativeSha256:sha(output),dimensions:[640,360]};
  report.sourceHashes={
   'modules/hub_nest_v260.js':sha(path.join(root,'modules/hub_nest_v260.js')),
   'modules/hive_claude_slice_v359.js':sha(path.join(root,'modules/hive_claude_slice_v359.js')),
   'modules/source_pixel_ecology_master_v347.js':sha(path.join(root,'modules/source_pixel_ecology_master_v347.js')),
   'PLAY_ANT_ZERO_DIRECTIONAL.html':sha(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html')),
  };
  if(report.pageErrors.length)throw Error('page errors: '+report.pageErrors.slice(0,2).join(';'));
 }catch(error){report.status='FAIL';report.errors.push(String(error?.stack||error));process.exitCode=1}
 finally{try{ws?.close()}catch{};try{chrome?.kill('SIGKILL')}catch{};try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}
 fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,sha256:report.capture?.nativeSha256,errors:report.errors}));
}
main();
