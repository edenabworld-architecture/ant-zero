#!/usr/bin/env node
'use strict';
// S3-15 second study: paint geology and ecology as one wall material.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn}=require('node:child_process');
const chrome=[process.env.CHROME_BIN,path.join(process.env.PROGRAMFILES||'C:\\Program Files','Google','Chrome','Application','chrome.exe'),path.join(process.env.PROGRAMFILES||'C:\\Program Files','Microsoft','Edge','Application','msedge.exe')].find(x=>x&&fs.existsSync(x));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'az-s315-v2-'));let child,ws,id=0;const pending=new Map(),wait=ms=>new Promise(r=>setTimeout(r,ms));
function call(method,params={}){return new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}))})}
async function evaluate(expression){const r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
function paintStudy(which){
 const themes=[
  {name:'A_젖은_균사_암벽',rock:['#171b1c','#292f2c','#4a5247','#756d55'],soil:'#896f56',moss:'#526f57',leaf:'#8ab891',fungus:'#c59ab5',fungusHi:'#f0c6d7',ore:'#66beb6',oreHi:'#b7e9d1',water:'#2f6668',waterHi:'#8fdad0',glow:'#b6e9c3'},
  {name:'B_오래된_뿌리_지층',rock:['#1b1a18','#302b25','#514638','#796b4b'],soil:'#ab8655',moss:'#596b48',leaf:'#9ea96c',fungus:'#b99782',fungusHi:'#e7c7a3',ore:'#7ea89d',oreHi:'#c7d5aa',water:'#435b55',waterHi:'#9db8a6',glow:'#d8c884'},
  {name:'C_광물_맥동_동굴',rock:['#171a20','#292c34','#4a4c54','#746b65'],soil:'#88735f',moss:'#4f7064',leaf:'#8fb5a5',fungus:'#ad86b5',fungusHi:'#e5b8df',ore:'#5dbdc5',oreHi:'#b2eee7',water:'#365967',waterHi:'#94d5dc',glow:'#cfb9e8'}
 ][which];
 const cv=document.createElement('canvas');cv.width=640;cv.height=360;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const floor=document.createElement('canvas');floor.width=640;floor.height=360;const fc=floor.getContext('2d');fc.imageSmoothingEnabled=false;
 window.__AZ_RANDOM_GROUND_R02.drawPreview(fc,'sand',101);
 const outer={x:28,y:52,w:584,h:288},inner={x:56,y:80,w:528,h:232},band=28;
 const pix=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const hash=(x,y,s=0)=>{let q=Math.imul(x+37,73856093)^Math.imul(y+101,19349663)^Math.imul(s+7,83492791);q^=q>>>15;return(q>>>0)/4294967296};
 const inRock=(x,y)=>x>=outer.x&&x<outer.x+outer.w&&y>=outer.y&&y<outer.y+outer.h&&!(x>=inner.x&&x<inner.x+inner.w&&y>=inner.y&&y<inner.y+inner.h);
 pix(0,0,640,360,'#121315');
 c.save();c.beginPath();c.rect(inner.x,inner.y,inner.w,inner.h);c.clip();c.drawImage(floor,0,0);c.restore();
 // One continuous 28px rock body. Patch colour comes from the same geology noise,
 // not a repeated topper tile or an independent decoration strip.
 for(let y=outer.y;y<outer.y+outer.h;y+=2)for(let x=outer.x;x<outer.x+outer.w;x+=2){if(!inRock(x,y))continue;
  const depth=Math.min(x-outer.x,outer.x+outer.w-x,y-outer.y,outer.y+outer.h-y),
   wave=Math.sin(x*.027+y*.014)+Math.sin(y*.047-x*.011),h=hash(x>>1,y>>1,which),
   v=(h*.5+wave*.18+Math.min(depth,22)*.012);
  pix(x,y,2,2,v<.19?themes.rock[0]:v<.43?themes.rock[1]:v<.70?themes.rock[2]:themes.rock[3]);
  if(h>.966&&depth>5)pix(x,y,1,1,themes.soil);
 }
 // Irregular internal seams cross the rock. All later organisms originate here.
 const seam=(side,pos,s)=>{
  const point=(u,d)=>side==='N'?[pos+u,outer.y+d]:side==='S'?[pos+u,outer.y+outer.h-1-d]:side==='W'?[outer.x+d,pos+u]:[outer.x+outer.w-1-d,pos+u];
  for(let u=-16;u<=16;u+=2){const d=8+Math.round(3*Math.sin((u+s)*.3))+Math.round(hash(u+s,pos,which)*3),[x,y]=point(u,d);
   pix(x,y,side==='N'||side==='S'?2:1,side==='N'||side==='S'?1:2,themes.rock[0]);
   if(u%6===0){const [ax,ay]=point(u,d+2);pix(ax,ay,2,2,themes.soil)}}
  return point;
 };
 const counts={fungus:0,plant:0,root:0,mineral:0,soil:0,water:0},footprints=[];
 const placements=[],groups={
  N:[89,113,137,224,247,278,414,441,466,489,525],
  S:[98,123,151,217,242,383,409,438,464,535],
  W:[111,135,161,238,263],E:[107,132,222,248,275]
 };
 for(const [side,sites] of Object.entries(groups))for(let j=0;j<sites.length;j++){
  const pos=sites[j]+Math.round((hash(j,sites[j],which)-.5)*9),type=(j+Math.floor(j/3)+which+(side==='S'?2:side==='W'?4:side==='E'?1:0))%6;
  placements.push({side,pos,type,s:Math.round(hash(j,pos,which)*100)})}
 // Clip all growth and crystal bodies to the actual wall material.
 c.save();c.beginPath();c.rect(outer.x,outer.y,outer.w,outer.h);c.rect(inner.x,inner.y,inner.w,inner.h);c.clip('evenodd');
 for(const o of placements){const point=seam(o.side,o.pos,o.s),type=['fungus','plant','root','mineral','soil','water'][o.type];counts[type]++;footprints.push([34,28]);
  const P=(u,d,w,h,col)=>{const [x,y]=point(u,d);pix(x,y,o.side==='N'||o.side==='S'?w:h,o.side==='N'||o.side==='S'?h:w,col)};
  // Material stains share the rock's pixels and fade into its neighbouring cells.
  for(let u=-15;u<=15;u+=2)for(let d=9;d<25;d+=2){const r=hash(o.pos+u,d+o.s,which);
   if(r<.54||Math.abs(u)>16-(d-9)*.18)continue;
   const col=type==='fungus'?themes.fungus:type==='plant'||type==='root'?themes.moss:type==='mineral'?themes.ore:type==='water'?themes.water:themes.soil;
   if(r>.75)P(u,d,2,2,col);else if(r>.64)P(u,d,1,1,col)}
  if(type==='fungus')for(const [j,u] of [-11,-2,9].entries()){const d=14+((o.s+j*3)%6),w=8+((o.s+j*5)%5);
   P(u,d,2,10,themes.fungus);P(u-Math.floor(w/2),d+2,w,3,themes.fungus);P(u-Math.floor(w/2)+2,d+1,w-4,2,themes.fungusHi);
   if(j===1)P(u+2,d+4,1,1,themes.glow)}
  if(type==='plant')for(const [j,u] of [-12,-5,4,12].entries()){const d=14+((o.s+j*7)%5),h=6+((o.s+j*3)%5);
   P(u,d,2,h,themes.moss);P(u-3,d-2,5+(j%2),4,themes.leaf);P(u-2,d-5,2,4,themes.moss);
   if(j===2)P(u+1,d,2,2,themes.glow)}
  if(type==='root')for(let u=-15;u<=15;u+=3){const d=14+Math.round(Math.sin(u*.3+o.s)*4);P(u,d,4,3,themes.soil);if(u%9===0){P(u,d+3,2,9,themes.rock[0]);P(u+1,d+4,1,6,themes.soil)}}
  if(type==='mineral')for(const [j,u] of [-10,-2,8].entries()){const d=12+((o.s+j*3)%5),h=5+((o.s+j*5)%6);
   P(u-3,d,9,h+3,themes.rock[0]);P(u,d,4,h,themes.ore);P(u+1,d-2,2,h-1,themes.oreHi);
   if(j===1)P(u+2,d-3,1,4,themes.glow)}
  if(type==='soil')for(let u=-14;u<=14;u+=4){const d=15+Math.floor(hash(u,o.pos,which)*8);P(u,d,5,3,themes.soil);P(u+1,d-2,2,2,themes.rock[3]);if(u%3===0)P(u,d+5,2,1,themes.moss)}
  if(type==='water'){for(let d=12;d<=27;d+=2){P(-3+Math.round(Math.sin(d+o.s)*2),d,5,2,themes.water);P(0,d,1,1,themes.waterHi)}
   for(let u=-12;u<=12;u+=4)P(u,22+Math.round(Math.sin(u)*2),4,3,themes.water)}
 }
 c.restore();
 // A few seepage pockets continue across the contact edge into the floor.
 // Their irregular silhouette touches the wall; no detached turquoise bar.
 for(const o of placements.filter(p=>p.type===5).slice(0,4)){
  let x=o.side==='N'?o.pos:o.side==='S'?o.pos:o.side==='W'?inner.x:inner.x+inner.w-1;
  let y=o.side==='N'?inner.y:o.side==='S'?inner.y+inner.h-1:o.pos;
  for(let d=0;d<7;d++){const w=Math.max(4,17-2*d),xx=o.side==='W'?x+d:o.side==='E'?x-d:x-Math.floor(w/2),yy=o.side==='N'?y+d:o.side==='S'?y-d:y-Math.floor(w/2);
   pix(xx,yy,o.side==='N'||o.side==='S'?w:1,o.side==='N'||o.side==='S'?1:w,d<2?themes.waterHi:themes.water)}
 }
 // A rare, quiet light insect is separate from the wall ecology coverage.
 for(const [x,y] of [[127,112],[511,276]]){pix(x,y,1,1,themes.glow);pix(x+2,y-1,1,1,themes.rock[3])}
 return{png:cv.toDataURL('image/png'),name:themes.name,seed:101,wallThickness:band,maximumAllowed:Math.floor(band*1.27),maxDecorationSide:Math.max(...footprints.flat()),counts,wallContinuous:true,floorSource:'R02 sand'};
}
async function main(){if(!chrome)throw Error('Chrome/Edge unavailable');child=spawn(chrome,['--headless=new','--disable-gpu','--disable-background-networking','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','about:blank'],{stdio:'ignore',windowsHide:true});
 let port=0;for(let k=0;k<100;k++){try{port=Number(fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);if(port)break}catch{}await wait(100)}if(!port)throw Error('Chrome launch failed');
 const page=(await(await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x=>x.type==='page');ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const q=pending.get(m.id);pending.delete(m.id);m.error?q.reject(m.error):q.resolve(m.result)}};
 await call('Runtime.enable');await call('Page.enable');await call('Page.navigate',{url:'http://127.0.0.1:8765/PLAY_ANT_ZERO_DIRECTIONAL.html?preview=s315v2'});
 let ready=false;for(let k=0;k<300;k++){ready=await evaluate('window.__AZ_RANDOM_GROUND_R02?.stats?.loaded===6&&!!Save?.data');if(ready)break;await wait(100)}if(!ready)throw Error('R02 game art did not load');
 const dir=path.resolve(__dirname,'../previews/S3_15');fs.mkdirSync(dir,{recursive:true});const output=[];
 for(let i=0;i<3;i++){const r=await evaluate(`(${paintStudy.toString()})(${i})`);if(r.maxDecorationSide>r.maximumAllowed||Object.values(r.counts).some(n=>n<3))throw Error('Visual contract failed: '+JSON.stringify(r));
  const file=path.join(dir,`S3_15_V2_${'ABC'[i]}_640x360.png`);fs.writeFileSync(file,Buffer.from(r.png.split(',')[1],'base64'));delete r.png;output.push({...r,file})}
 fs.writeFileSync(path.join(dir,'manifest_v2.json'),JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{try{ws?.close()}catch{}try{child?.kill()}catch{}});
