'use strict';
/* ANT//ZERO v11.0 — five expedition lineages, fifteen combat castes.
 * Each campaign receives an environment-linked visiting lineage with a unique
 * readable attack. These are fictional game colonies inspired by broad ant
 * adaptations; they do not replace the five canonical genus-based colonies.
 */
(function(){
 const L={
  trap:{campaign:'origin',name:'사막 함정군체',attack:'잠복 덫턱',tip:'모래 파문에서 벗어나 착지 뒤 반격',color:'#e9b56b',dark:'#59351f',light:'#ffe3a5',base:'jaw_worker',features:['bigjaw','spikes']},
  bombard:{campaign:'fungal',name:'분사폭발 군체',attack:'산성 압력폭발',tip:'팽창하는 산성 원 밖으로 이동',color:'#baf06c',dark:'#2d4b24',light:'#efffc1',base:'fire_worker',features:['sac','plate']},
  needle:{campaign:'war',name:'침독 군체',attack:'장거리 독침',tip:'가느다란 직선 예고의 측면으로 회피',color:'#e96a78',dark:'#541c30',light:'#ffc0c3',base:'army_soldier',features:['spikes','armor']},
  glide:{campaign:'flood',name:'수관 활강군체',attack:'표적 활강',tip:'고정된 착지 원을 확인하고 이동',color:'#70dcd0',dark:'#174c4d',light:'#c9fff1',base:'weave_worker',features:['wings','silk']},
  shield:{campaign:'ancient',name:'방패머리 군체',attack:'갑각 방진 돌격',tip:'정면 갑각을 피해 측후방을 공격',color:'#e0c77a',dark:'#514325',light:'#fff1b1',base:'leaf_soldier',features:['armor','plate','crest']}
 };
 const ROLES={worker:{n:'척후',hp:.78,dmg:.72,spd:1.12,r:-1,xp:.65},specialist:{n:'전투개체',hp:1,dmg:1,spd:1,r:0,xp:1},champion:{n:'희귀 투사',hp:1.75,dmg:1.28,spd:.92,r:2,xp:1.8}};
 const stats={registered:0,rooms:0,spawned:0,attacks:0,restores:0,artLoaded:0,artFailed:0,artDraws:0,byLineage:{}};
 // v30.9: do not decode fifteen 1K+ RGBA caste textures on the title screen.
 // Keep only the current room's caste art resident; other art is requested lazily.
 const art=new Map(), pending=new Map(), failed=new Set();
 const MAX_ART=3;let artReady=false;
 function touch(id,img){art.delete(id);art.set(id,img);while(art.size>MAX_ART)art.delete(art.keys().next().value)}
 function requestArt(id){
  if(!/^(trap|bombard|needle|glide|shield)_(worker|specialist|champion)$/.test(id))return Promise.resolve(false);
  if(art.has(id)){touch(id,art.get(id));return Promise.resolve(true)}
  if(pending.has(id))return pending.get(id);
  if(failed.has(id))return Promise.resolve(false);
  const key=id.split('_')[0];stats.artRequests=(stats.artRequests||0)+1;
  const task=new Promise(resolve=>{
   const img=new Image();
   const done=(image,fallback)=>{
    pending.delete(id);if(!image.naturalWidth||!image.naturalHeight){failed.add(id);stats.artFailed++;resolve(false);return}
    touch(id,image);stats.artLoaded++;if(fallback)stats.artFailed++;
    stats.maxResident=Math.max(stats.maxResident||0,art.size);artReady=true;resolve(true);
   };
   img.onload=()=>done(img,false);
   img.onerror=()=>{
    const fallback=new Image();fallback.onload=()=>done(fallback,true);
    fallback.onerror=()=>{pending.delete(id);failed.add(id);stats.artFailed++;resolve(false)};
    fallback.src=`assets/lineages_v110/${key}.webp`;
   };
   img.src=`assets/lineages_v170/${id}.webp`;
  });pending.set(id,task);return task;
 }

 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const safe=fn=>{try{return fn()}catch(_){}};
 const active=e=>e&&!e.dead&&e.spawnT<=0;
 for(const [key,d] of Object.entries(L))for(const [role,r] of Object.entries(ROLES)){
  const id=`x_${key}_${role}`,baseE=ENEMY[d.base]||ENEMY.soldier,baseS=SPEC[baseE.spr]||SPEC.soldier;
  const scale=role==='worker'?.86:role==='champion'?1.18:1;
  SPEC[id]={...baseS,L:Math.round((baseS.L||31)*scale),head:(baseS.head||1)*(key==='shield'?1.5:key==='trap'?1.18:.95),
   abd:(baseS.abd||1)*(key==='bombard'?1.45:key==='glide'?.78:1),mand:(baseS.mand||1)*(key==='trap'?1.55:key==='shield'?.62:1),
   thx:(baseS.thx||1)*(key==='glide'?1.32:1),pal:pal(d.color,d.dark,d.light,{acc:d.light,eye:'#160e14',glint:'#fff'}),
   out:key==='glide'?'#08282e':'#241511',f:[...new Set([...(baseS.f||[]),...d.features,...(role==='champion'?['royal','crown']:[])]) ]};
  ENEMY[id]={...baseE,hp:Math.round((role==='champion'?255:role==='worker'?54:112)*r.hp),spd:(role==='champion'?38:role==='worker'?55:43)*r.spd,
   dmg:(role==='champion'?19:role==='worker'?9:14)*r.dmg,r:(role==='champion'?11:role==='worker'?6.5:8.5)+r.r,xp:Math.round((role==='champion'?62:role==='worker'?13:27)*r.xp),
   res:role==='champion'?[5,8]:role==='worker'?[1,2]:[2,4],spr:id,name:`${d.name} · ${r.n}`,rar:`환경 원정군 · ${d.attack}`,
   family:null,caste:role,lineage:key,lineageRole:role,eliteGate:false,rankNoble:false,rankGeneral:false,rareLineage:role==='champion'};
  stats.registered++;
 }
 function warn(e,p,w){const k=e.D.lineage,d=L[k],champ=e.D.lineageRole==='champion',a=Math.atan2(p.y-e.y,p.x-e.x),dur=champ?.68:.82;
  e.state='lin_wind';e.st=dur;e.cx=a;e.__linX=p.x;e.__linY=p.y;e.lunge=.42;
  if(k==='needle'||k==='shield')w.tele.push({kind:'line',owner:e,x:e.x,y:e.y,a,len:k==='needle'?235:145,w:k==='needle'?14:31,t:0,dur,col:d.color});
  else w.tele.push({kind:'circle',owner:k==='glide'?null:e,royalActor:e,x:k==='glide'?p.x:e.x,y:k==='glide'?p.y:e.y,r:k==='trap'?34:k==='bombard'?58:31,t:0,dur,col:d.color});
  safe(()=>Sfx.play('warn'));
 }
 function lineHit(e,p,a,len,width){const dx=p.x-e.x,dy=p.y-e.y,along=dx*Math.cos(a)+dy*Math.sin(a),cross=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));return along>0&&along<len&&cross<width+p.r&&G.sc?.world?.los(e.x,e.y,p.x,p.y)}
 function fire(e,p,w){const k=e.D.lineage,d=L[k],champ=e.D.lineageRole==='champion',mul=champ?1.18:1;stats.attacks++;
  if(k==='trap'){
   e.state='lin_dash';e.st=.38;e.__linHit=false;const a=Math.atan2(e.__linY-e.y,e.__linX-e.x);e.cx=a;safe(()=>{FX.burst(e.x,e.y,8,['#e9b56b','#76502d'],55,.42,2);Sfx.play('dash')});return;
  }else if(k==='bombard'){
   if(Math.hypot(p.x-e.x,(p.y-e.y)/.76)<58+p.r&&p.dashT<=0){p.hurt(e.dmg*1.28*mul,e.x,e.y);p.venomT=Math.max(p.venomT||0,1.4)}
   const n=champ?10:7;if(w.projs.length<165)for(let i=0;i<n;i++)w.projs.push(new Projectile(e.x,e.y,i*TAU/n,112,{team:'e',dmg:e.dmg*.34,col:d.color,life:1.8,r:3,poison:true}));
   safe(()=>{FX.ring(e.x,e.y,65,d.color,.48,3);Sfx.play('spit')});
  }else if(k==='needle'){
   if(lineHit(e,p,e.cx,240,9)&&p.dashT<=0){p.hurt(e.dmg*1.5*mul,e.x,e.y);p.venomT=Math.max(p.venomT||0,1.8)}
   if(w.projs.length<170)for(const off of champ?[-.08,0,.08]:[0])w.projs.push(new Projectile(e.x,e.y,e.cx+off,255,{team:'e',dmg:e.dmg*.45,col:d.color,life:1.1,r:2.5,poison:true}));
   safe(()=>{FX.dir(e.x,e.y,e.cx,10,['#fff',d.color],220,.4,.18);Sfx.play('spit')});
  }else if(k==='glide'){
   const x=e.__linX,y=e.__linY,r=31;if(Math.hypot((p.x-x)/r,(p.y-y)/(r*.72))<1&&p.dashT<=0)p.hurt(e.dmg*1.35*mul,x,y);
   if(w.inside(x,y,10)&&w.los(e.x,e.y,x,y)){e.x=x;e.y=y;}safe(()=>{FX.ring(x,y,r+8,d.color,.4,2);Sfx.play('dash')});
  }else{
   if(lineHit(e,p,e.cx,148,17)&&p.dashT<=0)p.hurt(e.dmg*1.55*mul,e.x,e.y);
   e.x+=Math.cos(e.cx)*Math.min(54,Math.max(0,Math.hypot(p.x-e.x,p.y-e.y)-18));e.y+=Math.sin(e.cx)*Math.min(42,Math.max(0,Math.hypot(p.x-e.x,p.y-e.y)-18));
   safe(()=>{FX.ring(e.x,e.y,43,d.color,.35,2);Sfx.play('slam')});
  }
  e.state='chase';e.st=0;e.cd=champ?2.7:3.8;
 }
 function ai(e,dt,p,w){if(e.state==='lin_wind'){e.st-=dt;e.face+=angDiff(e.face,e.cx)*Math.min(1,dt*12);if(e.st<=0)fire(e,p,w);return}
  if(e.state==='lin_dash'){e.st-=dt;e.x+=Math.cos(e.cx)*220*dt;e.y+=Math.sin(e.cx)*220*dt;e.face=e.cx;e.walk+=dt*26;
   if(!e.__linHit&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r+5){e.__linHit=true;if(p.dashT<=0)p.hurt(e.dmg*1.6,e.x,e.y)}if(e.st<=0||e.hitWall){e.state='chase';e.cd=3.3}return}
  e.cd=(e.cd??1.4)-dt;const d=Math.hypot(p.x-e.x,p.y-e.y),range=e.D.lineage==='needle'?225:e.D.lineage==='glide'?180:145;
  if(e.cd<=0&&d<range&&w.tele.length<55){warn(e,p,w);return}
  if(['needle','bombard'].includes(e.D.lineage)){if(d>135)e.steer(dt,p.x,p.y,e.spd);else if(d<76)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.8);}
  else if(d>48)e.steer(dt,p.x,p.y,e.spd);else e.melee(dt,p,e.r+p.r+2,e.spd*.78);
 }
 for(const key of Object.keys(L))for(const role of Object.keys(ROLES))Enemy.prototype[`ai_x_${key}_${role}`]=function(dt,p,w){ai(this,dt,p,w)};
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){if(this.D?.lineage==='shield'&&active(this)&&Math.abs(angDiff(this.face,a+Math.PI))<1.0&&!['poison','corrode'].includes(o?.src)){d*=.42;k*=.28;this.__linBlock=.22;safe(()=>FX.ring(this.x,this.y,this.r+8,L.shield.color,.18,1));}return hurt0.call(this,d,a,k,o||{})};
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const r=enter0.apply(this,arguments),key=Object.keys(L).find(k=>L[k].campaign===this.campaign);
  if(!this.training&&key&&['combat','elite'].includes(n?.type)&&((n.seed>>>0)%100)<78){const role=this.layer>=4&&((n.seed>>>8)%100)<42?'champion':this.layer>=2?'specialist':'worker',count=role==='champion'?1:2;
   requestArt(`${key}_${role}`);
   for(let i=0;i<count;i++){const a=1.1+i*2.7,rad=74+i*18,x=320+Math.cos(a)*rad,y=180+Math.sin(a)*rad*.72;if(this.world.inside(x,y,12)){const e=this.spawnEnemy(`x_${key}_${role}`,x,y);if(e){e.__azLineage=true;stats.spawned++;}}}
   this.__azLineage=key;stats.rooms++;stats.byLineage[key]=(stats.byLineage[key]||0)+1;safe(()=>HUD.say(L[key].name,L[key].color,`${L[key].attack} · ${L[key].tip}`));
  }else this.__azLineage=null;return r;
 };
 const draw0=Enemy.prototype.draw;
 function nativeDraw(e,c,img){const role=e.D.lineageRole,champ=role==='champion',h=champ?52:role==='worker'?31:40,w=h*(img.naturalWidth/img.naturalHeight),k=e.spawnT>0?cap(1-e.spawnT/.55,0,1):1;
  Spr.shadow(c,e.x,e.y+e.r*.82,Math.max(7,w*.42),Math.max(3,h*.15),.38*k);c.save();c.translate(Math.round(e.x),Math.round(e.y));c.rotate(e.face+Math.PI/2);c.globalAlpha=(e.invul>0?.55+.35*Math.sin(G.time*38):.94)*k;c.imageSmoothingEnabled=false;
  // V30.32: NEVER use source-atop+fillRect on the WORLD canvas. A full-world
  // alpha target clips the flash to the background, creating a solid white
  // rectangle whenever a lineage ant is hit. Apply the flash to IMAGE PIXELS
  // only: canvas filter runs while drawing the existing transparent native art.
  if(e.flash>0)c.filter='brightness(1.48) saturate(.88)';
  c.drawImage(img,-w/2,-h/2,w,h);
  c.restore();
  if(e.hp<e.maxhp&&e.spawnT<=0){const bw=champ?30:18,x=Math.round(e.x-bw/2),y=Math.round(e.y-e.r-10);P(c,x-1,y-1,'#0a0610',bw+2,4);P(c,x,y,'#3a1822',bw,2);P(c,x,y,L[e.D.lineage].color,Math.max(1,Math.round(bw*e.hp/e.maxhp)),2)}stats.artDraws++;
 }
 Enemy.prototype.draw=function(c){const artKey=this.D?.lineage?`${this.D.lineage}_${this.D.lineageRole}`:'';if(artKey&&art.has(artKey)){touch(artKey,art.get(artKey));nativeDraw(this,c,art.get(artKey));}else{if(artKey)requestArt(artKey);draw0.call(this,c);}if(!this.D?.lineage||this.dead||this.spawnT>0)return;const d=L[this.D.lineage],champ=this.D.lineageRole==='champion';
  c.save();c.globalAlpha=this.__linBlock>0?.95:.72;c.strokeStyle=d.color;c.lineWidth=champ?2:1;c.beginPath();c.arc(this.x,this.y,this.r+6,-2.55,-.6);c.stroke();
  if(champ){c.fillStyle=d.light;c.fillRect(Math.round(this.x-6),Math.round(this.y-this.r-14),12,2);c.fillRect(Math.round(this.x-2),Math.round(this.y-this.r-18),4,4)}c.restore();this.__linBlock=Math.max(0,(this.__linBlock||0)-.03)};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok)return false;let found=false;
  for(const e of s.world.enemies)if(e.D?.lineage){found=true;requestArt(`${e.D.lineage}_${e.D.lineageRole}`);e.__azLineage=true;if(['lin_wind','lin_dash'].includes(e.state)){e.state='chase';e.st=0;e.cd=Math.max(1,e.cd||0);}}
  if(found){s.__azLineage=s.world.enemies.find(e=>e.D?.lineage)?.D.lineage||null;stats.restores++;}return true};
 // No eager preload: 15 large decoded textures previously occupied ~90 MiB.
 window.__AZ_LINEAGES110={version:'30.9-lazy-lossless-art',L,ROLES,stats,ai,warn,fire,requestArt,
  get artReady(){return artReady},get artLoaded(){return [...art.keys()]},
  get pendingArt(){return [...pending.keys()]},get maxResident(){return MAX_ART},
  artFor:(lineage,role)=>art.get(`${lineage}_${role}`)||null};
})();
