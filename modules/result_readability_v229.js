'use strict';
/* ANT//ZERO v22.9 — all settlement rows remain readable and reachable. */
(function(){
 const VERSION='22.9-result-readability',PAGE=12,stats={draws:0,pages:0,rows:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function pageCount(m){return Math.max(1,Math.ceil((Array.isArray(m?.rows)?m.rows.length:0)/PAGE))}
 function prepare(m){if(m.__azResult229)return;m.__azResult229=true;m.__azPage229=0;const original=m.onPick;m.count=()=>3;m.onPick=function(i){if(i===1){m.__azPage229=clamp(m.__azPage229-1,0,pageCount(m)-1);UI.sel=0;Sfx.play('click');return}if(i===2){m.__azPage229=clamp(m.__azPage229+1,0,pageCount(m)-1);UI.sel=0;Sfx.play('click');return}return original?.apply(this,arguments)}}
 const draw0=UI.draw_result;UI.draw_result=function(c,m){if(!Array.isArray(m.rows))return draw0.apply(this,arguments);prepare(m);const pages=pageCount(m),page=clamp(m.__azPage229||0,0,pages-1),rows=m.rows.slice(page*PAGE,(page+1)*PAGE),px=250,py=46,w=780,h=630,accent=m.win?'#f2c15a':'#ff6b83';m.__azPage229=page;
  box(c,px,py,w,h,{cut:14,bd:accent,f1:'#21162a',f2:'#100d19'});T(c,m.win?'군체 돌파':'개체 소실',640,py+60,{s:42,a:'center',c:accent});const target=m.rows.find(r=>r[0]==='표적')?.[1]||'기본 군체';T(c,m.win?`${target} · 원정 결과`:'군체는 다시 일어설 것입니다',640,py+94,{s:17,a:'center',c:'#ddd0be'});T(c,`정산 기록 ${m.rows.length}개  ·  ${page+1}/${pages}쪽`,640,py+124,{s:14,a:'center',c:'#aebdbe',b:false});
  c.save();c.strokeStyle='#776384';c.beginPath();c.moveTo(px+40,py+139);c.lineTo(px+w-40,py+139);c.stroke();c.restore();
  rows.forEach((r,i)=>{const y=py+172+i*30,col=r[2]||'#f4e8d0';if(i%2===0){c.fillStyle='rgba(255,255,255,.035)';c.fillRect(px+36,y-21,w-72,28)}T(c,String(r[0]),px+57,y,{s:16,c:'#baaeb8',b:false});const raw=String(r[1]),max=340;c.font=`17px ${FONT}`;let value=raw;while(value.length>3&&c.measureText?.(value)?.width>max)value=value.slice(0,-2)+'…';T(c,value,px+w-56,y,{s:17,a:'right',c:col,b:false})});
  const buttons=[{x:530,y:py+h-60,w:220,h:44,off:false},{x:370,y:py+h-58,w:116,h:40,off:page===0},{x:794,y:py+h-58,w:116,h:40,off:page>=pages-1}];this.rects.push(...buttons);
  for(let i=0;i<buttons.length;i++){const b=buttons[i];box(c,b.x,b.y,b.w,b.h,{cut:6,bd:b.off?'#504251':this.sel===i?'#f4e8d0':'#806d84'});T(c,i===0?'허브로 귀환':i===1?'← 이전':'다음 →',b.x+b.w/2,b.y+27,{s:i===0?17:14,a:'center',c:b.off?'#756c78':'#f4e8d0'})}stats.draws++;stats.pages=Math.max(stats.pages,pages);stats.rows=Math.max(stats.rows,m.rows.length)};
 const update0=UI.update;UI.update=function(dt){const m=this.modal;let delta=0;if(m?.type==='result'&&Array.isArray(m.rows)){prepare(m);delta=(Input.hit('ArrowRight')||Input.hit('PageDown')?1:0)-(Input.hit('ArrowLeft')||Input.hit('PageUp')?1:0);if(delta){m.__azPage229=clamp((m.__azPage229||0)+delta,0,pageCount(m)-1);Sfx.play('click')}}const out=update0.apply(this,arguments);if(delta&&m===this.modal)this.sel=0;return out};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_RESULT229={version:VERSION,pageSize:PAGE,stats,pageCount,prepare};
})();
