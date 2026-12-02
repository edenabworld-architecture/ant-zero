#!/usr/bin/env node
'use strict';
// Baseline-only 640x360 room background captures. This does not render actors,
// attacks, HUD or gameplay and must not be presented as a finished map review.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process');
const chrome=[process.env.CHROME_BIN,path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),path.join(process.env.PROGRAMFILES||'C:\\Program Files','Microsoft','Edge','Application','msedge.exe')].find(p=>p&&fs.existsSync(p));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'antzero-s315-'));let child,ws,seq=0;const pending=new Map(),wait=ms=>new Promise(r=>setTimeout(r,ms));
function call(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))})}
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function main(){if(!chrome)throw Error('Chrome/Edge unavailable');child=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','about:blank'],{stdio:'ignore',windowsHide:true});
 let port=0;for(let i=0;i<120;i++){try{port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break}catch{}await wait(100)}if(!port)throw Error('Chrome did not start');
 const page=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(p=>p.type==='page');ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const q=pending.get(m.id);pending.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
 await call('Runtime.enable');await call('Page.enable');await call('Page.navigate',{url:'http://127.0.0.1:8765/PLAY_ANT_ZERO_DIRECTIONAL.html?preview=s315live'});
 let ready=false;for(let i=0;i<300;i++){ready=await evaluate('typeof Save!=="undefined"&&!!Save.data&&window.__AZ_RANDOM_GROUND_R02?.stats?.loaded===6&&window.__AZ_WALL_R04?.stats?.ready>100');if(ready)break;await wait(100)}if(!ready)throw Error('Game terrain art did not load: '+JSON.stringify(await evaluate('({boot:window.__AZ_BOOT_READY,errors:window.__AZ_BOOT_ERRORS,ground:window.__AZ_RANDOM_GROUND_R02?.stats?.loaded,wall:window.__AZ_WALL_R04?.stats?.ready,ecology:window.__AZ_WALL_ECOLOGY_S31502?.stats})')));
 const dir=path.resolve(__dirname,'../previews/S3_15_live');fs.mkdirSync(dir,{recursive:true});const rows=[];
 const wallAudit=await evaluate(`(async()=>{const out=[];for(const key of ['N','E','S','W']){const im=new Image();im.src='assets/az_wall_r04_depth/sand_'+key+'.png';await im.decode();out.push({key,...window.__AZ_WALL_ECOLOGY_S31502.audit(im)})}return out})()`);
 if(wallAudit.some(a=>a.violations||a.rows.some(r=>r.changed<3||r.ratio>.15)))throw Error('Wall pixel/alpha contract failed: '+JSON.stringify(wallAudit));
 fs.writeFileSync(path.join(dir,'wall_ecology_pixel_audit.json'),JSON.stringify(wallAudit,null,2)+'\n');
 const contours=await evaluate(`(()=>Array.from({length:8},(_,seed)=>{const p=genRoom('combat',seed).poly;let inward=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],c=p[(i+2)%p.length],cross=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(cross<-.001)inward++}return{seed,inward}}))()`);
 if(contours.some(c=>c.inward))throw Error('Inward wall notch returned: '+JSON.stringify(contours));
 fs.writeFileSync(path.join(dir,'room_contour_audit.json'),JSON.stringify(contours,null,2)+'\n');
 for(const seed of [101,202,303]){const r=await evaluate(`(()=>{const before=window.__AZ_UI_BG5.stats.rooms,eco=window.__AZ_WALL_ECOLOGY_S31502.stats,faces=Object.values(eco.byType).reduce((a,b)=>a+b,0);const room=window.__AZ_RANDOM_GROUND_R02.withTheme('sand',()=>genRoom('combat',${seed}));return{png:room.bg.toDataURL('image/png'),walls:room.undergroundWalls?.length,ecology:room.undergroundEcology?.length,edgePockets:room.edgePockets315?.length,wallEcoFaces:Object.values(eco.byType).reduce((a,b)=>a+b,0)-faces,shape:room.B.shapeName,ground:window.__AZ_RANDOM_GROUND_R02.stats.last?.theme,legacyFloorDraws:window.__AZ_UI_BG5.stats.rooms-before}})()`);
  if(!r.png||r.walls!==0||r.ecology!==0||r.edgePockets>3||r.wallEcoFaces<8||r.ground!=='sand')throw Error('Rejected decoration still active or room incomplete: '+JSON.stringify({...r,png:undefined}));
  const file=path.join(dir,`S3_15_GAME_ROOM_${seed}_640x360.png`);fs.writeFileSync(file,Buffer.from(r.png.split(',')[1],'base64'));delete r.png;rows.push({seed,...r,file})}
 const distribution=await evaluate('window.__AZ_WALL_ECOLOGY_S31502.stats.byType');
 if(Object.values(distribution).some(n=>n<1))throw Error('Wall ecology material absent: '+JSON.stringify(distribution));
 fs.writeFileSync(path.join(dir,'wall_ecology_distribution.json'),JSON.stringify(distribution,null,2)+'\n');
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(rows,null,2)+'\n');console.log(JSON.stringify(rows,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{try{ws?.close()}catch{}try{child?.kill()}catch{}});
