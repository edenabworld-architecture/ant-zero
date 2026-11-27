'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.__AZ_WALL_R34_REBUILD=api;})(globalThis,()=>{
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
const styles={soil:[27,25,[[28,20,28],[40,28,35],[58,36,42],[78,48,49],[100,65,58],[131,88,72],[157,111,88],[183,142,108],[204,160,121]]],sand:[25,22,[[29,23,29],[46,35,34],[68,51,43],[93,71,48],[118,91,60],[149,120,77],[175,146,96],[195,169,116],[216,191,141]]],mud:[26,23,[[25,20,32],[38,28,43],[53,37,53],[72,49,64],[93,66,76],[116,85,94],[139,107,113],[165,135,137],[181,152,152]]],gravel:[24,22,[[24,22,33],[37,33,44],[52,46,53],[73,63,66],[94,82,77],[116,104,93],[142,130,115],[163,151,136],[187,173,157]]],rock:[28,31,[[22,18,29],[31,25,39],[42,34,53],[50,45,65],[58,64,83],[67,81,101],[81,101,117],[102,133,145],[125,157,164]]],mixed:[27,25,[[27,22,33],[39,28,40],[54,37,48],[73,48,53],[96,65,62],[122,86,74],[150,109,90],[174,136,109],[195,155,127]]]};
// Authored asymmetric cap meshes, expressed in local world units. All are projected directly into native pixels.
const CAPS=[
[[-14,-6],[-12,-10],[-6,-11],[-3,-13],[5,-12],[7,-10],[12,-9],[15,-4],[14,3],[10,7],[7,11],[-1,12],[-5,10],[-11,10],[-15,5]],
[[-13,-10],[-5,-12],[4,-11],[9,-13],[15,-9],[16,-4],[13,1],[14,6],[8,10],[0,11],[-4,8],[-12,9],[-15,3],[-16,-3]],
[[-15,-4],[-11,-8],[-10,-12],[-2,-13],[3,-10],[10,-11],[15,-6],[15,0],[12,3],[10,9],[4,12],[-3,11],[-8,8],[-13,7],[-16,2]],
[[-16,-8],[-10,-10],[-6,-9],[0,-12],[9,-11],[14,-7],[16,-1],[14,5],[8,8],[5,11],[-5,11],[-8,8],[-14,7],[-17,1]],
[[-12,-8],[-7,-12],[1,-11],[4,-13],[12,-8],[15,-2],[13,5],[9,8],[4,12],[-4,11],[-7,8],[-13,7],[-15,1]],
[[-16,-5],[-12,-9],[-7,-9],[-2,-13],[6,-12],[9,-9],[15,-8],[17,-1],[13,5],[12,9],[3,12],[-3,10],[-11,11],[-15,6]],
[[-13,-7],[-10,-11],[-1,-12],[4,-10],[10,-11],[15,-5],[16,1],[12,6],[10,10],[1,11],[-6,8],[-11,10],[-15,4],[-16,-2]],
[[-15,-7],[-8,-10],[-5,-13],[2,-12],[9,-9],[14,-9],[16,-3],[15,5],[10,7],[7,11],[-1,11],[-5,9],[-12,8],[-16,1]]];
const BANK=new Map();
function sprite(theme,id){let key=theme+':'+id;if(BANK.has(key))return BANK.get(key);const w=64,h=64,out=new Uint8ClampedArray(w*h*4),s=seedOf('golden-authored:'+theme),[span,baseH,pal]=styles[theme];
const X=32,Y=19,type=id%8,minor=id>=16,scale=minor?[.40,.48,.55,.62,.44,.58,.49,.65][type]:[.82,1.03,.71,1.18,.91,1.06,.79,1.14][type],rx=span*.55*scale,ry=span*.40*scale*(type%3===0?1.08:.95),z=baseH*scale*[1.12,.78,1.17,.74,1.03,.83,1.24,.90][type];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p=(x,y)=>[x,y];
function pixel(x,y,k){x=Math.round(x);y=Math.round(y);if(x<1||y<1||x>=w-1||y>=h-1)return;let i=(y*w+x)*4,c=Array.isArray(k)?k:pal[clamp(k,0,8)];out.set(c,i);out[i+3]=255;}
function fill(points,k){let lo=Math.max(1,Math.floor(Math.min(...points.map(p=>p[1])))),hi=Math.min(h-2,Math.ceil(Math.max(...points.map(p=>p[1]))));for(let y=lo;y<=hi;y++){let a=[];for(let i=0,j=points.length-1;i<points.length;j=i++){let [x1,y1]=points[j],[x2,y2]=points[i];if((y1>y+.5)!==(y2>y+.5))a.push(x1+(y+.5-y1)*(x2-x1)/(y2-y1));}a.sort((a,b)=>a-b);for(let i=0;i+1<a.length;i+=2)for(let x=Math.max(1,Math.ceil(a[i]-.5));x<Math.min(w-1,Math.ceil(a[i+1]-.5));x++)pixel(x,y,k);}}
function line(a,b,k){let n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let j=0;j<=n;j++)pixel(...lerp(a,b,j/n),k)}
const cap=CAPS[type].map(([x,y],i)=>[X+Math.sign(x)*Math.pow(Math.abs(x)/16,.78)*rx,Y+Math.sign(y)*Math.pow(Math.abs(y)/12,.77)*ry]);
const bevel=cap.map((a,i)=>[X+(a[0]-X)*(.98+.08*hash(id,i+2,s)),Y+(a[1]-Y)*.92+z*(.20+.07*hash(id,i+30,s))]);
const middle=cap.map((a,i)=>[X+(a[0]-X)*(.82+.13*hash(id,i+50,s)),Y+(a[1]-Y)*.75+z*(.52+.13*hash(id,i+80,s))]);
const base=cap.map((a,i)=>[X+(a[0]-X)*(.55+.29*hash(id,i+120,s))+(hash(id,i+150,s)-.5)*2,Y+(a[1]-Y)*.50+z*(.86+.18*hash(id,i+170,s))]);
let n=cap.length;for(let i=0;i<n;i++){let j=(i+1)%n;fill([cap[i],cap[j],base[j],base[i]],0)}
// Continuous vertical mass first; no one-facet-per-outline-vertex stripes.
const left=[X-rx*.96,Y+ry*.24],right=[X+rx*.96,Y+ry*.26],front=[X+rx*.13,Y+ry*.93];
const footL=[X-rx*.60,Y+z*.94],footR=[X+rx*.48,Y+z*.96],footC=[X+rx*.02,Y+z*1.14];
fill([left,front,footC,footL],3);fill([front,right,footR,footC],2);
// Sculpted fractured lower outline with wide connected pieces and individual hanging fragments.
const L=[X-rx*.77,Y+ry*.48],R=[X+rx*.75,Y+ry*.45],M=[X+rx*.10,Y+ry*.86],H=Y+z;
fill([L,[X-rx*.41,Y+ry*.64],[X-rx*.27,Y+z*.73],[X-rx*.37,H+3],[X-rx*.57,H-3],[X-rx*.62,Y+z*.59]],4);
fill([[X-rx*.36,Y+ry*.82],M,[X+rx*.15,Y+z*.65],[X+rx*.02,H+ry*.23],[X-rx*.21,H+2],[X-rx*.26,Y+z*.64]],3);
fill([M,[X+rx*.49,Y+ry*.65],R,[X+rx*.55,Y+z*.68],[X+rx*.40,H],[X+rx*.23,H+2],[X+rx*.20,Y+z*.72]],2);
// offset lateral chips and deep fracture channels. Broad silhouette remains, small clusters are restricted to sides.
fill([[X-rx*.78,Y+z*.47],[X-rx*.43,Y+z*.50],[X-rx*.34,Y+z*.65],[X-rx*.65,Y+z*.62]],2);
fill([[X-rx*.77,Y+z*.48],[X-rx*.43,Y+z*.53],[X-rx*.48,Y+z*.57],[X-rx*.71,Y+z*.56]],4);
fill([[X+rx*.12,Y+z*.52],[X+rx*.52,Y+z*.44],[X+rx*.57,Y+z*.59],[X+rx*.23,Y+z*.65]],1);
fill([[X-rx*.26,Y+z*.61],[X-rx*.07,Y+z*.67],[X-rx*.15,Y+z*.84],[X-rx*.25,Y+z*.85]],2);
if(!minor){
// Broken rough ledges on the dark side, deliberately connected clusters.
for(let m=0;m<3;m++){let xx=X+rx*[-.65,-.10,.43][m],yy=Y+z*(.49+.09*((type+m)%3));fill([[xx-2,yy],[xx+2,yy-1],[xx+4,yy+1],[xx+1,yy+3],[xx-2,yy+2]],m===0?4:3);}
let x=X-rx*.43+(type%3)*rx*.19;fill([[x,Y+z*.37],[x+3,Y+z*.48],[x+1,Y+z*.69],[x+2,H+1],[x-1,H-2],[x-2,Y+z*.68]],1);
let x2=X+rx*.46;fill([[x2,Y+z*.41],[x2+2,Y+z*.50],[x2,Y+z*.71],[x2-2,Y+z*.79],[x2-2,Y+z*.55]],1);
if(theme==='rock'&&type%3!==2){let m=X-rx*.37+type%2*rx*.52;fill([[m-2,Y+z*.45],[m+1,Y+z*.43],[m+3,Y+z*.53],[m+1,Y+z*.69],[m+2,H+2],[m-1,H-1],[m-2,Y+z*.73],[m-3,Y+z*.56]],[30,56,66]);fill([[m-1,Y+z*.49],[m+1,Y+z*.48],[m,Y+z*.63],[m+1,Y+z*.77],[m-1,Y+z*.73]],[45,79,90]);pixel(m,Y+z*.49,[70,114,120]);if(type%4===0){fill([[m-4,Y+z*.63],[m-2,Y+z*.59],[m-1,Y+z*.78],[m-3,Y+z*.84]],[38,68,80]);pixel(m-3,Y+z*.65,[56,94,105]);}if(type%2===0){pixel(m+2,Y+z*.56,[58,94,107]);pixel(m+1,Y+z*.69,[56,92,102]);}}
}
// Thick front lip shadow seam under the cap.
for(let i=0;i<n;i++){let j=(i+1)%n,a=cap[i],b=cap[j];if((a[1]+b[1])/2<Y-ry*.15)continue;let c=bevel[j],d=bevel[i];fill([a,b,c,d],(a[0]+b[0])/2<X?4:3);}
// Cap: dark edge plus calm slate plate, discrete bevel chips rather than gradient or speckles.
fill(cap,3);const top=cap.map((a,i)=>lerp(a,[X,Y],.10+(i%4===0?.06:0)));fill(top,5);
// Large, irregular neighboring mineral planes; no random single-pixel texture.
const planeA=[[-.72,-.35],[-.45,-.65],[-.12,-.57],[.07,-.32],[-.12,-.12],[-.42,-.18]].map(([u,v])=>[X+rx*u,Y+ry*v]);
const planeB=[[.38,.13],[.64,-.08],[.79,.16],[.59,.48],[.30,.58],[.14,.36]].map(([u,v])=>[X+rx*u,Y+ry*v]);
if(!minor&&type%3!==1)fill(planeA,6);if(!minor&&type%3!==0)fill(planeB,4);
for(let i=0;i<n;i++){let j=(i+1)%n,a=cap[i],b=cap[j],c=top[j],d=top[i],mx=(a[0]+b[0])/2-X,my=(a[1]+b[1])/2-Y;let bright=mx*.5+my< -ry*.2;fill([a,b,c,d],bright?6:4);if(bright&&i%3!==1){let l=lerp(a,b,.12),r=lerp(a,b,.80);line(l,r,7);if(i%4===0&&!minor){pixel(...l,8);let q=lerp(l,[X,Y],.12);pixel(...q,7);}}else if(i%4===0){pixel(...lerp(a,b,.42),6);}}
function topInside(x,y){let v=false;for(let i=0,j=n-1;i<n;j=i++){let a=top[i],b=top[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])v=!v;}return v;}
// Authored chipped planes, broken fracture lines, and deliberate 2–4 pixel clusters on the surface.
if(!minor){let t=id%4;let a=lerp(top[(2+t)%n],[X,Y],.24),b=lerp(top[(6+t)%n],[X,Y],.25),c=[X+rx*.12,Y+ry*.05],d=[X-rx*.16,Y+ry*.22];if(type%3===0)fill([a,c,d,lerp(top[(4+t)%n],[X,Y],.30)],6);if(type%3===1)fill([b,c,[X+rx*.40,Y+ry*.30]],4);let edge=top[(9+t)%n],joint=[X-rx*.10,Y+ry*.19],tip=[X+rx*.21,Y+ry*.02];if(type%4!==1)line(lerp(edge,[X,Y],.10),joint,4);if(type%4===0||type%4===3)line(joint,tip,4);if(type%3===0)line(joint,[joint[0]-2,joint[1]-4],4);
for(let [u,v,k] of [[-.52,-.25,6],[.37,-.4,6],[-.3,.48,4],[.52,.25,4],[-.12,-.55,6]]){let xx=Math.round(X+rx*u),yy=Math.round(Y+ry*v);if(topInside(xx,yy)){pixel(xx,yy,k);if(topInside(xx+1,yy))pixel(xx+1,yy,k);if(type%2===0&&topInside(xx,yy+1))pixel(xx,yy+1,k);}}}
const a={pixels:out,rx,ry,z,w,h,id,theme};BANK.set(key,a);return a;}
function renderPixels(w,h,poly,theme,unused,topology,seed=42){
 const [span,baseH,palette]=styles[theme],s=seedOf(seed+':'+theme),{inside,dist}=raster(w,h,poly,48),out=new Uint8ClampedArray(w*h*4);let wall=0,shadow=0,facePixels=0,topPixels=0;const maskPixels={};
 for(let k=0;k<inside.length;k++)if(inside[k]&&dist[k]<25){let o=k*4,d=Math.sqrt(dist[k]);out[o]=19;out[o+1]=14;out[o+2]=24;out[o+3]=d<1.5?100:d<3?52:18;shadow++;}
 function put(x,y,c){if(x<1||y<1||x>=w-1||y>=h-1||inside[y*w+x])return;let o=(y*w+x)*4;out[o]=c[0];out[o+1]=c[1];out[o+2]=c[2];out[o+3]=255;}
 let seg=[],length=0,area=0;for(let i=0;i<poly.length;i++){let [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];area+=x*v-u*y;let d=Math.hypot(u-x,v-y);if(d>.001){seg.push({x,y,u,v,d,start:length});length+=d;}}const sign=area>=0?1:-1;
 function at(t){t=(t%length+length)%length;let q=seg.find(q=>t<q.start+q.d)||seg[seg.length-1],a=(t-q.start)/q.d;return [q.x+(q.u-q.x)*a,q.y+(q.v-q.y)*a];}
 let rocks=[],main=[],t=0,i=0;while(t<length){let [bx,by]=at(t),[lx,ly]=at(t-5),[ux,uy]=at(t+5),len=Math.hypot(ux-lx,uy-ly)||1,nx=sign*(uy-ly)/len,ny=-sign*(ux-lx)/len;
 let id=Math.floor(hash(i,2,s)*16),sp=sprite(theme,id),margin=Infinity;if(nx>.01)margin=Math.min(margin,(w-2-bx)/nx);if(nx<-.01)margin=Math.min(margin,(2-bx)/nx);if(ny>.01)margin=Math.min(margin,(h-2-by)/ny);if(ny<-.01)margin=Math.min(margin,(2-by)/ny);
 let off=Math.max(2,Math.min(margin*.82,Math.abs(nx)*sp.rx*.89+Math.abs(ny)*sp.ry*.70+Math.max(0,-ny)*sp.z*.77));let x=Math.round(bx+nx*off),y=Math.round(by+ny*off);
 // Avoid full-size caps outside the viewport, use smaller geometry only when the visible margin requires it.
 if(ny<-.55&&by<sp.z+sp.ry+6||ny>.55&&h-by<sp.z+sp.ry+4){sp=sprite(theme,16+(id%8));off=Math.max(2,Math.min(margin*.65,Math.abs(nx)*sp.rx*.85+Math.abs(ny)*sp.ry*.72+Math.max(0,-ny)*sp.z*.84));x=Math.round(bx+nx*off);y=Math.round(by+ny*off);}
 let mainRock={x,y,sp,back:false,bx,by,nx,ny};rocks.push(mainRock);main.push(mainRock);
 // small interlocking ledge blocks at irregular junctions, not second identical wall row
 if(margin>12&&hash(i,19,s)>.36){let sm=sprite(theme,16+Math.floor(hash(i,20,s)*8)),d=span*.35;rocks.push({x:Math.round(x+nx*d-ny*d*.85),y:Math.round(y+ny*d+nx*d*.85),sp:sm,back:true});}
 let extent=Math.abs(ny)*sp.rx*1.58+Math.abs(nx)*sp.ry*1.80; t+=Math.max(7,extent*(.68+hash(i,23,s)*.33));i++;
 }
 // Interlocking small rock at the gap between each pair of cap meshes, on the same continuous cliff, not outside it.
 for(let j=0;j<main.length;j++){let a=main[j],b=main[(j+1)%main.length];let gap=Math.hypot(a.x-b.x,a.y-b.y),min=Math.min(a.sp.rx,b.sp.rx)*1.6;if(gap>min*.88){let sp=sprite(theme,16+Math.floor(hash(j,91,s)*8));let x=Math.round((a.x+b.x)*.5),y=Math.round((a.y+b.y)*.5);rocks.push({x,y,sp,back:true});}}
 // Continuous dark rock base, not a visible flat black stripe. No painting on playable floor.
 for(let k=0;k<inside.length;k++)if(!inside[k]&&dist[k]<Math.max(7,span*.43)**2){put(k%w,(k/w)|0,palette[dist[k]<5?1:0]);}
 rocks.sort((a,b)=>Number(b.back)-Number(a.back)||a.y-b.y);for(let {x,y,sp} of rocks){for(let yy=0;yy<64;yy++)for(let xx=0;xx<64;xx++){let o=(yy*64+xx)*4;if(sp.pixels[o+3]!==255)continue;put(x+xx-32,y+yy-19,sp.pixels.subarray(o,o+3));if(yy<19)topPixels++;else facePixels++;}}
 for(let k=0;k<inside.length;k++)if(!inside[k]&&out[k*4+3]===255)wall++;
 for(const c of topology||[])maskPixels[c.mask]=(maskPixels[c.mask]||0)+1;
 let edgeOpaque=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if((x===0||y===0||x===w-1||y===h-1)&&out[(y*w+x)*4+3]===255)edgeOpaque++;return {pixels:out,wall,shadow,maskPixels,inside,edgeOpaque,facePixels,topPixels};
}
return {profiles,raster,renderPixels,sprite};});
if(typeof window!=='undefined')(()=>{
 const core=window.__AZ_WALL_R34_REBUILD,api=window.__AZ_UI_BG5,old=window.__AZ_WALL_R04;if(!api||!old)return;const stats={failed:[],draws:0,fallback:0,byTheme:{},last:null};let active=null;
 const prevGround=api.ground,prevRim=api.rim,prevEnter=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n){let a=active;active=null;try{return prevEnter.apply(this,arguments)}finally{active=a}};
 api.ground=function(g,kind){const s=window.__AZ_RANDOM_GROUND_R02?.stats,b=s?.draws;const r=prevGround.apply(this,arguments);active=kind==='combat'&&s?.draws>b?s.last.theme:null;return r};
 api.rim=function(g,kind,poly){let t=kind==='combat'?active:null;if(t&&poly?.length>=3){try{let w=g.canvas.width,h=g.canvas.height,topology=old.topology(w,h,poly),r=core.renderPixels(w,h,poly,t,null,topology,window.__AZ_RANDOM_GROUND_R02?.stats?.last?.seed),off=document.createElement('canvas');off.width=w;off.height=h;const c=off.getContext('2d');c.putImageData(new ImageData(r.pixels,w,h),0,0);g.save();g.imageSmoothingEnabled=false;g.drawImage(off,0,0);g.restore();stats.draws++;stats.byTheme[t]=(stats.byTheme[t]||0)+1;stats.last={theme:t,wall:r.wall,shadow:r.shadow,maskPixels:r.maskPixels};return true;}catch(e){stats.failed.push(String(e));}}stats.fallback++;return prevRim.apply(this,arguments)};
 core.stats=stats;
})();
