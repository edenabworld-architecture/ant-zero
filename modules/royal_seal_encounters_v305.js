'use strict';
/* ANT//ZERO 30.5 — F10 ROYAL SEALS: breakable arena objectives for all 73
 * selected, playable royal encounters. No extra passive damage without a native
 * visible danger cue. This supplements (does not replace) native Queen BREAK,
 * queen phase gates, existing 73 tactic AI, loot, or original ant artwork.
 * The twelve ecology families are gameplay fiction inspired by the dossier.
 */
(()=>{
 if(window.__AZ_ROYAL_SEALS305)return;
 const P=window.__AZ_ROYAL_PROFILES302,T=window.__AZ_ROYAL_TACTICS302,E=window.__AZ_ROYAL_ECOLOGY304;
 if(!P||!T||!E||P.all.length!==73)throw Error('F10/305 requires 73 royal tactics and ecology');
 const clamp=(n,a,b)=>Number.isFinite(+n)?Math.min(b,Math.max(a,+n)):a;
 const RULES=Object.freeze({
  jaw:{title:'턱날 제단',effect:'선형 턱날 예고',color:'#e9b77e',mechanic:'line',period:7.6},
  fungus:{title:'포자 양분낭',effect:'소량 회복 · 포자 경고',color:'#9cd8b0',mechanic:'heal_spore',period:8.0},
  parasite:{title:'기생 표식석',effect:'페로몬 포박 예고',color:'#d2a8e8',mechanic:'snare',period:8.2},
  brood:{title:'산란 보육핵',effect:'호위병 소환',color:'#efcd9d',mechanic:'escort',period:9.5},
  tide:{title:'조수 수문핵',effect:'수위 교차선 예고',color:'#86d7ee',mechanic:'tide',period:9.0},
  shell:{title:'갑각 방벽핵',effect:'왕실 피해 경감',color:'#b8c7e5',mechanic:'shield',period:9.0},
  legion:{title:'군단 지휘핵',effect:'군단 호위 분대',color:'#ee9e86',mechanic:'squad',period:10.2},
  nomad:{title:'유목 길잡이',effect:'사냥길 돌격 예고',color:'#d9c38c',mechanic:'charge',period:7.9},
  mimic:{title:'교란 반사핵',effect:'이중 위험 지대',color:'#d9b7f5',mechanic:'mirror',period:8.4},
  honey:{title:'영양 저장핵',effect:'소량 체력 회복',color:'#edd38b',mechanic:'reservoir',period:6.6},
  shadow:{title:'잠복 암영핵',effect:'추적 암습 예고',color:'#b9a8e9',mechanic:'ambush',period:8.0},
  dynasty:{title:'계승 왕권석',effect:'교차 왕실 경고',color:'#eab9a7',mechanic:'dynasty',period:9.3}
 });
 const ROLES=Object.freeze({assault:'압박',bulwark:'수비',toxin:'독성',dash:'돌파',scout:'추적',sustain:'회복'});
 const contracts=P.all.map((p,i)=>{
  const eco=E.byId.get(p.id),rule=RULES[eco?.mode];
  if(!eco||!rule)throw Error('F10/305 missing ecology for '+p.id);
  const slot=parseInt(String(p.slot||'').slice(-3),10)||i+1;
  const seed=(Math.imul(slot,2654435761)^p.seed)>>>0;
  return Object.freeze({id:p.id,slot:p.slot,source:p.source,mode:eco.mode,role:p.role,
   title:rule.title,behavior:rule.mechanic,description:rule.effect,roleLabel:ROLES[p.role]||'전술',
   period:+clamp(rule.period+((seed>>>8)%9-4)*.19,5.8,12).toFixed(2),
   maxHP:Math.round(64+((seed>>>12)%29)+((p.strength-1)*55)),
   locations:1+Number(!!(seed&1)),phaseUnlocks:Object.freeze([1,1,2]),
   signature:`${p.id}|${p.slot}|${eco.mode}|${p.role}|${seed}`,
   color:rule.color});
 });
 const byId=new Map(contracts.map(x=>[x.id,x]));
 if(byId.size!==73||new Set(contracts.map(x=>x.signature)).size!==73||Object.keys(RULES).length!==12)
  throw Error('F10/305 73 distinct gameplay contracts invariant');
 const stats={arenas:0,spawned:0,broken:0,blockedHits:0,recoveryHits:0,
  pulses:0,lines:0,circles:0,heals:0,escorts:0,deferrals:0,invalidated:0,
  saves:0,restores:0,phaseChanges:0,peakSeals:0};
 const live=(sc,b)=>!!(sc&&G.sc===sc&&sc.world&&sc.player?.hp>0&&!sc.training&&!sc.done&&!sc.cleared&&
  sc.bossRef===b&&b&&!b.dead&&b.hp>0&&!UI.active&&T.activeBoss(sc,b));
 function valid(sc,e,z){return live(sc,e)&&e.__azSeals305===z&&z.world===sc.world&&z.room===sc.node?.id&&
  z.phase===T.currentPhase(T.activeBoss(sc,e),e);}
 class RoyalSeal extends Enemy{
  constructor(sc,e,z,index,x,y,hp){super('worker',x,y,1);this.type='royal_seal_305';this.D=ENEMY.worker;
   this.x=x;this.y=y;this.r=11;this.maxhp=hp;this.hp=hp;this.dmg=0;this.spawnT=0;
   this.index=index;this.phase=z.phase;this.__azRoyalSeal305=true;this.source=sc;this.owner=e;this.encounter=z;
   this.dead=false;this.flash=0;this.shine=0;}
  update(dt){this.flash=Math.max(0,this.flash-dt);this.shine+=clamp(dt,0,.1);
   if(!valid(this.source,this.owner,this.encounter))this.dead=true;}
  hurt(d,ang,kb,o={}){if(this.dead||!valid(this.source,this.owner,this.encounter)||this.hp<=0)return false;
   const damage=clamp(Math.round(d||0),1,250);this.hp-=damage;this.flash=.16;
   if(this.hp<=0){this.hp=0;this.dead=true;const sc=this.source,z=this.encounter,e=this.owner;
    z.broken++;z.recovery=Math.max(z.recovery,1.8);z.cue='약점 파괴 · 반격 기회';
    window.__AZ_ROYAL_FLOW316?.onSealBreak?.(sc,e,z.recovery);
    stats.broken++;const w=sc.world;w.tele=w.tele.filter(t=>!(t.royal305&&t.seal305===this));
    if(e.__azRoyal302)e.__azRoyal302.cd=Math.max(2.1,e.__azRoyal302.cd||0);
    if(e.__azEco304)e.__azEco304.cooldown=Math.max(2.4,e.__azEco304.cooldown||0);
    try{FX.ring(this.x,this.y,25,'#a8ffed',.42,2);FX.burst(this.x,this.y,12,['#e5fff4','#79cfcb','#e6c78a'],70,.40,2);
     Sfx.play('crit');HUD.say('왕실 전장핵 파괴','#b7ffee',`적 전장 능력 약화 · ${z.recovery.toFixed(1)}초 반격`)}catch(_){ }
   }else try{FX.p(this.x,this.y-5,0,-18,.22,'#b7ffee',1)}catch(_){ }
   return true;}
  die(){if(!this.dead)this.hurt(this.hp,0,0,{src:'seal'});}
  draw(c){if(this.dead)return;
   const x=Math.round(this.x),y=Math.round(this.y),col=this.encounter.contract.color;
   const hurt=this.flash>0,pulse=.5+.5*Math.sin(this.shine*5.2+this.index*2.1),hi=hurt?'#ffc39b':col;
   c.save();c.imageSmoothingEnabled=false;
   // Royal pheromone gland: rooted living lobes, pores and antenna-like
   // tendrils. It is intentionally not a machine, tower or rectangular card.
   c.globalAlpha=.28;c.fillStyle='#050d0c';
   c.beginPath();c.ellipse(x,y+8,15,5,0,0,TAU);c.fill();c.globalAlpha=1;
   c.strokeStyle='#263c31';c.lineWidth=2;
   c.beginPath();c.moveTo(x-3,y+8);c.lineTo(x-12,y+14);c.lineTo(x-17,y+13);c.moveTo(x+3,y+8);c.lineTo(x+12,y+14);c.lineTo(x+17,y+12);c.stroke();
   c.fillStyle='#172a24';c.beginPath();c.ellipse(x,y+2,8,11,0,0,TAU);c.fill();
   c.fillStyle='#263d32';c.beginPath();c.ellipse(x-6,y-4,6,7,-.32,0,TAU);c.fill();c.beginPath();c.ellipse(x+6,y-4,6,7,.32,0,TAU);c.fill();
   c.fillStyle=hi;c.globalAlpha=.64+.24*pulse;
   c.beginPath();c.ellipse(x-5,y-5,3,4,-.3,0,TAU);c.fill();c.beginPath();c.ellipse(x+5,y-5,3,4,.3,0,TAU);c.fill();
   c.globalAlpha=.75;c.fillStyle=hurt?'#f29a72':'#9cf1d9';
   c.fillRect(x-1,y-1,2,5);c.fillRect(x-7,y-6,2,2);c.fillRect(x+5,y-6,2,2);
   c.globalAlpha=.55+.25*pulse;c.strokeStyle=hi;c.lineWidth=1;
   c.beginPath();c.moveTo(x-5,y-9);c.quadraticCurveTo(x-13,y-15,x-15,y-11);c.moveTo(x+5,y-9);c.quadraticCurveTo(x+13,y-15,x+15,y-11);c.stroke();
   c.globalAlpha=1;c.fillStyle='#081a16';c.fillRect(x-14,y-18,28,3);c.fillStyle='#9cf1d9';c.fillRect(x-13,y-17,Math.round(26*clamp(this.hp/this.maxhp,0,1)),1);
   c.restore();}
 }
 function place(sc,e,i,phase,occupied=[]){
  const w=sc.world,angle=(-.48+i*2.25)+(phase-1)*.43,rr=67+(phase-1)*10;
  const candidates=[{x:e.x+Math.cos(angle)*rr,y:e.y+Math.sin(angle)*rr*.65},
   {x:320+Math.cos(angle+1.1)*115,y:180+Math.sin(angle+1.1)*74},
   {x:320+(i?110:-110),y:192},{x:320+(i?85:-85),y:235},{x:320,y:180}];
  // Arena generation contains scattered rock pillars; never spawn a seemingly
  // destructible target inside a rock or behind a wall from the player.
  for(const radius of [48,69,89,112,136])for(let a=0;a<16;a++){
   const theta=angle+a*Math.PI/8;
   candidates.push({x:e.x+Math.cos(theta)*radius,y:e.y+Math.sin(theta)*radius*.78});
  }
  for(const pos of candidates){const x=Math.round(clamp(pos.x,38,602)),y=Math.round(clamp(pos.y,42,315));
   if(!w.inside(x,y,20)||w.obstacles?.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+19)||
    occupied.some(o=>Math.hypot(x-o.x,y-o.y)<36))continue;
   if(Math.hypot(x-sc.player.x,y-sc.player.y)<33||!w.los(sc.player.x,sc.player.y,x,y))continue;
   // One free strike position must exist, not merely a decorative placement.
   let reachable=false;for(let a=0;a<12;a++){const th=a*Math.PI/6,px=x+Math.cos(th)*23,py=y+Math.sin(th)*23;
    if(w.inside(px,py,9)&&!w.obstacles?.some(o=>Math.hypot(px-o.x,py-o.y)<o.r+9)&&w.los(px,py,x,y)){reachable=true;break;}}
   if(reachable)return{x,y};
  }
  return null;
 }
 function setup(sc,e,p,snapshot=null){
  const contract=byId.get(p.id);if(!contract)return null;
  const phase=T.currentPhase(p,e);let z=e.__azSeals305;
  if(z&&z.id===p.id&&z.world===sc.world&&z.room===sc.node?.id&&z.phase===phase)return z;
  if(z?.seals)for(const seal of z.seals)seal.dead=true;
  z={id:p.id,contract,world:sc.world,room:sc.node?.id,phase,seals:[],age:0,recovery:0,
   pulseClock:0,pulses:0,broken:0,cue:'',cooldown:1.2};e.__azSeals305=z;
  const old=snapshot||sc.__azSealRestore305;
  const restored=!!(old&&old.id===p.id&&old.room===z.room&&old.phase===phase&&Array.isArray(old.items));
  const count=phase===3?2:1;const maxHP=Math.max(42,Math.round(contract.maxHP*(1+(phase-1)*.13)));
  for(let i=0;i<count;i++){
   const prev=restored?old.items.find(x=>x.index===i):null;if(prev?.dead)continue;
   const loc=place(sc,e,i,phase,z.seals);if(!loc)continue;
   const hp=prev?clamp(prev.hp,1,maxHP):maxHP;
   const seal=new RoyalSeal(sc,e,z,i,loc.x,loc.y,maxHP);seal.hp=hp;
   // A stable physical target: player biting, projectiles and companions already
   // use the authoritative world.enemies hit pipeline, no fake selection button.
   sc.world.enemies.push(seal);z.seals.push(seal);stats.spawned++;
  }
  if(restored){z.broken=clamp(old.broken,0,9);z.pulses=clamp(old.pulses,0,9999);
   z.pulseClock=clamp(old.pulseClock,0,16);z.recovery=clamp(old.recovery,0,3);stats.restores++;
   sc.__azSealRestore305=null;}
  stats.arenas++;stats.peakSeals=Math.max(stats.peakSeals,z.seals.length);
  if(!restored){try{HUD.say('왕실 약점 · '+contract.title,contract.color,
    '발광 전장핵을 공격해 특수 전술을 차단하세요')}catch(_){}}
  return z;
 }
 function enqueue(sc,e,z,seal,shape){
  const w=sc.world,pl=sc.player,room=sc.node,world=w,phase=z.phase;
  if(!w.tele||w.tele.length>5||w.projs?.length>60||w.enemies.length>27){stats.deferrals++;return false;}
  const still=()=>valid(sc,e,z)&&sc.node===room&&sc.world===world&&!seal.dead&&seal.hp>0&&z.phase===phase;
  const dur=clamp(shape.dur||1.12,.95,1.7),t={kind:shape.kind,owner:e,royal305:true,seal305:seal,
   x:shape.x,y:shape.y,t:0,dur,col:z.contract.color};
  if(shape.kind==='circle'){t.r=clamp(shape.r||25,14,58);stats.circles++;}
  else {t.a=shape.a;t.len=clamp(shape.len||180,70,420);t.w=clamp(shape.width||16,12,35);stats.lines++;}
  t.fn=()=>{if(!still()){stats.invalidated++;return;}
   const dash=pl.dashT>0;if(dash)return;
   let hit=false;
   if(t.kind==='circle')hit=Math.hypot(pl.x-t.x,(pl.y-t.y)*1.20)<t.r+(pl.r||0);
   else {const dx=pl.x-t.x,dy=pl.y-t.y,u=dx*Math.cos(t.a)+dy*Math.sin(t.a),v=-dx*Math.sin(t.a)+dy*Math.cos(t.a);
    hit=u>-(pl.r||0)&&u<t.len+(pl.r||0)&&Math.abs(v)<=t.w/2+(pl.r||0);}
   if(hit){const dealt=pl.hurt(clamp(3+phase*2+e.dmg*.06,3,11),seal.x,seal.y);
    if(dealt&&(z.contract.mode==='parasite'||z.contract.mode==='shadow'))pl.tangleT=Math.max(pl.tangleT||0,.48+phase*.13);
    if(dealt&&z.contract.mode==='fungus')pl.venomT=Math.max(pl.venomT||0,1.4);}
   try{FX.ring(seal.x,seal.y,17,z.contract.color,.3,1)}catch(_){ }
  };
  w.tele.push(t);return true;
 }
 function pulse(sc,e,z){
  const alive=z.seals.filter(x=>!x.dead&&x.hp>0);if(!alive.length)return false;
  const c=z.contract,w=sc.world,pl=sc.player,seal=alive[z.pulses%alive.length],phase=z.phase;
  if(e.invul>0||e.breakT>0||e.spawnT>0||UI.active)return false;
  if(w.tele.length>=5||w.enemies.length>25||w.projs.length>62){stats.deferrals++;return false;}
  if(window.__AZ_ROYAL_FLOW316&&!window.__AZ_ROYAL_FLOW316.reserve(sc,e,'seal',1.28)){stats.deferrals++;return false;}
  const ax=clamp(pl.x+(pl.vx||0)*.10,47,593),ay=clamp(pl.y+(pl.vy||0)*.10,50,309);
  const a=Math.atan2(ay-seal.y,ax-seal.x);let done=false;
  const circle=(x,y,r)=>enqueue(sc,e,z,seal,{kind:'circle',x:clamp(x,45,595),y:clamp(y,50,310),r});
  const line=(x,y,angle,len)=>enqueue(sc,e,z,seal,{kind:'line',x,y,a:angle,len,width:15+phase*2});
  const escort=(n)=>{
   const kind=ENEMY[c.mode==='brood'?pFamily(e,sc)+'_worker':pFamily(e,sc)+'_soldier']?
    (pFamily(e,sc)+(c.mode==='brood'?'_worker':'_soldier')):'soldier';
   for(let i=0;i<n&&w.enemies.length<21;i++){
    const x=seal.x+(i?19:-19),y=seal.y+23;
    if(w.inside(x,y,9)){sc.spawnEnemy(kind,x,y);stats.escorts++;done=true;}
   }
  };
  switch(c.mode){
   case 'jaw':done=line(seal.x,seal.y,a,205+phase*22);break;
   case 'fungus':e.hp=Math.min(e.maxhp,e.hp+Math.ceil(e.maxhp*.002));stats.heals++;done=circle(ax,ay,22+phase*3);break;
   case 'parasite':done=circle(ax,ay,22+phase*5);break;
   case 'brood':escort(1);break;
   case 'tide':done=line(56,ay,0,525);break;
   case 'shell':done=circle(seal.x,seal.y,28+phase*6);break;
   case 'legion':escort(2);break;
   case 'nomad':done=line(seal.x,seal.y,a,195+phase*28);break;
   case 'mimic':done=circle(ax-25,ay,23);if(w.tele.length<5)circle(ax+25,ay,22);break;
   case 'honey':e.hp=Math.min(e.maxhp,e.hp+Math.ceil(e.maxhp*.004));stats.heals++;done=true;break;
   case 'shadow':done=circle(ax+(pl.vx||0)*.07,ay+(pl.vy||0)*.07,24+phase*3);break;
   case 'dynasty':done=line(seal.x,seal.y,a+Math.PI/4,220);if(w.tele.length<5)line(seal.x,seal.y,a-Math.PI/4,210);break;
  }
  if(done){stats.pulses++;z.pulses++;z.cue=RULES[c.mode].effect;try{Sfx.play('warn')}catch(_){ }}
  return done;
 }
 function pFamily(e,sc){const p=T.activeBoss(sc,e);return p?.family||'worker';}
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,ang,kb,o){
  const sc=G.sc,e=sc?.bossRef;
  if(e===this&&e.__azSeals305&&valid(sc,e,e.__azSeals305)){
   const z=e.__azSeals305;
   if(z.contract.mode==='shell'&&z.seals.some(s=>!s.dead)){
    d*=.90;stats.blockedHits++;
   }else if(z.recovery>0){d*=1.12;stats.recoveryHits++;}
  }
  return hurt0.call(this,d,ang,kb,o);
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const prev=this.clock||0,out=update0.apply(this,arguments),e=this.bossRef,p=T.activeBoss(this,e);
  if(!p||!live(this,e)){if(e?.__azSeals305)for(const s of e.__azSeals305.seals)s.dead=true;return out;}
  const delta=clamp((this.clock||0)-prev,0,.12);if(delta<=0)return out;
  let z=setup(this,e,p);if(!z)return out;
  z.age+=delta;z.recovery=Math.max(0,z.recovery-delta);
  if(!z.seals.some(x=>!x.dead))return out;
  z.pulseClock+=delta;
  if(z.pulseClock>=z.contract.period){z.pulseClock=0;if(!pulse(this,e,z))z.pulseClock=z.contract.period-.55;}
  return out;
 };
 const capture0=RunState.capture;
 RunState.capture=function(sc){const out=capture0.apply(this,arguments),z=sc.bossRef?.__azSeals305;
  if(out&&z&&byId.has(z.id)){
   // RunState.capture serializes all world.enemies. RoyalSeal has no ENEMY[]
   // registration (it is recreated from the separate audited snapshot).
   // Omit it from native entity snapshots AND remap projectile piercing hit
   // indices, otherwise a saved bullet could hit the wrong restored enemy.
   const oldIndex=new Map(),remaining=[];
   for(let i=0;i<out.enemies.length;i++){
    if(out.enemies[i].type==='royal_seal_305')continue;
    oldIndex.set(i,remaining.length);remaining.push(out.enemies[i]);
   }
   out.enemies=remaining;
   for(const proj of out.projs||[])if(Array.isArray(proj.hits))
    proj.hits=proj.hits.filter(i=>oldIndex.has(i)).map(i=>oldIndex.get(i));
   out.globals=out.globals||{};
   out.globals.royalSeals305={id:z.id,room:z.room,phase:z.phase,
    pulseClock:clamp(z.pulseClock,0,16),recovery:clamp(z.recovery,0,3),pulses:z.pulses,broken:z.broken,
    items:z.seals.map(s=>({index:s.index,hp:clamp(s.hp,0,s.maxhp),dead:!!s.dead}))};stats.saves++;
  }
  return out;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);
  if(out){const r=snap?.globals?.royalSeals305;
   sc.__azSealRestore305=r&&byId.has(r.id)&&r.room===sc.node?.id?r:null;
   const e=sc.bossRef,p=T.activeBoss(sc,e);
   if(e&&p){if(e.__azSeals305)for(const s of e.__azSeals305.seals)s.dead=true;
    delete e.__azSeals305;setup(sc,e,p);}
  }return out;
 };
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(ctx){const out=draw0?.apply(this,arguments),e=this.bossRef,z=e?.__azSeals305;
  if(!ctx||!z||!live(this,e))return out;
  const current=z.seals.filter(s=>!s.dead).length;if(!current)return out;
  const c=z.contract;
  ctx.save();ctx.fillStyle='rgba(7,15,21,.88)';ctx.fillRect(332,171,289,27);
  ctx.strokeStyle=c.color;ctx.lineWidth=1;ctx.strokeRect(332.5,171.5,288,26);
  ctx.textAlign='left';ctx.font='10px sans-serif';ctx.fillStyle=c.color;
  ctx.fillText(`왕실 전장핵 ${current}개 · ${c.title}`,339,183);
  ctx.fillStyle='#e4f3e9';ctx.fillText(`${c.roleLabel} · ${c.description} · 파괴 가능`,339,193);
  ctx.restore();return out;
 };
 window.__AZ_ROYAL_SEALS305=Object.freeze({version:'30.5',RULES,contracts,byId,stats,
  live,setup,pulse,inspect:()=>({total:contracts.length,modes:Object.keys(RULES).length,
   unique:new Set(contracts.map(x=>x.signature)).size,...stats})});
})();
