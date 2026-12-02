#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const chrome=[process.env.CHROME_BIN,path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),path.join(process.env.PROGRAMFILES||'C:\\Program Files','Microsoft','Edge','Application','msedge.exe')].find(p=>p&&fs.existsSync(p));
if(!chrome)throw Error('Chrome/Edge unavailable');
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'antzero-s325-'));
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
 await call('Runtime.enable');await call('Page.enable');await call('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await call('Page.navigate',{url:'http://127.0.0.1:8765/PLAY_ANT_ZERO_DIRECTIONAL.html?verify=s325'});
 let ready=false;for(let i=0;i<160;i++){ready=await evaluate('typeof Save!=="undefined"&&!!Save.data&&typeof RunScene==="function"&&!!window.__AZ_GRID326');if(ready)break;await wait(100)}if(!ready)throw Error('Live game did not boot');
 await evaluate('UI.close();go(new RunScene({training:true,weapon:"jaw",hard:false,contract:"none",seed:511,campaign:"origin"}));true');
 for(let i=0;i<30;i++){if(await evaluate('G.sc instanceof RunScene'))break;await wait(100)}
 const result=await evaluate(`(()=>{const s=G.sc,g=window.__AZ_GRID326,before=g.miniModel(s);s.cleared=true;s.clearT=5;const after=g.miniModel(s),doors=g.doors(s);return{scene:s.constructor.name,before:before.map(r=>({id:r.id,open:r.open,dx:r.dx,dy:r.dy})),after:after.map(r=>({id:r.id,open:r.open,dx:r.dx,dy:r.dy,mouth:r.mouth})),doors:doors.map(d=>({id:d.id,x:d.x,y:d.y,dx:d.dx,dy:d.dy}))}})()`);
 if(!result.before.length||result.before.some(r=>r.open)||result.after.length!==result.doors.length||result.after.some(r=>!r.open||!result.doors.some(d=>d.id===r.id&&d.x===r.mouth.x&&d.y===r.mouth.y&&d.dx===r.dx&&d.dy===r.dy)))throw Error('Live minimap/door mismatch: '+JSON.stringify(result));
 await wait(350);const shot=await call('Page.captureScreenshot',{format:'png'}),preview=path.resolve(__dirname,'../previews/S3_25_MINIMAP_LIVE_1280x720.png');fs.mkdirSync(path.dirname(preview),{recursive:true});fs.writeFileSync(preview,Buffer.from(shot.data,'base64'));
 const mapState=await evaluate('G.sc.openMap();({type:UI.modal?.type,routes:UI.modal?.routeState?.().length})');
 if(mapState.type!=='map'||mapState.routes!==result.after.length)throw Error('Live full map lost physical routes: '+JSON.stringify(mapState));
 await wait(200);const mapShot=await call('Page.captureScreenshot',{format:'png'}),mapPreview=path.resolve(__dirname,'../previews/S3_25_FULL_MAP_LIVE_1280x720.png');fs.writeFileSync(mapPreview,Buffer.from(mapShot.data,'base64'));
 console.log('S3-25 live minimap OK '+JSON.stringify({...result,mapState,preview,mapPreview}));
}
(async()=>{try{await main()}catch(e){console.error(e.stack||e);process.exitCode=1}finally{try{ws?.close()}catch{}if(child&&child.exitCode===null)child.kill();const base=path.resolve(os.tmpdir()),target=path.resolve(profile);if(target.startsWith(base+path.sep)&&path.basename(target).startsWith('antzero-s325-'))try{fs.rmSync(target,{recursive:true,force:true,maxRetries:3,retryDelay:100})}catch{}}})();
