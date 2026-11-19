'use strict';
/* ANT//ZERO v6.4 — native animated ecological traps.
   Engine times remain exclusively in danger_ecology.js. Each of the 3 traps
   is one transparent 4-action x 6-frame atlas. No per-frame canvas creation.
   If a PNG fails to load the preexisting reliable vector warning remains.
 */
const AZDangerNative=(()=>{
 const TILE=80,FRAMES=6;
 const KINDS=['spores','phorid','antlion'];
 const STATES={idle:0,wind:1,strike:2,recover:3};
 const PATHS={spores:'assets/danger/spores.png',phorid:'assets/danger/phorid.png',antlion:'assets/danger/antlion.png'};
 const images=new Map();
 const stats={draws:0,frames:0,impacts:0,loaded:0,failed:0,fallbacks:0,states:{idle:0,wind:0,strike:0,recover:0}};
 const colors={spores:'#b5e87f',phorid:'#efaa6e',antlion:'#efc793'};
 const accents={spores:'#efffd2',phorid:'#ffe6c7',antlion:'#fff2d4'};
 for(const kind of KINDS){
  const img=new Image();img.decoding='async';
  images.set(kind,img);
  img.onload=()=>{if(img.naturalWidth===TILE*FRAMES&&img.naturalHeight===TILE*4){stats.loaded++}
    else{stats.failed++;img._azBad=true}};
  img.onerror=()=>{stats.failed++;img._azBad=true};
  img.src=PATHS[kind];
 }
 const inState=(w,z)=>{
  const a=window.__AZ_DANGER_ECOLOGY.activeZone(w,z);
  if(a.active)return {name:'strike',index:STATES.strike,progress:Math.min(1,(a.t-.86)/.56),time:a.t};
  if(a.warn)return {name:'wind',index:STATES.wind,progress:Math.min(1,a.t/.86),time:a.t};
  if(a.t<1.95)return {name:'recover',index:STATES.recover,progress:Math.min(1,(a.t-1.42)/.53),time:a.t};
  return {name:'idle',index:STATES.idle,progress:0,time:a.t};
 };
 const arc=(c,x,y,r,st,col,w=2)=>{
  c.beginPath();c.ellipse(x,y,r,r*.83,0,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=w;c.stroke();
 };
 function draw(c,z,w){
  if(!z||!KINDS.includes(z.kind))return false;
  const img=images.get(z.kind);
  if(!img||!img.complete||img.naturalWidth!==TILE*FRAMES||img.naturalHeight!==TILE*4||img._azBad){stats.fallbacks++;return false}
  const st=inState(w,z),frame=Math.floor((w.t*9+z.id*2.41)%FRAMES);
  const dx=Math.round(z.x-28),dy=Math.round(z.y-29);
  c.save();c.imageSmoothingEnabled=false;
  // A restrained ground silhouette ensures the insect is visible in dark regions
  // without the global bloom obscuring the manual danger telegraph.
  c.globalAlpha=st.name==='strike'?1:st.name==='wind'?.94:.87;
  c.drawImage(img,frame*TILE,st.index*TILE,TILE,TILE,dx,dy,56,56);
  c.globalAlpha=1;
  const col=colors[z.kind],hi=accents[z.kind],pulse=(Math.sin(w.t*20)*.5+.5);
  if(st.name==='wind'){
   // An unambiguous clock: ring reaches 100% precisely at live hit-frame .86.
   arc(c,z.x,z.y+1,z.r+5,'',col,1);
   c.strokeStyle=hi;c.lineWidth=3;c.beginPath();
   const length=Math.PI*2*st.progress;
   c.ellipse(z.x,z.y+1,z.r+7,(z.r+7)*.83,0,-Math.PI/2,-Math.PI/2+length);c.stroke();
   if(st.progress>.66){
    const alpha=.45+.45*pulse;
    c.fillStyle=z.kind==='spores'?`rgba(215,255,171,${alpha})`:z.kind==='phorid'?`rgba(255,210,161,${alpha})`:`rgba(255,234,181,${alpha})`;
    c.fillRect(Math.round(z.x-1),Math.round(z.y-32),3,10);
    c.fillRect(Math.round(z.x-1),Math.round(z.y-19),3,3);
   }
  }else if(st.name==='strike'){
   c.globalAlpha=.4+.25*pulse;
   c.fillStyle=col;c.beginPath();c.ellipse(z.x,z.y+2,z.r+3,(z.r+3)*.84,0,0,Math.PI*2);c.fill();
   c.globalAlpha=1;
   arc(c,z.x,z.y+2,z.r+5,'',hi,3);
   // Four small impact clefts outside the hit circle, never a screen-wide flash.
   const r=z.r+9+Math.sin(st.progress*Math.PI)*4;
   for(let i=0;i<4;i++){
    const a=Math.PI*.25+i*Math.PI*.5,xx=z.x+Math.cos(a)*r,yy=z.y+Math.sin(a)*r*.83;
    c.fillStyle=hi;c.fillRect(Math.round(xx-2),Math.round(yy-1),5,2);
   }
  }else if(st.name==='recover'){
   c.globalAlpha=.22*(1-st.progress);
   arc(c,z.x,z.y+2,z.r+4,'',col,2);
  }
  c.restore();stats.draws++;stats.frames++;stats.states[st.name]++;return true;
 }
 function impact(run,z){
  if(!z||!run)return;stats.impacts++;
  const k=z.kind,col=colors[k]||'#fff';
  // The mechanical HP damage happens in danger_ecology.js; VFX never repeat it.
  FX.dir(z.x,z.y,Math.atan2(run.player.y-z.y,run.player.x-z.x),10,[col,'#fff',accents[k]],120,.37,.32);
  FX.burst(z.x,z.y,k==='spores'?16:10,[col,accents[k],'#ffffff'],72,.42,k==='antlion'?2:1);
  FX.shake=Math.max(FX.shake,k==='antlion'?2.6:1.2);
 }
 const api={version:'6.4-danger-native',STATES,KINDS,PATHS,images,draw,inState,impact,stats};
 window.__AZ_DANGER_NATIVE=api;
 return api;
})();
