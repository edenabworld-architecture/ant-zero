'use strict';
/* ANT//ZERO v13.0 — Lineage caste doctrines.
 * The fifteen visiting-lineage castes no longer share one attack per family.
 * Every scout, specialist and rare champion owns a readable action, while
 * mixed caste escorts create bounded formation bonuses without new entities.
 */
(function(){
 const ROLES={worker:{name:'척후',mark:'◇'},specialist:{name:'전투개체',mark:'◆'},champion:{name:'희귀 투사',mark:'♛'}};
 const DOC={
  trap:{color:'#e9b56b',worker:{name:'모래 잠행 갈고리',tip:'표적 원에서 이탈'},specialist:{name:'십자 덫턱 봉쇄',tip:'근접 속박권 이탈'},champion:{name:'연쇄 잠복 돌진',tip:'두 번 꺾이는 돌진선 회피'}},
  bombard:{color:'#baf06c',worker:{name:'산성 종자탄',tip:'느린 독탄 측면 회피'},specialist:{name:'압력낭 환형폭발',tip:'방사 탄 사이로 이동'},champion:{name:'삼중 군체박격',tip:'착탄 원에서 즉시 이탈'}},
  needle:{color:'#e96a78',worker:{name:'순간 독침',tip:'가는 단일 사선 회피'},specialist:{name:'오중 신경독 부채',tip:'탄막 간격 유지'},champion:{name:'왕실 관통꼬리',tip:'긴 관통선 측면 회피'}},
  glide:{color:'#70dcd0',worker:{name:'수면 스침',tip:'착지 원에서 이탈'},specialist:{name:'교차 활강 절단',tip:'왕복 돌진선 회피'},champion:{name:'왕실 급강하 폭풍',tip:'대형 착지권 밖으로 이동'}},
  shield:{color:'#e0c77a',worker:{name:'방패머리 박치기',tip:'짧은 돌진을 측면 회피'},specialist:{name:'방진 결속파',tip:'호위 오라에서 분리'},champion:{name:'왕문 성벽돌격',tip:'넓은 돌진선에서 이탈'}}
 };
 const stats={registered:15,attacks:0,formations:0,escorts:0,restores:0,draws:0,peakProjectiles:0,peakTelegraphs:0,byPattern:{}};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const safe=fn=>{try{return fn()}catch(_){}};
 const key=e=>`${e.D.lineage}_${e.D.lineageRole}`;
 const alive=e=>e&&!e.dead&&e.spawnT<=0;
 function lineHit(e,p,a,len,width){const dx=p.x-e.x,dy=p.y-e.y,along=dx*Math.cos(a)+dy*Math.sin(a),cross=Math.abs(-dx*Math.sin(a)+dy*Math.cos(a));return along>0&&along<len&&cross<width+p.r&&G.sc?.world?.los(e.x,e.y,p.x,p.y)}
 function tele(e,p,w){const f=e.D.lineage,r=e.D.lineageRole,d=DOC[f][r],a=Math.atan2(p.y-e.y,p.x-e.x),champ=r==='champion',dur=champ?.78:r==='specialist'?.68:.52;
  e.state='doc_wind';e.st=dur;e.cx=a;e.__docX=p.x;e.__docY=p.y;e.__docPattern=key(e);e.lunge=.4;
  const col=DOC[f].color;
  if((f==='trap'&&r==='worker')||(f==='bombard'&&r==='champion')||(f==='glide'&&r!=='specialist'))w.tele.push({kind:'circle',owner:null,royalActor:e,x:p.x,y:p.y,r:f==='glide'&&champ?48:f==='bombard'?39:29,t:0,dur,col});
  else if((f==='trap'&&r==='specialist')||(f==='bombard'&&r==='specialist')||(f==='shield'&&r==='specialist'))w.tele.push({kind:'circle',owner:e,x:e.x,y:e.y,r:f==='shield'?62:f==='bombard'?58:48,t:0,dur,col});
  else w.tele.push({kind:'line',owner:e,x:e.x,y:e.y,a,len:f==='needle'?(champ?250:r==='specialist'?215:190):f==='shield'&&champ?175:145,w:champ?32:r==='specialist'?20:12,t:0,dur,col});
  safe(()=>Sfx.play('warn'));return d;
 }
 function projectile(w,x,y,a,spd,dmg,col,o={}){if(w.projs.length>=174)return null;const p=new Projectile(x,y,a,spd,{team:'e',dmg,col,life:o.life||2.1,r:o.r||2.5,poison:!!o.poison,venom:o.venom||0,pierce:o.pierce||0,big:!!o.big});w.projs.push(p);return p}
 function dash(e,a,speed,time,charges=0){e.state='doc_dash';e.st=time;e.cx=a;e.__docSpeed=speed;e.__docHit=false;e.__docCharges=charges;e.__docDashLife=time}
 function hitCircle(e,p,x,y,r,mul,extra){if(Math.hypot((p.x-x)/r,(p.y-y)/(r*.78))<=1&&p.dashT<=0){p.hurt(e.dmg*mul,x,y);if(extra==='tangle')p.tangleT=Math.max(p.tangleT||0,.65);if(extra==='venom')p.venomT=Math.max(p.venomT||0,1.7);return true}return false}
 function fire(e,p,w){const f=e.D.lineage,r=e.D.lineageRole,k=key(e),col=DOC[f].color,a=e.cx||0,champ=r==='champion';stats.attacks++;stats.byPattern[k]=(stats.byPattern[k]||0)+1;
  if(k==='trap_worker'){
   const bx=p.x-Math.cos(a)*23,by=p.y-Math.sin(a)*23;if(w.inside(bx,by,e.r)&&w.los(e.x,e.y,bx,by)){e.x=bx;e.y=by}hitCircle(e,p,e.__docX,e.__docY,29,1.08,'tangle');safe(()=>FX.burst(e.x,e.y,9,['#6d4727',col],65,.38,2));
  }else if(k==='trap_specialist'){
   hitCircle(e,p,e.x,e.y,49,1.18,'tangle');for(let i=0;i<4;i++)projectile(w,e.x,e.y,i*TAU/4,105,e.dmg*.24,col,{life:1.25,venom:.45});safe(()=>FX.ring(e.x,e.y,52,col,.4,3));
  }else if(k==='trap_champion'){dash(e,a,255,.34,1);safe(()=>FX.dir(e.x,e.y,a,12,['#fff1bd',col],150,.4,.22));return;
  }else if(k==='bombard_worker'){
   projectile(w,e.x,e.y,a,118,e.dmg*.78,col,{life:2.7,r:3,poison:true,venom:1.1,big:true});
  }else if(k==='bombard_specialist'){
   for(let i=0;i<8;i++)projectile(w,e.x,e.y,i*TAU/8,118,e.dmg*.38,col,{life:2.1,r:3,poison:true});hitCircle(e,p,e.x,e.y,58,.72,'venom');safe(()=>FX.ring(e.x,e.y,64,col,.42,3));
  }else if(k==='bombard_champion'){
   hitCircle(e,p,e.__docX,e.__docY,40,1.32,'venom');for(const off of [-.14,0,.14])projectile(w,e.x,e.y,a+off,152,e.dmg*.62,col,{life:2.5,r:3.5,poison:true,big:true});safe(()=>{FX.ring(e.__docX,e.__docY,47,col,.52,4);FX.shake=Math.max(FX.shake,3.5)});
  }else if(k==='needle_worker'){
   projectile(w,e.x,e.y,a,285,e.dmg*.9,col,{life:1.1,r:2,poison:true,venom:1.25});
  }else if(k==='needle_specialist'){
   for(let i=-2;i<=2;i++)projectile(w,e.x,e.y,a+i*.115,245,e.dmg*.42,col,{life:1.25,r:2.2,poison:true,venom:.9});
  }else if(k==='needle_champion'){
   if(lineHit(e,p,a,255,10)&&p.dashT<=0){p.hurt(e.dmg*1.62,e.x,e.y);p.venomT=Math.max(p.venomT||0,2.1)}for(const off of [-.055,0,.055])projectile(w,e.x,e.y,a+off,315,e.dmg*.48,col,{life:1.05,r:2.1,poison:true,venom:1.4,pierce:1});safe(()=>FX.dir(e.x,e.y,a,13,['#fff',col],235,.4,.16));
  }else if(k==='glide_worker'){
   hitCircle(e,p,e.__docX,e.__docY,30,1.12);if(w.inside(e.__docX,e.__docY,e.r)){e.x=e.__docX;e.y=e.__docY}safe(()=>FX.ring(e.x,e.y,34,col,.35,2));
  }else if(k==='glide_specialist'){dash(e,a,280,.3,1);safe(()=>FX.dir(e.x,e.y,a,11,['#efffff',col],170,.4,.18));return;
  }else if(k==='glide_champion'){
   hitCircle(e,p,e.__docX,e.__docY,49,1.48);if(w.inside(e.__docX,e.__docY,e.r)){e.x=e.__docX;e.y=e.__docY}for(let i=0;i<6;i++)projectile(w,e.x,e.y,i*TAU/6,135,e.dmg*.3,col,{life:1.35,r:2.4});safe(()=>{FX.ring(e.x,e.y,58,col,.5,4);FX.shake=Math.max(FX.shake,3)});
  }else if(k==='shield_worker'){dash(e,a,205,.28,0);return;
  }else if(k==='shield_specialist'){
   e.state='doc_guard';e.st=1.15;e.__docGuardPulse=.2;for(const q of w.enemies)if(alive(q)&&q.D?.lineage==='shield'&&Math.hypot(q.x-e.x,q.y-e.y)<68)q.__doctrineGuard=Math.max(q.__doctrineGuard||0,.28);hitCircle(e,p,e.x,e.y,62,.8);safe(()=>FX.ring(e.x,e.y,67,col,.45,3));return;
  }else if(k==='shield_champion'){dash(e,a,225,.5,0);safe(()=>FX.dir(e.x,e.y,a,15,['#fff7ce',col],185,.5,.28));return}
  safe(()=>Sfx.play(f==='bombard'||f==='needle'?'spit':'slam'));e.state='doc_recover';e.st=champ?.62:.42;e.cd=champ?3.8:r==='specialist'?3.1:2.45;
  stats.peakProjectiles=Math.max(stats.peakProjectiles,w.projs.length);stats.peakTelegraphs=Math.max(stats.peakTelegraphs,w.tele.length);
 }
 function ai(e,dt,p,w){
  if(e.state==='doc_wind'){e.st-=dt;e.face+=angDiff(e.face,e.cx)*Math.min(1,dt*12);e.lunge=.38+.12*Math.sin(e.st*30);if(e.st<=0)fire(e,p,w);return}
  if(e.state==='doc_dash'){e.st-=dt;e.x+=Math.cos(e.cx)*e.__docSpeed*dt;e.y+=Math.sin(e.cx)*e.__docSpeed*dt;e.face=e.cx;e.walk+=dt*30;
   if(!e.__docHit&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+p.r+7){e.__docHit=true;if(p.dashT<=0){p.hurt(e.dmg*(e.D.lineageRole==='champion'?1.5:1.18),e.x,e.y);if(e.D.lineage==='trap')p.tangleT=Math.max(p.tangleT||0,.52)}}
   if(e.st<=0||e.hitWall){if(e.__docCharges>0){e.__docCharges--;e.cx=Math.atan2(p.y-e.y,p.x-e.x)+(e.D.lineage==='glide'?.45:-.32);e.st=e.__docDashLife;e.__docHit=false;safe(()=>FX.ring(e.x,e.y,22,DOC[e.D.lineage].color,.24,2))}else{e.state='doc_recover';e.st=.55;e.cd=e.D.lineageRole==='champion'?3.9:3.0}}return}
  if(e.state==='doc_guard'){e.st-=dt;e.__docGuardPulse-=dt;if(e.__docGuardPulse<=0){e.__docGuardPulse=.24;safe(()=>FX.ring(e.x,e.y,63,DOC.shield.color,.13,1))}if(e.st<=0){e.state='doc_recover';e.st=.4;e.cd=3.5}return}
  if(e.state==='doc_recover'){e.st-=dt;if(e.st<=0)e.state='chase';return}
  e.cd=(e.cd??(1.2+Math.random()*1.3))-dt;const d=Math.hypot(p.x-e.x,p.y-e.y),f=e.D.lineage,r=e.D.lineageRole,range=f==='needle'?230:f==='bombard'?195:f==='glide'?180:150;
  if(e.cd<=0&&d<range&&w.tele.length<52){tele(e,p,w);return}
  const speed=e.spd*(e.__doctrineSpeed||1);
  if(f==='needle'||f==='bombard'){if(d>145)e.steer(dt,p.x,p.y,speed);else if(d<82)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),speed*.9);else{const side=((e.a0||0)>Math.PI?1:-1),a=Math.atan2(p.y-e.y,p.x-e.x)+side*Math.PI/2;e.steer(dt,e.x+Math.cos(a)*35,e.y+Math.sin(a)*35,speed*.45)}}
  else if(f==='glide'&&d<135){const a=Math.atan2(p.y-e.y,p.x-e.x)+(r==='champion'?.65:1.1);e.steer(dt,p.x+Math.cos(a)*78,p.y+Math.sin(a)*58,e.spd*(e.__doctrineSpeed||1))}
  else if(d>48)e.steer(dt,p.x,p.y,e.spd*(e.__doctrineSpeed||1));else e.melee(dt,p,e.r+p.r+3,e.spd*.75*(e.__doctrineSpeed||1));
 }
 for(const f of Object.keys(DOC))for(const r of Object.keys(ROLES))Enemy.prototype[`ai_x_${f}_${r}`]=function(dt,p,w){ai(this,dt,p,w)};
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,k,o){if(this.D?.lineage&&this.__doctrineGuard)d*=1-cap(this.__doctrineGuard,0,.32);return hurt0.call(this,d,a,k,o||{})};
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=enter0.apply(this,arguments);if(this.training||!['combat','elite'].includes(n?.type))return out;const lead=this.world.enemies.find(e=>e.D?.lineageRole==='champion'&&e.D?.lineage),spec=this.world.enemies.find(e=>e.D?.lineageRole==='specialist'&&e.D?.lineage);
  const add=(leader,role,off)=>{if(!leader||this.world.enemies.length>=Math.min(this.cap||55,70))return;const a=((n.seed||n.id||1)+off*97)%628/100,x=leader.x+Math.cos(a)*(25+off*7),y=leader.y+Math.sin(a)*(19+off*5);if(this.world.inside(x,y,9)){const q=this.spawnEnemy(`x_${leader.D.lineage}_${role}`,x,y);if(q){q.__azLineage=true;q.__doctrineEscort=true;stats.escorts++}}};
  if(lead){add(lead,'specialist',1);add(lead,'worker',2)}else if(spec)add(spec,'worker',1);return out};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);if(!this.world||this.done||this.training)return out;this.__doctrineT=(this.__doctrineT||0)-dt;if(this.__doctrineT>0)return out;this.__doctrineT=.32;const es=this.world.enemies.filter(e=>alive(e)&&e.D?.lineage);
  for(const e of es){e.__doctrineGuard=0;e.__doctrineSpeed=1;e.__doctrineFocus=0;e.__doctrinePressure=0}
  for(const s of es.filter(e=>e.D.lineageRole==='specialist')){let linked=0;for(const q of es){if(q===s||q.D.lineage!==s.D.lineage||Math.hypot(q.x-s.x,q.y-s.y)>76)continue;linked++;if(s.D.lineage==='shield')q.__doctrineGuard=Math.max(q.__doctrineGuard||0,.2);if(s.D.lineage==='glide')q.__doctrineSpeed=1.15;if(s.D.lineage==='trap')q.cd=Math.max(.12,(q.cd||1)-.08);if(s.D.lineage==='needle'){q.__doctrineFocus=.35;q.cd=Math.max(.12,(q.cd||1)-.06)}if(s.D.lineage==='bombard'){q.__doctrinePressure=.35;q.cd=Math.max(.12,(q.cd||1)-.05)}}
   if(linked){s.__doctrineLinked=linked;stats.formations++}}
  return out};
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const out=draw0.apply(this,arguments);if(!this.D?.lineage||this.dead||this.spawnT>0)return out;const f=this.D.lineage,r=this.D.lineageRole,d=DOC[f][r],col=DOC[f].color,x=Math.round(this.x),y=Math.round(this.y-this.r-21);
  c.save();c.font=(r==='champion'?'12px ':'10px ')+FONT;c.textAlign='center';c.fillStyle=col;c.globalAlpha=.88;c.fillText(ROLES[r].mark,x,y);if(this.__doctrineGuard){c.globalAlpha=.22;c.strokeStyle=DOC.shield.color;c.beginPath();c.ellipse(this.x,this.y,this.r+10,this.r+7,0,0,TAU);c.stroke()}if(this.state==='doc_wind'){c.globalAlpha=.78;c.fillStyle='#fff4ce';c.fillRect(x-9,y+3,Math.max(1,Math.round(18*(1-cap(this.st/(r==='champion'?.78:r==='specialist'?.68:.52),0,1)))),2)}c.restore();stats.draws++;return out};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok)return false;let found=0;for(const e of s.world.enemies)if(e.D?.lineage){found++;if(/^doc_/.test(e.state)){e.state='chase';e.st=0;e.cd=Math.max(1.1,e.cd||0)}e.__doctrineGuard=0;e.__docCharges=0}if(found)stats.restores++;return true};
 window.__AZ_DOCTRINES130={version:'13.0',ROLES,DOC,stats,ai,tele,fire};
})();
