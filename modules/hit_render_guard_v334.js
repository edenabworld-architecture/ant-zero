'use strict';
/* ANT//ZERO 30.34: exact-pose hurt-render quarantine.
 * Whole actor is drawn to transparent scratch before touching the cave layer.
 * Unlike v333: preserves REAL hurt pose, flash, recoil and source art on good frames.
 * Any white card is rejected before compositing. There is no white-rect overlay.
 * No physics, AI, damage, hitbox, encounter, loot or save mutation.
 */
(()=>{
 if(window.__AZ_HIT_RENDER334)return;
 if(typeof Enemy!=='function'||typeof Spr!=='object')throw Error('native enemy renderer required');
 const stats={version:'30.34',healthy:0,hurt:0,originalHurtPoses:0,draws:0,quarantined:0,
   cleaned:0,approvedArt:0,legacyArt:0,empty:0,errors:0,readback:0,maxCanvas:0};
 // Legacy Spr.flash turned ALL opaque body pixels into pure white, erasing
 // species anatomy. Recolor existing alpha only; no rectangle overlays.
 const legacyFlash=Spr.flash,tinted=new WeakMap();
 Spr.flash=function(sprite){
  if(!sprite?.c)return legacyFlash.apply(this,arguments);
  let cached=tinted.get(sprite.c);if(cached)return cached;
  const cv=document.createElement('canvas');cv.width=sprite.c.width;cv.height=sprite.c.height;
  const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(sprite.c,0,0);
  // Tint only existing RGBA pixels. Removing source-atop + full-canvas fill
  // makes a rectangular card impossible even on unusual browser compositors.
  const frame=g.getImageData(0,0,cv.width,cv.height),px=frame.data;
  for(let i=0;i<px.length;i+=4)if(px[i+3]){
   px[i]=Math.min(255,Math.round(px[i]*.57+255*.43));
   px[i+1]=Math.min(255,Math.round(px[i+1]*.57+209*.43));
   px[i+2]=Math.min(255,Math.round(px[i+2]*.57+161*.43));
  }
  g.putImageData(frame,0,0);
  cached={c:cv,ox:sprite.ox,oy:sprite.oy};tinted.set(sprite.c,cached);return cached;
 };
 const BANK=new Map(),SOURCES=new Map(),FAM={leaf:'leaf_drone',weave:'weave_drone',jaw:'jaw_drone',fire:'fire_drone',army:'army_drone'};
 for(const [family,id] of Object.entries(FAM)){
  const img=new Image();const record={img,ok:false};SOURCES.set(family,record);
  img.onload=()=>{record.ok=img.naturalWidth===96&&img.naturalHeight===96};
  img.onerror=()=>{record.ok=false};img.src=`assets/ant_art_v90/${id}/idle.png`;
 }
 function scratch(e){
  const rad=Math.max(6,Number(e.r)||8),royal=e.type==='queen'||e.D?.rankNoble||e.D?.rankMidboss||e.D?.rankGeneral;
  const bound=Math.max(128,Math.min(448,Math.ceil((rad*(royal?13:10)+72)/32)*32));
  let c=BANK.get(bound);
  if(!c){const canvas=document.createElement('canvas');canvas.width=canvas.height=bound;
   c={canvas,g:canvas.getContext('2d',{willReadFrequently:true}),n:bound}; BANK.set(bound,c);stats.maxCanvas=Math.max(stats.maxCanvas,bound)}
  return c;
 }
 function inspect(buf,w,h){
  // Fast alpha/brightness histogram, and straight-row continuity; there are
  // naturally light ants, but no natural 20px perfectly rectangular white mask.
  let pale=0,paint=0,minx=w,miny=h,maxx=0,maxy=0;
  let minax=w,minay=h,maxax=0,maxay=0,seen=false;
  const row=new Int16Array(h),start=new Int16Array(h),end=new Int16Array(h);
  const solidRow=new Int16Array(h),solidStart=new Int16Array(h),solidEnd=new Int16Array(h);
  start.fill(w);solidStart.fill(w);
  const step=w>288?2:1;
  for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
   const i=4*(y*w+x),a=buf[i+3];if(a<222)continue;paint++;seen=true;
   if(x<minax)minax=x;if(y<minay)minay=y;if(x>maxax)maxax=x;if(y>maxay)maxay=y;
   if(a>245){solidRow[y]++;solidStart[y]=Math.min(solidStart[y],x);solidEnd[y]=Math.max(solidEnd[y],x)}
   if(buf[i]>238&&buf[i+1]>238&&buf[i+2]>234){pale++;row[y]++;start[y]=Math.min(start[y],x);end[y]=Math.max(end[y],x);
    minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y)}
  }
  if(!seen)return 'empty';
  const aw=maxax-minax+step,ah=maxay-minay+step;
  if(aw>=17&&ah>=17&&paint/Math.max(1,(aw*ah)/(step*step))>.88){
   let best=0,streak=0;
   for(let y=minay;y<=maxay;y+=step){
    if(solidRow[y]>=Math.floor(aw/step*.91)&&Math.abs(solidStart[y]-minax)<2*step&&Math.abs(solidEnd[y]-maxax)<2*step){streak++;best=Math.max(streak,best)}else streak=0
   }
   if(best>=11/step)return 'opaque-card';
  }
  if(pale<200/(step*step)||pale/paint<.54)return 'ok';
  const bw=maxx-minx+step,bh=maxy-miny+step;
  if(bw<17||bh<17)return 'ok';
  const area=(bw*bh)/(step*step),density=pale/Math.max(1,area);
  let identical=0,streak=0,best=0;
  for(let y=miny;y<=maxy;y+=step){
   if(row[y]>=Math.floor(bw/step*.79)&&Math.abs(start[y]-minx)<3*step&&Math.abs(end[y]-maxx)<3*step){identical++;streak++;best=Math.max(best,streak)}
   else streak=0;
  }
  if(density>.75&&best>=9/step&&pale/paint>.6)return 'white-card';
  if(pale/paint>.80&&density>.69&&identical>=12/step)return 'white-card';
  return 'ok';
 }
 function sourceFallback(ctx,e){
  const fam=String(e.D?.family||e.type||'leaf').split('_')[0];
  const rec=SOURCES.get(fam)||SOURCES.get('leaf');
  const size=Math.max(23,Math.min(96,(Number(e.r)||9)*3.1));
  if(rec?.ok){
   ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(e.x),Math.round(e.y));ctx.rotate(Number(e.face)||0);
    ctx.drawImage(rec.img,-size/2,-size/2,size,size)}finally{ctx.restore()}
   stats.approvedArt++;return;
  }
  // If art pack still loading, use existing ant native art instead of a box.
  try{const spr=Spr.ant(e.D?.spr||'worker',Number(e.face)||0,Number(e.walk)||0,false,true);
   if(spr?.c){Spr.draw(ctx,spr,e.x,e.y);stats.legacyArt++}}
  catch(_){stats.errors++}
 }
 function wrap(proto){const previous=proto.draw;
  proto.draw=function(ctx){
   if(!ctx||this.dead)return previous.apply(this,arguments);
   const hit=(Number(this.flash)||0)>0||(Number(this.invul)||0)>0||(Number(this.__azHurtT)||0)>0||
    (Number(this._mbHurtT)||0)>0||this.state==='hurt'||(Number(this.__azMotion322?.hit)||0)>0;
   if(!hit){stats.healthy++;return previous.apply(this,arguments)}
   stats.hurt++;
   const {canvas,g,n}=scratch(this),x=Number(this.x)||0,y=Number(this.y)||0;
   g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.clearRect(0,0,n,n);
   g.save();g.translate(n/2-x,n/2-y);
   let broken=false;
   // Crucial: do not neutralize state, flash, invulnerability or royal hurt.
   try{previous.call(this,g);stats.originalHurtPoses++}catch(_){broken=true;stats.errors++}
   finally{g.restore();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.filter='none';g.globalCompositeOperation='source-over'}
   let status='error';
   if(!broken){try{stats.readback++;status=inspect(g.getImageData(0,0,n,n).data,n,n)}catch(_){stats.errors++;status='error'}}
   if(status!=='ok'){
    // Retry without flash tint while preserving the real hurt animation.
    // This salvages sprites whose legacy flash compositor filled a white rect.
    stats.quarantined++;
    if(status==='white-card'||status==='opaque-card'){
     g.clearRect(0,0,n,n);g.save();g.translate(n/2-x,n/2-y);
     const oldFlash=this.flash;try{this.flash=0;previous.call(this,g)}catch(_){stats.errors++}
     finally{this.flash=oldFlash;g.restore();g.setTransform(1,0,0,1,0,0)}
     try{stats.readback++;if(inspect(g.getImageData(0,0,n,n).data,n,n)==='ok'){
      ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,Math.round(x-n/2),Math.round(y-n/2));ctx.restore();stats.cleaned++;return
     }}catch(_){stats.errors++}
    }
    if(status==='empty')stats.empty++;
    sourceFallback(ctx,this);return;
   }
   ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,Math.round(x-n/2),Math.round(y-n/2));stats.draws++}finally{ctx.restore()}
  };
 }
 wrap(Enemy.prototype);
 if(typeof Queen==='function'&&Object.prototype.hasOwnProperty.call(Queen.prototype,'draw'))wrap(Queen.prototype);
 window.__AZ_HIT_RENDER334=Object.freeze({stats,inspect:(rgba,w,h)=>inspect(rgba,w,h),sources:SOURCES});
})();
