'use strict';
/* ANT//ZERO v23.0 — compact, paged choices for expanded colony and evolution sets. */
(function(){
 const VERSION='23.0-card-layout',PER=6,stats={draws:0,paged:0,maxCards:0};
 const original=UI.draw_cards,pick0=UI.pick;
 const fit=(x,value,max)=>{let s=String(value??'');while(s.length>2&&x.measureText(s).width>max)s=s.slice(0,-2)+'…';return s};
 function pageFor(m,sel){const pages=Math.ceil(m.cards.length/PER);if(sel<m.cards.length)m.__azCardPage230=Math.floor(sel/PER);return Math.max(0,Math.min(pages-1,m.__azCardPage230||0))}
 UI.draw_cards=function(x,m){const n=m.cards?.length||0;if(n<=4)return original.apply(this,arguments);
  const pages=Math.ceil(n/PER),page=pageFor(m,this.sel),start=page*PER,end=Math.min(n,start+PER),w=360,h=212,gapX=25,gapY=20,x0=75,y0=170;
  this.rects=Array.from({length:n},()=>({x:-10000,y:-10000,w:0,h:0,hover:false,off:true}));
  T(x,m.title,640,88,{s:32,a:'center',c:m.tc||COL.gold});if(m.sub)T(x,fit(x,m.sub,1080),640,120,{s:15,a:'center',c:COL.dim,b:false});
  if(pages>1)T(x,`${page+1} / ${pages}쪽  ·  ${n}개 선택지`,640,148,{s:13,a:'center',c:COL.resin,b:false});
  for(let i=start;i<end;i++){const c=m.cards[i],j=i-start,px=x0+(j%3)*(w+gapX),baseY=y0+Math.floor(j/3)*(h+gapY),sel=this.sel===i,py=baseY-(sel?4:0),color=c.color||COL.gold;
   this.rects[i]={x:px,y:baseY-4,w,h:h+4,off:!!c.off};box(x,px,py,w,h,{bd:c.off?'#4a4050':color,cut:10,f1:sel?'#2c1f40':'#1c1428'});
   x.save();x.globalAlpha=c.off?.35:1;x.imageSmoothingEnabled=false;
   if(c.spr){const s=Spr.ant(c.spr,-.35,Math.floor(this.t*8),false,true),scale=Math.min(2.1,76/Math.max(s.c.width,s.c.height));x.drawImage(s.c,px+17,py+65,s.c.width*scale,s.c.height*scale)}
   else x.drawImage(rune(c.key||c.title,color),px+17,py+65,76,76);x.restore();
   x.font=`13px ${FONT}`;T(x,fit(x,c.tag||'',225),px+106,py+28,{s:13,c:color});T(x,`[${i+1}]`,px+w-15,py+28,{s:13,a:'right',c:COL.dim});
   x.font=`20px ${FONT}`;T(x,fit(x,c.title,w-122),px+106,py+58,{s:20,c:c.off?COL.dim:COL.cream});
   x.font=`14px ${FONT}`;const lines=wrap(x,c.desc||'',w-128,14);for(let k=0;k<Math.min(4,lines.length);k++)T(x,fit(x,lines[k],w-128),px+106,py+83+k*22,{s:14,c:COL.dim,b:false});
   if(c.note){x.font=`13px ${FONT}`;T(x,fit(x,c.note,w-34),px+17,py+h-16,{s:13,c:c.noteC||COL.resin,b:false})}
  }
  if(m.footer){x.font=`14px ${FONT}`;T(x,fit(x,m.footer,1000),640,638,{s:14,a:'center',c:COL.dim,b:false})}
  if(m.skip){const r={x:540,y:660,w:200,h:40,hover:true};this.rects[n]=r;box(x,r.x,r.y,r.w,r.h,{bd:this.sel===n?COL.cream:'#6a5a4a',cut:6});T(x,m.skip,640,687,{s:16,a:'center'})}
  if(pages>1){const first=n+(m.skip?1:0),nav=[{x:75,y:654,w:170,h:44,off:page===0},{x:1035,y:654,w:170,h:44,off:page===pages-1}];for(let k=0;k<2;k++){const r=nav[k];this.rects[first+k]=r;box(x,r.x,r.y,r.w,r.h,{bd:r.off?'#4a4050':this.sel===first+k?COL.cream:COL.gold,cut:6});T(x,k?'다음 →':'← 이전',r.x+r.w/2,r.y+29,{s:15,a:'center',c:r.off?COL.dim:COL.cream})}}
  stats.draws++;stats.maxCards=Math.max(stats.maxCards,n);if(pages>1)stats.paged++
 };
 UI.pick=function(i){const m=this.modal;if(m?.type==='cards'&&m.cards?.length>PER){const n=m.cards.length,first=n+(m.skip?1:0),pages=Math.ceil(n/PER);if(i===first||i===first+1){const current=pageFor(m,this.sel),next=Math.max(0,Math.min(pages-1,current+(i===first?-1:1)));m.__azCardPage230=next;this.sel=next*PER;Sfx.play('click');return}}return pick0.apply(this,arguments)};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_CARD230={version:VERSION,pageSize:PER,stats,pageFor};
})();
