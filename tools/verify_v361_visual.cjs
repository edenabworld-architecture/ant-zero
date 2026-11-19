#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),debugPort=9386;
const b3Capture=process.argv.includes('--b3');
const result={version:'30.61',checks:{},failures:[],errors:[],screenshots:[],performance:null};
const sleep=ms=>new Promise(f=>setTimeout(f,ms));
function browserExecutable(){
 const candidates=process.platform==='win32'?[process.env.PROGRAMFILES+'\\Google\\Chrome\\Application\\chrome.exe',process.env['PROGRAMFILES(X86)']+'\\Google\\Chrome\\Application\\chrome.exe',process.env.LOCALAPPDATA+'\\Google\\Chrome\\Application\\chrome.exe',process.env.PROGRAMFILES+'\\Microsoft\\Edge\\Application\\msedge.exe']:[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome'];
 const found=candidates.find(p=>p&&!p.startsWith('undefined')&&fs.existsSync(p));
 if(!found)throw Error('Chrome/Chromium executable not found');
 return found;
}
function htmlInline(){let html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');let count=0;
 html=html.replace(/<script src="(modules\/[^\"]+\.js)"><\/script>/g,(_,p)=>{count++;return '<script>\n'+fs.readFileSync(path.join(root,p),'utf8').replaceAll('</script>','<\\/script>')+'\n</script>'});
 const shim=`<script>window.__AZ_TEST_STORAGE=new Map();Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__AZ_TEST_STORAGE.get(k)||null,setItem:(k,v)=>window.__AZ_TEST_STORAGE.set(k,String(v)),removeItem:k=>window.__AZ_TEST_STORAGE.delete(k),key:i=>Array.from(window.__AZ_TEST_STORAGE.keys())[i]||null,get length(){return window.__AZ_TEST_STORAGE.size}}});</script>`;
 if(count!==188)throw Error('unexpected modules '+count);return shim+html;
}
async function main(){let chrome,ws;const profile=fs.mkdtempSync(path.join(os.tmpdir(),'az361chrome-'));
 try {
  const browserArgs=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'--hide-scrollbars','--no-first-run','--no-default-browser-check','--window-size=1280,720','about:blank'];
  if(process.platform!=='win32')browserArgs.unshift('--no-sandbox');
  chrome=spawn(browserExecutable(),browserArgs,{stdio:'ignore',windowsHide:true});
  let tab;for(let i=0;i<100;i++){try{tab=(await(await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()).find(x=>x.type==='page');if(tab)break}catch{}await sleep(100)}if(!tab)throw Error('tab not started');
  ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((ok,bad)=>{ws.onopen=ok;ws.onerror=bad});let seq=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')result.errors.push(m.params?.exceptionDetails?.exception?.description||m.params?.exceptionDetails?.text||'unknown');if(m.id&&pending.has(m.id)){let x=pending.get(m.id);pending.delete(m.id);m.error?x.bad(m.error):x.ok(m.result)}};
  const cdp=(method,params={})=>new Promise((ok,bad)=>{const id=++seq;pending.set(id,{ok,bad});ws.send(JSON.stringify({id,method,params}))});await cdp('Runtime.enable');await cdp('Page.enable');
  const run=async(expr)=>{const r=await cdp('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails).slice(0,3000));return r.result.value};
  await run('document.open();document.write('+JSON.stringify(htmlInline())+');document.close();true');
  for(let i=0;i<100;i++){if(await run("!!window.__AZ_HIVE_NATIVE_PARITY361&&typeof Save!=='undefined'&&!!Save.data&&!!window.AZ"))break;if(i===99)throw Error('game boot failed');await sleep(100)}
  await run(`(()=>{__AZ_HUB_NEST260.setShowAll(true);Save.data.hive350=null;const h=new HubScene();h.enter();G.sc=h;UI.close();window.__AZV361H=h;return true})()`);
  const captureIds=b3Capture?['waste','exit','expedition','depot','queen','research','brood','nursery','archive']:['queen','exit','depot','research','archive'];
  for(const id of captureIds){
   const data=await run(`(()=>{const h=__AZV361H,r=__AZ_HIVE_3X3_350.rooms.find(x=>x.id==='${id}');h._hive350.camX=Math.min(1280,Math.max(0,r.x-320));h._hive350.camY=Math.min(720,Math.max(0,r.y-180));const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const c=cv.getContext('2d');c.scale(2,2);h.render(c);return cv.toDataURL('image/png')})()`);
   const f=b3Capture?'tmp/b3-current/B3_CURRENT_'+id.toUpperCase()+'.png':'docs/studio/evidence/qa1/QA1_NATIVE_'+id.toUpperCase()+'_V361.png',target=path.join(root,f);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,Buffer.from(data.split(',')[1],'base64'));result.screenshots.push(f);
  }
  if(b3Capture)for(const id of ['queen','archive']){
   const data=await run(`(()=>{const h=__AZV361H,r=__AZ_HIVE_3X3_350.rooms.find(x=>x.id==='${id}');h.player.x=r.x;h.player.y=r.y+36;h._hive350.current=r.id;h._hive350.discovered.add(r.id);h._hive350.camX=Math.min(1280,Math.max(0,r.x-320));h._hive350.camY=Math.min(720,Math.max(0,r.y-180));const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const c=cv.getContext('2d');c.save();c.scale(2,2);h.render(c);c.restore();h.hud(c);return cv.toDataURL('image/png')})()`);
   const f='tmp/b3-current/B3_CURRENT_HUD_'+id.toUpperCase()+'.png',target=path.join(root,f);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,Buffer.from(data.split(',')[1],'base64'));result.screenshots.push(f);
  }
  const checks=await run(`(()=>{const h=__AZV361H,s=__AZ_HIVE_NATIVE_PARITY361,base=__AZ_HIVE_3X3_350,route=__AZ_HIVE_351,z={};z.bootErrors=(window.__AZ_BOOT_ERRORS||[]).length===0;z.hubInside=base.inside(960,540,8);z.hubRooms=base.rooms.length===9;z.nativeRenderer=s.audit().sourcePainter==='genRoom(combat)';z.noNewPng=s.audit().newPng===0;z.cacheLimit=s.audit().cacheSize<=9;z.oldH1NotRendered=s.stats.queenOverlayReplaced;z.saveRoute=route.audit(h).passed;z.h2Map=__AZ_HIVE_H2_360.audit().passed;z.facilities=h.npcs.filter(x=>x.id.startsWith('facility_')&&x.id!=='facility_depot').length===4;
  const room=base.rooms.find(r=>r.id==='queen');z.nativeCollisionSuperellipse=base.inside(room.x+190,room.y+88,6);
  const before=s.audit().topology;__AZ_HUB_NEST260.setShowAll(false);
  const locked=base.getTopology();s.getChunk(0,0);
  z.lockedTopology=locked.unlocked.size<9&&s.audit().topology!==before;
  __AZ_HUB_NEST260.setShowAll(true);s.getChunk(0,0);
  return{checks:z,audit:s.audit(),h2:__AZ_HIVE_H2_360.audit(),h1:__AZ_CLAUDE_H1_359.audit(h),npcs:h.npcs.map(x=>x.id)}})()`);
  result.checks=checks.checks;result.failures.push(...Object.entries(result.checks).filter(([k,v])=>!v).map(([k])=>k));result.measurements=checks;
  result.performance=await run(`(()=>{
   const h=__AZV361H,c=document.createElement('canvas').getContext('2d'),native=__AZ_HIVE_NATIVE_PARITY361;
   c.canvas.width=640;c.canvas.height=360;
   const coldStart=performance.now();for(const r of __AZ_HIVE_3X3_350.rooms)native.getChunk(r.c,r.r);
   const coldMs=performance.now()-coldStart;
   const times=[];for(let j=0;j<12;j++)for(const r of __AZ_HIVE_3X3_350.rooms){
    h._hive350.camX=Math.max(0,Math.min(1280,r.x-320));h._hive350.camY=Math.max(0,Math.min(720,r.y-180));
    const a=performance.now();h.render(c);times.push(performance.now()-a);
   }
   times.sort((a,b)=>a-b);return{
    frames:times.length,avgMs:times.reduce((a,b)=>a+b,0)/times.length,
    p95Ms:times[Math.floor(times.length*.95)],worstMs:times.at(-1),
    cachePrewarmMs:coldMs,allRoomsCached:native.audit().cacheSize===9,
    stats:native.stats
   };
  })()`);
  if(result.errors.length)result.failures.push('JS errors '+result.errors.slice(0,3).join(';'));
 }catch(e){result.failures.push(String(e?.stack||e))}finally{try{ws?.close()}catch{};try{chrome?.kill('SIGKILL')}catch{};try{fs.rmSync(profile,{recursive:true,force:true})}catch{}}
 result.passed=result.failures.length===0;fs.writeFileSync(path.join(root,b3Capture?'tools/VERIFY_B3_BROWSER_REPORT.json':'tools/VERIFY_V361_BROWSER_REPORT.json'),JSON.stringify(result,null,2));console.log(b3Capture?'B3':'v361',result.passed,'checks',result.checks,'failures',result.failures,'performance',result.performance?.avgMs);process.exitCode=result.passed?0:1;
}
main();
