'use strict';
/* FIX6: presentation-only. Existing choice indices, art and state remain authoritative. */
(()=>{
 const stats={menu:0,info:0,terrain:0,clippedLabels:0};
 const detail=()=>!!(Input.keys.ShiftLeft||Input.keys.ShiftRight);
 const compact=window.__AZ_UI_BG5.short;
 const exact=new Map([['이어하기 데이터를 유지하고 돌아가기','취소 · 원정 유지'],['진행 중 원정 폐기 후 군체 입장','원정 폐기 · 군체 입장'],['저장 · 백업 · 데이터 관리','저장 관리']]);
 function fit(g,s,width,size,b=true){s=String(s??'');g.font=`${b?'bold ':''}${size}px ${FONT}`;if(g.measureText(s).width<=width)return s;stats.clippedLabels++;let a=Array.from(s);while(a.length&&g.measureText(a.join('')+'…').width>width)a.pop();return a.join('')+'…'}
 UI.draw_menu=function(g,m){
  const rows=m.rows(),n=rows.length,w=clamp(m.w||300,180,1000),step=clamp(m.rowStep||58,48,74),first=clamp(m.y0||220, m.title?118:22,600),capacity=Math.max(1,Math.floor((665-first-46)/step)+1),shown=Math.min(capacity,n),start=clamp(this.sel-shown+1,0,Math.max(0,n-shown));
  this.rects=rows.map(r=>({x:-10000,y:-10000,w:0,h:0,off:!!r.off,hover:false}));
  if(m.title){const y=Math.max(12,first-102);box(g,360,y,560,84,{bd:COL.gold});T(g,fit(g,m.title,520,26),640,y+36,{s:26,a:'center',c:COL.gold});const sub=detail()?m.subtitle:compact(m.subtitle);if(sub)T(g,fit(g,sub,520,14,false),640,y+62,{s:14,a:'center',c:COL.dim,b:false});}
  for(let i=start;i<start+shown;i++){const r=rows[i],b={x:640-w/2,y:first+(i-start)*step,w,h:46,off:!!r.off};this.rects[i]=b;const sel=this.sel===i;box(g,b.x,b.y,b.w,b.h,{bd:r.off?'#4a4050':sel?COL.cream:COL.gold,f1:sel?'#3a2848':'#1c1428'});if(sel&&!r.off){g.fillStyle=COL.gold;g.fillRect(b.x+9,b.y+12,4,22)}const label=detail()?r.n:(exact.get(r.n)||r.n);let size=m.fontSize||20;while(size>12){g.font=`bold ${size}px ${FONT}`;if(g.measureText(String(label)).width<=w-32)break;size--}T(g,fit(g,label,w-32,size),640,b.y+30,{s:size,a:'center',c:r.off?COL.dim:COL.cream});}
  if(n>shown){T(g,`${start+1}–${start+shown}/${n}`,640,Math.min(696,first+shown*step+7),{s:13,a:'center',c:COL.dim});}
  else if(m.footer){const raw=typeof m.footer==='function'?m.footer():m.footer;const value=detail()?raw:compact(raw);if(value)T(g,fit(g,value,1080,13,false),640,Math.min(697,first+(n-1)*step+67),{s:13,a:'center',c:COL.dim,b:false})}
  if(m.subtitle||m.footer)T(g,'[Shift] 상세',1250,700,{s:12,a:'right',c:COL.dim,b:false});stats.menu++;
 };
 // Explicit information screens keep their full data. Wrap rather than truncate.
 UI.draw_info=function(g,m){const px=230,py=66,w=820,h=588;box(g,px,py,w,h,{bd:COL.gold});T(g,fit(g,m.title,w-60,30),640,py+51,{s:30,a:'center',c:COL.gold});const rows=m.lines||[],start=clamp(m.scroll||0,0,Math.max(0,rows.length-1));let y=py+96,i=start;
  for(;i<rows.length;i++){const l=rows[i],row=typeof l==='string'?{t:l}:l,sz=row.s||17,indent=row.ind||0,step=Math.max(row.h||27,sz+5);const lines=wrap(g,String(row.t??l),w-90-indent,sz);if(y+lines.length*step>py+h-71&&i>start)break;for(const text of lines){if(y>py+h-78)break;T(g,text,px+40+indent,y,{s:sz,c:row.c||COL.cream,b:row.b!==false});y+=step}}
  T(g,`${rows.length?start+1:0}–${i}/${rows.length}  ↑↓`,px+w-30,py+h-68,{s:13,a:'right',c:COL.dim,b:false});const b={x:550,y:py+h-55,w:180,h:40};this.rects.push(b);box(g,b.x,b.y,b.w,b.h,{bd:COL.cream});T(g,m.btn||'닫기',640,b.y+27,{s:16,a:'center'});stats.info++;
 };
 // Fixed light in world coordinates, before actors and telegraphs. No player position, timer, or camera input.
 function terrainLight(g,w){if(!w?.bg)return;const width=w.bg.width,height=w.bg.height;g.save();try{g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;if(typeof g.filter==='string')g.filter='none';const shade=g.createLinearGradient(0,0,width,height);shade.addColorStop(0,'rgba(255,231,190,0.085)');shade.addColorStop(.5,'rgba(25,18,40,0.015)');shade.addColorStop(1,'rgba(9,7,20,0.11)');g.fillStyle=shade;g.fillRect(0,0,width,height);stats.terrain++}finally{g.restore()}}
 window.__AZ_UI_RENDER6={stats,terrainLight,fit};
})();
