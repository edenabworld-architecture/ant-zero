'use strict';
/* ANT//ZERO v30.36 — species-preserving damage render pipeline.
 *
 * Damage never selects a separate exported "hurt" bitmap.  The actor's own
 * healthy species/direction frame is rendered to transparent memory, checked,
 * and only its alpha silhouette receives recoil and a warm impact tint.
 * This fixes the cause of white cards instead of hiding them with a generic
 * replacement.  Combat state and simulation are restored before returning.
 */
(()=>{
 if(window.__AZ_DAMAGE336)return;
 if(typeof Enemy!=='function'||typeof Spr!=='object')throw Error('v30.36 damage renderer requires Enemy and Spr');
 const VERSION='30.36-species-preserving-damage';
 const banks=new Map();
 const stats={version:VERSION,healthy:0,hurt:0,rendered:0,recovered:0,empty:0,cards:0,
  errors:0,readbacks:0,auditCases:0,auditFailed:0};
 const hit=e=>(+e.flash||0)>0||(+e.invul||0)>0||(+e.__azHurtT||0)>0||(+e._mbHurtT||0)>0||
  e.state==='hurt'||(+e.__azMotion322?.hit||0)>0;
 function bank(e){
  const r=Math.max(6,+e.r||8),royal=e.type==='queen'||e.D?.rankNoble||e.D?.rankMidboss||e.D?.rankGeneral;
  const n=Math.max(128,Math.min(512,Math.ceil((r*(royal?14:10)+80)/32)*32));
  if(!banks.has(n)){const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
   banks.set(n,{canvas,g:canvas.getContext('2d',{willReadFrequently:true}),n})}
  return banks.get(n);
 }
 function health(data,w,h){
  let count=0,pale=0,minx=w,miny=h,maxx=-1,maxy=-1,border=0,borderPale=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,a=data[i+3];if(a<18)continue;
   count++;minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);
   const p=data[i]>239&&data[i+1]>239&&data[i+2]>235;if(p)pale++;
   if(x===0||y===0||x===w-1||y===h-1){border++;if(p)borderPale++}
  }
  if(count<8)return'empty';const bw=maxx-minx+1,bh=maxy-miny+1,area=bw*bh,density=count/Math.max(1,area);
  if(bw>16&&bh>16&&density>.88&&pale/count>.70)return'card';
  if(border>8&&borderPale/border>.8&&pale/count>.62)return'card';
  return'ok';
 }
 function neutral(e,fn){
  const keys=['flash','invul','__azHurtT','_mbHurtT','state'];const old={};for(const k of keys)old[k]=e[k];
  const motion=e.__azMotion322,oldMotion=motion?motion.hit:undefined;
  try{e.flash=0;e.invul=0;e.__azHurtT=0;e._mbHurtT=0;if(e.state==='hurt')e.state='chase';if(motion)motion.hit=0;return fn()}
  finally{for(const k of keys)e[k]=old[k];if(motion)motion.hit=oldMotion}
 }
 function nativeFallback(g,e,cx,cy){
  try{const name=e.D?.spr||e.sprite||e.type||'worker',s=Spr.ant(name,+e.face||0,+e.walk||0,false,true);
   if(s?.c){Spr.draw(g,s,cx,cy);stats.recovered++;return true}}
  catch(_){stats.errors++}return false;
 }
 function publish(audit){try{const d=document.documentElement.dataset;d.azDamageRender=VERSION;
  d.azDamageTested=String(stats.auditCases);d.azDamageFaults=String(stats.cards+stats.empty+stats.auditFailed);
  if(audit)d.azDamageAudit=JSON.stringify(audit)}catch(_){}
 }
 function wrap(proto){const previous=proto.draw;if(typeof previous!=='function')return;
  proto.draw=function(ctx){
   if(!ctx||this.dead||!hit(this)){stats.healthy++;return previous.apply(this,arguments)}
   stats.hurt++;const {canvas,g,n}=bank(this),x=+this.x||0,y=+this.y||0;
   g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.clearRect(0,0,n,n);
   let threw=false;g.save();g.translate(n/2-x,n/2-y);
   try{neutral(this,()=>previous.call(this,g))}catch(_){threw=true;stats.errors++}finally{g.restore()}
   g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';
   let state='empty';if(!threw)try{stats.readbacks++;state=health(g.getImageData(0,0,n,n).data,n,n)}catch(_){stats.errors++}
   if(state!=='ok'){
    if(state==='card')stats.cards++;else stats.empty++;g.clearRect(0,0,n,n);
    nativeFallback(g,this,n/2,n/2);
    try{stats.readbacks++;state=health(g.getImageData(0,0,n,n).data,n,n)}catch(_){state='empty'}
    if(state!=='ok'){publish();return}
   }
   // Shape-only feedback at pixel level. Do not depend on a full-canvas
   // source-atop fill: some GPU/browser paths have exposed its rectangle.
   try{const frame=g.getImageData(0,0,n,n),px=frame.data;for(let i=0;i<px.length;i+=4)if(px[i+3]){
    px[i]=Math.min(255,Math.round(px[i]*.66+255*.34));
    px[i+1]=Math.min(255,Math.round(px[i+1]*.66+181*.34));
    px[i+2]=Math.min(255,Math.round(px[i+2]*.66+123*.34));
   }g.putImageData(frame,0,0)}catch(_){stats.errors++}
   const kx=Number.isFinite(+this.kx)?Math.max(-2,Math.min(2,+this.kx*.025)):0;
   const ky=Number.isFinite(+this.ky)?Math.max(-2,Math.min(2,+this.ky*.025)):0;
   ctx.save();try{ctx.imageSmoothingEnabled=false;ctx.drawImage(canvas,Math.round(x-n/2+kx),Math.round(y-n/2+ky));stats.rendered++}finally{ctx.restore()}
   publish();
  };
 }
 wrap(Enemy.prototype);
 if(typeof Queen==='function'&&Object.prototype.hasOwnProperty.call(Queen.prototype,'draw'))wrap(Queen.prototype);
 async function audit(){
  const types=typeof ENEMY==='object'&&ENEMY?Object.keys(ENEMY):[],fail=[];let cases=0;const oldBurst=window.FX?.burst;
   const modes=['healthy','flash','invul','hurt','poison','stun'];
   try{if(window.FX)FX.burst=()=>{};
    for(const type of types){for(const face of[0,Math.PI/2,Math.PI,Math.PI*1.5])for(const mode of modes){cases++;
    const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d',{willReadFrequently:true});let e;
     try{e=new Enemy(type,128,132,1);Object.assign(e,{x:128,y:132,face,walk:1.5,spawnT:0,dead:false,flash:mode==='flash'?.12:0,invul:mode==='invul'?.1:0,state:mode==='hurt'?'hurt':'chase',__azHurtT:mode==='hurt'?.12:0,_mbHurtT:mode==='hurt'?.12:0,pois:mode==='poison'?2:0,stun:mode==='stun'?1:0});e.draw(c);
      const s=health(c.getImageData(0,0,256,256).data,256,256);if(s!=='ok')fail.push({type,face,mode,s})}
     catch(err){fail.push({type,face,mode,s:'throw',e:String(err?.message||err)})}
    if(cases%96===0)await new Promise(r=>setTimeout(r,0));
    }}
  }finally{if(window.FX)FX.burst=oldBurst}
   stats.auditCases+=cases;stats.auditFailed+=fail.length;const result={version:VERSION,cases,modes,failed:fail.length,sample:fail.slice(0,12)};publish(result);return result;
 }
 const api={stats,health,audit};window.__AZ_DAMAGE336=Object.freeze(api);publish();
 const q=new URLSearchParams(location.search);if(q.get('damageAudit')==='1')setTimeout(()=>audit().catch(e=>publish({failed:1,error:String(e)})),60);
})();
