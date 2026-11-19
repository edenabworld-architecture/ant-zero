'use strict';
/* ANT//ZERO v30.38 — dynamic ecological destruction layer.
 * Extends the 24 code-native structures with material response, living motion,
 * directional impact, staged collapse and persistent residue. No image assets. */
(()=>{
 if(window.__AZ_DYNAMIC_ECO338)return;
 if(typeof drawBreakableProp!=='function'||typeof damageBreakableProp!=='function')throw Error('v30.38 destructible ecology dependencies missing');
 const VERSION='30.38-dynamic-destructible-ecology';
 const K=['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden','resin_cache','acid_sac','spore_sac','silk_web','thorn_root','barricade','crystal_vein','fungal_tower','honeycomb','bone_pile','alarm_node','seal_amber','seal_cyan','vault_core','fossil_plate','sap_pillar'];
 const SET=new Set(K),GROUP={
  mineral:new Set(['rock','ore','barricade','crystal_vein','seal_amber','seal_cyan','fossil_plate','sap_pillar']),
  fluid:new Set(['golden','resin_cache','acid_sac','spore_sac','honeycomb','vault_core']),
  fiber:new Set(['cocoon','silk_web','thorn_root']),fungal:new Set(['mushroom','fungal_tower']),
  brood:new Set(['egg','aphid']),remains:new Set(['carcass','bone_pile']),gland:new Set(['alarm_node'])
 };
 const PAL={mineral:['#d2c8aa','#7c857b','#394340'],fluid:['#ffe09a','#c27943','#6c3c2e'],fiber:['#eee7d4','#9d927e','#4d453e'],fungal:['#edc6dc','#9e7197','#514052'],brood:['#d8efb0','#76a968','#31543c'],remains:['#ead8b7','#9d866d','#4d4037'],gland:['#ffc0ae','#b46170','#5d3043']};
 const stats={version:VERSION,hits:0,stageChanges:0,breaks:0,aliveDraws:0,deathDraws:0,motionDraws:0,residueDraws:0,auditCases:0,auditFailed:0,auditUnique:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a)),TA=Math.PI*2,now=()=>Number(G.time)||0;
 function family(k){for(const [f,s] of Object.entries(GROUP))if(s.has(k))return f;return'mineral'}
 function hash(p){let h=((p.lootSeed|0)^0x338ec017)>>>0;for(const ch of String(p.kind))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h}
 function state(p){if(!p.__azEco338)p.__azEco338={version:1,lastHP:+p.hp||0,hitAt:-9,hitAngle:0,stage:0,breakAt:-1,seed:hash(p)};return p.__azEco338}
 function stage(p){const q=cap((+p.hp||0)/Math.max(1,+p.maxhp||1),0,1);return q>.67?0:q>.34?1:2}
 function line(c,x1,y1,x2,y2,col,w=1,a=1){c.save();c.globalAlpha=a;c.beginPath();c.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.restore()}
 function ell(c,x,y,rx,ry,fill,stroke=null,w=1,a=1){c.save();c.globalAlpha=a;c.beginPath();c.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,TA);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}c.restore()}
 function poly(c,pts,fill,stroke=null,w=1,a=1){c.save();c.globalAlpha=a;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}c.restore()}
 function rng(seed,i){let x=Math.imul((seed+i*0x9e3779b9)|0,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);return((x^x>>>16)>>>0)/4294967296}
 function livingDetail(c,p,t,damage){const x=p.x,y=p.y,r=p.r||10,k=p.kind,ph=t*2+(p.wob||0),weak=1-damage*.22;stats.motionDraws++;
  if(k==='aphid'){for(const s of[-1,1])for(let i=-1;i<=1;i++){const ox=x+i*r*.3,dy=s*(r*.58+Math.sin(ph*3+i)*1.5);line(c,ox,y+s*2,ox+(i*2+s)*2,y+dy,'#31583a',1,.7*weak)}for(const s of[-1,1])line(c,x+r*.55,y-s,x+r*(.9+.08*Math.sin(ph+s)),y+s*r*.45,'#3e6b42',1,.75)}
  else if(k==='egg'){ell(c,x+r*.06*Math.sin(ph),y+r*.04*Math.cos(ph),r*.16,r*.24,'#b79077',null,1,.28*weak);line(c,x-r*.14,y-r*.18,x+r*.18,y+r*.14,'#7c6656',1,.3)}
  else if(k==='mushroom'||k==='fungal_tower'){for(let i=0;i<3;i++){const a=ph+i*2.1,px=x+Math.cos(a)*r*(.55+i*.1),py=y-r*.65+Math.sin(a)*2;ell(c,px,py,1,1,i===1?'#ffe7d6':'#d9b5d5',null,1,.35+damage*.1)}}
  else if(k==='acid_sac'||k==='spore_sac'||k==='resin_cache'||k==='vault_core'){const col=k==='acid_sac'?'#d8ff9b':k==='spore_sac'?'#f0c8ef':'#ffe2a0';ell(c,x-r*.18,y-r*.17,r*.2*(1+.08*Math.sin(ph*2)),r*.12,col,null,1,.55*weak);for(let i=-1;i<=1;i++)line(c,x+i*r*.28,y+r*.42,x+i*r*.34,y+r*(.67+.04*Math.sin(ph+i)),PAL.fluid[2],1,.55)}
  else if(k==='alarm_node'){for(const s of[-1,1]){const sway=Math.sin(ph*1.6+s)*r*.12;c.save();c.strokeStyle='#e895a5';c.globalAlpha=.72*weak;c.beginPath();c.moveTo(x+s*r*.18,y-r*.33);c.quadraticCurveTo(x+s*(r*.42+sway),y-r*.82,x+s*r*.68+sway,y-r*1.08);c.stroke();c.restore()}for(let i=0;i<2;i++){const rr=r*(.9+i*.32)+Math.sin(ph*2)*2;c.save();c.globalAlpha=.12*(1-damage*.25);c.strokeStyle='#ffb0b5';c.beginPath();c.ellipse(x,y-r*.15,rr,rr*.68,0,Math.PI*1.08,Math.PI*1.92);c.stroke();c.restore()}}
  else if(k==='silk_web'){for(let i=0;i<4;i++){const a=i*TA/4+ph*.02;ell(c,x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.38,1.1,1.1,'#fffce8',null,1,.65*weak)}}
  else if(k==='honeycomb'){for(let i=0;i<3;i++){const a=ph*.35+i*2.1;ell(c,x+Math.cos(a)*r*.32,y+Math.sin(a)*r*.25,1.2,1.6,'#fff0a0','#9b6635',1,.62*weak)}}
 }
 function surfaceDetail(c,p,t,st){const x=p.x,y=p.y,r=p.r||10,k=p.kind,f=family(k),pal=PAL[f],seed=state(p).seed;
  if(GROUP.mineral.has(k)){for(let i=0;i<3;i++){const a=rng(seed,i)*TA,rr=r*(.25+.42*rng(seed,i+8)),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.58;line(c,px,py,px+Math.cos(a+.8)*r*.2,py+Math.sin(a+.8)*r*.14,i===0?pal[0]:pal[2],1,.45)}}
  if(GROUP.fiber.has(k)){for(let i=0;i<3;i++){const a=-.6+i*.6;line(c,x-r*.62,y+a*r*.28,x+r*.62,y-a*r*.2,pal[0],1,.38)}}
  if(st){for(let i=0;i<st+1;i++){const a=rng(seed,i+20)*TA,rr=r*(.18+.18*i),px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr*.65;line(c,px,py,px+Math.cos(a+.55)*r*.32,py+Math.sin(a+.55)*r*.24,'#3b2025',1,.9)}}
 }
 function fragment(c,x,y,sz,a,f,pal,alpha){if(f==='fluid')ell(c,x,y,sz*1.25,sz*.8,pal[0],pal[2],1,alpha);else if(f==='fiber')line(c,x-sz*1.4,y+sz,x+sz*1.4,y-sz,pal[0],1,alpha);else if(f==='brood')ell(c,x,y,sz,sz*.7,pal[1],pal[2],1,alpha);else poly(c,[[x-sz,y+sz*.7],[x-sz*.25,y-sz],[x+sz,y+sz*.35]],pal[1],pal[2],1,alpha)}
 function deathArt(c,p,elapsed){const f=family(p.kind),pal=PAL[f],r=p.r||10,s=state(p),life=3.8,k=cap(elapsed/life,0,1),alpha=1-k*k,x=p.x,y=p.y;
  Spr.shadow(c,x,y+r*.55,r*(1.05-.25*k),r*.25,.22*alpha);const n=f==='fluid'?10:f==='fiber'?8:7;
  for(let i=0;i<n;i++){const a=s.hitAngle+TA*i/n+(rng(s.seed,i)-.5)*.7,spd=(.4+rng(s.seed,i+12)*.7)*r,flight=Math.min(.9,elapsed),settle=Math.max(0,elapsed-.9),px=x+Math.cos(a)*spd*flight,py=y+Math.sin(a)*spd*.55*flight-12*flight*(1-flight)+Math.min(r*.4,settle*3),sz=1.4+rng(s.seed,i+30)*2.3;fragment(c,px,py,sz,a,f,pal,alpha)}
  if(f==='fluid'){ell(c,x,y+r*.36,r*(.72+.2*k),r*(.17+.05*k),pal[1],pal[2],1,.48*alpha);for(let i=0;i<3;i++)ell(c,x+(i-1)*r*.45,y+r*.26+(i&1)*2,1.5+i*.35,1,pal[0],null,1,.55*alpha)}
  else if(f==='fiber'){for(let i=-2;i<=2;i++)line(c,x-r*.8,y+i*2,x+r*.78,y-i*2,pal[i===0?0:1],1,.55*alpha)}
  else if(f==='fungal'){ell(c,x,y+r*.32,r*.65,r*.18,pal[1],pal[2],1,.55*alpha);for(let i=0;i<4;i++)ell(c,x+(i-1.5)*r*.35,y+r*.1+(i&1)*2,1.2,1.2,pal[0],null,1,.5*alpha)}
  else{for(let i=0;i<3;i++){const px=x+(i-1)*r*.45;poly(c,[[px-r*.28,y+r*.42],[px,y+r*.08],[px+r*.33,y+r*.38]],pal[1],pal[2],1,.62*alpha)}}
  if(elapsed>.7){line(c,x-r*.78,y+r*.55,x+r*.82,y+r*.55,pal[2],1,.32*alpha);stats.residueDraws++}stats.deathDraws++;
 }
 const damage0=damageBreakableProp;
 damageBreakableProp=function(w,p,d,a){if(!p||!SET.has(p.kind))return damage0.apply(this,arguments);const z=state(p),before=+p.hp||0,wasDead=!!p.dead,oldStage=stage(p),out=damage0.apply(this,arguments);if((+p.hp||0)<before||p.hitFlash>0){z.hitAt=now();z.hitAngle=Number.isFinite(a)?a:0;z.lastHP=+p.hp||0;stats.hits++}const ns=stage(p);if(ns!==oldStage){z.stage=ns;stats.stageChanges++}if(!wasDead&&p.dead){z.breakAt=now();z.hitAngle=Number.isFinite(a)?a:0;stats.breaks++}return out};
 const draw0=drawBreakableProp;
 drawBreakableProp=function(c,p,t=0){if(!p||!SET.has(p.kind))return draw0.apply(this,arguments);const z=state(p);if(p.dead){if(z.breakAt>=0){const elapsed=Math.max(0,now()-z.breakAt);if(elapsed<3.8)deathArt(c,p,elapsed)}return}
  const st=stage(p),hit=cap((p.hitFlash||0)/.12,0,1),a=z.hitAngle||0,recoil=hit*(2.2+st*.5),sx=1-hit*.09,sy=1+hit*.13;
  c.save();c.translate(p.x+Math.cos(a)*recoil,p.y+Math.sin(a)*recoil);c.rotate(Math.sin(hit*Math.PI)*.025*(st+1));c.scale(sx,sy);c.translate(-p.x,-p.y);draw0.call(this,c,p,t);surfaceDetail(c,p,t,st);if(['aphid','egg','mushroom','fungal_tower','acid_sac','spore_sac','resin_cache','vault_core','alarm_node','silk_web','honeycomb'].includes(p.kind))livingDetail(c,p,t,st);c.restore();stats.aliveDraws++};
 function imageHealth(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0,h=2166136261,minx=cv.width,miny=cv.height,maxx=-1,maxy=-1;for(let i=0;i<d.length;i+=4)if(d[i+3]>12){n++;const q=i/4,x=q%cv.width,y=(q/cv.width)|0;minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);h=Math.imul(h^d[i]^d[i+1]<<8^d[i+2]<<16,16777619)>>>0}return{ok:n>28&&maxx-minx>6&&maxy-miny>4,hash:h.toString(16)}}
 function audit(show=false){const hashes=new Set(),failed=[];let cases=0,gallery;if(show){gallery=document.createElement('canvas');gallery.width=920;gallery.height=620;gallery.style.cssText='position:fixed;inset:12px;z-index:99999;background:#15151a;border:2px solid #d5b77b;image-rendering:pixelated';document.body.appendChild(gallery)}
  for(let i=0;i<K.length;i++)for(let mode=0;mode<5;mode++){cases++;const cv=document.createElement('canvas');cv.width=cv.height=104;const c=cv.getContext('2d'),p={kind:K[i],x:52,y:52,r:13,wob:i*.47,maxhp:100,hp:[100,55,22,55,0][mode],dead:mode===4,hitFlash:mode===3?.1:0,lootSeed:i*977+mode};const z=state(p);z.hitAngle=.35;if(mode===4)deathArt(c,p,.72);else drawBreakableProp(c,p,2.4);const q=imageHealth(cv);hashes.add(q.hash);if(!q.ok)failed.push({kind:K[i],mode});
    if(gallery&&(mode===0||mode===4)){const gg=gallery.getContext('2d'),col=i%6,row=(i/6)|0,gx=18+col*150+(mode===4?66:0),gy=22+row*145;gg.save();gg.translate(gx-52,gy-52);gg.scale(1.7,1.7);if(mode===4)deathArt(gg,p,.72);else drawBreakableProp(gg,p,2.4);gg.restore();if(mode===0){gg.fillStyle='#e5dac5';gg.font='11px sans-serif';gg.fillText(K[i],gx-8,gy+70)}}}
  stats.auditCases+=cases;stats.auditFailed+=failed.length;stats.auditUnique=hashes.size;const out={version:VERSION,cases,failed:failed.length,unique:hashes.size,sample:failed.slice(0,10)};publish(out);return out}
 function publish(a){try{const d=document.documentElement.dataset;d.azDynamicEcology=VERSION;if(a)d.azDynamicEcologyAudit=JSON.stringify(a)}catch(_){}}
 window.__AZ_DYNAMIC_ECO338=Object.freeze({version:VERSION,kinds:K.slice(),stats,state,stage,family,deathArt,audit});publish();const q=new URLSearchParams(location.search);if(q.get('dynamicEcologyAudit')==='1'||q.get('dynamicEcologyGallery')==='1')setTimeout(()=>audit(q.get('dynamicEcologyGallery')==='1'),100);
})();
