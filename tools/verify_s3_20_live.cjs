#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const chrome=[process.env.CHROME_BIN,path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),path.join(process.env.PROGRAMFILES||'C:\\Program Files','Microsoft','Edge','Application','msedge.exe')].find(p=>p&&fs.existsSync(p));
if(!chrome)throw Error('Chrome/Edge unavailable');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'antzero-s320-'));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let child,ws,seq=0;const pending=new Map();
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function main(){
 child=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore',windowsHide:true});
 let port=0;for(let i=0;i<120;i++){try{port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break}catch{}await wait(100)}if(!port)throw Error('Chrome debugger did not start');
 const page=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(p=>p.type==='page');ws=new WebSocket(page.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject});
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const q=pending.get(m.id);pending.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
 await call('Runtime.enable');await call('Page.enable');await call('Page.navigate',{url:'http://127.0.0.1:8765/PLAY_ANT_ZERO_DIRECTIONAL.html?verify=s320'});
 let ready=false;for(let i=0;i<160;i++){ready=await evaluate('typeof Save!=="undefined"&&!!Save.data&&typeof HubScene==="function"&&!!window.__AZ_HIVE_3X3_350');if(ready)break;await wait(100)}if(!ready)throw Error('Live game did not boot');
 await evaluate('go(new HubScene());true');for(let i=0;i<30;i++){if(await evaluate('G.sc instanceof HubScene'))break;await wait(100)}
 const result=await evaluate(`(()=>{const h=G.sc,p=h.player,n=h.npcs[0],ctx=worldCanvas.getContext('2d'),order=[],playerDraw=p.draw,npcDraw=n.actor.draw,old={x:n.x,y:n.y};try{n.x=p.x;n.y=p.y+8;p.draw=function(){order.push('player')};n.actor.draw=function(){order.push('npc')};h.render(ctx);return{scene:h.constructor.name,order,playerLast:order.at(-1)==='player',npcBeforePlayer:order.indexOf('npc')<order.indexOf('player')}}finally{p.draw=playerDraw;n.actor.draw=npcDraw;n.x=old.x;n.y=old.y}})()`);
 if(!result.playerLast||!result.npcBeforePlayer)throw Error('Live hub player occluded: '+JSON.stringify(result));
 console.log('S3-20 live hub visibility OK '+JSON.stringify(result));
}
(async()=>{try{await main()}catch(e){console.error(e.stack||e);process.exitCode=1}finally{try{ws?.close()}catch{}if(child&&child.exitCode===null)child.kill();const base=path.resolve(os.tmpdir()),target=path.resolve(profile);if(target.startsWith(base+path.sep)&&path.basename(target).startsWith('antzero-s320-'))try{fs.rmSync(target,{recursive:true,force:true,maxRetries:3,retryDelay:100})}catch{}}})();
