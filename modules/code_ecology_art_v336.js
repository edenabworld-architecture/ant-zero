'use strict';
/* ANT//ZERO v30.36 — code-native ecological destructibles.
 * All 24 structures are authored with Canvas paths and pixel marks at runtime.
 * No generated image files, shared recoloured silhouettes, or human machinery.
 */
(()=>{
 if(window.__AZ_CODE_ECOLOGY336)return;
 if(typeof drawBreakableProp!=='function')throw Error('v30.36 ecology requires breakable props');
 const VERSION='30.36-code-native-ecology';
 const K=['rock','ore','mushroom','egg','cocoon','carcass','aphid','golden','resin_cache','acid_sac','spore_sac','silk_web','thorn_root','barricade','crystal_vein','fungal_tower','honeycomb','bone_pile','alarm_node','seal_amber','seal_cyan','vault_core','fossil_plate','sap_pillar'];
 const SET=new Set(K),LIVING=new Set(['mushroom','egg','cocoon','aphid','resin_cache','acid_sac','spore_sac','fungal_tower','honeycomb','alarm_node','vault_core']);
 const stats={version:VERSION,types:K.length,renders:0,livingFrames:0,damagedFrames:0,auditCases:0,auditFailed:0,unique:0};
 const old=drawBreakableProp;
 const TA=Math.PI*2,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
 function ell(c,x,y,rx,ry,fill,stroke='#251b20',lw=1){c.beginPath();c.ellipse(Math.round(x),Math.round(y),Math.max(1,rx),Math.max(1,ry),0,0,TA);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
 function poly(c,pts,fill,stroke='#251b20',lw=1){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
 function seg(c,x1,y1,x2,y2,col,w=1){c.beginPath();c.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function qseg(c,x1,y1,cx,cy,x2,y2,col,w=1){c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(cx,cy,x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function shine(c,x,y,col='#fff3c7',n=2){for(let i=0;i<n;i++){c.fillStyle=col;c.fillRect(Math.round(x+i*3),Math.round(y+(i&1)),i?1:2,1)}}
 function seedOf(p){let h=(p.lootSeed|0)^0x36ec0107;for(const ch of String(p.kind))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
 function crack(c,p,r,stage){if(stage<1)return;let h=seedOf(p);const lines=stage===2?4:2;for(let i=0;i<lines;i++){h=Math.imul(h^h>>>13,0x5bd1e995)>>>0;const a=((h&1023)/1023)*TA,rr=r*(.18+(h>>>12&255)/510);const x=Math.cos(a)*rr,y=Math.sin(a)*rr*.65;
   seg(c,x,y,x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.28,'#342126',1);if(stage===2)seg(c,x+Math.cos(a)*r*.35,y+Math.sin(a)*r*.28,x+Math.cos(a+.5)*r*.55,y+Math.sin(a+.5)*r*.38,'#342126',1)}}
 function legs(c,x,y,r,col){for(const s of[-1,1])for(let i=-1;i<=1;i++){const ox=x+i*r*.28;seg(c,ox,y+s*2,ox+i*2+s*2,y+s*r*.72,col,1);seg(c,ox+i*2+s*2,y+s*r*.72,ox+i*4+s*4,y+s*r*.92,col,1)}}
 function cells(c,x,y,r,fill,dark){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(Math.abs(i)+Math.abs(j)>2)continue;const px=x+i*r*.48+(j&1)*r*.12,py=y+j*r*.38;poly(c,[[px-r*.22,py],[px-r*.11,py-r*.2],[px+r*.11,py-r*.2],[px+r*.22,py],[px+r*.11,py+r*.2],[px-r*.11,py+r*.2]],fill,dark)}}
 function art(c,p,t,stage){
  const r=cap(+p.r||10,7,26),phase=t*1.7+(+p.wob||0),pulse=LIVING.has(p.kind)?1+Math.sin(phase)*.025:1;
  const squash=stage===2?.88:stage===1?.95:1,k=p.kind;
  c.save();c.scale(pulse,squash/pulse);
  switch(k){
   case'rock':
    poly(c,[[-r*.9,r*.35],[-r*.7,-r*.45],[-r*.15,-r*.75],[r*.58,-r*.46],[r*.9,r*.18],[r*.45,r*.62],[-r*.35,r*.68]],'#6d6961','#292627',2);
    poly(c,[[-r*.56,-r*.32],[-r*.13,-r*.58],[r*.34,-r*.35],[r*.12,-r*.05],[-r*.44,r*.02]],'#a59b88',null);shine(c,-r*.34,-r*.34,'#d6cbb3');break;
   case'ore':
    poly(c,[[-r*.9,r*.45],[-r*.62,-r*.42],[-r*.08,-r*.7],[r*.72,-r*.31],[r*.84,r*.42],[r*.26,r*.68],[-r*.38,r*.65]],'#4d5d5c','#192829',2);
    for(const a of[-.8,.1,.9]){const x=Math.sin(a)*r*.48;seg(c,x,-r*.46,x+r*.18,r*.45,'#57e8e5',2);shine(c,x,-r*.3,'#d8ffff',1)}break;
   case'mushroom':
    qseg(c,-r*.2,r*.56,-r*.3,0,-r*.08,-r*.46,'#d8c7a5',r*.42);qseg(c,r*.18,r*.56,r*.26,0,r*.08,-r*.45,'#9c8368',r*.25);
    ell(c,0,-r*.48,r*.92,r*.48,'#a56c83','#382532',2);ell(c,-r*.24,-r*.58,r*.32,r*.15,'#d8a5b8',null);for(const x of[-.45,.02,.48])ell(c,x*r,-r*.48,r*.08,r*.07,'#f1d3c9',null);break;
   case'egg':
    for(const q of[[-.46,.1,.36,.55],[-.05,-.08,.42,.68],[.43,.13,.31,.5]]){ell(c,q[0]*r,q[1]*r,q[2]*r,q[3]*r,'#eadfc4','#6c5b50',1);shine(c,(q[0]-.12)*r,(q[1]-.28)*r,'#fff8e8',1)}
    qseg(c,-r*.8,r*.52,0,r*.83,r*.82,r*.5,'#86694e',2);break;
   case'cocoon':
    ell(c,0,0,r*.84,r*.57,'#cdbb99','#4f4438',2);for(let y=-.38;y<=.4;y+=.18)qseg(c,-r*.7,y*r,0,(y+.13)*r,r*.7,y*r,'#eee5c9',1);qseg(c,-r*.75,-r*.15,0,r*.32,r*.75,-r*.1,'#8f8068',1);break;
   case'carcass':
    legs(c,0,0,r,'#35231d');ell(c,-r*.45,0,r*.38,r*.31,'#65402f','#2a1715',2);ell(c,r*.05,0,r*.28,r*.25,'#7f5037','#2a1715',2);ell(c,r*.49,-r*.03,r*.32,r*.29,'#4c3027','#2a1715',2);seg(c,r*.65,-r*.22,r*.95,-r*.48,'#37201b',1);break;
   case'aphid':
    legs(c,0,0,r*.85,'#224b2d');ell(c,-r*.3,0,r*.45,r*.38,'#70bd65','#1e4a2d',2);ell(c,r*.26,-r*.03,r*.4,r*.34,'#8fd77c','#1e4a2d',2);ell(c,r*.58,-r*.06,r*.2,r*.22,'#b7e79b','#1e4a2d',1);qseg(c,r*.68,-r*.12,r,-r*.7,r*.9,-r*.8,'#315d37',1);shine(c,-r*.42,-r*.14,'#e4ffcb');break;
   case'golden':
    ell(c,0,0,r*.92,r*.55,'#d49a32','#51300f',2);for(let y=-.34;y<=.35;y+=.18)qseg(c,-r*.72,y*r,0,(y+.09)*r,r*.72,y*r,'#ffdc72',1);ell(c,0,0,r*.3,r*.18,'#fff0a5','#8c5819',1);shine(c,-r*.3,-r*.29,'#fff9d1',3);break;
   case'resin_cache':
    qseg(c,-r*.7,r*.65,-r*.5,0,-r*.35,-r*.58,'#5a3826',3);qseg(c,r*.7,r*.65,r*.5,0,r*.35,-r*.58,'#5a3826',3);ell(c,0,0,r*.72,r*.68,'#c47a3d','#4f2e23',2);ell(c,0,r*.08,r*.48,r*.43,'#efb85e','#80502e',1);shine(c,-r*.28,-r*.2,'#ffe5a6',2);break;
   case'acid_sac':
    for(const x of[-.45,.42])qseg(c,x*r,r*.7,x*r*.72,r*.2,x*r*.5,-r*.48,'#41633a',2);
    ell(c,0,.05*r,r*.76,r*.67,'#73b95a','#28452b',2);ell(c,-r*.18,-r*.08,r*.42,r*.38,'#a7e878',null);for(const a of[-1,0,1])ell(c,a*r*.32,r*.25,r*.08,r*.07,'#d9ff9e',null);break;
   case'spore_sac':
    qseg(c,-r*.66,r*.7,-r*.52,0,-r*.35,-r*.55,'#66466b',2);qseg(c,r*.66,r*.7,r*.52,0,r*.35,-r*.55,'#66466b',2);ell(c,0,0,r*.78,r*.65,'#a77bb5','#3c2d50',2);for(let i=0;i<7;i++){const a=i*2.4;ell(c,Math.cos(a)*r*.48,Math.sin(a)*r*.34,r*.09,r*.08,'#e8b9ed',null)}break;
   case'silk_web':
    for(let i=0;i<8;i++){const a=i*TA/8;qseg(c,0,0,Math.cos(a)*r*.5,Math.sin(a)*r*.38,Math.cos(a)*r,Math.sin(a)*r*.72,'#ece9db',1)}
    for(const s of[.35,.62,.88]){c.beginPath();c.ellipse(0,0,r*s,r*.72*s,0,0,TA);c.strokeStyle=s>.8?'#a8a49b':'#d7d4c9';c.lineWidth=1;c.stroke()}ell(c,0,0,r*.13,r*.1,'#f7f3df',null);break;
   case'thorn_root':
    for(const s of[-1,1]){qseg(c,0,r*.58,s*r*.35,0,s*r*.8,-r*.55,'#65432f',4);qseg(c,s*r*.2,r*.45,s*r*.65,r*.45,s*r*.94,r*.15,'#7c5537',3);poly(c,[[s*r*.55,-r*.08],[s*r*.82,-r*.22],[s*r*.65,r*.08]],'#d8c98c','#513927')}
    qseg(c,-r*.65,r*.54,0,r*.15,r*.66,r*.55,'#9a7448',5);break;
   case'barricade':
    for(const q of[[-.65,.15,.48,.55],[-.15,-.25,.52,.68],[.42,.1,.5,.58]])poly(c,[[q[0]*r-q[2]*r,q[1]*r+q[3]*r],[q[0]*r-q[2]*r*.7,q[1]*r-q[3]*r],[q[0]*r+q[2]*r*.65,q[1]*r-q[3]*r*.82],[q[0]*r+q[2]*r,q[1]*r+q[3]*r]],'#7f857b','#303633',2);
    for(const x of[-.5,.1,.55])seg(c,x*r,-r*.48,(x+.18)*r,r*.42,'#b9b6a3',1);break;
   case'crystal_vein':
    for(const q of[[-.5,.1,.34,.68],[0,-.12,.4,.9],[.5,.18,.3,.6]])poly(c,[[q[0]*r-q[2]*r,q[1]*r+.42*r],[q[0]*r-q[2]*r*.35,q[1]*r-q[3]*r],[q[0]*r+q[2]*r*.25,q[1]*r-q[3]*r*.74],[q[0]*r+q[2]*r,q[1]*r+.42*r]],'#50b9c3','#173f4b',2);
    shine(c,-r*.15,-r*.62,'#d4ffff',2);break;
   case'fungal_tower':
    qseg(c,-r*.18,r*.65,-r*.32,0,-r*.1,-r*.7,'#c6b795',5);qseg(c,r*.22,r*.65,r*.1,0,r*.18,-r*.42,'#8c7a67',3);
    ell(c,-r*.05,-r*.72,r*.72,r*.31,'#b686b3','#3e3043',2);ell(c,r*.32,-r*.38,r*.46,r*.22,'#d5a2c7','#4d354d',1);for(const x of[-.4,0,.4])ell(c,x*r,-r*.72,r*.06,r*.05,'#f3d7d0',null);break;
   case'honeycomb':
    poly(c,[[-r*.8,-r*.45],[0,-r*.72],[r*.82,-r*.4],[r*.72,r*.48],[0,r*.7],[-r*.78,r*.42]],'#9a6134','#3f291d',2);cells(c,0,0,r,'#efbd5f','#70411f');ell(c,-r*.18,r*.03,r*.11,r*.13,'#fff0a7',null);break;
   case'bone_pile':
    for(const q of[[-.55,.25,.65,-.35],[-.5,-.25,.55,.42],[-.15,.5,.7,.05]]){seg(c,q[0]*r,q[1]*r,q[2]*r,q[3]*r,'#d5c6a9',3);ell(c,q[0]*r,q[1]*r,2,2,'#eee2c7','#5a5145');ell(c,q[2]*r,q[3]*r,2,2,'#eee2c7','#5a5145')}
    poly(c,[[-r*.22,-r*.15],[0,-r*.45],[r*.3,-r*.1],[r*.2,r*.3],[-r*.2,r*.3]],'#a9957b','#4c4338');break;
   case'alarm_node':
    qseg(c,-r*.55,r*.65,-r*.72,0,-r*.28,-r*.36,'#633a49',3);qseg(c,r*.55,r*.65,r*.72,0,r*.28,-r*.36,'#633a49',3);ell(c,0,r*.05,r*.58,r*.57,'#b65367','#4e2435',2);
    for(const s of[-1,1])qseg(c,s*r*.2,-r*.35,s*r*(.55+.08*Math.sin(phase)), -r*.9,s*r*.72,-r*1.05,'#e68ca2',2);ell(c,0,-r*.08,r*.23,r*.2,'#ffb27f','#6e3343');shine(c,-r*.12,-r*.15,'#ffe0ae',1);break;
   case'seal_amber':case'seal_cyan':{
    const cyan=k==='seal_cyan',base=cyan?'#48b6b8':'#d89035',hi=cyan?'#c9ffff':'#ffe29b';poly(c,[[0,-r],[r*.66,-r*.28],[r*.5,r*.62],[0,r*.82],[-r*.5,r*.62],[-r*.66,-r*.28]],base,'#2b2830',2);
    ell(c,0,0,r*.29,r*.38,hi,cyan?'#397b83':'#8a551f',1);for(let i=0;i<3;i++)seg(c,-r*.45+i*r*.45,r*.5,-r*.22+i*r*.22,-r*.55,hi,1);break}
   case'vault_core':
    qseg(c,-r*.72,r*.65,-r*.82,-r*.1,-r*.35,-r*.55,'#65422d',4);qseg(c,r*.72,r*.65,r*.82,-r*.1,r*.35,-r*.55,'#65422d',4);ell(c,0,0,r*.72,r*.76,'#b5793f','#42261e',2);ell(c,0,0,r*.46,r*.52,'#edc673','#7d4d2a',2);
    for(let i=0;i<5;i++){const a=i*TA/5+phase*.03;ell(c,Math.cos(a)*r*.35,Math.sin(a)*r*.4,r*.07,r*.07,'#fff0ad',null)}break;
   case'fossil_plate':
    poly(c,[[-r*.86,r*.62],[-r*.7,-r*.52],[-r*.12,-r*.76],[r*.76,-r*.45],[r*.83,r*.58]],'#a98f78','#40352e',2);qseg(c,-r*.55,r*.35,0,-r*.5,r*.56,r*.34,'#ead6b5',2);
    for(let i=-2;i<=2;i++)seg(c,i*r*.2,-r*.18,i*r*.26,r*.42,'#ddc6a5',2);ell(c,-r*.48,-r*.24,r*.14,r*.13,'#5f4a3d','#30251f');break;
   case'sap_pillar':
    poly(c,[[-r*.55,r*.7],[-r*.45,-r*.48],[-r*.18,-r*.85],[r*.38,-r*.63],[r*.58,r*.65]],'#9c5b32','#3e281f',2);qseg(c,-r*.2,r*.55,-r*.02,0,r*.08,-r*.62,'#efad5d',4);ell(c,r*.12,-r*.1,r*.16,r*.34,'#ffd78c','#9a5c32',1);shine(c,-r*.28,-r*.48,'#ffe8ae',2);break;
  }
  crack(c,p,r,stage);
  if((+p.hitFlash||0)>0){const a=Math.sin(cap(p.hitFlash/.12,0,1)*Math.PI);c.globalAlpha=.35+.45*a;shine(c,-r*.2,-r*.42,'#fff8df',3);c.globalAlpha=1}
  c.restore();
 }
 drawBreakableProp=function(c,p,t=0){if(!p||p.dead)return;if(!SET.has(p.kind))return old.apply(this,arguments);
  const ratio=cap((+p.hp||0)/Math.max(1,+p.maxhp||1),0,1),stage=ratio<.34?2:ratio<.68?1:0,r=cap(+p.r||10,7,26);
  c.save();try{Spr.shadow(c,p.x,p.y+r*.72,r*1.05,r*.35,.3);c.translate(Math.round(p.x),Math.round(p.y+Math.sin(t*1.6+(+p.wob||0))*(LIVING.has(p.kind)?.5:.15)));art(c,p,t,stage);
   stats.renders++;if(LIVING.has(p.kind))stats.livingFrames++;if(stage)stats.damagedFrames++}finally{c.restore()}
 };
 function imageHealth(cv){const g=cv.getContext('2d'),d=g.getImageData(0,0,cv.width,cv.height).data;let n=0,minx=cv.width,miny=cv.height,maxx=-1,maxy=-1,h=2166136261;
  for(let i=0;i<d.length;i+=4){if(d[i+3]>12){n++;const p=i/4,x=p%cv.width,y=(p/cv.width)|0;minx=Math.min(minx,x);miny=Math.min(miny,y);maxx=Math.max(maxx,x);maxy=Math.max(maxy,y);h=Math.imul(h^d[i]^d[i+1]<<8^d[i+2]<<16,16777619)>>>0}}
  return{ok:n>30&&maxx-minx>7&&maxy-miny>7,pixels:n,hash:h.toString(16)}
 }
 function audit(show=false){const hashes=new Set(),failed=[];let cases=0,gallery;
  if(show){gallery=document.createElement('canvas');gallery.width=720;gallery.height=480;gallery.style.cssText='position:fixed;inset:20px;z-index:99999;background:#17141a;border:2px solid #d5b77b;image-rendering:pixelated';document.body.appendChild(gallery)}
  for(let i=0;i<K.length;i++)for(let stage=0;stage<3;stage++){cases++;const cv=document.createElement('canvas');cv.width=cv.height=80;const c=cv.getContext('2d');const maxhp=100,p={kind:K[i],x:40,y:42,r:13,wob:i*.47,maxhp,hp:[100,55,22][stage],hitFlash:0,lootSeed:i*931+stage};drawBreakableProp(c,p,2.1);const q=imageHealth(cv);hashes.add(q.hash);if(!q.ok)failed.push({kind:K[i],stage});
    if(gallery&&stage===0){const gx=(i%6)*120,gy=((i/6)|0)*120,gg=gallery.getContext('2d');gg.save();gg.translate(gx+20,gy+12);gg.scale(1.5,1.5);drawBreakableProp(gg,{...p,x:27,y:30},2.1);gg.restore();gg.fillStyle='#eadfc8';gg.font='11px sans-serif';gg.fillText(K[i],gx+7,gy+105)}}
  stats.auditCases+=cases;stats.auditFailed+=failed.length;stats.unique=hashes.size;const out={version:VERSION,cases,failed:failed.length,unique:hashes.size,sample:failed.slice(0,8)};publish(out);return out;
 }
 function publish(a){try{const d=document.documentElement.dataset;d.azEcologyCode=VERSION;d.azEcologyTypes=String(K.length);if(a)d.azEcologyAudit=JSON.stringify(a)}catch(_){}}
 const api={stats,kinds:K.slice(),audit};window.__AZ_CODE_ECOLOGY336=Object.freeze(api);publish();
 const q=new URLSearchParams(location.search);if(q.get('ecologyAudit')==='1'||q.get('ecologyGallery')==='1')setTimeout(()=>audit(q.get('ecologyGallery')==='1'),80);
})();
