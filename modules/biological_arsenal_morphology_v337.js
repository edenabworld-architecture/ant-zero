'use strict';
/* ANT//ZERO v30.37 — code-native biological arsenal.
 * Growth, organ silhouette, attack rule and anatomical damage share one state.
 * No generated images or human weapon grammar are used here. */
(()=>{
 if(window.__AZ_BIO_ARSENAL337)return;
 if(typeof Player!=='function'||typeof Projectile!=='function'||typeof RunState!=='object')throw Error('v30.37 biological arsenal dependencies missing');
 const VERSION='30.37-biological-arsenal';
 const BIO={
  jaw:{name:'탄성 큰턱',tag:'근접 · 탄환 쳐내기',color:'#f0b36f',part:'jaw'},
  spit:{name:'산성 분비낭',tag:'원거리 · 부식 체액',color:'#a7eb72',part:'abdomen'},
  ram:{name:'방패머리 충각',tag:'근접 · 광역 방탄',color:'#8eb6d8',part:'thorax'},
  lance:{name:'신경독 바늘턱',tag:'직선 · 정밀 절단',color:'#78e5ed',part:'jaw'}
 };
 const stats={version:VERSION,attacks:0,draws:0,projectiles:0,counters:0,reflections:0,saves:0,restores:0,auditCases:0,auditFailed:0,auditUnique:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a)),TA=Math.PI*2;
 const growth=p=>{const q=window.__AZ_GROWTH_MORPH307?.ranks?.(p)||{};return{jaw:q.jaw||0,fast:q.fast||0,reach:q.reach||0,wide:q.wide||0,chitin:q.chitin||0,crit:q.crit||0}};
 function injury(p,k){try{return window.__AZ_ANATOMY335?.state?.(p,k)||{hp:100,t:0,label:'정상'}}catch(_){return{hp:100,t:0,label:'정상'}}}
 const organ=p=>BIO[p?.weapon]||BIO.jaw;
 const profile=p=>{const d=AZ_WEAPONS.get(p?.weapon||'jaw')||AZ_WEAPONS.get('jaw');return {...(BIO[d.base]||BIO.jaw),name:d.name,color:d.color,part:d.part||'jaw',base:d.base}};
 function line(c,x1,y1,x2,y2,col,w=1){c.beginPath();c.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function ell(c,x,y,rx,ry,fill,stroke=null,w=1){c.beginPath();c.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,TA);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
 function poly(c,pts,fill,stroke,w=1){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
 function curve(c,x1,y1,cx,cy,x2,y2,col,w=1){c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(cx,cy,x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function teeth(c,x0,y0,x1,y1,s,n,col){for(let i=1;i<=n;i++){const k=i/(n+1),x=x0+(x1-x0)*k,y=y0+(y1-y0)*k;poly(c,[[x,y],[x-2,y+s*2],[x+1,y+s*.5]],col,null)}}
 function wounds(c,p){const th=injury(p,'thorax'),ab=injury(p,'abdomen'),ll=injury(p,'legL'),lr=injury(p,'legR');
  if(th.t){line(c,-2,-4,1,-1,'#34202a');if(th.t>1)line(c,1,-1,-2,3,'#34202a')}
  if(ab.t>1){ell(c,-8,0,2.1,1.4,'#5e2733','#e07b7e');line(c,-10,2,-12,4,'#8b4050')}
  for(const [s,z] of[[-1,ll],[1,lr]])if(z.t>1){ell(c,-1,s*5,2,z.t===3?1.7:1.1,'#3c2028','#a9565f');if(z.t===3)line(c,-2,s*5,-5,s*7,'#2a1820',2)}
 }
 function feelers(c,p,g){const z=injury(p,'antenna'),h=cap(z.hp/100,.12,1),len=(8+g.reach*1.25)*h;
  for(const s of[-1,1]){if(z.t===3&&s===1)continue;curve(c,5,s,9,s*(2+len*.2),7+len,s*(3+len*.42),z.t>1?'#8b6261':'#9bdde0');ell(c,7+len,s*(3+len*.42),1,1,z.t>1?'#b36a6a':'#cfffff')}
  if(z.t===3)ell(c,5,1,1.6,1.2,'#6e303d','#d0777c');
 }
 function jawArt(c,p,g){const z=injury(p,'jaw'),h=cap(z.hp/100,.18,1),rank=Math.max(g.jaw,g.wide),reach=(11+g.jaw*1.35+g.reach*.75)*h,spread=4+g.wide*1.15;
  for(const s of[-1,1]){if(z.t===3&&s===1){ell(c,5,s*2,1.8,1.4,'#602c34','#e48778');continue}const pulse=(p.openT>0||p.__azBio337?.pulse>0)?1.8*Math.sin((p.__azBio337?.pulse||p.openT)*28):0,ey=s*(spread+pulse),tx=5+reach,ty=s*(2+spread*.35);
   c.beginPath();c.moveTo(4,s);c.quadraticCurveTo(9,ey+3*s,tx,ty);c.quadraticCurveTo(11,ey-s,6,s*.5);c.closePath();c.fillStyle=z.t>1?'#9c5b4d':'#d49355';c.fill();c.strokeStyle='#3a1d1b';c.lineWidth=1.4;c.stroke();teeth(c,8,ey+s,tx-1,ty,s,Math.min(5,2+(rank>>1)),'#ffe1a0');ell(c,6,s*2,1.4,1.4,'#f4c778','#4a2720')}
  if(g.fast>1)for(const s of[-1,1])line(c,7,s*(spread+1),10,s*(spread+3),'#fff0b8');
 }
 function spitArt(c,p,g,t){const ab=injury(p,'abdomen'),head=injury(p,'head'),h=cap(ab.hp/100,.18,1),pulse=1+Math.sin(t*4.3)*.055*h,rr=(5.2+g.wide*.42)*h;
  ell(c,-8,0,rr*pulse,(3.8+g.wide*.25)/pulse,ab.t>1?'#708f45':'#92c85d','#28412a',1.4);ell(c,-9,-1,rr*.56,1.6,ab.t>1?'#9da85a':'#c8ef83');for(let i=0;i<3;i++)ell(c,-10+i*3,2,1,1,'#d9f3a0');
  curve(c,-4,0,1,-2,6,-1,'#76a653',2);curve(c,-4,1,2,3,7,2,'#496f42');const no=(6+g.reach*.55)*cap(head.hp/100,.3,1);poly(c,[[5,-2],[5+no,-1],[5+no,1],[5,2]],'#8dc264','#2b482d');ell(c,5+no,0,1.2,1.7,'#d7f58e','#436f40');if(ab.t===3){line(c,-11,-3,-13,-6,'#c66169');ell(c,-13,-6,1.5,1,'#9f4455')}
 }
 function ramArt(c,p,g){const h=injury(p,'head'),th=injury(p,'thorax'),hp=cap((h.hp+th.hp)/200,.25,1),w=(6.5+g.wide*.55+g.chitin*.45)*hp,l=10+g.jaw*.45;
  poly(c,[[3,-w*.62],[7,-w],[3+l,-w*.68],[5+l,0],[3+l,w*.68],[7,w],[3,w*.62]],th.t>1?'#596f7b':'#789bb2','#1b303d',1.5);poly(c,[[5,-w*.47],[8,-w*.65],[5+l*.72,-w*.45],[7+l*.72,0],[5+l*.72,w*.45],[8,w*.65],[5,w*.47]],h.t>1?'#83929b':'#abc9d7');
  for(let i=-2;i<=2;i++)line(c,7,i*w*.25,4+l*.72,i*w*.18,'#d4e9e8');if(th.t){line(c,9,-w*.5,12,0,'#37444b');if(th.t>1)line(c,12,0,9,w*.48,'#37444b')}if(h.t===3)poly(c,[[11,-w*.8],[5+l,-w*.68],[7+l,0],[11,0]],'#32252d');
 }
 function lanceArt(c,p,g){const z=injury(p,'jaw'),h=cap(z.hp/100,.16,1),len=(15+g.reach*2+g.jaw)*h,spread=2.8+g.wide*.18;
  for(const s of[-1,1]){if(z.t===3&&s===1){ell(c,5,s*1.5,1.5,1.1,'#662b39','#de7580');continue}poly(c,[[4,s],[8,s*spread],[7+len,s*(1.2+spread*.18)],[9,s*.5]],z.t>1?'#57949a':'#74d7dc','#183b44');line(c,9,s*(spread-.35),6+len,s*(1.2+spread*.18),'#d6ffff');ell(c,6+len,s*(1.2+spread*.18),1.2,.8,'#e8ffff')}
  for(let i=0;i<Math.min(4,g.crit);i++)ell(c,8+i*3,-4,1,1,'#b9ffff');
 }
 function drawOrgan(c,p,t=G.time||0){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;const g=growth(p),w=profile(p).base;
  // The starting body's jaws and antennae are already part of its pixel art.
  const expressed=Object.values(p.picks||{}).some(v=>Number(v)>0)||p.geneLevel>0||p.evoStage>0||w!=='jaw';
  const injured=Object.values(p.__azAnatomy335?.parts||{}).some(v=>Number(v?.hp)<100||v?.fracture);
  if(!expressed&&!injured)return;
  c.save();c.translate(Math.round(p.x),Math.round(p.y));c.rotate(+p.face||0);c.lineCap='round';c.lineJoin='round';c.globalAlpha=.94;wounds(c,p);feelers(c,p,g);if(w==='spit')spitArt(c,p,g,t);else if(w==='ram')ramArt(c,p,g);else if(w==='lance')lanceArt(c,p,g);else jawArt(c,p,g);c.restore();stats.draws++}
 function inStrike(pr,p,a,w,range,arc){const dx=pr.x-p.x,dy=pr.y-p.y,d=Math.hypot(dx,dy);if(d>range)return false;if(w==='ram')return true;const along=dx*Math.cos(a)+dy*Math.sin(a),cross=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));if(w==='lance')return along>0&&cross<5;return along>-3&&Math.abs(angDiff(a,Math.atan2(dy,dx)))<arc*.5}
 function counterProjectiles(p,w,a,weapon,g,z){if(weapon==='spit'||!w?.projs||z.hp<20)return 0;const range=weapon==='ram'?32+g.chitin*2:weapon==='lance'?44+g.reach*5:28+g.reach*3,arc=weapon==='jaw'?1.45+g.wide*.16:.25;let n=0,ref=0;
  for(const pr of [...w.projs]){if(pr.dead||pr.team!=='e'||!inStrike(pr,p,a,weapon,range,arc))continue;pr.dead=true;n++;if(weapon==='jaw'&&g.jaw>=2&&ref<Math.min(3,1+(g.jaw>>1))&&w.projs.length<180){const q=new Projectile(p.x+Math.cos(a)*8,p.y+Math.sin(a)*8,a,205+g.fast*7,{team:'p',dmg:(6+g.jaw*2)*p.m.dmg,col:'#ffd89a',life:.72+.04*g.reach,r:2});q.azBio337='reflected-venom';w.projs.push(q);ref++;stats.reflections++}if(n>=8)break}
  if(n){stats.counters+=n;try{FX.ring(p.x+Math.cos(a)*15,p.y+Math.sin(a)*15,weapon==='ram'?34:24,BIO[weapon].color,.24,2);Sfx.play('deny')}catch(_){}}return n;
 }
 function ensure(p){if(!p.__azBio337)p.__azBio337={version:1,serial:0,parries:0,pulse:0};return p.__azBio337}
 const attack0=Player.prototype.attack;
 Player.prototype.attack=function(w){const z=ensure(this),before=this.atkT,beforeN=w?.projs?.length||0,out=attack0.apply(this,arguments),fired=this.atkT>before+.001||(w?.projs?.length||0)>beforeN;if(!fired)return out;z.serial++;z.pulse=.16;stats.attacks++;const d=profile(this),g=growth(this),part=injury(this,d.part);
  for(let i=beforeN;i<(w?.projs?.length||0);i++){const q=w.projs[i];if(q?.team==='p'&&!q.azBio337){q.azBio337=d.base==='spit'?'acid-glob':d.base==='jaw'?'mandible-fragment':'bio-shot';q.azBioRank=Math.max(g.reach,g.wide);stats.projectiles++}}z.parries+=counterProjectiles(this,w,this.face,d.base,g,part);return out};
 const update0=Player.prototype.update;Player.prototype.update=function(dt,w,mode){const z=ensure(this);z.pulse=Math.max(0,z.pulse-(+dt||0));return update0.apply(this,arguments)};
 const draw0=Player.prototype.draw;Player.prototype.draw=function(c){const out=draw0.apply(this,arguments);drawOrgan(c,this);return out};
 const projDraw0=Projectile.prototype.draw;Projectile.prototype.draw=function(c){const out=projDraw0.apply(this,arguments),k=this.azBio337;if(!k)return out;const a=Math.atan2(this.vy,this.vx),rank=cap(this.azBioRank||0,0,6);c.save();c.translate(Math.round(this.x),Math.round(this.y));c.rotate(a);c.lineCap='round';if(k==='acid-glob'){const s=3+rank*.22;curve(c,-9-rank,0,-4,-2,1,0,'#527f45',2);ell(c,0,0,s*1.45,s,'#83ce61','#244f32');ell(c,-1.2,-1,s*.55,s*.32,'#d7f7a3');ell(c,2,1,1,1,'#efffc3')}else if(k==='reflected-venom'){poly(c,[[-4,-1],[1,-2],[5,0],[1,2],[-4,1]],'#f2bd65','#593723');line(c,-5,0,-9,0,'#fff0ba')}else poly(c,[[-4,-1],[3,-2],[6,0],[3,2],[-4,1]],'#8de4e3','#244e57');c.restore();return out};
 const hud0=HUD.draw;HUD.draw=function(c,sc){const out=hud0.apply(this,arguments);if(!(sc instanceof RunScene)||!sc.player)return out;const p=sc.player,d=profile(p),s=injury(p,d.part),z=ensure(p);c.save();c.globalAlpha=.92;c.fillStyle='rgba(9,16,20,.82)';c.fillRect(925,90,334,31);c.fillStyle=d.color;c.fillRect(925,90,4,31);T(c,`${d.name} · ${s.label}`,941,111,{s:13,c:s.t>1?'#e78a83':d.color});T(c,d.base==='spit'?'생체 탄막':`탄막 대응 ${z.parries}`,1247,111,{s:12,a:'right',c:'#b8c9c4',b:false});c.restore();return out};
 const capture0=RunState.capture,restore0=RunState.restore;RunState.capture=function(sc){const out=capture0.apply(this,arguments),z=sc?.player&&ensure(sc.player);if(out&&z){out.bioArsenal337={version:1,serial:cap(z.serial,0,999999)|0,parries:cap(z.parries,0,999999)|0};stats.saves++}return out};RunState.restore=function(sc,data){const ok=restore0.apply(this,arguments);if(ok&&sc?.player){const z=ensure(sc.player),v=data?.bioArsenal337;if(v?.version===1){z.serial=cap(v.serial,0,999999)|0;z.parries=cap(v.parries,0,999999)|0;stats.restores++}}return ok};
 function health(cv){const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0,h=2166136261;for(let i=0;i<d.length;i+=4)if(d[i+3]>12){n++;h=Math.imul(h^d[i]^d[i+1]<<8^d[i+2]<<16,16777619)>>>0}return{ok:n>18,hash:h.toString(16)}}
 function audit(show=false){const hashes=new Set(),failed=[];let cases=0,gallery;if(show){gallery=document.createElement('canvas');gallery.width=760;gallery.height=420;gallery.style.cssText='position:fixed;inset:18px;z-index:99999;background:#15151a;border:2px solid #d5b77b;image-rendering:pixelated';document.body.appendChild(gallery)}
  for(const [wi,weapon] of Object.keys(BIO).entries())for(const damage of[0,1,2,3])for(const rank of[0,3,6]){cases++;const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d'),parts={};for(const k of window.__AZ_ANATOMY335.keys)parts[k]={hp:100,fracture:false};parts[BIO[weapon].part].hp=[100,65,35,8][damage];parts.antenna.hp=[100,72,42,12][damage];parts.thorax.hp=[100,68,38,10][damage];const p={x:48,y:48,face:0,weapon,openT:damage===0?.1:0,picks:{jaw:rank,wide:Math.min(3,rank),reach:Math.min(3,rank),fast:Math.min(5,rank),chitin:Math.min(5,rank),crit:Math.min(4,rank)},__azAnatomy335:{version:1,hits:0,bleed:0,bleedClock:0,parts},__azBio337:{version:1,serial:0,parries:0,pulse:.1}};drawOrgan(c,p,2.3);const q=health(cv);hashes.add(q.hash);if(!q.ok)failed.push({weapon,damage,rank});if(gallery&&rank===6){const g=gallery.getContext('2d'),x=40+damage*180,y=55+wi*92;g.save();g.translate(x-48,y-48);g.scale(2,2);drawOrgan(g,p,2.3);g.restore();g.fillStyle='#ddd3bf';g.font='12px sans-serif';g.fillText(`${BIO[weapon].name} · ${['정상','손상','중상','결손'][damage]}`,x-28,y+35)}}
  const counterTests=[];for(const weapon of Object.keys(BIO)){const parts={};for(const k of window.__AZ_ANATOMY335.keys)parts[k]={hp:100,fracture:false};const p={x:100,y:100,face:0,weapon,m:{dmg:1},picks:{jaw:4,wide:3,reach:3,fast:3,chitin:3},__azAnatomy335:{version:1,hits:0,bleed:0,bleedClock:0,parts}},w={projs:Array.from({length:6},(_,i)=>({x:118+i*3,y:100+(i%2?2:-2),team:'e',dead:false,vx:-100,vy:0}))};const removed=counterProjectiles(p,w,0,weapon,growth(p),{hp:100,t:0}),reflected=w.projs.filter(q=>q.team==='p').length,ok=weapon==='spit'?removed===0:removed>0&&(weapon!=='jaw'||reflected>0);counterTests.push({weapon,removed,reflected,ok});cases++;if(!ok)failed.push({weapon,test:'counterplay'})}
  stats.auditCases+=cases;stats.auditFailed+=failed.length;stats.auditUnique=hashes.size;const out={version:VERSION,cases,renderCases:48,counterTests,failed:failed.length,unique:hashes.size,sample:failed.slice(0,8)};publish(out);return out}
 function publish(a){try{const d=document.documentElement.dataset;d.azBioArsenal=VERSION;if(a)d.azBioArsenalAudit=JSON.stringify(a)}catch(_){}}
 window.__AZ_BIO_ARSENAL337=Object.freeze({version:VERSION,BIO,stats,growth,injury,drawOrgan,counterProjectiles,audit});publish();const q=new URLSearchParams(location.search);if(q.get('arsenalAudit')==='1'||q.get('arsenalGallery')==='1')setTimeout(()=>audit(q.get('arsenalGallery')==='1'),100);
})();
