'use strict';
/* ANT//ZERO v30.4 — F10 Royal Ecology Director.
 * Each of the 73 active royals receives an ecology-derived arena doctrine,
 * observable player-response policy and three-phase area denial. This is
 * original GAMEPLAY interpretation of the species dossier, not a claim that
 * living ants exhibit literal supernatural attacks.
 * Safety: existing boss AI, hits, saves, art and earned rewards remain in
 * their authoritative modules. Every new damaging area is visibly warned.
 */
(()=>{
 if(window.__AZ_ROYAL_ECOLOGY304)return;
 const P=window.__AZ_ROYAL_PROFILES302,T=window.__AZ_ROYAL_TACTICS302;
 const catalog=window.__AZ_QUEEN_CATALOG283;
 if(!P||!T||!Array.isArray(catalog)||P.all.length!==73)throw Error('F10 ecology requires 73 active profiles and source catalog');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const MODES=Object.freeze({
  jaw:{name:'덫턱 사냥터',label:'턱날 회랑',color:'#e6b37b',kind:'cross',counter:'double_pincer',attack:'crosscut',policy:'intercept'},
  fungus:{name:'균류 포자정원',label:'포자 경고',color:'#96d5b2',kind:'spore',counter:'spore_rain',attack:'venom_bloom',policy:'area'},
  parasite:{name:'기생 신호전',label:'페로몬 올가미',color:'#d2a8e8',kind:'snare',counter:'pheromone_net',attack:'predator_mark',policy:'pursuit'},
  brood:{name:'왕실 보육방어',label:'산란 호위',color:'#f1c48c',kind:'rally',counter:'royal_brood',attack:'encircle',policy:'guard'},
  tide:{name:'조수 범람전',label:'수위 전진',color:'#86d7ee',kind:'tide',counter:'tide_front',attack:'fault_lines',policy:'area'},
  shell:{name:'장갑 요새전',label:'갑각 충격파',color:'#c0c8ea',kind:'bastion',counter:'bulwark_pulse',attack:'double_pincer',policy:'hold'},
  legion:{name:'군단 사냥전',label:'군단의 두 갈래',color:'#efa98d',kind:'cross',counter:'battle_cry',attack:'encircle',policy:'pursuit'},
  nomad:{name:'유목 돌격전',label:'이동 습격',color:'#d4c58e',kind:'charge',counter:'burrow_dash',attack:'arrow_fan',policy:'intercept'},
  mimic:{name:'유전자 교란전',label:'거울 교차',color:'#ddc1f8',kind:'mirror',counter:'shadow_hunt',attack:'royal_spiral',policy:'flank'},
  honey:{name:'영양 저장전',label:'저장고 수비',color:'#ebd28c',kind:'bastion',counter:'blood_drain',attack:'bulwark_pulse',policy:'hold'},
  shadow:{name:'암습 잠복전',label:'그림자 덫',color:'#b6a6e8',kind:'ambush',counter:'shadow_hunt',attack:'mine_walk',policy:'flank'},
  dynasty:{name:'왕통 결투전',label:'계승의 칼날',color:'#e7b9ab',kind:'cross',counter:'crescent',attack:'royal_spiral',policy:'intercept'}
 });
 function modeOf(p){
  const entry=catalog.find(x=>x.id===p.slot)||{name:p.name,source:p.source};
  const name=entry.name||p.name,src=entry.source||'',all=name+' '+src;
  // Semantic, dossier-first rules; not a modulo-based class assignment.
  if(/덫턱|낫턱|드라큘라|턱|Odontomachus|Anochetus|Mystrium|Haidomyrmex/i.test(all))return'jaw';
  if(/균류|버섯|포자|Atta |Acromyrmex|Mycocepurus|Euprenolepis|Pseudoatta/i.test(all))return'fungus';
  if(/기생|절도|숙주|위장|Parasit|inquilin|Solenopsis daguerrei|Polyergus/i.test(all))return'parasite';
  if(/보육|산란|알표식|양육|목축|Acropyga/i.test(all))return'brood';
  if(/조수|수문|범람|수영|sokolova|Cataulacus/i.test(all))return'tide';
  if(/방패|갑각|거신|거대복부|고치|Cephalotes|Titanomyrma/i.test(all))return'shell';
  if(/행렬|군단|군체|군단전|Eciton|Dorylus|Leptogenys/i.test(all))return'legion';
  if(/유목|광분산|사막|유랑|Cataglyphis|Onychomyrmex/i.test(all))return'nomad';
  if(/키메라|혈통|복제|이종|결합|교차|Wasmannia|Paratrechina/i.test(all))return'mimic';
  if(/저장|식량|영양|Myrmecocystus/i.test(all))return'honey';
  if(/암살|잠복|목조르기|심층|사체|Leptanilla|Temnothorax ravouxi/i.test(all))return'shadow';
  return'dynasty';
 }
 const doctrines=P.all.map((p,i)=>{
  const key=modeOf(p),mode=MODES[key],entry=catalog.find(x=>x.id===p.slot)||{};
  const n=Number((p.slot||'').slice(-3))||i+1;
  const range=+(90+(n*29%96)).toFixed(0),period=+(8+(n*17%41)/10).toFixed(1);
  const turn=(n*13%7)-3;
  const secondary=[mode.counter,mode.attack,'predator_mark','arrow_fan','fault_lines','pheromone_net','double_pincer','burrow_dash'];
  const alt=[...new Set(secondary.filter(x=>P.SKILLS.includes(x)))];
  const tact=Object.freeze({id:p.id,slot:p.slot,name:p.name,source:entry.source||p.source,
   mode:key,arenaName:mode.name,arenaLabel:mode.label,arenaColor:mode.color,policy:mode.policy,
   range,period,turn,secondary:alt.slice(0,5),ref:p.signature,behavior:p.behavior,
   footprint:`${key}/${p.slot}/${range}/${period}/${turn}/${p.signature}`});
  return tact;
 });
 const byId=new Map(doctrines.map(x=>[x.id,x]));
 if(byId.size!==73||new Set(doctrines.map(x=>x.footprint)).size!==73)throw Error('F10 73 ecology doctrines not unique');
 const counters={attached:0,ticks:0,arenaAttacks:0,arenaHits:0,arenaCancels:0,arenaDeferrals:0,
  adaptiveCasts:0,dashResponses:0,stationaryResponses:0,closeResponses:0,farResponses:0,
  phaseResets:0,movementSteps:0,summons:0,restores:0,snapshots:0,peakTele:0};
 const live=(sc,e)=>!!(sc&&e&&sc===G.sc&&!sc.training&&!sc.done&&!sc.cleared&&
   (sc.node?.type==='boss'||sc.node?.type==='midboss')&&sc.world&&sc.bossRef===e&&e.hp>0&&!e.dead&&
   sc.player?.hp>0&&!UI.active&&T.activeBoss(sc,e));
 function attach(sc,e,p){
  const doctrine=byId.get(p.id);if(!doctrine)return null;
  let z=e.__azEco304;
  if(z&&z.id===p.id&&z.world===sc.world&&z.room===sc.node?.id)return z;
  z={id:p.id,world:sc.world,room:sc.node?.id,phase:Math.max(1,Math.min(3,T.currentPhase(p,e))),
   age:0,cooldown:4.8+(p.order%5)*.2,observe:0,moveCd:.8,casts:0,hazardCasts:0,
   lastX:sc.player.x,lastY:sc.player.y,lastDash:!!(sc.player.dashT>0),
   moving:0,stationary:0,dashes:0,near:0,far:0,aggression:0,adapt:0,lock:0,serial:0,
   activeSkill:'',baseline:0};
  const persisted=sc.__azEcoRestore304;
  if(persisted?.id===p.id&&persisted.room===z.room){
   z.cooldown=clamp(+persisted.cooldown,1.4,15);z.age=clamp(+persisted.age,0,600);
   z.casts=clamp(Math.floor(+persisted.casts),0,99999);z.hazardCasts=clamp(Math.floor(+persisted.hazardCasts),0,99999);
   z.dashes=clamp(+persisted.dashes,0,99);z.moving=clamp(+persisted.moving,0,60);
   z.stationary=clamp(+persisted.stationary,0,60);counters.restores++;sc.__azEcoRestore304=null;
  }
  e.__azEco304=z;counters.attached++;return z;
 }
 function sample(sc,e,p,z,dt){
  const pl=sc.player,dx=pl.x-z.lastX,dy=pl.y-z.lastY,travel=Math.hypot(dx,dy);
  const speed=travel/Math.max(.016,dt);
  z.moving=clamp(z.moving+dt*(speed>16?1.25:-1),0,30);
  z.stationary=clamp(z.stationary+dt*(speed<12?1.3:-1.4),0,30);
  if(pl.dashT>0&&!z.lastDash)z.dashes=Math.min(99,z.dashes+1);
  z.lastDash=!!(pl.dashT>0);
  const dist=Math.hypot(pl.x-e.x,pl.y-e.y);
  z.near=clamp(z.near+dt*(dist<90?1:-.7),0,12);
  z.far=clamp(z.far+dt*(dist>225?1:-1.1),0,12);
  z.aggression=clamp(z.aggression+dt*((e.breakT>0||e.stun>0)?2:-.25),0,15);
  z.dashes=Math.max(0,z.dashes-dt*.012);
  z.lastX=pl.x;z.lastY=pl.y;
 }
 // Existing 3-phase signatures remain the base. Observation changes a real
 // combat cast only after the player has seen the original spell at least twice.
 function choose(sc,e,p,z,fallback){
  const st=e.__azEco304,doc=byId.get(p.id);
  if(!st||!doc||!live(sc,e)||st.age<8||z.casts<2||st.lock>0)return fallback;
  let desired=null,reason='';
  if(st.dashes>=2.3){desired=doc.secondary.find(x=>['pheromone_net','fault_lines','predator_mark','mine_walk'].includes(x));reason='dash';}
  else if(st.stationary>3.4){desired=doc.secondary.find(x=>['spore_rain','venom_bloom','fault_lines','double_pincer','arrow_fan'].includes(x));reason='stationary';}
  else if(st.near>3.0){desired=doc.secondary.find(x=>['double_pincer','encircle','bulwark_pulse','burrow_dash','crescent'].includes(x));reason='close';}
  else if(st.far>3.2){desired=doc.secondary.find(x=>['arrow_fan','burrow_dash','predator_mark','spore_rain','royal_spiral'].includes(x));reason='far';}
  if(desired===fallback){
   // Do not announce a player-specific counter that repeats the current spell.
   // Keep another counterplay-compatible move before using the generic fallback.
   const counterSet=reason==='dash'?['pheromone_net','fault_lines','predator_mark','mine_walk']:
    reason==='stationary'?['spore_rain','venom_bloom','fault_lines','double_pincer','arrow_fan']:
    reason==='close'?['double_pincer','encircle','bulwark_pulse','burrow_dash','crescent']:
    ['arrow_fan','burrow_dash','predator_mark','spore_rain','royal_spiral'];
   desired=doc.secondary.find(x=>x!==fallback&&counterSet.includes(x))||doc.secondary.find(x=>x!==fallback);
  }
  if(!desired){
   if(st.casts<3||st.adapt%3!==2)return fallback;
   desired=doc.secondary.find(x=>x!==fallback);
  }
  if(!desired||!P.SKILLS.includes(desired))return fallback;
  st.lock=4.5;st.adapt++;counters.adaptiveCasts++;
  if(reason==='dash'){counters.dashResponses++;st.dashes=Math.max(0,st.dashes-1.4)}
  else if(reason==='stationary'){counters.stationaryResponses++;st.stationary=0}
  else if(reason==='close'){counters.closeResponses++;st.near=0}
  else if(reason==='far'){counters.farResponses++;st.far=0}
  return desired;
 }
 function afterCast(sc,e,p,z,skill){const st=e.__azEco304;if(st&&st.id===p.id){st.casts++;st.activeSkill=skill;}}
 function shift(sc,e,p,z,dt){
  const doc=byId.get(p.id),w=sc.world,pl=sc.player;if(!doc||!w?.inside||!w?.los)return;
  if(e.spawnT>0||e.breakT>0||e.invul>0||e.stun>0||e.__azRoyal302?.cd<.4)return;
  if(w.tele?.some(t=>t.owner===e&&t.royal302))return;
  z.moveCd-=dt;if(z.moveCd>0)return;
  z.moveCd=.55+(p.order%4)*.12;
  const delta=Math.hypot(e.x-pl.x,e.y-pl.y),dx=(pl.x-e.x)/Math.max(1,delta),dy=(pl.y-e.y)/Math.max(1,delta);
  let ax=0,ay=0;
  switch(doc.policy){
   case 'hold':if(Math.hypot(e.x-320,e.y-180)>doc.range*.5){ax=320-e.x;ay=180-e.y;}break;
   case 'guard':if(delta>doc.range){ax=dx;ay=dy;}else if(delta<doc.range*.6){ax=-dx;ay=-dy;}break;
   case 'area':if(delta<doc.range){ax=-dx;ay=-dy;}else{ax=-dy;ay=dx;}break;
   case 'pursuit':if(delta>doc.range*.6){ax=dx;ay=dy;}break;
   case 'intercept':if(delta>doc.range*.75){ax=dx;ay=dy;}else{ax=-dy;ay=dx;}break;
   case 'flank':ax=-dy*(doc.turn<0?-1:1);ay=dx*(doc.turn<0?-1:1);break;
  }
  const mag=Math.hypot(ax,ay);if(mag<.2)return;
  const step=clamp(3+(z.phase-1)*1.2,2,5.5),nx=e.x+ax/mag*step,ny=e.y+ay/mag*step;
  if(w.inside(nx,ny,(e.r||10)+4)&&w.los(e.x,e.y,nx,ny)){e.x=nx;e.y=ny;counters.movementSteps++;}
 }
 function warn(sc,e,p,z){
  const doc=byId.get(p.id),mode=MODES[doc?.mode],w=sc.world,pl=sc.player;
  if(!doc||!mode||!w?.tele||!w?.projs||!w?.enemies)return false;
  if(w.tele.length>5||w.projs.length>55||w.enemies.length>22){counters.arenaDeferrals++;z.cooldown=1.4;return false;}
  if(e.spawnT>0||e.invul>0||e.breakT>0||e.stun>0||UI.active){z.cooldown=.8;return false;}
  if(window.__AZ_ROYAL_FLOW316&&!window.__AZ_ROYAL_FLOW316.reserve(sc,e,'ecology',1.35)){counters.arenaDeferrals++;z.cooldown=.48;return false;}
  const phase=z.phase,generation=++z.serial,original=w,room=sc.node;
  const still=()=>live(sc,e)&&sc.world===original&&sc.node===room&&e.__azEco304===z&&
    z.serial===generation&&z.phase===T.currentPhase(p,e)&&e.breakT<=0;
  const col=doc.arenaColor,delay=clamp(1.10+(doc.turn%3)*.08-(phase-1)*.07,.9,1.35);
  const cx=clamp(pl.x+(pl.vx||0)*.08,48,592),cy=clamp(pl.y+(pl.vy||0)*.08,49,307),ex=e.x,ey=e.y;
  let count=0;
  const harm=(x,y,r,condition)=>{
   if(!still()){counters.arenaCancels++;return;}
   if(pl.dashT>0)return;
   if(!condition&&Math.hypot(pl.x-x,(pl.y-y)*1.25)>r+(pl.r||8))return;
   const dealt=pl.hurt(clamp(3+phase*2+(.07*(e.dmg||12)),4,12),x,y);
   if(dealt){counters.arenaHits++;if(mode.kind==='spore')pl.venomT=Math.max(pl.venomT||0,1.2+phase*.3);
    if(mode.kind==='snare'||mode.kind==='ambush')pl.tangleT=Math.max(pl.tangleT||0,.6+phase*.12);}
  };
  const circle=(x,y,r,offset=0,sideEffect)=>{
   x=clamp(x,42,598);y=clamp(y,43,317);r=clamp(r,13,65);
   w.tele.push({kind:'circle',owner:e,royal304:true,x,y,r,t:0,dur:delay+offset,col,
    fn:()=>{if(!still()){counters.arenaCancels++;return;}harm(x,y,r);sideEffect?.();try{FX.ring(x,y,r+3,col,.28,1)}catch(_){}}});count++;
  };
  const beam=(x,y,a,len,width,offset=0,sideEffect)=>{
   len=clamp(len,80,450);width=clamp(width,12,36);
   w.tele.push({kind:'line',owner:e,royal304:true,x,y,a,len,w:width,t:0,dur:delay+offset,col,
    fn:()=>{if(!still()){counters.arenaCancels++;return;}
     const dx=pl.x-x,dy=pl.y-y,along=dx*Math.cos(a)+dy*Math.sin(a),side=-dx*Math.sin(a)+dy*Math.cos(a);
     if(along>=-(pl.r||0)&&along<=len+(pl.r||0)&&Math.abs(side)<=width/2+(pl.r||0))harm(pl.x,pl.y,18,true);
     sideEffect?.();}});count++;
  };
  const a=Math.atan2(cy-ey,cx-ex),turn=doc.turn*.11;
  switch(mode.kind){
   case 'cross':beam(ex,ey,a+turn,210+phase*24,18);if(phase>1)beam(ex,ey,a-turn-.32,210,16,.22);break;
   case 'spore':circle(cx,cy,22+phase*5);if(phase>1)circle(cx+37,cy-14,20,.23);break;
   case 'snare':circle(cx,cy,27+phase*4);if(phase===3)circle(cx-42,cy+16,19,.22);break;
   case 'rally':circle(ex,ey,33+phase*6,0,()=>{if(w.enemies.length<20){
    const family=ENEMY[p.family+'_soldier']?p.family+'_soldier':'soldier';
    const xx=ex+25,yy=ey+20;if(w.inside(xx,yy,10)){sc.spawnEnemy(family,xx,yy);counters.summons++;}}});break;
   case 'tide':circle(cx-27,cy,24+phase*3);circle(cx+26,cy,24+phase*3,.20);break;
   case 'bastion':circle(ex,ey,32+phase*9,0,()=>{e.hp=Math.min(e.maxhp,e.hp+Math.round(e.maxhp*.0035));});break;
   case 'charge':beam(ex,ey,a,230,16+phase*3,0,()=>{const tx=ex+Math.cos(a)*36,ty=ey+Math.sin(a)*36;
    if(w.inside(tx,ty,(e.r||10)+4)&&w.los(ex,ey,tx,ty)){e.x=tx;e.y=ty;}});break;
   case 'mirror':beam(ex,ey,a-.37,180,14);beam(ex,ey,a+.37,180,14,.23);break;
   case 'ambush':circle(cx-28,cy,23);circle(cx+28,cy,23,.23);break;
   default:return false;
  }
  z.hazardCasts++;counters.arenaAttacks++;counters.peakTele=Math.max(counters.peakTele,w.tele.length);
  z.cooldown=clamp(doc.period-(phase-1)*.48+(z.hazardCasts%3)*.3,6.3,14);
  try{Sfx.play('warn')}catch(_){ }
  return count>0;
 }
 const oldUpdate=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){
  const before=this.clock||0,out=oldUpdate.apply(this,arguments),e=this.bossRef,p=T.activeBoss(this,e);
  if(!p||!live(this,e))return out;
  const delta=clamp((this.clock||0)-before,0,.10);if(delta<=0)return out;
  const z=attach(this,e,p);if(!z)return out;
  counters.ticks++;z.age+=delta;z.lock=Math.max(0,z.lock-delta);
  const next=T.currentPhase(p,e);
  if(next!==z.phase){z.phase=next;z.serial++;z.cooldown=1.7+next*.44;z.lock=2;
   if(this.world?.tele)this.world.tele=this.world.tele.filter(t=>t.owner!==e||(!t.royal304&&!t.royal302));
   counters.phaseResets++;}
  z.observe+=delta;if(z.observe>=.18){sample(this,e,p,z,z.observe);z.observe=0;}
  if(z.age>3.2)shift(this,e,p,z,delta);
  z.cooldown-=delta;
  if(z.cooldown<=0)warn(this,e,p,z);
  return out;
 };
 const capture0=RunState.capture;
 RunState.capture=function(sc){const out=capture0.apply(this,arguments),z=sc?.bossRef?.__azEco304;
  if(out&&z&&byId.has(z.id)){out.globals=out.globals||{};
   out.globals.royalEcology304={id:z.id,room:sc.node?.id,phase:z.phase,cooldown:clamp(z.cooldown,0,15),
    age:clamp(z.age,0,600),casts:z.casts,hazardCasts:z.hazardCasts,dashes:z.dashes,
    stationary:z.stationary,moving:z.moving};counters.snapshots++;}
  return out;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);if(out){const z=snap?.globals?.royalEcology304;
  sc.__azEcoRestore304=z&&byId.has(z.id)&&z.room===sc.node?.id?z:null;
  const e=sc.bossRef,p=T.activeBoss(sc,e);if(p&&e){delete e.__azEco304;attach(sc,e,p);}
  }return out;};
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(ctx){const out=draw0?.apply(this,arguments),e=this.bossRef,p=T.activeBoss(this,e),z=e?.__azEco304;
  if(!ctx||!p||!z||!live(this,e))return out;
  const d=byId.get(p.id);if(!d)return out;
  try{ctx.save();ctx.globalAlpha=.91;ctx.fillStyle='#09131b';ctx.fillRect(330,138,293,28);
   ctx.strokeStyle=d.arenaColor;ctx.lineWidth=1;ctx.strokeRect(330.5,138.5,292,27);
   ctx.textAlign='left';ctx.font='10px sans-serif';ctx.fillStyle=d.arenaColor;
   ctx.fillText('왕실 생태전 · '+d.arenaName+'  '+z.phase+'/3',338,150);
   ctx.fillStyle='#efe5d8';ctx.fillText('지형 경고: '+d.arenaLabel+' · '+(z.cooldown>0?Math.ceil(z.cooldown)+'초 후':'대기'),338,160);
   ctx.restore();}catch(_){try{ctx.restore()}catch(__){} }
  return out;};
 const inspect=()=>({total:doctrines.length,byType:doctrines.reduce((a,d)=>(a[d.mode]=(a[d.mode]||0)+1,a),{}),
  uniqueFingerprints:new Set(doctrines.map(d=>d.footprint)).size,...counters});
 window.__AZ_ROYAL_ECOLOGY304=Object.freeze({version:'30.4',MODES,doctrines,byId,inspect,live,attach,choose,afterCast,warn,counters});
})();
