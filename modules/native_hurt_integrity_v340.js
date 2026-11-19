'use strict';
/* ANT//ZERO 30.40: exact-species shape-locked combat damage renderer.
 * Hot path: one offscreen genuine actor draw, temporarily neutralising only
 * damage-state sprite selection; then shape-safe color adjustment on the
 * isolated RGBA pixels. Never paint white or use source-atop on WORLD.
 * A corrupted exported hit card can never reach the live world buffer.
 * The simulation / HP / AI / phase / save data are not changed.
 */
(()=>{
 if(window.__AZ_HURT340)return;
 if(typeof Enemy!=='function'||typeof Spr!=='object')throw Error('v340 requires native Enemy');
 const V='30.40-native-shape-locked-hurt', pool=new Map(), fallback=new Map();
 const stats={version:V,hitFrames:0,goodNative:0,corruptRejected:0,recoveredNative:0,approvedRecovered:0,blankRejected:0,whiteRejected:0,shapeTint:0,drawErrors:0,reused:0,poolPixels:0,auditCases:0,auditFailed:0};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function isHit(e){return(+e.flash||0)>0||(+e.invul||0)>0||(+e.__azHurtT||0)>0||(+e._mbHurtT||0)>0||e.state==='hurt'||(+e.__azMotion322?.hit||0)>0}
 function scratch(e){const r=Math.max(4,+e.r||8),large=e.type==='queen'||e.D?.rankNoble||e.D?.rankMidboss||e.D?.rankGeneral;
  const n=clamp(Math.ceil((r*(large?16:11)+108)/32)*32,160,512);if(!pool.has(n)){
   const c=document.createElement('canvas');c.width=c.height=n;pool.set(n,{c,g:c.getContext('2d',{willReadFrequently:true}),n});stats.poolPixels+=n*n}
  return pool.get(n)}
 function inspect(data,w,h){let count=0,white=0,minX=w,minY=h,maxX=-1,maxY=-1,opaque=0;
  const solidRows=new Uint16Array(h),rowLeft=new Int16Array(h),rowRight=new Int16Array(h),whiteRows=new Uint16Array(h);rowLeft.fill(w);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,a=data[i+3];if(a<48)continue;count++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
   if(a>245){opaque++;solidRows[y]++;rowLeft[y]=Math.min(rowLeft[y],x);rowRight[y]=Math.max(rowRight[y],x);
    if(data[i]>239&&data[i+1]>239&&data[i+2]>234){whiteRows[y]++;white++}}
  }
  if(count<16)return{ok:false,kind:'transparent',count};
  const bw=maxX-minX+1,bh=maxY-minY+1,box=bw*bh;
  // Legitimate sprites have legs, antennae, curved carapaces and transparent
  // corners. A *solid rectangular* sprite cannot satisfy that silhouette.
  let fullRows=0,whiteFull=0,best=0,run=0,whiteRun=0,bestWhite=0;
  for(let y=minY;y<=maxY;y++){
   const solid=solidRows[y]>=bw*.94&&Math.abs(rowLeft[y]-minX)<=1&&Math.abs(rowRight[y]-maxX)<=1;
   if(solid){fullRows++;best=Math.max(best,++run);if(whiteRows[y]>bw*.75){whiteFull++;bestWhite=Math.max(bestWhite,++whiteRun)}else whiteRun=0}
   else{run=0;whiteRun=0}
  }
  const density=count/Math.max(1,box),whiteFrac=white/Math.max(1,opaque);
  if(bw>=14&&bh>=14&&density>.86&&best>=Math.min(10,bh*.68))return{ok:false,kind:'opaque-card',count,density,bw,bh};
  if(bw>=12&&bh>=12&&whiteFrac>.70&&density>.68&&bestWhite>=7)return{ok:false,kind:'white-card',count,density,bw,bh};
  // An almost totally white rectangular matte, even with noisy alpha edges.
  if(box>270&&whiteFrac>.78&&density>.75)return{ok:false,kind:'white-matte',count,density,bw,bh};
  return{ok:true,kind:'ant',count,density,bw,bh};
 }
 function neutral(e,fn){const keys=['flash','invul','__azHurtT','_mbHurtT','__azHitT'],was={};
  for(const k of keys){was[k]=e[k];e[k]=0}const state=e.state,oldMotion=e.__azMotion322?.hit;
  if(e.state==='hurt')e.state='chase';if(e.__azMotion322)e.__azMotion322.hit=0;
  try{return fn()}finally{for(const k of keys)e[k]=was[k];e.state=state;if(e.__azMotion322)e.__azMotion322.hit=oldMotion}
 }
 function loadApproved(e){const fam=String(e.D?.family||e.type||'leaf').split('_')[0];
  const caste=/princess|royal|noble/i.test(e.type)?'princess':/super|general|giant/i.test(e.type)?'super':/consort|king|male/i.test(e.type)?'consort':'drone';
  const kind=['leaf','weave','jaw','fire','army'].includes(fam)?fam:'leaf',key=kind+'_'+caste;
  if(!fallback.has(key)){
   const img=new Image(),ref={img,ok:false};img.onload=()=>ref.ok=img.naturalWidth===96&&img.naturalHeight===96;img.onerror=()=>ref.ok=false;
   img.src='assets/ant_art_v90/'+key+'/idle.png';fallback.set(key,ref);
  }
  return fallback.get(key)
 }
 function recover(g,n,e){
  // Most precise recovery: original species-specific Sprite renderer, not a
  // generic ant, rectangle, capsule, or placeholder.
  try{const spriteName=e.D?.spr||e.sprite||e.type;
   if(spriteName){const sprite=Spr.ant(spriteName,e.face||0,e.walk||0,false,true);
    if(sprite?.c){const sc=document.createElement('canvas');sc.width=sc.height=160;const s=sc.getContext('2d',{willReadFrequently:true});
     Spr.draw(s,sprite,80,80);const q=inspect(s.getImageData(0,0,160,160).data,160,160);
     if(q.ok){g.drawImage(sc,n/2-80,n/2-80);stats.recoveredNative++;return true}}}
  }catch(_){stats.drawErrors++}
  const record=loadApproved(e);if(record?.ok){
   const sz=clamp((+e.r||7)*3.1,22,130);g.imageSmoothingEnabled=false;g.save();g.translate(n/2,n/2);g.rotate(+e.face||0);
   g.drawImage(record.img,-sz/2,-sz/2,sz,sz);g.restore();stats.approvedRecovered++;return true
  }
  // Art load is asynchronous; don't paint a white placeholder during loading.
  return false;
 }
 function drawOn(g,n,e,previous){const x=Number(e.x)||0,y=Number(e.y)||0;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.clearRect(0,0,n,n);
  g.save();g.translate(n/2-x,n/2-y);let ok=true;
  try{neutral(e,()=>previous.call(e,g))}catch(_){ok=false;stats.drawErrors++}
  finally{g.restore();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none'}
  return ok;
 }
 const old=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){if(!c||this.dead||!isHit(this))return old.apply(this,arguments);
  stats.hitFrames++;const {c:cv,g,n}=scratch(this);const cx=+this.x||0,cy=+this.y||0;
  let ok=drawOn(g,n,this,old),state;
  try{state=ok?inspect(g.getImageData(0,0,n,n).data,n,n):{ok:false,kind:'draw-error'}}catch(_){state={ok:false,kind:'read-error'};stats.drawErrors++}
  if(!state.ok){stats.corruptRejected++;if(state.kind==='transparent')stats.blankRejected++;else stats.whiteRejected++;
   g.clearRect(0,0,n,n);ok=recover(g,n,this);if(!ok)return;
   try{state=inspect(g.getImageData(0,0,n,n).data,n,n)}catch(_){return}
   if(!state.ok){stats.corruptRejected++;return}
  }else stats.goodNative++;
  // RGB change only where the transparent original sprite has pixels. The
  // destination (room/world) is never alpha-targeted or filled.
  const phase=clamp((+this.flash||0)/.12,0,1),warm=.10+.23*phase;
  if(warm>.1){const frame=g.getImageData(0,0,n,n),pix=frame.data;
   for(let i=0;i<pix.length;i+=4)if(pix[i+3]>0){pix[i]=Math.min(255,Math.round(pix[i]*(1-warm)+255*warm));
    pix[i+1]=Math.min(255,Math.round(pix[i+1]*(1-warm)+174*warm));
    pix[i+2]=Math.min(255,Math.round(pix[i+2]*(1-warm)+116*warm))}
   g.putImageData(frame,0,0);stats.shapeTint++;
  }
  c.save();try{c.imageSmoothingEnabled=false;c.drawImage(cv,Math.round(cx-n/2+clamp((this.kx||0)*.01,-1,1)),Math.round(cy-n/2+clamp((this.ky||0)*.01,-1,1)))}finally{c.restore()}
 };
 // Public inspector for synthetic rectangle-vs-real-ant tests; it never mutates game state.
 const api=Object.freeze({version:V,stats,inspect,recover,loadApproved});window.__AZ_HURT340=api;
 document.documentElement.dataset.azHurtIntegrity=V;
})();
