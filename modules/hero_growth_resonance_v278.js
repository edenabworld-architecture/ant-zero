/* ANT//ZERO v27.8 — B03+B04: weak-born Zero hero, visible staged growth and
 * combat-useful DNA × weapon × evolution × active squad resonance.
 * No external artwork; no permanent save schema changes; all effects are
 * recalculated from authoritative player/run state and bounded per tick.
 */
(()=>{
 'use strict';
 if(window.__AZ_HERO_GROWTH278)return;
 const VERSION='27.8-hero-growth-resonance';
 const LIMIT=(x,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+x)?+x:lo));
 const STAGES=[{name:'약소 개체',color:'#a8b0ab'},{name:'적응 개체',color:'#9cd9a2'},
  {name:'진화 개체',color:'#83e6de'},{name:'제0 전투체',color:'#f1d587'}];
 const GENE_WEAPON={
  'jaw:jaw':{label:'덫턱 정밀격',apply:m=>{m.crit+=.06;m.atk*=1.055}},
  'leaf:ram':{label:'잎갑 성채돌파',apply:m=>{m.dr+=.055;m.hpMul*=1.035}},
  'weave:lance':{label:'견사 신경포획',apply:m=>{m.range+=7;m.atk*=1.08}},
  'fire:spit':{label:'독침 압력연소',apply:m=>{m.poison+=1;m.dmg*=1.085}},
  'army:jaw':{label:'군단 추격턱',apply:m=>{m.dmg*=1.065;m.comp*=1.07}},
  'army:lance':{label:'군단 명령창',apply:m=>{m.crit+=.04;m.comp*=1.08}}
 };
 const EVO_WEAPON={
  'war:jaw':{label:'포식자 연속절단',apply:m=>{m.dmg*=1.09;m.range+=2}},
  'acid:spit':{label:'산성 연속분사',apply:m=>{m.atk*=1.105;m.poison+=1}},
  'shell:ram':{label:'성채 충격진',apply:m=>{m.dr+=.055;m.dmg*=1.045}},
  'neural:lance':{label:'초신경 정밀사격',apply:m=>{m.crit+=.07;m.atk*=1.05}},
  'pheromone:lance':{label:'페로몬 지휘창',apply:m=>{m.comp*=1.12;m.dmg*=1.035}}
 };
 const SQUAD_GENE={
  leaf:{role:'guard',label:'잎갑 수호편대',bonus:1.10},
  jaw:{role:'scout',label:'덫턱 척후편대',bonus:1.12},
  weave:{role:'ranged',label:'견사 사격편대',bonus:1.10},
  fire:{role:'ranged',label:'독침 지원편대',bonus:1.08},
  army:{role:'any',label:'군단 연계전술',bonus:1.16}
 };
 const stats={recalcs:0,levels:0,weaponSynergies:0,evolutionSynergies:0,squadSynergies:0,
  squadRecalcs:0,pulses:0,marks:0,assists:0,renders:0};
 function active(p){const sc=G.sc;return !!(p&&sc&&sc instanceof RunScene&&sc.player===p&&!sc.training)}
 function squadSignature(sc){return (sc?.comps||[]).filter(c=>c&&!c.down).map(c=>c.role+'#'+(c.broodLineage||'')).sort().join('|')}
 function squadRoles(sc){return (sc?.comps||[]).filter(c=>c&&!c.down).map(c=>{
  const base=typeof ROLES==='object'?ROLES[c.role]?.base:null;
  return base||c.role;
 })}
 function stage(p){const level=LIMIT(Math.floor(Number(p?.lvl)||1),1,100),evo=LIMIT(Math.floor(Number(p?.evoStage)||0),0,3);
  const rank=(level>=10||evo>=3)?3:(level>=6||evo>=2)?2:(level>=3||evo>=1)?1:0;
  return{rank,level,evo,progress:LIMIT((level-1)/11,0,1),...STAGES[rank]};
 }
 function compute(p,sc){
  const s=stage(p), m=p.m, names=[],weapon=String(p.weapon||'jaw'),gene=String(p.geneTrait||'');
  const scalar=LIMIT(.855+s.progress*.275+s.evo*.042,.855,1.285),
    tough=LIMIT(.935+s.progress*.19+s.evo*.018,.935,1.19);
  // Start ordinary and slightly fragile, never make movement controls sluggish.
  m.dmg*=scalar;m.atk*=1+s.progress*.045+s.evo*.014;m.comp*=.945+s.progress*.13+s.evo*.03;
  const beforeMax=p.maxhp||1,oldHP=Number.isFinite(p.hp)?p.hp:beforeMax,
    previousHpMul=m.hpMul||1;
  const matched=GENE_WEAPON[gene+':'+weapon];
  if(p.geneLevel>0&&matched){matched.apply(m);names.push(matched.label);stats.weaponSynergies++}
  const evolved=EVO_WEAPON[String(p.evo||'')+':'+weapon];
  if(p.evoStage>0&&evolved){evolved.apply(m);names.push(evolved.label);stats.evolutionSynergies++}
  const roles=squadRoles(sc),squad=SQUAD_GENE[gene];
  if(p.geneLevel>0&&squad&&((gene==='army'&&roles.length>=2)||(gene!=='army'&&roles.includes(squad.role)))){
   m.comp*=squad.bonus;names.push(squad.label);stats.squadSynergies++;
  }
  // Reinforce equipment's existing set bonus, only when one of its physical
  // prefixes really agrees with a selected genetic/evolutionary doctrine.
  const armor=p.equip?.armor,gland=p.equip?.gland;
  if(armor&&['leaf','shell'].includes(gene||p.evo)&&armor.pre==='fort'){
   m.dr+=.025;names.push('갑각 유전결합');
  }
  if(gland&&(['fire','acid'].includes(gene)||p.evo==='acid')&&gland.pre==='venom'){
   m.dmg*=1.045;names.push('분비샘 유전결합');
  }
  // Apply both weak-origin scaling and any *new* hybrid-health multiplier
  // to the actual current max HP, not just to the display modifier.
  const hpRatio=LIMIT((m.hpMul||1)/Math.max(.01,previousHpMul),.5,2);
  const adjustedHP=Math.max(1,Math.round(beforeMax*tough*hpRatio));
  m.hp+=(adjustedHP-beforeMax)/(m.hpMul||1);m.maxhp=adjustedHP;
  p.maxhp=adjustedHP;p.hp=LIMIT(oldHP/Math.max(1,beforeMax)*adjustedHP,0,adjustedHP);
  m.dr=LIMIT(m.dr,0,.68);m.crit=LIMIT(m.crit,0,.75);m.atk=LIMIT(m.atk,.4,9);
  m.comp=LIMIT(m.comp,.5,12);m.dmg=LIMIT(m.dmg,.3,15);
  p.__az278={...s,synergies:names,signature:squadSignature(sc),visual:LIMIT(.86+s.progress*.16+s.evo*.045,.86,1.15)};
  stats.recalcs++;
  return p.__az278;
 }
 const oldRecalc=Player.prototype.recalc;
 Player.prototype.recalc=function(init){const out=oldRecalc.apply(this,arguments);if(active(this)&&this.m)compute(this,G.sc);return out};
 const oldEnter=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const result=oldEnter.apply(this,arguments);
  if(this.player&&G.sc===this&&!this.training){this.player.__az278Hits=0;this.player.__az278LastPulse=-1e5;
   this.player.recalc(false);this.__az278SquadSig=squadSignature(this);
  }
  return result;
 };
 const oldAddXp=Player.prototype.addXp;
 Player.prototype.addXp=function(v){const previous=this.lvl,result=oldAddXp.apply(this,arguments);
  if(active(this)&&this.lvl!==previous){this.recalc(false);stats.levels++;
   if(this.__az278?.rank>stage({lvl:previous,evoStage:this.evoStage}).rank){
    try{HUD.say('제0개체 성장',this.__az278.color,this.__az278.name);
      FX.ring(this.x,this.y,25+this.__az278.rank*5,this.__az278.color,.35,2)}catch(_){/* presentation only */}
   }
  }return result;
 };
 const oldUpdate=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const sig=squadSignature(this);
  if(this.player?.__az278&&sig!==this.__az278SquadSig){this.__az278SquadSig=sig;
   this.player.recalc(false);stats.squadRecalcs++;
  }
  return oldUpdate.apply(this,arguments);
 };
 // Resonance has a clear counterplay rhythm: every six *real* player hits,
 // at most once per two simulated seconds, bounded to 10 nearby entities.
 const oldHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,ang,kb,o={}){
  const sc=G.sc,p=sc?.player,hero=active(p)&&p.__az278;
  const direct=hero&&!this.dead&&this.spawnT<=0&&(o?.src==='bite'||o?.src==='proj'&&o?.compSlot===undefined);
  const assisted=hero&&o?.src==='comp'&&Number.isFinite(this.__az278MarkTo)&&this.__az278MarkTo>G.time;
  if(assisted){d*=1.16;stats.assists++}
  const before=this.hp,result=oldHurt.call(this,d,ang,kb,o);
  if(!direct||!(this.hp<before))return result;
  if(p.geneTrait==='army'&&(sc.comps||[]).length>=2){this.__az278MarkTo=G.time+2.5;stats.marks++}
  if(hero.synergies.length<2)return result;
  p.__az278Hits=(p.__az278Hits||0)+1;
  if(p.__az278Hits%6!==0||G.time-(p.__az278LastPulse||-1e5)<2)return result;
  p.__az278LastPulse=G.time;stats.pulses++;
  try{FX.ring(p.x,p.y,40,hero.color,.38,2);
   FX.text(p.x,p.y-22,'유전 공명',hero.color)}catch(_){}
  const damage=LIMIT(Math.round(5+1.8*(p.geneLevel||0)+2*hero.rank),5,18);
  let n=0;for(const e of sc.world?.enemies||[]){
   if(n>=10)break;
   if(e===this||e.dead||e.spawnT>0||Math.hypot(e.x-this.x,e.y-this.y)>42)continue;
   n++;try{e.hurt(damage,Math.atan2(e.y-this.y,e.x-this.x),35,{src:'az278_pulse',__az278Pulse:true})}catch(_){}
  }
  return result;
 };
 const oldDraw=Player.prototype.draw;
 Player.prototype.draw=function(c){if(!active(this)||!this.__az278)return oldDraw.apply(this,arguments);
  const k=this.__az278.visual;if(!Number.isFinite(k)||k===1)return oldDraw.apply(this,arguments);
  c.save();try{c.translate(this.x,this.y);c.scale(k,k);c.translate(-this.x,-this.y);
    const out=oldDraw.apply(this,arguments);stats.renders++;return out;
  }finally{c.restore()}
 };
 const oldHud=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const out=oldHud.apply(this,arguments),s=this.player?.__az278;
  if(s&&c&&typeof T==='function'){
   const name=s.synergies.length?s.synergies[0]+(s.synergies.length>1?` 외 ${s.synergies.length-1}종`:''):'형질 탐색 중';
   try{T(c,`제0개체 ${s.name} · 공명 ${s.synergies.length} · ${name}`,26,118,{s:12,c:s.color,b:false})}catch(_){}
  }
  return out;
 };
 const API={version:VERSION,stats,stage,
  synergy:p=>p?.__az278?.synergies?.slice()||[],
  audit:p=>({stage:stage(p),synergy:p?.__az278?.synergies?.slice()||[],
   damage:Number(p?.m?.dmg||0),attackSpeed:Number(p?.m?.atk||0),
   squad:Number(p?.m?.comp||0),maxhp:p?.maxhp||0})};
 window.__AZ_HERO_GROWTH278=API;
})();
