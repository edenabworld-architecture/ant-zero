'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.__AZ_WALL_R34_CUT=api;})(globalThis,()=>{
const profiles={soil:[42,24,10],sand:[36,20,7],mud:[38,25,8],gravel:[39,22,9],rock:[50,33,14],mixed:[46,29,12]};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
// Native pixel raster of the exact collision outline: no tile staircase and no modifications to polygon.
function raster(w,h,poly,maxDistance){
 const n=w*h,inside=new Uint8Array(n),dist=new Float32Array(n).fill(Infinity),normalX=new Float32Array(n),normalY=new Float32Array(n),arc=new Float32Array(n);
 for(let y=0;y<h;y++){const hits=[];for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[j],[c,d]=poly[i];if((b>y+.5)!==(d>y+.5))hits.push(a+(y+.5-b)*(c-a)/(d-b));}hits.sort((a,b)=>a-b);for(let i=0;i+1<hits.length;i+=2){const a=clamp(Math.ceil(hits[i]-.5),0,w),b=clamp(Math.ceil(hits[i+1]-.5),0,w);inside.fill(1,y*w+a,y*w+b);}}
 let area=0;for(let i=0;i<poly.length;i++){let [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];area+=x*v-u*y}const sign=area>=0?1:-1;
 let perimeter=0;for(let i=0;i<poly.length;i++){let [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],dx=u-x,dy=v-y,ls=dx*dx+dy*dy;if(ls<.00001)continue;const len=Math.sqrt(ls),nx=sign*dy/len,ny=-sign*dx/len;
 for(let yy=Math.max(0,Math.floor(Math.min(y,v)-maxDistance));yy<Math.min(h,Math.ceil(Math.max(y,v)+maxDistance));yy++)for(let xx=Math.max(0,Math.floor(Math.min(x,u)-maxDistance));xx<Math.min(w,Math.ceil(Math.max(x,u)+maxDistance));xx++){let a=clamp(((xx+.5-x)*dx+(yy+.5-y)*dy)/ls,0,1),px=x+dx*a,py=y+dy*a,d=(xx+.5-px)**2+(yy+.5-py)**2,k=yy*w+xx;if(d<dist[k]){dist[k]=d;const z=Math.sqrt(d);normalX[k]=z>0&&!inside[k]?(xx+.5-px)/z:nx;normalY[k]=z>0&&!inside[k]?(yy+.5-py)/z:ny;arc[k]=perimeter+a*len;}}perimeter+=len;}
 return {inside,dist,normalX,normalY,arc};
}
// Independent native-resolution low-poly rock meshes. No filtering, no imported artwork.
const hash=(x,y,s)=>{let k=Math.imul(x^s,1597334677)^Math.imul(y,3812015801);k=Math.imul(k^(k>>>16),2246822519);return ((k^(k>>>13))>>>0)/4294967296};
const seedOf=v=>{let h=2166136261;for(let c of String(v??0))h=Math.imul(h^c.charCodeAt(0),16777619);return h|0};
const styles={soil:[17,16,[[30,22,31],[44,29,37],[62,38,43],[79,48,47],[103,63,53],[137,87,65],[167,115,82],[192,141,100]]],sand:[20,13,[[34,27,30],[49,38,36],[68,52,43],[94,72,48],[122,94,59],[150,121,75],[180,150,96],[203,177,119]]],mud:[20,13,[[26,21,35],[39,29,44],[54,38,54],[72,49,66],[92,64,76],[118,84,92],[145,110,114],[166,137,138]]],gravel:[12,13,[[26,24,35],[40,36,46],[55,48,54],[73,63,66],[94,82,77],[119,107,94],[150,139,120],[174,165,147]]],rock:[19,21,[[23,21,34],[32,29,45],[41,39,59],[48,52,70],[59,71,90],[70,88,108],[92,119,132],[119,151,158]]],mixed:[17,17,[[28,23,34],[40,29,42],[55,38,48],[73,48,53],[98,64,61],[124,85,73],[153,111,91],[179,139,110]]]};
const BANK=new Map();
function sprite(theme,id){let key=theme+':'+id;if(BANK.has(key))return BANK.get(key);const w=64,h=64,out=new Uint8ClampedArray(w*h*4),s=seedOf('independent:'+theme),[span,baseH,palette]=styles[theme];
 function pixel(x,y,c,kind){if(x<1||y<1||x>=w-1||y>=h-1)return;const k=y*w+x;const o=k*4;out[o]=c[0];out[o+1]=c[1];out[o+2]=c[2];out[o+3]=255;}
 function fill(points,c,kind=0){let lo=Math.max(1,Math.floor(Math.min(...points.map(p=>p[1])))),hi=Math.min(h-2,Math.ceil(Math.max(...points.map(p=>p[1]))));for(let y=lo;y<=hi;y++){let a=[];for(let i=0,j=points.length-1;i<points.length;j=i++){let [x1,y1]=points[j],[x2,y2]=points[i];if((y1>y+.5)!==(y2>y+.5))a.push(x1+(y+.5-y1)*(x2-x1)/(y2-y1));}a.sort((a,b)=>a-b);for(let i=0;i+1<a.length;i+=2)for(let x=Math.max(1,Math.ceil(a[i]-.5));x<Math.min(w-1,Math.ceil(a[i+1]-.5));x++)pixel(x,y,c,kind);}}
 // A mesh is a lower ring, upper bevel ring and cap ring. Projection is (x, .72*y-z); world light is fixed NW.
 function rock(r){const {x,y,rx,ry,z,id,pal}=r;let shape=hash(id,7,s),N=theme==='sand'?9:theme==='gravel'?5:[7,8,6,9,5,8][id%6],rot=(hash(id,4,s)-.5)*.64,cap=[],mid=[],low=[];const taper=theme==='sand'?.83:theme==='mud'?.69:.68;let lean=(hash(id,6,s)-.5)*rx*.95;
 // Eight independent ring vertices form the actual rock mesh, not a painted texture.
 for(let i=0;i<N;i++){let a=rot+i*6.283/N,rad=.86+.25*hash(id,i+10,s),u=Math.cos(a)*rx*rad,v=Math.sin(a)*ry*rad;cap.push([x+u,y+v]);mid.push([x+u*(.77+.29*hash(id,i+31,s))+lean*.2,y+v*.85+z*(.21+.18*hash(id,i+32,s))]);low.push([x+u*(taper+.30*hash(id,i+40,s))+lean,y+v*.50+z*(.67+.39*hash(id,i+58,s))]);}
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ctr=[x,y];
 // Faces are rasterized in back-to-front order; cap retains a broad coherent plane.
 for(let i=0;i<N;i++){let j=(i+1)%N;fill([cap[i],cap[j],low[j],low[i]],pal[0],1);}
 let faces=[];for(let i=0;i<N;i++){let j=(i+1)%N;if((cap[i][1]+cap[j][1])/2<y-ry*.17)continue;let dx=cap[j][0]-cap[i][0],dy=cap[j][1]-cap[i][1],nx=dy/(Math.hypot(dx,dy)||1),l=clamp(Math.round(2-nx*1.6),1,3);faces.push({i,j,l,order:(cap[i][1]+cap[j][1])/2});}
 for(let {i,j,l} of faces.sort((a,b)=>a.order-b.order)){let a=cap[i],b=cap[j],c=mid[j],d=mid[i],e=low[i],f=low[j];fill([a,b,c,d],pal[Math.min(4,l+1)],1);fill([d,c,f,e],pal[Math.max(1,l)],1);if(rx>6){let m=lerp(d,e,.44),n=lerp(c,f,.37),m2=lerp(d,e,.58),n2=lerp(c,f,.51);fill([m,n,n2,m2],pal[Math.max(1,l-1)],1);if(hash(id,i+177,s)>.5)fill([m,lerp(m,n,.65),lerp(m2,n2,.5),m2],pal[Math.min(4,l+1)],1);}
 let t=.18+.23*hash(id,i+82,s),u=.12+.23*hash(id,i+93,s);if(theme==='sand'||theme==='mud'){for(let k=0;k<2;k++){let q=.23+k*.31;fill([lerp(d,e,q),lerp(c,f,q+.04),lerp(c,f,q+.16),lerp(d,e,q+.13)],pal[l],1);}}else{fill([lerp(d,c,t),lerp(d,c,t+.22),lerp(e,f,u+.12),lerp(e,f,u)],pal[Math.min(4,l+1)],1);fill([lerp(d,c,.61),lerp(d,c,.76),lerp(e,f,.56),lerp(e,f,.49)],pal[0],1);if(rx>7&&hash(id,i+155,s)>.65)fill([lerp(d,c,.23),lerp(d,c,.37),lerp(lerp(d,e,.54),lerp(c,f,.54),.32)],pal[Math.min(5,l+2)],1);}
 // Sparse mineral seams share the original cave's restrained cool accent.
 if(theme==='rock'&&rx>5&&hash(id,i+185,s)>.62){let q=lerp(d,c,.48),v=lerp(e,f,.35);fill([q,[q[0]+2,q[1]],v,[v[0]-1,v[1]-2]],[36,72,83],1);if(z>16)pixel(Math.round(q[0]),Math.round(q[1]+2),[54,98,108],1);}
 }
 fill(cap,pal[2],2);let inner=cap.map((p,i)=>lerp(p,ctr,.11+.06*hash(id,i+188,s)));fill(inner,pal[4+(shape>.75?1:0)],2);
 // Broad broken planes, angular chips, and short highlight clusters only at lit edges.
 for(let i=0;i<N;i++){let j=(i+1)%N,a=inner[i],b=inner[j],lit=(a[0]+b[0]-2*x)*.65+(a[1]+b[1]-2*y);if(lit< -ry*.34){fill([cap[i],cap[j],lerp(b,ctr,.12),lerp(a,ctr,.13)],pal[5+(hash(id,i+210,s)>.48?1:0)],2);if(rx>8&&hash(id,i+220,s)>.55){let q=lerp(cap[i],cap[j],.25),v=lerp(cap[i],cap[j],.63);fill([q,v,lerp(v,ctr,.15),lerp(q,ctr,.16)],pal[7],2);}}else if(lit>ry*.65)fill([cap[i],cap[j],lerp(b,ctr,.19),lerp(a,ctr,.19)],pal[3],2);}
 if(rx>6){let i=Math.floor(hash(id,99,s)*N),a=inner[i],b=inner[(i+1)%N],c=inner[(i+2)%N];fill([lerp(a,ctr,.22),lerp(b,ctr,.23),lerp(c,ctr,.32),lerp(b,ctr,.60)],pal[3],2);let q=lerp(inner[(i+4)%N],ctr,.28);fill([q,[q[0]+Math.max(1,rx*.20),q[1]-1],[q[0]+rx*.10,q[1]+2]],pal[5],2);}
 // Native-pixel chip clusters on cap, clipped to the cap footprint so no stray texture.
 function inCap(px,py){let v=false;for(let i=0,j=N-1;i<N;j=i++){let a=inner[i],b=inner[j];if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])v=!v}return v;}
 if(rx>6){let a=inner[Math.floor(hash(id,403,s)*N)],b=inner[(Math.floor(hash(id,403,s)*N)+3)%N];let u=lerp(a,ctr,.17),v=lerp(b,ctr,.36),midp=lerp(u,v,.55);midp[0]+=(hash(id,404,s)-.5)*3;let pts=[u,midp,v];for(let j=0;j<2;j++){let A=pts[j],B=pts[j+1],steps=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1]));for(let q=0;q<steps;q++){let xx=Math.round(A[0]+(B[0]-A[0])*q/steps),yy=Math.round(A[1]+(B[1]-A[1])*q/steps);if(inCap(xx+.5,yy+.5)){pixel(xx,yy,pal[3],2);if(q%3===0&&inCap(xx+.5,yy+1.5))pixel(xx,yy+1,pal[5],2);}}}}
 if(rx>7&&ry>4)for(let c=0;c<Math.floor(rx/4);c++){let u=(hash(id,c+285,s)-.5)*rx*1.1,v=(hash(id,c+314,s)-.5)*ry*1.2,px=Math.round(x+u),py=Math.round(y+v),k=hash(id,c+329,s)>.45?5:3;for(let [dx,dy] of [[0,0],[1,0],[0,1]])if(inCap(px+dx+.5,py+dy+.5))pixel(px+dx,py+dy,pal[k],2);}
 // A few coherent chipped pixels along the front rim, never global speckle.
 if(rx>=8)for(let i=0;i<N;i++){let j=(i+1)%N;if(hash(id,i+232,s)>.7){let q=lerp(cap[i],cap[j],.53);pixel(Math.round(q[0]),Math.round(q[1]),pal[2],2);}}
 }

 const type=id%6,scale=[.72,.91,1.05,1.22,.57,1.01][type],rx=span*.61*scale*[1.10,.95,1.16,1.04,.91,.90][type],ry=span*.43*scale*(.85+hash(id,501,s)*.25)*[.88,1.18,.95,1.02,1.10,.95][type],z=baseH*scale*(.8+hash(id,502,s)*.32)*[1.15,.85,.65,1.13,.72,1.10][type],pal=theme==='mixed'&&id%3===0?styles.rock[2]:palette;
 rock({x:32,y:20,rx,ry,z,id,pal});const a={pixels:out,rx,ry,z,w,h,id,theme};BANK.set(key,a);return a;}
function renderPixels(w,h,poly,theme,unused,topology,seed=42){
 const [span,baseH,palette]=styles[theme],s=seedOf(seed+':'+theme),{inside,dist}=raster(w,h,poly,48),out=new Uint8ClampedArray(w*h*4);let wall=0,shadow=0,facePixels=0,topPixels=0;const maskPixels={};
 for(let k=0;k<inside.length;k++)if(inside[k]&&dist[k]<36){let o=k*4,d=Math.sqrt(dist[k]);out[o]=19;out[o+1]=14;out[o+2]=24;out[o+3]=d<1.5?105:d<3?57:d<5?24:10;shadow++;}
 function put(x,y,c){if(x<1||y<1||x>=w-1||y>=h-1||inside[y*w+x])return;let o=(y*w+x)*4;out[o]=c[0];out[o+1]=c[1];out[o+2]=c[2];out[o+3]=255;}
 let seg=[],length=0,area=0;for(let i=0;i<poly.length;i++){let [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];area+=x*v-u*y;let d=Math.hypot(u-x,v-y);if(d>.001){seg.push({x,y,u,v,d,start:length});length+=d;}}const sign=area>=0?1:-1;
 function at(t){t=(t%length+length)%length;let q=seg.find(q=>t<q.start+q.d)||seg[seg.length-1],a=(t-q.start)/q.d;return [q.x+(q.u-q.x)*a,q.y+(q.v-q.y)*a];}
 let rocks=[],t=0,i=0;while(t<length){let [bx,by]=at(t),[lx,ly]=at(t-4),[ux,uy]=at(t+4),len=Math.hypot(ux-lx,uy-ly)||1,nx=sign*(uy-ly)/len,ny=-sign*(ux-lx)/len;
 let id=Math.floor(hash(i,2,s)*24),sp=sprite(theme,id),margin=Infinity;if(nx>.01)margin=Math.min(margin,(w-2-bx)/nx);if(nx<-.01)margin=Math.min(margin,(2-bx)/nx);if(ny>.01)margin=Math.min(margin,(h-2-by)/ny);if(ny<-.01)margin=Math.min(margin,(2-by)/ny);
 let off=Math.max(2,Math.min(margin*.62,Math.abs(nx)*sp.rx*.91+Math.abs(ny)*sp.ry*.86+Math.max(0,-ny)*sp.z*.86));let x=Math.round(bx+nx*off),y=Math.round(by+ny*off);rocks.push({x,y,sp,back:false});
 if(margin>16&&hash(i,19,s)>(Math.abs(nx)>.65?.23:.48)){let sm=sprite(theme,4+6*Math.floor(hash(i,20,s)*4)),d=span*.46;rocks.push({x:Math.round(x+nx*d-ny*d*.5),y:Math.round(y+ny*d+nx*d*.5),sp:sm,back:true});}
 let extent=Math.abs(ny)*sp.rx+Math.abs(nx)*sp.ry*1.4; t+=Math.max(5,extent*(1.02+hash(i,23,s)*.19));i++;
 }
 // Connected dark foundation. Always clipped outside collision, never paints walkable floor.
 for(let k=0;k<inside.length;k++)if(!inside[k]&&dist[k]<Math.max(6,span*.52)**2){put(k%w,(k/w)|0,palette[dist[k]<4?1:0]);}
 rocks.sort((a,b)=>Number(b.back)-Number(a.back)||a.y-b.y);for(let {x,y,sp} of rocks){for(let yy=0;yy<64;yy++)for(let xx=0;xx<64;xx++){let o=(yy*64+xx)*4;if(sp.pixels[o+3]!==255)continue;put(x+xx-32,y+yy-20,sp.pixels.subarray(o,o+3));if(yy<20)topPixels++;else facePixels++;}}
 for(let k=0;k<inside.length;k++)if(!inside[k]&&out[k*4+3]===255)wall++;
 for(const c of topology||[])maskPixels[c.mask]=(maskPixels[c.mask]||0)+1;
 let edgeOpaque=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x===0||y===0||x===w-1||y===h-1)&&out[(y*w+x)*4+3]===255)edgeOpaque++;return {pixels:out,wall,shadow,maskPixels,inside,edgeOpaque,facePixels,topPixels};
}
return {profiles,raster,renderPixels,sprite};});
if(typeof window!=='undefined')(()=>{
 const core=window.__AZ_WALL_R34_CUT,api=window.__AZ_UI_BG5,old=window.__AZ_WALL_R04;if(!api||!old)return;const stats={failed:[],draws:0,fallback:0,byTheme:{},last:null};let active=null;
 const prevGround=api.ground,prevRim=api.rim,prevEnter=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n){let a=active;active=null;try{return prevEnter.apply(this,arguments)}finally{active=a}};
 api.ground=function(g,kind){const s=window.__AZ_RANDOM_GROUND_R02?.stats,b=s?.draws;const r=prevGround.apply(this,arguments);active=kind==='combat'&&s?.draws>b?s.last.theme:null;return r};
 api.rim=function(g,kind,poly){let t=kind==='combat'?active:null;if(t&&poly?.length>=3){try{let w=g.canvas.width,h=g.canvas.height,topology=old.topology(w,h,poly),r=core.renderPixels(w,h,poly,t,null,topology,window.__AZ_RANDOM_GROUND_R02?.stats?.last?.seed),off=document.createElement('canvas');off.width=w;off.height=h;const c=off.getContext('2d');c.putImageData(new ImageData(r.pixels,w,h),0,0);g.save();g.imageSmoothingEnabled=false;g.drawImage(off,0,0);g.restore();stats.draws++;stats.byTheme[t]=(stats.byTheme[t]||0)+1;stats.last={theme:t,wall:r.wall,shadow:r.shadow,maskPixels:r.maskPixels};return true;}catch(e){stats.failed.push(String(e));}}stats.fallback++;return prevRim.apply(this,arguments)};
 core.stats=stats;
})();
