'use strict';
/* ANT//ZERO v22.2 — EVOLUTION ASCENDANCY
 * Late-run adaptive genome choices for every lineage, plus a bounded persistent
 * memory track. All combat hooks are additive and preserve existing boss gates. */
(function(){
 const VERSION='22.2-evolution-ascendancy',GOLD='#ffe08a',MEMORY='#d6a8ff';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ROUTES=['war','acid','shell','neural','pheromone'];
 const THRESHOLDS=[14,17,21],LEVELS=[0,4,10,20,35];
 const stats={offers:0,picks:0,recalcs:0,executions:0,combos:0,arcs:0,retaliations:0,signals:0,captures:0,restores:0,rewards:0};
 const node=(id,route,name,tag,desc,color,apply,mechanic)=>({id,route,name,tag,desc,color,apply,mechanic});
 const NODES={
  razor_mandible:node('razor_mandible','war','왕실 절단턱','처형 적응','피해 +12% · 치명타 +5% · 빈사 적에게 제한 처형타','#ff8770',m=>{m.dmg*=1.12;m.crit+=.05},'execute'),
  predator_rhythm:node('predator_rhythm','war','포식 박동','연속 타격','공격 속도 +13% · 이동 +5% · 7타마다 광전 박동','#ffb06b',m=>{m.atk*=1.13;m.spd*=1.05},'combo'),
  blood_recycle:node('blood_recycle','war','혈림프 재순환','사냥 지속','최대 체력 +20 · 처치 회복 +1.4 · 피해 +5%','#ff6f86',m=>{m.hp+=20;m.killHeal+=1.4;m.dmg*=1.05},'sustain'),

  triple_gland:node('triple_gland','acid','삼중 산성샘','중독 압력','산성 피해 +11% · 중독 +2 · 공격 속도 +6%','#c5ff66',m=>{m.dmg*=1.11;m.poison+=2;m.atk*=1.06},'venom'),
  corrosive_chain:node('corrosive_chain','acid','부식 연쇄낭','연쇄 용해','피해 +8% · 6타마다 인접 적에게 부식 전도','#85ef65',m=>{m.dmg*=1.08;m.corrode=1},'arc'),
  toxic_metabolism:node('toxic_metabolism','acid','독성 대사각','독 흡수','피해 감소 +8% · 처치 회복 +1.8 · 최대 체력 +12','#9edb57',m=>{m.dr+=.08;m.killHeal+=1.8;m.hp+=12},'sustain'),

  royal_plate:node('royal_plate','shell','왕실 층판갑','성채 적응','최대 체력 +42 · 피해 감소 +8% · 방 보호막 +1','#9ab8e8',m=>{m.hp+=42;m.dr+=.08;m.ward+=1},'guard'),
  quake_spines:node('quake_spines','shell','지진 가시갑','피격 반격','반사 피해 +12 · 피해 +6% · 피격 시 근접 충격파','#c1a6df',m=>{m.thorns+=12;m.dmg*=1.06},'retaliate'),
  molt_reserve:node('molt_reserve','shell','비상 탈피낭','회피 재생','방 보호막 +1 · 대시 대기 -16% · 이동 +6%','#a8d6eb',m=>{m.ward+=1;m.dashCd*=.84;m.spd*=1.06},'molt'),

  synapse_overclock:node('synapse_overclock','neural','시냅스 과회전','신경 가속','공격 속도 +16% · 대시 대기 -14% · 7타 광전 박동','#82eaff',m=>{m.atk*=1.16;m.dashCd*=.86},'combo'),
  arc_cortex:node('arc_cortex','neural','연쇄 피질핵','전격 전도','피해 +8% · 치명타 +7% · 6타마다 신경 전도','#a2f4ff',m=>{m.dmg*=1.08;m.crit+=.07;m.neural=Math.max(1,m.neural||0)},'arc'),
  phase_legs:node('phase_legs','neural','위상 보행절','잔상 탈피','이동 +12% · 방 보호막 +1 · 대시 대기 -10%','#7bc8ff',m=>{m.spd*=1.12;m.ward+=1;m.dashCd*=.9},'molt'),

  signal_crown:node('signal_crown','pheromone','신호 왕관','지휘 증폭','페로몬 출력 +22% · 친위대 +12% · 타격 신호 축적','#f2a6ff',m=>{m.pheromonePower=(m.pheromonePower||1)*1.22;m.comp*=1.12},'signal'),
  rebel_brood:node('rebel_brood','pheromone','전향 산란낭','군체 전복','피해 +9% · 친위대 +18% · 공격 속도 +5%','#e987ff',m=>{m.dmg*=1.09;m.comp*=1.18;m.atk*=1.05},'signal'),
  matriarch_memory:node('matriarch_memory','pheromone','모후 기억샘','군체 기억','최대 체력 +28 · 피해 감소 +7% · 친위대 +10%','#dcb4ff',m=>{m.hp+=28;m.dr+=.07;m.comp*=1.1},'guard')
 };
 const LEGENDS={
  war:node('war_legend','war','황실 포식기관','계통 숙련 전설','피해 +15% · 공격 속도 +10% · 처형 기준 강화','#fff080',m=>{m.dmg*=1.15;m.atk*=1.1},'execute'),
  acid:node('acid_legend','acid','왕산 핵낭','계통 숙련 전설','피해 +13% · 중독 +2 · 연쇄 부식 강화','#e5ff72',m=>{m.dmg*=1.13;m.poison+=2;m.corrode=1},'arc'),
  shell:node('shell_legend','shell','불멸 갑각심','계통 숙련 전설','최대 체력 +55 · 피해 감소 +9% · 보호막 +1','#d7e5ff',m=>{m.hp+=55;m.dr+=.09;m.ward+=1},'retaliate'),
  neural:node('neural_legend','neural','천둥 신경절','계통 숙련 전설','공격 속도 +18% · 치명타 +8% · 연쇄 전도 강화','#e3fbff',m=>{m.atk*=1.18;m.crit+=.08;m.neural=Math.max(2,m.neural||0)},'arc'),
  pheromone:node('pheromone_legend','pheromone','초군체 왕관','계통 숙련 전설','페로몬 출력 +30% · 친위대 +20% · 피해 +7%','#ffe0ff',m=>{m.pheromonePower=(m.pheromonePower||1)*1.3;m.comp*=1.2;m.dmg*=1.07},'signal')
 };
 const ALL={...NODES,...Object.fromEntries(Object.values(LEGENDS).map(x=>[x.id,x]))};
 function freshMemory(){return{version:1,essence:0,level:0,runs:0,mastery:{war:0,acid:0,shell:0,neural:0,pheromone:0}}}
 function normalizeMemory(v){const src=v&&typeof v==='object'&&!Array.isArray(v)?v:{},o=freshMemory();o.essence=clamp(Math.floor(Number(src.essence)||0),0,999999);o.level=LEVELS.filter(x=>o.essence>=x).length-1;o.runs=clamp(Math.floor(Number(src.runs)||0),0,99999);for(const k of ROUTES)o.mastery[k]=clamp(Math.floor(Number(src.mastery?.[k])||0),0,99);return o}
 function memory(){if(!Save.data)Save.data=Save.def();if(!Save.data.evolutionMemory)Save.data.evolutionMemory=freshMemory();Save.data.evolutionMemory=normalizeMemory(Save.data.evolutionMemory);return Save.data.evolutionMemory}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.evolutionMemory=freshMemory();return d};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data)this.data.evolutionMemory=normalizeMemory(this.data.evolutionMemory);return out};
 function validNodes(v){return [...new Set((Array.isArray(v)?v:[]).filter(id=>!!ALL[id]||id==='confluence'))].slice(0,3)}
 function maxPicks(){return memory().level>=2?3:2}
 function secondaryRoute(p){return p.evo2?.startsWith('hybrid_')?p.evo2.slice(7):null}
 function applyConfluence(m,p){const k=secondaryRoute(p);if(!k)return;if(k==='war'){m.dmg*=1.07;m.crit+=.03}else if(k==='acid'){m.poison+=1;m.atk*=1.05}else if(k==='shell'){m.hp+=24;m.dr+=.05}else if(k==='neural'){m.spd*=1.07;m.dashCd*=.9}else if(k==='pheromone'){m.comp*=1.12;m.pheromonePower=(m.pheromonePower||1)*1.12}}
 function initPlayer(p){if(!p)return;p.apexNodes=validNodes(p.apexNodes);p.apexTier=p.apexNodes.length;p.__azDirectHits=clamp(Math.floor(Number(p.__azDirectHits)||0),0,999999);p.__azRetaliateCd=Math.max(0,Number(p.__azRetaliateCd)||0)}
 const recalc0=Player.prototype.recalc;Player.prototype.recalc=function(init){initPlayer(this);const oldMax=this.maxhp||1,oldHp=this.hp||oldMax,out=recalc0.apply(this,arguments);for(const id of this.apexNodes){if(id==='confluence')applyConfluence(this.m,this);else ALL[id]?.apply(this.m,this)}this.m.maxhp=Math.round((100+this.m.hp)*this.m.hpMul);const ratio=init?1:oldHp/oldMax;this.maxhp=this.m.maxhp;this.hp=init?this.maxhp:Math.min(this.maxhp,Math.max(1,Math.round(ratio*this.maxhp)));this.apexTier=this.apexNodes.length;stats.recalcs++;return out};
 function has(p,mechanic){return p?.apexNodes?.some(id=>(id==='confluence'?'confluence':ALL[id]?.mechanic)===mechanic)}
 function routeOf(p){return ROUTES.includes(p?.evo)?p.evo:null}
 function cardsFor(p){const route=routeOf(p);if(!route)return[];const selected=new Set(p.apexNodes||[]),a=Object.values(NODES).filter(n=>n.route===route&&!selected.has(n.id));const second=secondaryRoute(p);if(second&&!selected.has('confluence'))a.push({id:'confluence',route,name:'교차 계통 수렴',tag:`${EVO[second]?.n||second} 공명`,desc:'교차 진화의 보조 계통을 후반 적응체에 결속합니다.',color:EVO[second]?.c||GOLD,mechanic:'confluence'});if(memory().mastery[route]>=2&&!selected.has(LEGENDS[route].id))a.push(LEGENDS[route]);return a}
 function openAdaptation(sc){const p=sc?.player;if(!p)return false;initPlayer(p);if(p.evoStage<3||sc.evoOpen||UI.active||p.apexNodes.length>=maxPicks())return false;const threshold=THRESHOLDS[p.apexNodes.length];if(!Number.isFinite(threshold)||p.dna<threshold)return false;const options=cardsFor(p);if(!options.length)return false;sc.evoOpen=true;stats.offers++;UI.open({type:'cards',tc:MEMORY,title:'적응 진화',sub:`${EVO[p.evo]?.n||'진화체'} · DNA ${p.dna}/${threshold} · 진화 기억 Lv${memory().level}`,cw:options.length>=5?220:250,cards:options.map(n=>({key:n.id,title:n.name,tag:n.tag,desc:n.desc,color:n.color,note:n.id.endsWith('_legend')?'숙련으로 해금':'후반 적응체'})),onPick:i=>{const n=options[i];if(!n)return;p.apexNodes=validNodes([...(p.apexNodes||[]),n.id]);p.recalc();p.ward=Math.max(p.ward||0,p.m.ward||0);sc.evoOpen=false;UI.close();FX.ring(p.x,p.y,74,n.color||MEMORY,.7,3);HUD.say(`적응 진화 ${p.apexNodes.length}/${maxPicks()}`,n.color||MEMORY,n.name);Sfx.play('evolve');stats.picks++;sc.snapshot('live')}});return true}
 const check0=RunScene.prototype.checkEvo;RunScene.prototype.checkEvo=function(){const out=check0.apply(this,arguments);if(!this.evoOpen&&!UI.active)this.player&&initPlayer(this.player),openAdaptation(this);return out};

 const enemyHurt0=Enemy.prototype.hurt;Enemy.prototype.hurt=function(d,ang,kb,o={}){const p=G.sc?.player,before=this.hp,wasDead=this.dead,out=enemyHurt0.apply(this,arguments),playerStrike=o?.src==='bite'||o?.src==='proj'&&o.compSlot===undefined,direct=p&&playerStrike&&!o.__azApex222&&!wasDead&&before>this.hp;if(!direct)return out;p.__azDirectHits=(p.__azDirectHits||0)+1;
  if(has(p,'combo')&&p.__azDirectHits%7===0){p.frenzyT=Math.max(p.frenzyT||0,3.6);FX.ring(p.x,p.y,31,'#ffb06b',.35,2);FX.text(p.x,p.y-28,'포식 박동','#ffcf86',true);stats.combos++}
  if(has(p,'signal')&&Number.isFinite(p.pheromoneCharge)){p.pheromoneCharge=clamp(p.pheromoneCharge+1.6,0,100);stats.signals++}
  if(has(p,'arc')&&p.__azDirectHits%6===0&&G.sc?.world){const candidates=G.sc.world.enemies.filter(e=>e!==this&&!e.dead&&e.spawnT<=0&&Math.hypot(e.x-this.x,e.y-this.y)<90).sort((a,b)=>Math.hypot(a.x-this.x,a.y-this.y)-Math.hypot(b.x-this.x,b.y-this.y));const z=candidates[0];if(z){const bonus=Math.max(4,Math.min(24,Math.round((p.m.dmg||1)*5.5)));z.hurt(bonus,Math.atan2(z.y-this.y,z.x-this.x),90,{src:'corrode',poison:routeOf(p)==='acid',__azApex222:true});FX.ring(z.x,z.y,20,routeOf(p)==='acid'?'#b9ff72':'#86e8ff',.3,2);stats.arcs++}}
  const threshold=p.apexNodes.includes('war_legend')?0.28:0.2;if(has(p,'execute')&&!this.dead&&this.hp>0&&this.hp<=this.maxhp*threshold&&!this.__azExecuted222){this.__azExecuted222=true;const cap=this.type==='queen'?0.045:this.D?.eliteGate||['elite','guardian','broodmother'].includes(this.type)?0.08:0.16,bonus=Math.max(3,Math.min(this.maxhp*cap,Math.round((p.m.dmg||1)*8)));this.hurt(bonus,ang,70,{src:'apex_execute',__azApex222:true});FX.text(this.x,this.y-this.r-15,'절단','#fff080',true);stats.executions++}
  return out};
 const playerHurt0=Player.prototype.hurt;Player.prototype.hurt=function(d,sx,sy){const before=this.hp,out=playerHurt0.apply(this,arguments);if(out&&this.hp<before&&has(this,'retaliate')&&this.__azRetaliateCd<=0&&G.sc?.world){this.__azRetaliateCd=2.8;const power=Math.max(5,Math.min(28,Math.round((this.m.thorns||0)*.8+8)));for(const e of G.sc.world.enemies)if(!e.dead&&e.spawnT<=0&&Math.hypot(e.x-this.x,e.y-this.y)<58)e.hurt(power,Math.atan2(e.y-this.y,e.x-this.x),130,{src:'apex_retaliate',__azApex222:true});FX.ring(this.x,this.y,58,'#c1a6df',.42,3);stats.retaliations++}return out};
 const update0=Player.prototype.update;Player.prototype.update=function(dt){this.__azRetaliateCd=Math.max(0,(this.__azRetaliateCd||0)-dt);return update0.apply(this,arguments)};
 const enterNode0=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(n,o){const out=enterNode0.apply(this,arguments),p=this.player;if(p){initPlayer(p);if(has(p,'molt')&&!o?.resume){p.ward=Math.min((p.m.ward||0)+1,(p.ward||0)+1);FX.ring(p.x,p.y,24,'#a8d6eb',.32,2)}}return out};

 const snapshot0=RunScene.prototype.snapshot;RunScene.prototype.snapshot=function(stageName){const ok=snapshot0.apply(this,arguments);if(ok&&Save.data.run?.p&&this.player){initPlayer(this.player);Save.data.run.p.apex222={version:1,nodes:this.player.apexNodes.slice(),tier:this.player.apexNodes.length,directHits:this.player.__azDirectHits||0,retaliateCd:this.player.__azRetaliateCd||0};Save.save();stats.captures++}return ok};
 const resume0=RunScene.prototype.enterResume;RunScene.prototype.enterResume=function(r){const out=resume0.apply(this,arguments),q=r?.p?.apex222,p=this.player;if(p){p.apexNodes=validNodes(q?.nodes);p.__azDirectHits=clamp(Math.floor(Number(q?.directHits)||0),0,999999);p.__azRetaliateCd=clamp(Number(q?.retaliateCd)||0,0,10);p.recalc();p.ward=Math.max(p.ward||0,p.m.ward||0);if(q)stats.restores++}return out};
 const capture0=RunState.capture;RunState.capture=function(s){const q=capture0.apply(this,arguments);if(s?.player){initPlayer(s.player);q.apex222={version:1,nodes:s.player.apexNodes.slice(),directHits:s.player.__azDirectHits||0,retaliateCd:s.player.__azRetaliateCd||0}}return q};
 const restore0=RunState.restore;RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(ok&&s?.player&&q?.apex222){s.player.apexNodes=validNodes(q.apex222.nodes);s.player.__azDirectHits=clamp(Math.floor(Number(q.apex222.directHits)||0),0,999999);s.player.__azRetaliateCd=clamp(Number(q.apex222.retaliateCd)||0,0,10);s.player.recalc();stats.restores++}return ok};

 function award(sc,win,quit){if(sc.__azMemoryAward222)return sc.__azMemoryAward222;const p=sc.player,route=routeOf(p);if(!route||quit)return null;const m=memory(),before=m.level,essence=p.evoStage>=3?Math.max(1,Math.floor((sc.rooms||1)/3)+(win?2:0)+(sc.hard?1:0)):0;m.runs++;m.essence=clamp(m.essence+essence,0,999999);if(win)m.mastery[route]=clamp(m.mastery[route]+1,0,99);m.level=LEVELS.filter(x=>m.essence>=x).length-1;sc.__azMemoryAward222={essence,route,mastery:m.mastery[route],level:m.level,levelUp:m.level>before};stats.rewards++;return sc.__azMemoryAward222}
 const finish0=RunScene.prototype.finish;RunScene.prototype.finish=function(win,quit){const out=finish0.apply(this,arguments);if(!this.done||this.training)return out;const a=award(this,!!win,!!quit);if(a){Save.save();if(UI.modal?.type==='result'&&Array.isArray(UI.modal.rows))UI.modal.rows.splice(6,0,['진화 기억',`정수 +${a.essence} · Lv${a.level} · ${EVO[a.route]?.n||a.route} 숙련 ${a.mastery}`,a.levelUp?GOLD:MEMORY]);const h=Save.data.campaignHistory?.[0];if(h){h.evolutionMemory={...a};Save.save()}}return out};
 const hud0=RunScene.prototype.hud;RunScene.prototype.hud=function(c){return hud0.apply(this,arguments)};
 function openMemory(){const m=memory(),lines=[`진화 기억 Lv${m.level} · 정수 ${m.essence}`,`완주 기록 ${m.runs}회 · 적응 슬롯 ${maxPicks()}개`,'',...ROUTES.map(k=>`${EVO[k]?.n||k} 숙련 ${m.mastery[k]}${m.mastery[k]>=2?' · 전설 적응체 해금':''}`),'','3단계 진화 뒤 남은 DNA로 적응 진화를 선택합니다.','숙련 2부터 해당 계통의 전설 적응체가 후보에 등장합니다.'];UI.open({type:'info',title:'진화 기억 격자',lines,btn:'군체 허브로',count:()=>1,onPick:()=>UI.close(),esc:()=>UI.close()})}
 const hubUpdate0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyV')){openMemory();return}return hubUpdate0.apply(this,arguments)};
 const hubHud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){return hubHud0.apply(this,arguments)};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_EVOLUTION222={version:VERSION,stats,routes:ROUTES.slice(),thresholds:THRESHOLDS.slice(),nodes:NODES,legends:LEGENDS,all:ALL,normalizeMemory,memory,maxPicks,cardsFor,openAdaptation,openMemory,award,verify:()=>({routes:ROUTES.length,nodes:Object.keys(NODES).length,legends:Object.keys(LEGENDS).length,thresholds:THRESHOLDS.slice(),memory:normalizeMemory(memory())})};
})();
