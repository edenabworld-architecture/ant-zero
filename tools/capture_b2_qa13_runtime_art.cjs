#!/usr/bin/env node
'use strict';

/* B2 runtime evidence captured from the real game modules. The script does
 * not draw replacement art: it boots all shipping modules, fixes only seed,
 * camera and time, and records the same world/HUD/UI renderers used in play. */
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const {spawn}=require('node:child_process');

const root=path.resolve(__dirname,'..');
const port=9463;
const evidence=path.join(root,'docs/studio/evidence/qa13');
const gateEvidence=path.join(root,'docs/studio/evidence/B2_runtime_queen.png');
const outputs={
 world:path.join(evidence,'B2_RUNTIME_WORLD_640x360.png'),
 runtime:path.join(evidence,'B2_RUNTIME_QUEEN_640x360.png'),
 runtime2x:path.join(evidence,'B2_RUNTIME_QUEEN_1280x720.png'),
 sheet:path.join(evidence,'B2_QUEEN_ANIMATION_SHEET_12F.png'),
 interaction:path.join(evidence,'B2_QUEEN_INTERACTION_640x360.png')
};
const reportPath=path.join(evidence,'QA13_RUNTIME_ART_CAPTURE.json');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function browserExecutable(){
 const candidates=process.platform==='win32'?[process.env.PROGRAMFILES+'\\Google\\Chrome\\Application\\chrome.exe',process.env['PROGRAMFILES(X86)']+'\\Google\\Chrome\\Application\\chrome.exe',process.env.LOCALAPPDATA+'\\Google\\Chrome\\Application\\chrome.exe',process.env.PROGRAMFILES+'\\Microsoft\\Edge\\Application\\msedge.exe']:[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/google-chrome'];
 const found=candidates.find(p=>p&&!p.startsWith('undefined')&&fs.existsSync(p));
 if(!found)throw Error('Chrome/Edge not found');
 return found;
}

function htmlInline(){
 let html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8'),count=0;
 html=html.replace(/<script src="(modules\/[^\"]+\.js)"><\/script>/g,(_,p)=>{
  count++;
  return '<script>\n'+fs.readFileSync(path.join(root,p),'utf8').replaceAll('</script>','<\\/script>')+'\n</script>';
 });
 if(count!==188)throw Error('unexpected module count '+count);
 const shim=`<script>
 window.__AZ_TEST_STORAGE=new Map();
 // Reuse the approved QA12 capture seed so frame zero is directly comparable.
 let __azQa13Seed=0x30f12;
 Math.random=()=>{__azQa13Seed=(Math.imul(1664525,__azQa13Seed)+1013904223)>>>0;return __azQa13Seed/4294967296};
 Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>window.__AZ_TEST_STORAGE.get(k)||null,setItem:(k,v)=>window.__AZ_TEST_STORAGE.set(k,String(v)),removeItem:k=>window.__AZ_TEST_STORAGE.delete(k),clear:()=>window.__AZ_TEST_STORAGE.clear(),key:i=>Array.from(window.__AZ_TEST_STORAGE.keys())[i]||null,get length(){return window.__AZ_TEST_STORAGE.size}}});
 </script>`;
 return shim+html;
}

function writeDataUrl(file,value){
 if(typeof value!=='string'||!value.startsWith('data:image/png;base64,'))throw Error('invalid PNG data URL for '+file);
 fs.writeFileSync(file,Buffer.from(value.slice(value.indexOf(',')+1),'base64'));
}

async function main(){
 fs.mkdirSync(evidence,{recursive:true});
 let chrome,ws;
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'azqa13-'));
 const report={schema:'antzero-b2-qa13-runtime-art-v1',status:'PENDING',axis:'B2 queen chamber actual-game art application',method:'REAL_CLAUDE_SOURCE_RENDERER_RUNTIME_CAPTURE',errors:[],pageErrors:[]};
 try{
  const args=['--headless=new','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'--hide-scrollbars','--no-first-run','--no-default-browser-check','--window-size=640,360','about:blank'];
  if(process.platform!=='win32')args.unshift('--no-sandbox');
  chrome=spawn(browserExecutable(),args,{stdio:'ignore',windowsHide:true});
  let tab;
  for(let i=0;i<120;i++){
   try{tab=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');if(tab)break}catch{}
   await sleep(100);
  }
  if(!tab)throw Error('browser tab did not start');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,bad)=>{ws.onopen=ok;ws.onerror=bad});
  let seq=0;
  const pending=new Map();
  ws.onmessage=event=>{
   const message=JSON.parse(event.data);
   if(message.method==='Runtime.exceptionThrown')report.pageErrors.push(message.params?.exceptionDetails?.exception?.description||message.params?.exceptionDetails?.text||'unknown');
   if(message.id&&pending.has(message.id)){
    const p=pending.get(message.id);pending.delete(message.id);
    message.error?p.bad(message.error):p.ok(message.result);
   }
  };
  const cdp=(method,params={})=>new Promise((ok,bad)=>{const id=++seq;pending.set(id,{ok,bad});ws.send(JSON.stringify({id,method,params}))});
  await cdp('Runtime.enable');await cdp('Page.enable');
  const run=async expression=>{
   const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
   if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails).slice(0,3000));
   return r.result.value;
  };
  await run('document.open();document.write('+JSON.stringify(htmlInline())+');document.close();true');
  for(let i=0;i<160;i++){
   if(await run("!!window.__AZ_HIVE_NATIVE_PARITY361&&!!window.__AZ_CLAUDE_H1_359&&typeof Save!=='undefined'&&!!Save.data&&typeof UI?.draw==='function'"))break;
   if(i===159)throw Error('game boot timeout');
   await sleep(100);
  }
  const captured=await run(`(()=>{
   __AZ_HUB_NEST260.setShowAll(true);Save.data.hive350=null;UI.close();
   const h=new HubScene();h.enter();G.sc=h;
   const room=__AZ_HIVE_3X3_350.rooms.find(r=>r.id==='queen');
   h._hive350.camX=Math.min(1280,Math.max(0,room.x-320));
   h._hive350.camY=Math.min(720,Math.max(0,room.y-180));
   if(h.player){h.player.x=room.x;h.player.y=room.y+112;h.player.vx=0;h.player.vy=0}
   const world=document.createElement('canvas');world.width=640;world.height=360;
   const wc=world.getContext('2d',{willReadFrequently:true});wc.imageSmoothingEnabled=false;
   const hud=document.createElement('canvas');hud.width=1280;hud.height=720;
   const hc=hud.getContext('2d',{willReadFrequently:true});hc.imageSmoothingEnabled=false;
   const final=document.createElement('canvas');final.width=640;final.height=360;
   const fc=final.getContext('2d',{willReadFrequently:true});fc.imageSmoothingEnabled=false;
   const final2x=document.createElement('canvas');final2x.width=1280;final2x.height=720;
   const f2=final2x.getContext('2d',{willReadFrequently:true});f2.imageSmoothingEnabled=false;
   const setTime=t=>{h._hive350.t=t;h.t=t;G.time=t};
   const drawWorld=t=>{setTime(t);wc.clearRect(0,0,640,360);h.render(wc)};
   const compose=includeUi=>{
    hc.clearRect(0,0,1280,720);h.hud(hc);if(includeUi&&UI.active)UI.draw(hc);
    f2.clearRect(0,0,1280,720);f2.drawImage(world,0,0,640,360,0,0,1280,720);f2.drawImage(hud,0,0);
    fc.clearRect(0,0,640,360);fc.drawImage(world,0,0);fc.drawImage(hud,0,0,1280,720,0,0,640,360);
    return{native:final.toDataURL('image/png'),review:final2x.toDataURL('image/png')};
   };
   drawWorld(0);
   const worldPng=world.toDataURL('image/png');
   const runtimeComposite=compose(false);
   const approved=world.toDataURL('image/png');
   const crop={x:242,y:158,w:176,h:92};
   const sheet=document.createElement('canvas');sheet.width=crop.w*6;sheet.height=crop.h*2;
   const sc=sheet.getContext('2d',{willReadFrequently:true});sc.imageSmoothingEnabled=false;
   const frames=[];
   const hashPixels=data=>{let v=2166136261>>>0;for(let i=0;i<data.length;i++){v^=data[i];v=Math.imul(v,16777619)>>>0}return v.toString(16).padStart(8,'0')};
   const t0=performance.now();
   for(let frame=0;frame<12;frame++){
    drawWorld(frame/6);
    const image=wc.getImageData(crop.x,crop.y,crop.w,crop.h);
    let changed=0;for(let i=3;i<image.data.length;i+=4)if(image.data[i])changed++;
    frames.push({frame,time:frame/6,pixelHash:hashPixels(image.data),opaquePixels:changed});
    sc.putImageData(image,(frame%6)*crop.w,Math.floor(frame/6)*crop.h);
   }
   const animationRenderMs=performance.now()-t0;
   drawWorld(0);
   const queenNpc=h.npcs.find(n=>n.id==='queen')||{id:'queen',x:room.x+10,y:room.y+32,r:44,label:'여왕'};
   h.near=queenNpc;
   const interactionResult=h.interact('queen');
   const interaction={active:UI.active,type:UI.modal?.type||null,title:UI.modal?.title||null,rowCount:UI.modal?.count?UI.modal.count():null,returned:interactionResult===undefined?'undefined':String(interactionResult)};
   const interactionComposite=compose(true);
   const pixels=wc.getImageData(0,0,640,360).data;let opaque=0;const colors=new Set();
   for(let i=0;i<pixels.length;i+=4){if(pixels[i+3]>220)opaque++;if(i%64===0)colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2])}
   const uniqueFrameHashes=new Set(frames.map(f=>f.pixelHash)).size;
   return{worldPng,runtimePng:runtimeComposite.native,runtime2xPng:runtimeComposite.review,sheetPng:sheet.toDataURL('image/png'),interactionPng:interactionComposite.native,room:{id:room.id,x:room.x,y:room.y},player:{x:h.player?.x,y:h.player?.y},crop,frames,uniqueFrameHashes,animationRenderMs,interaction,native:__AZ_HIVE_NATIVE_PARITY361.audit(),claude:__AZ_CLAUDE_H1_359.audit(h),opaque,coarseColors:colors.size,modules:188,approved};
  })()`);

  writeDataUrl(outputs.world,captured.worldPng);
  writeDataUrl(outputs.runtime,captured.runtimePng);
  writeDataUrl(outputs.runtime2x,captured.runtime2xPng);
  writeDataUrl(outputs.sheet,captured.sheetPng);
  writeDataUrl(outputs.interaction,captured.interactionPng);
  fs.copyFileSync(outputs.runtime2x,gateEvidence);
  report.status='AUTOTEST_PASS_MANUAL_PENDING';
  report.gameApplied=true;
  report.B1Approved=true;
  report.B2Approved=false;
  report.capture={
   room:captured.room,player:captured.player,crop:captured.crop,frames:captured.frames,
   uniqueFrameHashes:captured.uniqueFrameHashes,animationRenderMs:captured.animationRenderMs,
   interaction:captured.interaction,native:captured.native,claude:captured.claude,
   opaque:captured.opaque,coarseColors:captured.coarseColors,modules:captured.modules
  };
  report.outputs=Object.fromEntries(Object.entries({...outputs,gate:gateEvidence}).map(([k,p])=>[k,{relative:path.relative(root,p).replaceAll('\\','/'),sha256:sha(p),bytes:fs.statSync(p).size}]));
  report.sourceHashes={
   'modules/hub_nest_v260.js':sha(path.join(root,'modules/hub_nest_v260.js')),
   'modules/hive_claude_slice_v359.js':sha(path.join(root,'modules/hive_claude_slice_v359.js')),
   'modules/hive_native_parity_v361.js':sha(path.join(root,'modules/hive_native_parity_v361.js')),
   'modules/source_pixel_ecology_master_v347.js':sha(path.join(root,'modules/source_pixel_ecology_master_v347.js')),
   'PLAY_ANT_ZERO_DIRECTIONAL.html':sha(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'))
  };
  if(captured.native.queenFrameCount!==12)throw Error('actual runtime queen is not bound to 12 source frames');
  if(captured.uniqueFrameHashes<8)throw Error('queen animation lacks sufficient distinct runtime frames: '+captured.uniqueFrameHashes);
  if(!captured.interaction.active||!captured.interaction.title)throw Error('queen E interaction UI did not open');
  if(report.pageErrors.length)throw Error('page errors: '+report.pageErrors.slice(0,2).join(';'));
 }catch(error){
  report.status='FAIL';report.errors.push(String(error?.stack||error));process.exitCode=1;
 }finally{
  try{ws?.close()}catch{}
  try{chrome?.kill('SIGKILL')}catch{}
  try{fs.rmSync(profile,{recursive:true,force:true})}catch{}
 }
 fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({status:report.status,uniqueFrames:report.capture?.uniqueFrameHashes,interaction:report.capture?.interaction,outputs:report.outputs,errors:report.errors}));
}

main();
