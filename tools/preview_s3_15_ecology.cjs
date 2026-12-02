#!/usr/bin/env node
'use strict';
// Three same-seed game-scale ecology studies. Preview switches never enter shipped gameplay.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const chrome=[process.env.CHROME_BIN,path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),path.join(process.env.PROGRAMFILES||'C:\\Program Files','Microsoft','Edge','Application','msedge.exe')].find(x=>x&&fs.existsSync(x));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'az-s315-'));let child,ws,id=0;const pending=new Map();const wait=ms=>new Promise(r=>setTimeout(r,ms));
function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))})}
async function evalInPage(expression){const r=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
function paintStudy(which){
 const palettes=[
  {name:'A_균류_수변',moss:'#657851',leaf:'#8caa71',light:'#a9d8b5',cap:'#b4869c',crystal:'#74b9b8',water:'#315a60',waterTop:'#7ac0bd',rock:'#79654d'},
  {name:'B_젖은_뿌리',moss:'#53634b',leaf:'#79896a',light:'#b3b278',cap:'#ac9877',crystal:'#82a9a0',water:'#344b4c',waterTop:'#8aa8a0',rock:'#675b4d'},
  {name:'C_광물_정원',moss:'#586f65',leaf:'#8da88e',light:'#b5d4bb',cap:'#a88cae',crystal:'#85c8c1',water:'#31595d',waterTop:'#9bdbd0',rock:'#7e6b60'}
 ][which];
 window.__AZ_WALL_R04.previewBand=22;
 const cv=document.createElement('canvas');cv.width=640;cv.height=360;
 const floor=document.createElement('canvas');floor.width=640;floor.height=360;
 const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#18141b';c.fillRect(0,0,640,360);
 const fc=floor.getContext('2d');fc.imageSmoothingEnabled=false;
 window.__AZ_RANDOM_GROUND_R02.drawPreview(fc,'sand',101);
 const corners=[[42,72],[598,72],[598,328],[42,328]],poly=[];
 for(let j=0;j<4;j++){const a=corners[j],b=corners[(j+1)%4],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8);
  for(let k=0;k<n;k++)poly.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
 const room={bg:cv,poly,B:{cx:320,cy:200,rx:278,ry:128}};
 c.save();c.beginPath();room.poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();c.drawImage(floor,0,0);c.restore();
 window.__AZ_UI_BG5.rim(c,'combat',room.poly);
 window.__AZ_WALL_R04.previewBand=0;
 let pieces=0,maxWidth=0,maxDepth=0;
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const tracked=(w,h)=>{maxWidth=Math.max(maxWidth,w);maxDepth=Math.max(maxDepth,h);pieces++};
 // 22px visual wall, so a single decoration's longest side is at most 24px.
 // The rim uses a deterministic 4-on, 2-off rhythm, with mouth clearance.
 for(let i=0;i<room.poly.length;i+=2){
  const [x,y]=room.poly[i],dx=x-room.B.cx,dy=y-room.B.cy,a=Math.atan2(dy,dx),mouth=(Math.abs(dx)<74&&Math.abs(dy)>96)||(Math.abs(dy)<48&&Math.abs(dx)>205);
  if(mouth||Math.floor(i/2)%6>=4)continue;
  const outward=Math.abs(dx/room.B.rx)>Math.abs(dy/room.B.ry)?[Math.sign(dx),0]:[0,Math.sign(dy)];
  const nx=outward[0],ny=outward[1],tx=ny,ty=-nx,k=Math.floor(i/2),type=(Math.floor(k/6)*4+k%6+which)%6;
  const bx=Math.round(x+nx*10),by=Math.round(y+ny*10);
  if(type===0){ // fungal fans, 20x19, differentiated cap sizes
   tracked(20,19);for(let j=-1;j<=1;j++){const xx=bx+tx*j*6,yy=by+ty*j*6;
    fill(xx-1,yy-2,2,7,palettes.moss);fill(xx-5,yy-6,10,3,palettes.cap);fill(xx-3,yy-8,6,2,palettes.light)}
  }else if(type===1){ // flexing leaf silhouette, still framed within 21px
   tracked(21,21);for(let j=-2;j<=2;j++){const xx=bx+tx*j*4,yy=by+ty*j*4;
    fill(xx,yy,2,8,palettes.moss);fill(xx+nx*2,yy+ny*2,3,5,palettes.leaf);if(j%2===0)fill(xx+nx*4,yy+ny*4,2,2,palettes.light)}
  }else if(type===2){ // three-pointed mineral shard
   tracked(18,18);for(let j=-1;j<=1;j++){const xx=bx+tx*j*5,yy=by+ty*j*5;
    fill(xx-2,yy-1,5,7,palettes.rock);fill(xx,yy-4,3,7,palettes.crystal);fill(xx+1,yy-5,1,3,palettes.light)}
  }else if(type===3){ // root with moss and loose soil grain
   tracked(22,15);fill(bx-8,by-2,18,3,palettes.rock);fill(bx-4,by-5,2,9,palettes.moss);
   fill(bx+3,by-7,2,10,palettes.leaf);fill(bx+7,by-4,3,2,palettes.light)}
  else if(type===4){ // bark and twig, not a dominant root carpet
   tracked(20,20);fill(bx-2,by-8,5,16,palettes.rock);fill(bx-5,by-3,4,2,palettes.moss);
   fill(bx+3,by-6,5,2,palettes.leaf);fill(bx-1,by-5,1,8,palettes.light)}
  else { // low moss and sprout colony
   tracked(20,14);for(let j=-2;j<=2;j++){fill(bx+j*4,by,3,3,palettes.moss);
    fill(bx+j*4+1,by-3-(j&1),2,4,palettes.leaf);if(j===0)fill(bx+j*4+1,by-5,1,2,palettes.light)}}
  const sourceKind=['mushroom',null,'crystal_vein','thorn_root','sap_pillar',null][type];
  const source=sourceKind&&window.__AZ_ECO_ATELIER347?.scaled(sourceKind,0,27);
  if(source){c.save();c.globalAlpha=.94;c.imageSmoothingEnabled=false;c.drawImage(source,bx-12,by-12,24,24);c.restore()}
 }
 // Puddles and soil pockets are placed inside, along the edge, with a clear centre.
 const puddles=which===0?[[116,112],[510,260],[139,275]]:which===1?[[120,277],[494,113]]:[[114,111],[520,267],[481,111]];
 for(const [x,y] of puddles){tracked(27,15);
  for(const [dy,w] of [[-5,9],[-4,17],[-3,23],[-2,25],[-1,27],[0,27],[1,25],[2,23],[3,19],[4,13],[5,7]])
   fill(x-Math.floor(w/2),y+dy,w,1,dy===-5||dy>=4?'#241f1f':dy<0?palettes.waterTop:palettes.water);
  fill(x-8,y-2,5,1,'#c4d2bd');fill(x+2,y+2,4,1,palettes.waterTop);
  fill(x-12,y+3,2,2,palettes.rock)}
 const soil=[[134,171],[506,180],[208,286],[430,97]];
 for(const [x,y] of soil){tracked(20,9);fill(x-9,y,18,3,palettes.rock);fill(x-6,y-2,4,2,palettes.moss);
  fill(x+3,y-1,3,2,palettes.leaf);fill(x-11,y+4,2,1,'#a28d65')}
 // Each landform has equal presence on the floor edge; no root/moss weighting.
 const floorLife=[
  ['mushroom',95,123],['crystal_vein',534,125],['fungal_tower',130,290],['ore',502,285],
  ['sap_pillar',115,206],['mushroom',518,207],['crystal_vein',213,104],['rock',433,298],
  ['thorn_root',214,294],['fungal_tower',431,106],['ore',159,107],['sap_pillar',474,291]
 ];
 for(const [kind,x,y] of floorLife){const sprite=window.__AZ_ECO_ATELIER347?.scaled(kind,0,27);
  if(sprite){tracked(24,24);c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.86;c.drawImage(sprite,x-12,y-12,24,24);c.restore()}}
 // Rare pinpoints suggest moving insects. No large circles or combat-like markers.
 for(const [x,y] of [[113,104],[495,252],[164,96]]){tracked(3,3);fill(x,y,1,1,palettes.light);fill(x+2,y+1,1,1,'#657469')}
 return{png:room.bg.toDataURL('image/png'),name:palettes.name,seed:101,wallBand:22,maximumAllowed:27.94,maxWidth,maxDepth,pieces,collisionPoints:room.poly.length};
}
async function main(){if(!chrome)throw Error('Chrome/Edge unavailable');child=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','about:blank'],{stdio:'ignore',windowsHide:true});
 let port=0;for(let k=0;k<100;k++){try{port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break}catch{}await wait(100)}if(!port)throw Error('Chrome launch failed');
 const page=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const q=pending.get(m.id);pending.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
 await call('Runtime.enable');await call('Page.enable');await call('Page.navigate',{url:'http://127.0.0.1:8765/PLAY_ANT_ZERO_DIRECTIONAL.html?preview=s315'});
 let ready=false;for(let k=0;k<300;k++){ready=await evalInPage('typeof genRoom==="function"&&window.__AZ_WALL_R04?.stats?.ready>100&&window.__AZ_RANDOM_GROUND_R02?.stats?.loaded===6&&!!window.__AZ_ECO_ATELIER347&&!!Save?.data');if(ready)break;await wait(100)}if(!ready)throw Error('Game art did not load');
 const dir=path.resolve(__dirname,'../previews/S3_15');fs.mkdirSync(dir,{recursive:true});const out=[];
 for(let i=0;i<3;i++){const r=await evalInPage(`(${paintStudy.toString()})(${i})`);if(r.maxWidth>27||r.maxDepth>27)throw Error('Art constraint failed: '+JSON.stringify(r));
  const file=path.join(dir,`S3_15_${'ABC'[i]}_640x360.png`);fs.writeFileSync(file,Buffer.from(r.png.split(',')[1],'base64'));delete r.png;out.push({...r,file})}
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{try{ws?.close()}catch{}try{child?.kill()}catch{}});
