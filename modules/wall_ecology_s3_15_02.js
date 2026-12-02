'use strict';
/* R04 wall ecology lives inside each native wall tile's existing alpha.
 * It alters a few connected source pixels, never the map or a sprite layer. */
(()=>{
 if(window.__AZ_WALL_ECOLOGY_S31502)return;
 const types=['fungus','roots','moss','mineral','water','soil'];
 const colors={fungus:['#9b7890','#d0adc2'],roots:['#69503a','#aa8054'],moss:['#63795d','#a2b88c'],
  mineral:['#61999c','#a8d4ca'],water:['#4b7c86','#89b8b4'],soil:['#8c7356','#bd9d75']};
 const cache=new WeakMap(),stats={draws:0,edited:0,sourcePixels:0,changedPixels:0,alphaViolations:0,byType:Object.fromEntries(types.map(t=>[t,0]))};
 const hash=(a,b,c)=>{let v=Math.imul((a|0)^Math.imul(b|0,0x45d9f3b)^Math.imul(c|0,0x27d4eb2d),0x85ebca6b);v^=v>>>13;return(v^v>>>16)>>>0};
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 function pattern(type){switch(type){
  case 'fungus':return [[-3,0,0],[-2,-1,0],[-1,-1,1],[0,-2,1],[1,-1,1],[2,-1,0],[3,0,0],[0,0,0],[0,1,0],[0,2,0]];
  case 'roots':return [[-4,-3,0],[-3,-2,0],[-2,-1,0],[-1,0,0],[0,1,0],[1,1,0],[2,2,0],[3,3,0],[-3,0,1],[2,0,1]];
  case 'moss':return [[-3,1,0],[-2,0,0],[-1,0,1],[0,-1,0],[1,0,1],[2,0,0],[3,1,0],[-2,2,0],[1,2,0]];
  case 'mineral':return [[-2,2,0],[-1,1,0],[0,0,1],[0,-1,1],[0,-2,0],[1,0,0],[2,1,0],[2,-1,1]];
  case 'water':return [[-3,1,0],[-2,1,0],[-1,0,0],[0,0,0],[1,-1,0],[2,-1,0],[3,-2,0],[-2,2,1],[1,0,1]];
  default:return [[-4,1,0],[-3,1,0],[-2,0,0],[-1,0,0],[0,0,0],[1,-1,0],[2,-1,0],[3,-2,0],[0,2,1]];
 }}
 function make(im,type,variant){
  const w=im.naturalWidth,h=im.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.drawImage(im,0,0);
  const frame=g.getImageData(0,0,w,h),d=frame.data,original=new Uint8ClampedArray(d),horizontal=w>=h;
  const centers=horizontal?[[Math.round(w*.24)+(variant%3)-1,Math.round(h*.42)],
   [Math.round(w*.49)-((variant>>1)%3),Math.round(h*.60)],[Math.round(w*.73),Math.round(h*.39)]]:
   [[Math.round(w*.45),Math.round(h*.25)+(variant%3)-1],[Math.round(w*.54),Math.round(h*.50)-((variant>>1)%3)],
    [Math.round(w*.44),Math.round(h*.74)]];
  const inks=colors[type].map(rgb),shape=pattern(type),spread=type==='roots'?[[0,0],[1,0]]:[[0,0],[1,0],[0,1]],changed=new Set();
  for(const [cx,cy] of centers)for(const [dx,dy,ink] of shape)for(const [sx,sy] of spread){const x=cx+dx+sx,y=cy+dy+sy;if(x<2||y<2||x>=w-2||y>=h-2)continue;
   const k=(y*w+x)*4;if(original[k+3]<224)continue;
   if([k-4,k+4,k-w*4,k+w*4].some(q=>original[q+3]<192))continue;
   const col=inks[ink],strength=ink?0.82:0.70;
   for(let j=0;j<3;j++)d[k+j]=Math.round(original[k+j]*(1-strength)+col[j]*strength);
   if(d[k]!==original[k]||d[k+1]!==original[k+1]||d[k+2]!==original[k+2])changed.add(k);
  }
  g.putImageData(frame,0,0);stats.sourcePixels+=w*h;stats.changedPixels+=changed.size;
  if(changed.size)stats.edited++;return cv;
 }
 function detail(im,theme,seed,x,y,key){
  stats.draws++;if(!im?.naturalWidth||key?.includes('inner_')||key?.includes('outer_'))return im;
  const h=hash(seed,x,y);if(h%100>=65)return im;
  const type=types[(h>>>8)%types.length],variant=(h>>>16)&3;
  let variants=cache.get(im);if(!variants){variants=new Map();cache.set(im,variants)}
  const id=type+':'+variant;let cv=variants.get(id);if(!cv){cv=make(im,type,variant);variants.set(id,cv)}
  stats.byType[type]++;return cv;
 }
 function audit(im){
  const w=im.naturalWidth,h=im.naturalHeight,base=document.createElement('canvas');base.width=w;base.height=h;
  const g=base.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const source=g.getImageData(0,0,w,h).data,rows=[];let violations=0;
  for(const type of types){const art=make(im,type,1).getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
   let changed=0,opaque=0;for(let i=0;i<art.length;i+=4){if(art[i+3]!==source[i+3])violations++;
    if(source[i+3])opaque++;if(art[i]!==source[i]||art[i+1]!==source[i+1]||art[i+2]!==source[i+2])changed++}
   rows.push({type,changed,opaque,ratio:changed/opaque})}
  stats.alphaViolations+=violations;return{width:w,height:h,violations,rows};
 }
 window.__AZ_WALL_ECOLOGY_S31502={detail,audit,stats,types:types.slice()};
})();
