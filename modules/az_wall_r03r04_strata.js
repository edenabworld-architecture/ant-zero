'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.__AZ_WALL_R04=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
const C=32,B={N:1,E:2,S:4,W:8,NE:16,SE:32,SW:64,NW:128};
function canonical(m){m&=255;for(const [d,a,b] of [[16,1,2],[32,2,4],[64,4,8],[128,8,1]])if((m&(a|b))!==(a|b))m&=~d;return m;}
const masks=[...new Set(Array.from({length:256},(_,i)=>canonical(i)))].sort((a,b)=>a-b);
function grid(w,h,poly){return Array.from({length:Math.ceil(h/C)},(_,y)=>Uint8Array.from({length:Math.ceil(w/C)},(_,x)=>{let inside=false;let px=x*C+C/2,py=y*C+C/2;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [ax,ay]=poly[i],[bx,by]=poly[j];if((ay>py)!==(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)inside=!inside}return +inside}));}
function plan(g){const result=[];const f=(x,y)=>!!g[y]?.[x];for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++){if(f(x,y))continue;let raw=0;for(const [dx,dy,bit] of [[0,-1,1],[1,0,2],[0,1,4],[-1,0,8],[1,-1,16],[1,1,32],[-1,1,64],[-1,-1,128]])if(f(x+dx,y+dy))raw|=bit;
 if(!raw)continue;const card=raw&15;let keys=[];
 // Sprite names use facing of authored sheet, while bit names describe adjacent floor.
 const pair={3:'inner_NE',6:'inner_SE',12:'inner_SW',9:'inner_NW'};
 if(pair[card])keys=[pair[card]];else if(card){for(const [b,k] of [[1,'S'],[2,'W'],[4,'N'],[8,'E']])if(card&b)keys.push(k);}else{for(const [b,k] of [[16,'outer_NE'],[32,'outer_SE'],[64,'outer_SW'],[128,'outer_NW']])if(raw&b)keys.push(k);}
 for(const key of keys)result.push({x,y,key,mask:canonical(raw),raw});}return result;}
function position(t,w,h){let x=t.x*C+Math.round((C-w)/2),y=t.y*C+Math.round((C-h)/2);if(t.key==='N')y=(t.y+1)*C-h;else if(t.key==='S')y=t.y*C;else if(t.key==='E')x=t.x*C;else if(t.key==='W')x=(t.x+1)*C-w;return [x,y];}
// Select at fixed native size. Arc spacing uses the actual projected span of the source, with extra overlap on turns.
function contourPlan(poly,step=26){let area=0,segments=[],total=0;for(let i=0;i<poly.length;i++){const [x,y]=poly[i],[ex,ey]=poly[(i+1)%poly.length],dx=ex-x,dy=ey-y,l=Math.hypot(dx,dy);area+=x*ey-ex*y;if(l>.001){segments.push({x,y,dx,dy,l,start:total});total+=l;}}if(!total)return [];const orient=area>=0?1:-1,n=Math.max(1,Math.ceil(total/step)),out=[];let k=0;for(let i=0;i<n;i++){const d=(i+.5)*total/n;while(k+1<segments.length&&segments[k].start+segments[k].l<d)k++;const s=segments[k],u=(d-s.start)/s.l,px=s.x+s.dx*u,py=s.y+s.dy*u,nx=orient*s.dy/s.l,ny=-orient*s.dx/s.l;let key=Math.abs(nx)>Math.abs(ny)?(nx>0?'E':'W'):(ny>0?'S':'N');out.push({px,py,nx,ny,key,variant:(Math.imul(Math.round(px),73856093)^Math.imul(Math.round(py),19349663))>>>0});}
for(let i=0;i<segments.length;i++){const a=segments[(i+segments.length-1)%segments.length],b=segments[i],dot=(a.dx*b.dx+a.dy*b.dy)/(a.l*b.l),cross=(a.dx*b.dy-a.dy*b.dx)/(a.l*b.l);if(dot>.82)continue;const nx=orient*(a.dy/a.l+b.dy/b.l),ny=-orient*(a.dx/a.l+b.dx/b.l),len=Math.hypot(nx,ny);if(len<.001)continue;const key=(cross*orient>0?'outer_':'inner_')+(ny<0?'N':'S')+(nx>0?'E':'W');out.push({px:b.x,py:b.y,nx:nx/len,ny:ny/len,key,variant:0});}return out;}
// Keep the complete wall outside the walkable polygon on straight edges.
// The top edge of each wall is not the collision line; its inward face is.
function contourPosition(t,w,h){
 const nx=t.nx,ny=t.ny;
 // Project the rectangular native sprite onto the outward normal. A 3px inset
 // is allowed for contact; the collision polygon itself remains unchanged.
 const support=(Math.abs(nx)*w+Math.abs(ny)*h)/2;
 const allowance=t.key.includes('_')?8:Math.min(8,Math.max(3,(t.inset||8)*.65));
 const d=Math.max(0,support-allowance-(t.key.includes('_')?Math.min(w,h)*.10:0));
 return [Math.round(t.px+nx*d-w/2),Math.round(t.py+ny*d-h/2)];
}
function legacyPosition(t,w,h){let x=t.px-w/2,y=t.py-h/2;const diagonal=Math.min(Math.abs(t.nx),Math.abs(t.ny));if(t.key==='N'){y=t.py-h+2;x+=t.nx*w*.19;}if(t.key==='S'){y=t.py-2;x+=t.nx*w*.19;}if(t.key==='W'){x=t.px-w+2;y+=t.ny*h*.20;}if(t.key==='E'){x=t.px-2;y+=t.ny*h*.20;}if(t.key.includes('_')){x+=t.nx*w*.30;y+=t.ny*h*.30;}const shift=t.key==='N'&&t.fullFace?Math.min(4,t.inset||0):(t.inset||0);return [Math.round(x-t.nx*shift),Math.round(y-t.ny*shift)];}
function choose(t,ims){const keys=Object.keys(ims).filter(k=>k===t.key||k.startsWith(t.key+'_v')).sort();return t.assetKey&&ims[t.assetKey]?t.assetKey:keys.length?keys[(t.variant||0)%keys.length]:null;}
// A floor-cell blob mask is canonicalized before reading its edge/corner recipe.
const GRID=16, dirs=[[0,-1,1,'N'],[1,0,2,'E'],[0,1,4,'S'],[-1,0,8,'W']], diags=[[1,-1,16,1,2,'NE'],[1,1,32,2,4,'SE'],[-1,1,64,4,8,'SW'],[-1,-1,128,8,1,'NW']];
const recipes=Object.fromEntries(masks.map(m=>[m,{edges:dirs.filter(d=>!(m&d[2])).map(d=>d[3]),corners:diags.flatMap(d=>{let a=!!(m&d[3]),b=!!(m&d[4]);return !a&&!b?['outer_'+d[5]]:a&&b&&!(m&d[2])?['inner_'+d[5]]:[]})}]));
function topology(w,h,poly,includeInterior=false){const g=Array.from({length:Math.ceil(h/GRID)},(_,y)=>Uint8Array.from({length:Math.ceil(w/GRID)},(_,x)=>{let px=x*GRID+GRID/2,py=y*GRID+GRID/2,inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>py)!==(d>py)&&px<(c-a)*(py-b)/(d-b)+a)inside=!inside}return +inside}));const f=(x,y)=>!!g[y]?.[x],cells=[];for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++){if(!f(x,y))continue;let raw=0;for(const [dx,dy,k] of [...dirs,...diags])if(f(x+dx,y+dy))raw|=k;let mask=canonical(raw),r=recipes[mask];if(includeInterior||r.edges.length||r.corners.length)cells.push({x,y,mask,...r});}return cells;}
function topologyPlan(w,h,poly,step=28){const cells=topology(w,h,poly),out=[];if(!cells.length)return out;
 // Use the actual polygon for positioning; the 47-rule grid chooses eligible sprite directions and corner recipes.
 for(const t of contourPlan(poly,step)){const corner=t.key.includes('_'),eligible=cells.filter(c=>corner?c.corners.includes(t.key):c.edges.includes(t.key));let near=null,best=Infinity;for(const c of eligible){const dx=c.x*GRID+GRID/2-(t.px-t.nx*GRID/2),dy=c.y*GRID+GRID/2-(t.py-t.ny*GRID/2),dist=dx*dx+dy*dy;if(dist<best){best=dist;near=c}}if(near&&best<GRID*GRID*9){const key=(corner?near.corners:near.edges).find(k=>k===t.key);out.push({...t,key,mask:near.mask,variant:(t.variant^Math.imul(near.mask,2654435761))>>>0,matched:true});}else{out.push({...t,mask:null,matched:false});}}
 return out;}
// Native-size, segment-aware spacing. No rotation or resampling of approved art.
// Merge densely sampled collinear runs for painting only; original poly remains the collision authority.
function simplifyRim(poly,tol=1.25){
 if(poly.length<5)return poly.slice();
 const sq=(p,a,b)=>{let dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;return (p[0]-a[0]-t*dx)**2+(p[1]-a[1]-t*dy)**2;};
 let j=1;for(let i=2;i<poly.length;i++)if((poly[i][0]-poly[0][0])**2+(poly[i][1]-poly[0][1])**2>(poly[j][0]-poly[0][0])**2+(poly[j][1]-poly[0][1])**2)j=i;
 function reduce(a){let best=tol*tol,k=-1;for(let i=1;i<a.length-1;i++){const d=sq(a[i],a[0],a[a.length-1]);if(d>best){best=d;k=i;}}if(k<0)return [a[0],a[a.length-1]];return [...reduce(a.slice(0,k+1)).slice(0,-1),...reduce(a.slice(k))];}
 const out=[...reduce(poly.slice(0,j+1)).slice(0,-1),...reduce([...poly.slice(j),poly[0]]).slice(0,-1)];return out.length>=3?out:poly.slice();
}
function adaptivePlan(w,h,poly,ims,overlap=.30,inset=0,policy=0){
 const cells=topology(w,h,poly),out=[];if(!cells.length||poly.length<3)return out;poly=simplifyRim(poly);
 const size=k=>{const im=ims[k];return im?[im.naturalWidth||im.size?.[0],im.naturalHeight||im.size?.[1]]:null};
 let area=0;for(let i=0;i<poly.length;i++){const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];area+=x*v-u*y}const sign=area>=0?1:-1;
 const near=(t)=>{let best=Infinity,found=null;for(const c of cells){if(!(t.key.includes('_')?c.corners:c.edges).includes(t.key))continue;const d=(c.x*GRID+GRID/2-(t.px-t.nx*GRID/2))**2+(c.y*GRID+GRID/2-(t.py-t.ny*GRID/2))**2;if(d<best){best=d;found=c}}return found&&best<GRID*GRID*9?found.mask:null};
 const add=t=>{const mask=near(t);out.push({...t,inset,mask,matched:mask!==null,variant:(t.variant^Math.imul(mask||0,2654435761))>>>0})};
 for(let i=0;i<poly.length;i++){const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],dx=u-x,dy=v-y,l=Math.hypot(dx,dy);if(l<.001)continue;const nx=sign*dy/l,ny=-sign*dx/l,key=Math.abs(nx)>Math.abs(ny)?(nx>0?'E':'W'):(ny>0?'S':'N');const dims=size(key);if(!dims)continue;
  const previous=poly[(i+poly.length-1)%poly.length],following=poly[(i+2)%poly.length],inX=x-previous[0],inY=y-previous[1],outX=following[0]-u,outY=following[1]-v;
  const inL=Math.hypot(inX,inY),outL=Math.hypot(outX,outY),sharpStart=inL>0&&(inX*dx+inY*dy)/(inL*l)<.35,sharpEnd=outL>0&&(dx*outX+dy*outY)/(l*outL)<.35;
  // Native straight tiles extend past their anchor. Reserve the actual right
  // angle for its authored corner tile; otherwise the two strokes form a cross.
  const span=(key==='N'||key==='S'?dims[0]:dims[1]),cut=Math.min(12,Math.round(span*.24)),begin=sharpStart?cut:0,end=sharpEnd?cut:0,usable=l-begin-end;
  if(usable<8)continue;
  const stride=Math.max(12,span*(1-overlap)*Math.max(.76,Math.max(Math.abs(dx),Math.abs(dy))/l)),n=Math.max(1,Math.ceil(usable/stride));
  for(let j=0;j<n;j++){const a=(begin+(j+.5)*usable/n)/l,px=x+dx*a,py=y+dy*a;add({px,py,nx,ny,key,variant:(Math.imul(Math.round(px),73856093)^Math.imul(Math.round(py),19349663))>>>0});}}
 // Dedicated authored corner modules at sharp turns, painted after straight runs.
 for(const t of contourPlan(poly,1e9))if(t.key.includes('_')&&size(t.key))add(t);
 let previous=null;
 for(const t of out){
   if(policy&1){const keys=Object.keys(ims).filter(k=>k===t.key||k.startsWith(t.key+'_v')).sort(); if(keys.length){let i=t.variant%keys.length;if(keys.length>1&&keys[i]===previous)i=(i+1)%keys.length;t.assetKey=keys[i];previous=t.assetKey;}}
   if(policy&2)t.fullFace=true;
 }
 return out;
}
const joinSettings={"soil":[0.35,8,3],"sand":[0.25,12,1],"mud":[0.35,8,1],"gravel":[0.25,12,1],"rock":[0.45,12,1],"mixed":[0.35,8,3]};
// A short three-step contact shadow is cast onto the floor, independent of collision geometry.
function shade(ctx,poly){ctx.save();ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip();ctx.lineJoin='round';for(const [width,alpha] of [[20,.075],[12,.11],[6,.17]]){ctx.strokeStyle='rgba(15,10,23,'+alpha+')';ctx.lineWidth=width;ctx.stroke();}ctx.restore();}
// Keep foreground wall faces within the canvas and out of the combat interior.
// Bounding-box samples are deliberately conservative: transparent pixels also count.
function facePlacement(t,ims,poly,w,h){
 const first=choose(t,ims),keys=[first,...Object.keys(ims).filter(k=>k!==first&&(k===t.key||k.startsWith(t.key+'_v'))).sort()].filter(Boolean);
 function signedDepth(px,py){let inside=false,ds=Infinity;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [ax,ay]=poly[j],[bx,by]=poly[i],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;if((ay>py)!==(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)inside=!inside;const u=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;ds=Math.min(ds,(px-ax-u*dx)**2+(py-ay-u*dy)**2);}return inside?Math.sqrt(ds):0;}
 for(const key of keys){const im=ims[key],iw=im.naturalWidth||im.size?.[0],ih=im.naturalHeight||im.size?.[1];if(!iw||!ih)continue;const raw=contourPosition(t,iw,ih);for(const shift of [0,2,4,6,-2,-4]){const x=Math.round(raw[0]+t.nx*shift),y=Math.round(raw[1]+t.ny*shift);if(x<0||y<0||x+iw>w||y+ih>h)continue;let ok=true;for(let yy=0;yy<ih&&ok;yy+=4)for(let xx=0;xx<iw;xx+=4){if(signedDepth(x+xx,y+yy)>4){ok=false;break;}}if(ok)return {key,pos:[x,y]};}}
 return null;
}
// Baked 47-mask geology layer, native resolution. Uses real terrain topology, not a preview bitmap.
function strataPlan(w,h,poly){return topology(w,h,poly).map(c=>({mask:c.mask,phase:(c.x%2)+2*(c.y%2),x:c.x*GRID-24,y:c.y*GRID-24}));}
function paintStrata(ctx,poly,atlas){
 if(!atlas||typeof document==='undefined'||!Object.values(atlas).every(im=>im?.naturalWidth===256&&im?.naturalHeight===64))return false;
 const w=ctx.canvas.width,h=ctx.canvas.height,off=document.createElement('canvas');off.width=w;off.height=h;const g=off.getContext('2d');if(!g)return false;g.imageSmoothingEnabled=false;
 for(const t of strataPlan(w,h,poly)){const im=atlas[t.mask];if(im)g.drawImage(im,t.phase*64,0,64,64,t.x,t.y,64,64);}
 function path(){g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();}
 // Keep only the outside excavation band. The underlying collision polygon is unchanged.
 g.globalCompositeOperation='destination-in';g.lineJoin='round';g.lineWidth=42;g.strokeStyle='#fff';path();g.stroke();
 g.globalCompositeOperation='destination-out';g.fillStyle='#fff';path();g.fill();
 g.globalCompositeOperation='source-over';ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0);ctx.restore();return true;
}
function render(ctx,poly,ims,theme,strata,sideFaces){
 if(!ims||!['N','E','S','W'].every(k=>ims[k]?.naturalWidth)||!Object.values(ims).every(im=>im?.naturalWidth))return false;
 // S3-15 review only: make the native R04 faces shallower without touching
 // the collision polygon or the shipped default wall. 22px is the preview band.
 const preview=typeof window!=='undefined'?Number(window.__AZ_WALL_R04?.previewBand)||0:0;
 if(preview&&!ctx.__azThinWallPass){const cv=document.createElement('canvas');cv.width=ctx.canvas.width;cv.height=ctx.canvas.height;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.__azThinWallPass=true;
  if(!render(g,poly,ims,theme,strata,sideFaces))return false;
  g.globalCompositeOperation='destination-in';g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.lineWidth=preview*2;g.lineJoin='round';g.strokeStyle='#fff';g.stroke();
  g.globalCompositeOperation='destination-out';g.fillStyle='#fff';g.fill();g.globalCompositeOperation='source-over';
  shade(ctx,poly);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(cv,0,0);ctx.restore();return true;
 }
 shade(ctx,poly);paintStrata(ctx,poly,strata);const plan=adaptivePlan(ctx.canvas.width,ctx.canvas.height,poly,ims,...(joinSettings[theme]||[.35,8])).sort((a,b)=>a.py-b.py||a.px-b.px);
 const visualPoly=simplifyRim(poly),faces=plan.map(t=>facePlacement(t,ims,visualPoly,ctx.canvas.width,ctx.canvas.height));
 // Side-specific cut faces: keep parent pixels native; added geological layer is outside the walkable region.
 if(sideFaces){ctx.save();ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(0,0,ctx.canvas.width,ctx.canvas.height);poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip('evenodd');
 for(const v of faces){if(!v)continue;const im=sideFaces[v.key];if(im?.naturalWidth)ctx.drawImage(im,v.pos[0]-(v.key.startsWith('W')?16:0),v.pos[1]);}ctx.restore();}
 // A clipped contact course closes holes behind the intact native wall faces.
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.beginPath();ctx.rect(0,0,ctx.canvas.width,ctx.canvas.height);poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.clip('evenodd');
 for(const t of plan){const im=ims[choose(t,ims)];if(!im)continue;const [x,y]=legacyPosition(t,im.naturalWidth,im.naturalHeight);ctx.drawImage(im,x,y);}ctx.restore();
 ctx.save();ctx.imageSmoothingEnabled=false;
 for(const v of faces){if(!v)continue;ctx.drawImage(ims[v.key],...v.pos);}ctx.restore();return true;
}
return {C,GRID,masks,canonical,grid,plan,position,contourPlan,contourPosition,legacyPosition,choose,recipes,topology,topologyPlan,adaptivePlan,simplifyRim,facePlacement,joinSettings,strataPlan,paintStrata,render};});
if(typeof window!=='undefined')(()=>{const api=window.__AZ_UI_BG5,mod=window.__AZ_WALL_R04;if(!api||!mod)return;const basic=['N','E','S','W','inner_NE','inner_SE','inner_SW','inner_NW','outer_NE','outer_SE','outer_SW','outer_NW'];const extra=['N_v5','N_v6','N_v7','S_v2','S_v3','E_v2','E_v3','W_v2','W_v3'];const themes={soil:[...basic,'N_v1','N_v2','N_v3','N_v4',...extra],sand:[...basic,...extra],mud:[...basic,...extra],rock:[...basic,'N_v1','S_v1',...extra],gravel:[...basic,'N_v1','N_v2',...extra],mixed:[...basic,'N_v1','S_v1',...extra]};const loaded={},strataLoaded={},sideLoaded={},stats={ready:0,failed:[],draws:0,fallback:0,byTheme:{}};const oldGround=api.ground,oldRim=api.rim;let active=null;const beforeEnter=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(n){const prior=active;active=null;try{return beforeEnter.apply(this,arguments)}finally{active=prior}};api.ground=function(g,kind){const s=window.__AZ_RANDOM_GROUND_R02?.stats,b=s?.draws;const r=oldGround.apply(this,arguments);active=kind==='combat'&&s?.draws>b?s.last.theme:null;return r;};api.rim=function(g,kind,poly){const t=kind==='combat'?active:null;if(t&&loaded[t]&&mod.render(g,poly,loaded[t],t,strataLoaded[t],sideLoaded[t])){stats.draws++;stats.byTheme[t]=(stats.byTheme[t]||0)+1;return true;}stats.fallback++;return oldRim.apply(this,arguments);};mod.renderCorridor=function(g,poly){const t=active||window.__AZ_RANDOM_GROUND_R02?.stats.last?.theme;if(!t||!loaded[t])return false;return mod.render(g,poly,loaded[t],t,strataLoaded[t],sideLoaded[t]);};const load=(target,key,src)=>new Promise(resolve=>{const im=target[key]=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);if(ok)stats.layerReady=(stats.layerReady||0)+1;else (stats.layerFailed??=[]).push(src);resolve()};const timer=setTimeout(()=>finish(!!im.naturalWidth),3000);im.onload=()=>finish(true);im.onerror=()=>finish(false);im.src=src;});const prev=boot;boot=async function(){await Promise.all(Object.keys(themes).flatMap(t=>{strataLoaded[t]={};sideLoaded[t]={};return [...mod.masks.map(m=>load(strataLoaded[t],m,'assets/az_wall_r04_strata/'+t+'_'+String(m).padStart(3,'0')+'.png')),...themes[t].filter(k=>/^[EW](_v\d+)?$/.test(k)).map(k=>load(sideLoaded[t],k,'assets/az_wall_r04_side_faces/'+t+'_'+k+'.png'))];}));await Promise.all(Object.entries(themes).flatMap(([t,keys])=>{loaded[t]={};return keys.map(k=>new Promise(resolve=>{const im=loaded[t][k]=new Image();let settled=false;const done=ok=>{if(settled)return;settled=true;clearTimeout(timer);if(ok)stats.ready++;else stats.failed.push(t+'_'+k);resolve()};const timer=setTimeout(()=>done(!!im.naturalWidth),3000);im.onload=()=>done(true);im.onerror=()=>done(false);im.src='assets/az_wall_r04_depth/'+t+'_'+k+'.png';}));}));return prev.apply(this,arguments);};mod.stats=stats;})();
