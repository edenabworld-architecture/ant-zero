'use strict';
/* One current ant survives a successful return or retreat. The run checkpoint
 * remains transient; this bounded profile record is the authoritative bridge
 * between hub and expeditions. Death retires the individual. */
const AZIndividual=(()=>{
 const copy=v=>JSON.parse(JSON.stringify(v));
 const uid=()=>globalThis.crypto?.randomUUID?.()||`ant-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
 const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const PARTS=['head','jaw','antenna','thorax','abdomen','legL','legR'];
 const GRADES={common:'보통',uncommon:'희소',rare:'특이'};
 const EXPRESSION={assault:{part:'jaw',stat:'dmg',name:'턱 · 공격'},bulwark:{part:'thorax',stat:'dr',name:'가슴 · 방어'},toxin:{part:'abdomen',stat:'poison',name:'배 · 분비'},dash:{part:'legL',stat:'spd',name:'다리 · 기동'},scout:{part:'antenna',stat:'crit',name:'더듬이 · 탐지'},sustain:{part:'head',stat:'regenRoom',name:'머리 · 회복'}};
 function rollBirth(){const r=Math.random(),grade=r<.76?'common':r<.96?'uncommon':'rare',bonus=grade==='rare'?.02:grade==='uncommon'?.01:0;
  const stat=()=>Math.round((.94+Math.random()*.10+bonus)*1000)/1000;
  return {grade,level:Math.random()<.78?1:Math.random()<.91?2:3,stats:{hp:stat(),dmg:stat(),spd:stat()}}}
 function validBirth(b){return plain(b)&&Object.hasOwn(GRADES,b.grade)&&Number.isInteger(b.level)&&b.level>=1&&b.level<=3&&plain(b.stats)&&['hp','dmg','spd'].every(k=>Number.isFinite(b.stats[k])&&b.stats[k]>=.94&&b.stats[k]<=1.09)}
 function availableLineages(){const Q=window.__AZ_QUEEN_GENOME262,learned=Q?.state?.()?.learned||{};return (Q?.names?.()||[]).filter(id=>learned[id]===1)}
 function validSelection(ids){return Array.isArray(ids)&&ids.length<=3&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&availableLineages().includes(id))}
 function blueprint(ids=[]){return {version:1,lineages:ids.map(id=>({id,expression:1+Math.floor(Math.random()*3)}))}}
 function validBlueprint(b){return plain(b)&&b.version===1&&Array.isArray(b.lineages)&&b.lineages.length<=3&&new Set(b.lineages.map(x=>x?.id)).size===b.lineages.length&&b.lineages.every(x=>plain(x)&&availableLineages().includes(x.id)&&Number.isInteger(x.expression)&&x.expression>=1&&x.expression<=3)}
 function expressionEffects(p){const rows=p?.birthBlueprint?.lineages;if(!Array.isArray(rows))return [];const Q=window.__AZ_QUEEN_GENOME262;
  return rows.slice(0,3).flatMap(row=>{const d=Q?.detail?.(row?.id),e=EXPRESSION[d?.specialism];if(!e||!Number.isInteger(row.expression)||row.expression<1||row.expression>3)return [];
   const lost=p?.lostParts?.includes(e.part)||p?.__azAnatomy335?.parts?.[e.part]?.hp===0;return [{id:row.id,expression:row.expression,...e,active:!lost}]})}
 function fresh(ids=[]){if(!validSelection(ids))throw Error('Unresearched or duplicate DNA lineage');return {version:1,id:uid(),variant:Math.floor(Math.random()*3),birth:rollBirth(),blueprint:blueprint(ids),status:'active',createdAt:Date.now(),state:null,birthAnnounced:false}}
 function ensure(){const S=Save.data;if(!S)return null;const a=S.individual;if(!plain(a)||a.version!==1||typeof a.id!=='string'||a.id.length>80||!['active','retired'].includes(a.status)){S.individual=fresh();Save.save()}
  else if(!validBirth(a.birth)){a.birth=rollBirth();a.birthAnnounced=false;Save.save()}
  if(!validBlueprint(S.individual.blueprint)){S.individual.blueprint=blueprint();Save.save()}
  return S.individual}
 function anatomyOf(v){return v?.anatomy335||window.__AZ_ANATOMY335?.serialize?.(v)||null}
 function recoveryQuote(v){const a=anatomyOf(v),hp=Math.max(0,Number(v?.hp)||0),maxhp=Math.max(1,Number(v?.maxhp)||100),lostParts=PARTS.filter(k=>a?.parts?.[k]?.hp===0||v?.lostParts?.includes(k));
  const recoverableParts=PARTS.filter(k=>a?.parts?.[k]&&a.parts[k].hp>0&&a.parts[k].hp<100&&!lostParts.includes(k));
  const missingHp=Math.max(0,maxhp-hp),partDamage=recoverableParts.reduce((n,k)=>n+100-a.parts[k].hp,0);
  return {cost:Math.ceil(missingHp/5)+Math.ceil(partDamage/10),missingHp,lostParts,recoverableParts}}
 function collect(p){if(!p)return null;const fields=['lvl','xp','xpNext','dna','evo','evo2','evo3','evoStage','geneTrait','geneLevel','geneSamples','equip','relics','picks','weaponMastery','hp','maxhp','compLvl'];const state={};for(const k of fields)if(p[k]!==undefined)state[k]=copy(p[k]);
  if(window.__AZ_ANATOMY335?.serialize)state.anatomy335=window.__AZ_ANATOMY335.serialize(p);
  state.lostParts=[...new Set([...(Array.isArray(p.lostParts)?p.lostParts:[]),...recoveryQuote(state).lostParts])].filter(k=>PARTS.includes(k));return state}
 function apply(p){const a=ensure();if(!p||!a||a.status!=='active')return false;p.individualId=a.id;p.individualVariant=a.variant;p.birthGrade=a.birth.grade;p.birthStats=copy(a.birth.stats);p.birthBlueprint=copy(a.blueprint);const s=a.state;if(!plain(s)){p.lvl=a.birth.level;p.xp=0;if(typeof playerXpRequirement==='function')p.xpNext=playerXpRequirement(p.lvl);return false}
  for(const k of ['lvl','xp','xpNext','dna','evo','evo2','evo3','evoStage','geneTrait','geneLevel','weaponMastery','hp','maxhp','compLvl'])if(s[k]!==undefined)p[k]=s[k];
  for(const k of ['geneSamples','equip','picks'])if(plain(s[k]))p[k]=copy(s[k]);if(Array.isArray(s.relics))p.relics=copy(s.relics);
  p.lostParts=Array.isArray(s.lostParts)?s.lostParts.filter(k=>PARTS.includes(k)):[];
  p.individualRestored=true;p.recalc(false);if(s.anatomy335&&window.__AZ_ANATOMY335?.deserialize)window.__AZ_ANATOMY335.deserialize(p,s.anatomy335);enforceLoss(p);return true}
 function enforceLoss(p){if(!p?.lostParts?.length)return;const a=window.__AZ_ANATOMY335?.ensure?.(p);if(!a)return;for(const k of p.lostParts)if(a.parts?.[k]){a.parts[k].hp=0;a.parts[k].fracture=false}}
 function capture(p,outcome){const a=ensure();if(!a||!p)return null;if(outcome==='death'){Save.data.lastIndividual={id:a.id,variant:a.variant,level:Math.max(1,Math.floor(Number(p.lvl)||1)),retiredAt:Date.now()};Save.data.individual=fresh();return Save.data.individual}a.status='active';a.state=collect(p);a.pendingChoice=true;return a}
 function retreatLoss(p){const before=Math.max(0,Math.floor(Number(p.dna)||0)),lost=Math.ceil(before*.1);p.dna=before-lost;
  const entries=Object.entries(plain(p.geneSamples)?p.geneSamples:{}).filter(([,v])=>Number.isFinite(v)&&v>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));let sample=null;
  if(entries.length){const [key,value]=entries[0],amount=Math.max(1,Math.floor(value*.1));p.geneSamples[key]=value-amount;sample={key,amount}}
  return {dna:lost,sample}}
 function choose(kind,balance=Save.data?.resin||0,selected=[]){const a=ensure();if(!a?.pendingChoice)return {ok:false,reason:'no-choice'};if(kind==='new'&&!validSelection(selected))return {ok:false,reason:'dna-selection'};const prior=copy(Save.data),oldId=a.id;let paid=0;
  if(kind==='new'){Save.data.lastIndividual={id:a.id,variant:a.variant,level:Math.max(1,Math.floor(Number(a.state?.lvl)||1)),retiredAt:Date.now()};Save.data.individual=fresh(selected)}
  else if(kind==='continue'){const s=a.state,q=recoveryQuote(s);if(q.cost>0&&balance>=q.cost&&Number(Save.data.resin)>=q.cost){paid=q.cost;Save.data.resin-=paid;s.hp=s.maxhp;for(const k of q.recoverableParts){s.anatomy335.parts[k].hp=100;s.anatomy335.parts[k].fracture=false}if(s.anatomy335)s.anatomy335.bleed=0}a.pendingChoice=false}
  else return {ok:false,reason:'invalid-choice'};
  if(Save.save()!==true){Save.data=prior;return {ok:false,reason:'save-failed'}}
  return {ok:true,kind,paid,oldId,id:Save.data.individual.id}}
 function newIndividual(ids=[]){if(!validSelection(ids))return null;const prior=copy(Save.data),a=fresh(ids);Save.data.individual=a;if(Save.save()!==true){Save.data=prior;return null}return a}
 return {fresh,ensure,collect,apply,capture,newIndividual,recoveryQuote,retreatLoss,choose,enforceLoss,rollBirth,validBirth,availableLineages,validSelection,expressionEffects,GRADES};
})();
window.__AZ_INDIVIDUAL=AZIndividual;
if(window.__AZ_ANATOMY335?.repair){const A=window.__AZ_ANATOMY335,repair=A.repair;A.repair=function(p){AZIndividual.enforceLoss(p);const out=repair.apply(this,arguments);AZIndividual.enforceLoss(p);return out}}
if(typeof Player==='function'){
 const recalc=Player.prototype.recalc;
 Player.prototype.recalc=function(init){const ratio=init?1:this.hp/Math.max(1,this.maxhp),out=recalc.apply(this,arguments),b=this.birthStats;if(b&&this.m){this.m.dmg*=b.dmg;this.m.spd*=b.spd;this.m.maxhp=Math.round(this.m.maxhp*b.hp);this.maxhp=this.m.maxhp;this.hp=init?this.maxhp:Math.min(this.maxhp,Math.max(1,Math.round(ratio*this.maxhp)))}applyBirthExpression(this);return out};
 function applyBirthExpression(p){const effects=AZIndividual.expressionEffects(p);for(const e of effects){if(!e.active)continue;const v=e.expression;if(e.stat==='dmg')p.m.dmg*=1+.012*v;else if(e.stat==='spd')p.m.spd*=1+.008*v;else if(e.stat==='dr')p.m.dr=Math.min(.7,p.m.dr+.006*v);else if(e.stat==='poison')p.m.poison+=.18*v;else if(e.stat==='crit')p.m.crit+=.006*v;else if(e.stat==='regenRoom')p.m.regenRoom+=.5*v}}
 const update=Player.prototype.update;Player.prototype.update=function(){AZIndividual.enforceLoss(this);const out=update.apply(this,arguments);AZIndividual.enforceLoss(this);return out}
}
if(typeof RunScene==='function'){
 const resume=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){const out=resume.apply(this,arguments),s=Save.data?.individual?.state;this.player.lostParts=Array.isArray(s?.lostParts)?s.lostParts.slice():[];AZIndividual.enforceLoss(this.player);return out};
 const finish=RunScene.prototype.finish;
 RunScene.prototype.finish=function(win,quit){const out=finish.apply(this,arguments);if(out===false||!this.done||this.training)return out;
  const loss=this.player?.__azRetreatLossOnce,m=UI.modal;
  if(quit&&loss&&m?.type==='result'&&Array.isArray(m.rows)&&!m.__azIndividualLossShown){m.__azIndividualLossShown=true;m.rows.splice(13,0,['철수 DNA 손실',`${loss.dna} · ${loss.sample?`${loss.sample.key} 표본 ${loss.sample.amount}`:'표본 없음'}`,COL.gold])}
  return out};
}
if(typeof HubScene==='function'){
 const enter=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const out=enter.apply(this,arguments),a=Save.data?.individual;if(!a?.pendingChoice){if(a&&!a.birthAnnounced){a.birthAnnounced=true;Save.save();const b=a.birth;HUD.say('새 개체 생산',a.birth.grade==='rare'?'#c9d6ee':'#c7bcb5',`${AZIndividual.GRADES[b.grade]} · Lv${b.level} · 몸체 변이 ${a.variant+1}/3`)}return out}
  openChoice(this);
  return out};
 function openChoice(scene){const a=Save.data.individual,quote=AZIndividual.recoveryQuote(a.state),cost=quote.cost;
  UI.open({type:'menu',title:'귀환 개체',y0:315,
   rows:()=>[{n:`같은 개체 이어가기 · 치료 ${cost} 수액${quote.lostParts.length?` · 영구 결손 ${quote.lostParts.length}부위`:''}`},{n:'새 개체 생산 · 기존 성장 포기'}],count:()=>2,
   onPick:i=>{if(i===1){openDnaSelection(scene);return}const result=AZIndividual.choose('continue',Save.data.resin);if(!result.ok){HUD.say('개체 선택 저장 실패','#ff8d9d','저장을 확인한 뒤 다시 시도하세요');return}
    UI.close();if(cost>0&&!result.paid)HUD.say('치료 없이 이어가기','#e9b782','수액 부족 · 부상 상태 유지');go(new HubScene())},esc:()=>{}})}
 function openDnaSelection(scene){const Q=window.__AZ_QUEEN_GENOME262,ids=AZIndividual.availableLineages(),selected=[];
  UI.open({type:'list',title:'새 개체 DNA 조합',line:'연구 완료 계통에서 최대 3종 · 전투 발현은 원정에서 진행',
   rows:()=>[{n:`생산 확정 · ${selected.length}종`,d:selected.length?selected.map(id=>Q.detail(id)?.name||id).join(' + '):'형질 없는 기본 개체',right:'확정'},
    ...ids.map(id=>({n:Q.detail(id)?.name||id,d:Q.detail(id)?.trait||'',right:selected.includes(id)?'선택됨':'추가'}))],count:()=>ids.length+1,
   onPick:i=>{if(i>0){const id=ids[i-1],at=selected.indexOf(id);if(at>=0)selected.splice(at,1);else if(selected.length<3)selected.push(id);else HUD.say('DNA 조합 상한','#e9b782','최대 3종까지 선택할 수 있습니다');return}
    const result=AZIndividual.choose('new',Save.data.resin,selected);if(!result.ok){HUD.say('개체 생산 저장 실패','#ff8d9d','선택과 저장을 확인하세요');return}UI.close();go(new HubScene())},
   esc:()=>openChoice(scene)});}
 const update=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyI')){const a=AZIndividual.ensure(),Q=window.__AZ_QUEEN_GENOME262,b=a.birth,lines=[`개체 ${a.id.slice(0,12)} · ${AZIndividual.GRADES[b.grade]} · Lv${this.player.lvl}`,`출생 체력 ${Math.round(b.stats.hp*100)}% · 공격 ${Math.round(b.stats.dmg*100)}% · 이동 ${Math.round(b.stats.spd*100)}%`,`몸체 변이 ${a.variant+1}/3`,...AZIndividual.expressionEffects(this.player).map(x=>`${Q?.detail?.(x.id)?.name||x.id} · 발현 ${x.expression}/3 · ${x.name}${x.active?'':' · 결손으로 비활성'}`)];
   if(!a.blueprint?.lineages?.length)lines.push('DNA 조합 없음');UI.open({type:'info',title:'현재 개체',lines,btn:'닫기',count:()=>1,onPick:()=>UI.close(),esc:()=>UI.close()});return}return update.apply(this,arguments)};
}
