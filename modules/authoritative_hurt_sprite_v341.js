'use strict';
/* ANT//ZERO 30.49 / combat-entity render source-lock.
 * Damage sources are HEALTHY, species-specific pixels drawn ONCE into a
 * temporary alpha canvas. A frame with a rectangular white overlay anywhere
 * on the body (including the body/antenna composite) is discarded before it
 * reaches the world canvas. The accepted, trimmed bitmap is reused for the
 * remaining hit interval; there are no per-hit-frame 512² readbacks.
 * HP, invulnerability, stagger, game RNG, saves, AI and rewards are untouched.
 */
(()=>{
 if(window.__AZ_HURT341)return;
 if(typeof Enemy!=='function'||!window.__AZ_HURT340||typeof Spr!=='object')throw Error('v341 expects audited v340 renderer');
 const VERSION='30.49-all-actor-source-frame-lock', MAX_IDLE=175, resident=new WeakMap(), banks=new Map(), approved=new Map();
 const stats={version:VERSION,actors:0,hitDraws:0,sourceCaptures:0,sourceCacheHits:0,readbackPixels:0,sourceErrors:0,rejectedCards:0,
  embeddedWhiteCards:0,clearFrames:0,externalFallbacks:0,sourceFallbacks:0,noSafeFrame:0,drawCalls:0,realSizeChecks:0,
  accepted:0,bytesBound:0,highestCanvas:0,forbiddenCards:0};
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const hit=e=>(+e.flash||0)>0||(+e.invul||0)>0||(+e.__azHurtT||0)>0||(+e._mbHurtT||0)>0||e.state==='hurt'||(+e.__azMotion322?.hit||0)>0;
 const now=()=>Number.isFinite(G?.time)?G.time*1000:performance.now();
 function bank(e){const r=clamp(+e.r||7,5,85),large=e.type==='queen'||e.D?.rankNoble||e.D?.rankMidboss||e.D?.rankGeneral;
  const n=clamp(Math.ceil((r*(large?17:12)+104)/32)*32,160,576);if(!banks.has(n)){
    const cv=document.createElement('canvas');cv.width=cv.height=n;banks.set(n,{cv,g:cv.getContext('2d',{willReadFrequently:true}),n});stats.highestCanvas=Math.max(n,stats.highestCanvas)}
  return banks.get(n);
 }
 function neutral(e,fn){const keys=['flash','invul','__azHurtT','_mbHurtT','__azHitT'];const old={};const pose=e.state,m=e.__azMotion322,z=m?.hit;
  try{for(const k of keys){old[k]=e[k];e[k]=0}if(pose==='hurt')e.state='chase';if(m)m.hit=0;return fn()}
  finally{for(const k of keys)e[k]=old[k];e.state=pose;if(m)m.hit=z}
 }
 /* Rectangularly contiguous *internal* white islands are a distinct defect.
  * The legacy bbox-only test incorrectly accepted a white panel surrounded by
  * valid legs/antennae; test 12x12 boxes at multiple offsets, not whole bbox.
  */
 function inspect(buf,w,h){let alpha=0,white=0,minX=w,minY=h,maxX=-1,maxY=-1;
  const mark=new Uint8Array(w*h),row=new Uint16Array(h),all=new Uint16Array(h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=y*w+x,i=p*4,a=buf[i+3];if(a<35)continue;
   alpha++;minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(x,maxX);maxY=Math.max(y,maxY);
   if(a>205){all[y]++;if(buf[i]>=236&&buf[i+1]>=236&&buf[i+2]>=229){mark[p]=1;white++;row[y]++}}
  }
  if(alpha<18)return{ok:false,kind:'blank',alpha,white};
  const W=maxX-minX+1,H=maxY-minY+1;if(W<7||H<6)return{ok:false,kind:'small',alpha,white};
  if(white>100){
   // Per-row spans: high coverage across several STRAIGHT rows indicates a
   // flat image matte even when valid limbs surround the matte.
   for(let size of[14,20,30,42,60]){if(W<size||H<size)continue;
    const step=size<22?4:6;for(let y=minY;y+size-1<=maxY;y+=step)for(let x=minX;x+size-1<=maxX;x+=step){let pale=0,opaque=0,solid=0;
     for(let dy=0;dy<size;dy+=2){let width=0;for(let dx=0;dx<size;dx+=2){const id=(y+dy)*w+x+dx,a=buf[id*4+3];opaque+=a>205;if(mark[id]){pale++;width++}}
      if(width>=size*.43)solid++;
     }
     const count=(size/2)*(size/2);
     if(pale/count>.89&&opaque/count>.96&&solid>=size/2-1)return{ok:false,kind:'inner-white-card',alpha,white,size,x,y};
    }
   }
  }
  // Corrupted source bitmaps can be gray, too. Their near-complete opaque
  // rectangle has no curled silhouette or transparent corners.
  if(W>=16&&H>=16&&alpha/W/H>.91){let straight=0;
   for(let y=minY;y<=maxY;y++)if(all[y]>=W*.94)straight++;
   if(straight>=H*.78)return{ok:false,kind:'solid-card',alpha,white};
  }
  return{ok:true,kind:'source-art',alpha,white,minX,minY,maxX,maxY,width:W,height:H};
 }
 function native(g,n,e){try{
   const spr=Spr.ant(e.D?.spr||e.sprite||'worker',Number(e.face)||0,Math.floor(Number(e.walk)||0),false,true);
   if(!spr?.c)return false;
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n,n);g.imageSmoothingEnabled=false;
   Spr.draw(g,spr,n/2,n/2);stats.sourceFallbacks++;return true;
  }catch(_){stats.sourceErrors++;return false}
 }
 function reference(g,n,e){const family=String(e.D?.family||e.type||'leaf').split('_')[0],kind=['leaf','weave','jaw','fire','army'].includes(family)?family:'leaf',caste=/princess|noble|royal/i.test(e.type)?'princess':/super|general/i.test(e.type)?'super':'drone';
  const key=kind+'_'+caste;if(!approved.has(key)){
   const im=new Image(),entry={im,ready:false};approved.set(key,entry);
   im.onload=()=>{entry.ready=im.naturalWidth===96&&im.naturalHeight===96};im.onerror=()=>{entry.ready=false};im.src=`assets/ant_art_v90/${key}/idle.png`;
  }
  const rec=approved.get(key);if(!rec.ready)return false;
  g.clearRect(0,0,n,n);g.save();g.translate(n/2,n/2);g.rotate(Number(e.face)||0);g.imageSmoothingEnabled=false;
  const sz=clamp((Number(e.r)||9)*3.1,25,140);g.drawImage(rec.im,-sz/2,-sz/2,sz,sz);g.restore();stats.externalFallbacks++;return true;
 }
 function snapshot(e,previous){const {cv,g,n}=bank(e),x=Number(e.x)||0,y=Number(e.y)||0;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.clearRect(0,0,n,n);
  g.save();g.translate(n/2-x,n/2-y);
  try{neutral(e,()=>previous.call(e,g))}catch(_){stats.sourceErrors++}
  finally{g.restore();g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none'}
  let frame=g.getImageData(0,0,n,n),state=inspect(frame.data,n,n);stats.readbackPixels+=n*n;
  if(!state.ok){stats.rejectedCards++;if(state.kind==='inner-white-card')stats.embeddedWhiteCards++;
   if(native(g,n,e)){frame=g.getImageData(0,0,n,n);stats.readbackPixels+=n*n;state=inspect(frame.data,n,n)}
  }
  if(!state.ok&&reference(g,n,e)){frame=g.getImageData(0,0,n,n);stats.readbackPixels+=n*n;state=inspect(frame.data,n,n)}
  if(!state.ok){stats.noSafeFrame++;return null}
  // Crop transparent pixels. Existing shadows and visual markings are kept,
  // but no large clear 160-576px rectangle ever reaches the main canvas.
  const margin=2,ax=clamp(state.minX-margin,0,n-1),ay=clamp(state.minY-margin,0,n-1),
   bx=clamp(state.maxX+margin+1,ax+1,n),by=clamp(state.maxY+margin+1,ay+1,n),W=bx-ax,H=by-ay;
  const base=document.createElement('canvas');base.width=W;base.height=H;const bg=base.getContext('2d',{willReadFrequently:true});
  bg.drawImage(cv,ax,ay,W,H,0,0,W,H);
  const warm=document.createElement('canvas');warm.width=W;warm.height=H;const wg=warm.getContext('2d',{willReadFrequently:true});
  const pixels=bg.getImageData(0,0,W,H),d=pixels.data;
  for(let i=0;i<d.length;i+=4)if(d[i+3]){d[i]=Math.min(255,Math.round(d[i]*.72+255*.28));
   d[i+1]=Math.min(255,Math.round(d[i+1]*.72+171*.28));d[i+2]=Math.min(255,Math.round(d[i+2]*.72+117*.28))}
  wg.putImageData(pixels,0,0);
  stats.sourceCaptures++;stats.accepted++;stats.bytesBound=Math.max(stats.bytesBound,W*H*8);
  return {base,warm,x:ax-n/2,y:ay-n/2,ts:now()};
 }
 function key(e){return[clamp(Math.round((Number(e.face)||0)*16/Math.PI/2),-65535,65535),
  Math.floor((Number(e.walk)||0)*.6)%5,e.state==='wind'?'wind':'base',e.__azMotion322?.phase||0].join(':')}
 function install(proto,label){
  const previous=proto?.draw;
  if(typeof previous!=='function'||previous.__azSourceAuthority341)return false;
  const guarded=function(c){if(!c||this.dead||!hit(this))return previous.apply(this,arguments);
   stats.hitDraws++;const stamp=now(),token=label+':'+key(this);let cached=resident.get(this);
   if(!cached||cached.token!==token||stamp-cached.time>MAX_IDLE){const art=snapshot(this,previous);stats.actors++;
    if(!art)return;cached={art,token,time:stamp};resident.set(this,cached)
   }else stats.sourceCacheHits++;
   const {art}=cached,x=Number(this.x)||0,y=Number(this.y)||0,
    recoil=Math.max(-2,Math.min(2,(Number(this.kx)||0)*.02)),dy=Math.max(-2,Math.min(2,(Number(this.ky)||0)*.02));
   c.save();try{c.imageSmoothingEnabled=false;c.globalCompositeOperation='source-over';
    const source=(+this.flash||0)>0?art.warm:art.base;
    c.drawImage(source,Math.round(x+art.x+recoil),Math.round(y+art.y+dy));stats.drawCalls++;
   }finally{c.restore()}
  };
  Object.defineProperty(guarded,'__azSourceAuthority341',{value:label});
  proto.draw=guarded;return true;
 }
 const protectedActors=['enemy'];
 install(Enemy.prototype,'enemy');
 // Queen received an own draw decorator in v24.8. Wrapping only Enemy left
 // that boss path outside the final source-frame inspection.
 if(typeof Queen==='function'&&Object.prototype.hasOwnProperty.call(Queen.prototype,'draw')&&install(Queen.prototype,'queen'))protectedActors.push('queen');
 stats.protectedActors=protectedActors.join(',');
 window.__AZ_HURT341=Object.freeze({version:VERSION,stats,inspect});
 document.documentElement.dataset.azHurtIntegrity=VERSION;
})();
