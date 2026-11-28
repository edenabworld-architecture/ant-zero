/* ANT//ZERO v26.2 — Faction victory -> royal specimen -> lineage research -> living brood.
 * The existing 23 selectable expeditions, v26.1 queen, brood, territory and combat
 * remain authoritative. No artwork substitution, no new enemy roster or free genes.
 */
(()=>{
'use strict';
if(window.__AZ_QUEEN_GENOME262)return;
const VERSION='26.2-faction-genetics';
const TARGET=window.__AZ_TARGET200,QUEEN=window.__AZ_QUEEN_NEST261,BROOD=window.__AZ_BROOD_LOOP;
if(!TARGET||!QUEEN||!BROOD)throw new Error('v26.2 needs v26.1 queen + brood + registered 23 target colonies');
/* Explicit role and tactics, NOT a biological claim about these fantasy factions.
 * Each enemy faction has its own named genetic imprint; six combat specialisms
 * share bounded effects until bespoke native animation is approved. */
const LINEAGES={
 thorn_savanna:['army','bulwark','가시 전열'],tideglass_littoral:['weave','dash','조석 기동'],
 fungal_ossuary:['leaf','toxin','포자 저항'],ashen_hellforge:['fire','assault','적열 공격'],
 abyssal_gravecurrent:['jaw','bulwark','심해 압력'],mana_bloom_canopy:['weave','sustain','수림 재생'],
 gehenna:['fire','assault','게헨나 공세'],mycel:['leaf','toxin','균사 대응'],
 tide:['weave','dash','조수 항법'],geode:['jaw','bulwark','결정 갑각'],
 abyss:['jaw','scout','심연 감각'],echo:['jaw','scout','진동 탐지'],
 dune:['army','dash','사막 항법'],rune:['jaw','assault','룬 각인'],
 raider:['army','scout','약탈 정찰'],venom:['fire','toxin','산액 분비'],
 blast:['fire','assault','희생 돌파'],rime:['leaf','bulwark','서리 방패'],
 storm:['weave','dash','뇌운 기동'],ruin:['army','bulwark','석상 진형'],
 bloom:['weave','sustain','꽃가루 공생'],tar:['leaf','toxin','점착 분비'],
 little_fire:['fire','scout','소형 척후']
};
const ROLES={assault:'돌격',bulwark:'갑각',toxin:'분비',dash:'기동',scout:'척후',sustain:'지원'};
const valid=id=>Object.prototype.hasOwnProperty.call(LINEAGES,id)&&!!TARGET.COLONIES[id];
const names=()=>TARGET.keys.filter(valid);
if(names().length!==23)throw new Error('v26.2 faction registry mismatch: expected 23, found '+names().length);
const name=id=>TARGET.COLONIES[id]?.name||id;
const detail=id=>{if(!valid(id))return null;const [family,specialism,trait]=LINEAGES[id];return{id,name:name(id),family,specialism,trait,color:TARGET.COLONIES[id].color||'#d9e7d9'}};
const n=(v,max=999999)=>Number.isFinite(+v)?Math.max(0,Math.min(max,Math.floor(+v))):0;
const initial=()=>({version:1,samples:{},learned:{},produced:{},victories:{},receipts:[],history:[]});
function normalize(raw){const x=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},r=initial();
 for(const id of names()){
  const samples=n(x.samples?.[id],99),learned=n(x.learned?.[id],1),produced=n(x.produced?.[id],99999),victories=n(x.victories?.[id],99999);
  if(samples)r.samples[id]=samples;if(learned)r.learned[id]=1;
  if(produced)r.produced[id]=produced;if(victories)r.victories[id]=victories;
 }
 r.receipts=Array.isArray(x.receipts)?x.receipts.filter(z=>typeof z==='string'&&z.length>=2&&z.length<=110).slice(-256):[];
 r.history=Array.isArray(x.history)?x.history.filter(z=>z&&valid(z.id)&&['victory','research','birth'].includes(z.type)).slice(-48).map(z=>({id:z.id,type:z.type})):[];
 return r;
}
function state(){if(!Save.data)return initial();if(!Save.data.queenGenome262)Save.data.queenGenome262=initial();return Save.data.queenGenome262}
const def0=Save.def;Save.def=function(){const s=def0.apply(this,arguments);s.queenGenome262=initial();return s};
const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data)this.data.queenGenome262=normalize(this.data.queenGenome262);return out};
function atomic(fn){const S=Save.data;if(!S)return{ok:false,why:'저장 데이터가 없습니다'};
 const snapshot=JSON.stringify({queenGenome262:S.queenGenome262,brood:S.brood,resin:S.resin,hiveOps:S.hiveOps});
 let result;try{result=fn()}catch(e){result={ok:false,why:String(e?.message||e)}}
 if(!result?.ok||!Save.save()){
  const old=JSON.parse(snapshot);for(const k of Object.keys(old))S[k]=old[k];
  return{ok:false,why:result?.why||Save.lastError||'저장 실패 · 재화/유전자 되돌림'};
 }
 return result;
}
function award(id,runKey){if(!valid(id))return{ok:false,why:'해당 군체의 연구 슬롯이 없습니다'};
 return atomic(()=>{const s=state(),key=String(runKey||'').slice(0,110);
  if(key.length<2||s.receipts.includes(key))return{ok:false,why:'이미 수령한 원정 표본'};
  s.receipts.push(key);s.receipts=s.receipts.slice(-256);
  s.samples[id]=Math.min(99,(s.samples[id]||0)+1);s.victories[id]=(s.victories[id]||0)+1;
  s.history.unshift({id,type:'victory'});s.history=s.history.slice(0,48);
  return{ok:true,id,first:s.victories[id]===1};
 });
}
function research(id){return atomic(()=>{const s=state();if(!valid(id))return{ok:false,why:'미등록 군체 유전자'};
 if(s.learned[id])return{ok:false,why:'이미 영구 계승한 군체'};
 if(!s.samples[id])return{ok:false,why:'해당 군체를 원정에서 승리하여 표본을 확보하세요'};
 if(!QUEEN.roomOpen('research'))return{ok:false,why:'먼저 개미굴 연구실을 굴착해야 합니다'};
 const cost=Math.max(13,25-4*(window.__AZ_HIVE_PROGRESS263?.level?.('research')||0));
 if((Save.data.resin||0)<cost)return{ok:false,why:`계통 연구 수액 ${cost} 필요`};
 Save.data.resin-=cost;s.samples[id]--;s.learned[id]=1;
 s.history.unshift({id,type:'research'});s.history=s.history.slice(0,48);
 return{ok:true,id};
 });}
function birth(id){return atomic(()=>{const s=state();if(!valid(id)||!s.learned[id])return{ok:false,why:'먼저 해당 군체 유전자를 연구·계승하세요'};
 if(!QUEEN.roomOpen('nursery'))return{ok:false,why:'친위대를 생산할 보육실을 굴착해야 합니다'};
 const b=BROOD.state(),food=Save.data.hiveOps?.stock;
 if(!b||!food)return{ok:false,why:'보육 시설 또는 식량 공급이 준비되지 않았습니다'};
 const limit=window.__AZ_HIVE_PROGRESS263?.broodCap?.()||32;
 if(b.units.length>=limit)return{ok:false,why:`보육실 개체 수 ${limit}/${limit} · 기존 친위대를 편성하세요`};
 const PRICE_FOOD=Math.max(10,18-(window.__AZ_HIVE_PROGRESS263?.nutritionDiscount?.()||0)),PRICE_RESIN=26;
 if((food.food||0)<PRICE_FOOD||(Save.data.resin||0)<PRICE_RESIN)return{ok:false,why:`식량 ${PRICE_FOOD}, 수액 ${PRICE_RESIN} 필요`};
 food.food-=PRICE_FOOD;Save.data.resin-=PRICE_RESIN;
 const geneId=b.nextId++,spec=detail(id),gene=(Math.imul(geneId,2654435761)^Math.imul(names().indexOf(id)+1,0x61c88647))>>>0;
 const u={id:geneId,kind:'egg',family:spec.family,quality:(gene>>>8)%10===0?2:1,rank:0,progress:3,need:3,ready:true,gene,attempts:0,lineage:id};
 b.units.push(u);b.graduated++;
 s.produced[id]=(s.produced[id]||0)+1;s.history.unshift({id,type:'birth'});s.history=s.history.slice(0,48);
 return{ok:true,unit:u,id};
 });}
function mutateCompanion(c,u){if(!c||!u||!valid(u.lineage))return c;
 const d=detail(u.lineage);c.broodLineage=d.id;c.broodLineageTrait=d.trait;
 // Supports all existing ranks and old save rehydration; don't modify base gear stats.
 const bonus=d.specialism==='bulwark'?.17:d.specialism==='sustain'?.13:.07;
 c.maxHp=Math.max(1,Math.round(c.maxHp*(1+bonus)));c.hp=Math.min(c.maxHp,Math.max(1,Math.round(c.hp*(1+bonus))));
 return c;
}
const hurt0=Enemy.prototype.hurt;
Enemy.prototype.hurt=function(d,a,k,o){const c=(o?.src==='comp'&&Number.isInteger(o.compSlot))?G.sc?.comps?.[o.compSlot]:null;
 const imprint=c?.broodLineage,rec=valid(imprint)?detail(imprint):null;
 if(rec){
  const mult={assault:1.16,bulwark:1.04,toxin:1.08,dash:1.10,scout:1.13,sustain:1.06}[rec.specialism]||1;
  d*=mult;
  if(rec.specialism==='toxin'&&Math.random()<.2)o={...o,poison:true};
  if(rec.specialism==='scout'&&!this.D?.eliteGate&&!this.D?.rankMidboss&&this.type!=='queen'&&Math.random()<.12)this.stun=Math.max(this.stun||0,.12);
 }
 return hurt0.call(this,d,a,k,o);
};
function statusText(){const s=state();return `계승 ${names().filter(id=>s.learned[id]).length}/23 · 표본 ${Object.values(s.samples).reduce((a,b)=>a+b,0)}개 · 왕실 특화산란 ${Object.values(s.produced).reduce((a,b)=>a+b,0)}회`}
function inform(title,r,hub,message){try{if(r.ok){Sfx.play('buy');HUD.say(title,'#b0ebcb',message);BROOD.hubSync?.(hub)}
 else{Sfx.play('deny');HUD.say('왕실 계승 불가','#efa8a8',r.why)}}catch(e){}return r}
function openRegistry(hub,mode){const ids=names(),s=state(),type=mode==='research'?'연구':'산란';
 const rows=()=>ids.map(id=>{const d=detail(id),have=n(state().samples[id],99),learned=!!state().learned[id];
  const researchCost=Math.max(13,25-4*(window.__AZ_HIVE_PROGRESS263?.level?.('research')||0));
  const foodCost=Math.max(10,18-(window.__AZ_HIVE_PROGRESS263?.nutritionDiscount?.()||0));
  const facility=mode==='research'?QUEEN.roomOpen('research'):QUEEN.roomOpen('nursery');
  const enough=mode==='research'?(Save.data.resin||0)>=researchCost:(Save.data.resin||0)>=26&&(Save.data.hiveOps?.stock?.food||0)>=foodCost;
  const eligible=mode==='research'?!learned&&have>0:learned;
  const ready=eligible&&facility&&enough;
  const status=mode==='research'?(learned?'계승 완료':!have?'승리 표본 필요':!facility?'연구실 굴착 필요':!enough?'수액 부족':`표본 1 · 수액 ${researchCost}`):(!learned?'연구 계승 필요':!facility?'보육실 굴착 필요':!enough?'식량·수액 부족':`식량 ${foodCost} · 수액 26`);
  return{n:d.name,d:`${d.trait} · ${ROLES[d.specialism]}형 · ${d.family} 계통 · ${learned?'영구 계승':`표본 ${have}개`} · ${status}`,
   right:status,rc:ready?d.color:'#798188',off:!eligible};
 }).concat([{n:'왕실 계승실로 돌아가기',d:'기존 여왕 산실도 계속 사용할 수 있습니다',right:'뒤로'}]);
 UI.open({type:'list',title:`군체 유전자 ${type} · 23개 군체`,line:`${statusText()} · ${type==='연구'?'연구실 필요':'보육실 필요'} · 계승하려는 종족을 선택하세요`,npc:'npc_nurse',
 currency:()=>`수액 ${Save.data?.resin||0} · 식량 ${Save.data?.hiveOps?.stock?.food||0}`,rows,count:()=>rows().length,
 onPick:i=>{if(i>=ids.length)return openQueen(hub);const id=ids[i],r=mode==='research'?research(id):birth(id);
  inform(mode==='research'?'군체 유전 계승':'특화 개체 부화',r,hub,r.ok?`${name(id)} · ${mode==='research'?'생산법 영구 해금':'친위대에 편성 가능'}`:'');openRegistry(hub,mode);
 },esc:()=>openQueen(hub)});
}
function openQueen(hub){const s=state(),rows=()=>[
 {n:'23개 군체 표본 연구 · 여왕 계승',d:`${statusText()} · 정복한 적의 계통을 새로운 병종으로`,right:'연구',rc:'#9fe0c8'},
 {n:'계승한 군체의 특화 개체 산란',d:'각 군체의 유전자 흔적을 가진 친위대를 즉시 생산',right:'부화',rc:'#e2c898'},
 {n:'기본 5계통 봉헌·산란 / 지하 굴착',d:'기존 v26.1 여왕 산실 기능 전체 유지',right:'기본 산실',rc:'#aab9e9'},
 {n:'개미굴 시설 업그레이드 · 본진 성장',d:'굴방 생산·연구·병종·원정 효과를 강화',right:'성장',rc:'#9bdcb8'},
 {n:'친위대 / 보육실 편성',d:'계통별 개체를 편성하고 출정',right:'편성',rc:'#9cc8dc'},
 {n:'군체 본부',d:'원정·영토·외교·생산·기록',right:'본부',rc:'#d7a5a5'},
 {n:'나가기',d:'개미굴로 돌아가기',right:'닫기'}];
 UI.open({type:'list',title:'여왕 산실 · 제0군체 유전자 계승',line:`${statusText()} · 여왕에게 봉헌한 DNA를 병종으로 계승합니다`,npc:'npc_nurse',rows,count:()=>rows().length,
 currency:()=>`수액 ${Save.data?.resin||0} · 연구실 ${QUEEN.roomOpen('research')?'개통':'미개통'}`,onPick:i=>{
  if(i===0)return openRegistry(hub,'research');if(i===1)return openRegistry(hub,'birth');if(i===2)return QUEEN.openQueen(hub);
  if(i===3)return window.__AZ_HIVE_PROGRESS263?.openUpgrades?.(hub);if(i===4)return BROOD.open(hub);if(i===5)return window.__AZ_HIVE_NEXUS224?.openNexus?.(hub)||HiveHQ.open(hub);UI.close();
 },esc:()=>UI.close()});
}
const interact0=HubScene.prototype.interact;
HubScene.prototype.interact=function(id){if(id==='queen'){try{Sfx.play('click')}catch(e){}return openQueen(this)}return interact0.apply(this,arguments)};
const finish0=RunScene.prototype.finish;
RunScene.prototype.finish=function(win,quit){const out=finish0.apply(this,arguments);
 if(!win||quit||this.training||!this.done||!valid(this.target)||this.__az262Awarded)return out;
 // 'done' matters: the diplomacy module can defer finishing until a decision.
 this.__az262Awarded=true;
 const runId=String(this.hiveRunId||`legacy:${Save.data?.stats?.runs||0}:${this.target}`),receipt=`faction262:${runId}:${this.target}`;
 const r=award(this.target,receipt);
 if(r.ok&&UI.modal?.type==='result'&&Array.isArray(UI.modal.rows))UI.modal.rows.splice(3,0,['왕실 유전 표본',`${name(this.target)} +1 · 산실에서 연구`,detail(this.target).color]);
 else if(!r.ok&&r.why!=='이미 수령한 원정 표본'){try{HUD.say('유전 표본 저장 실패','#ff9aa1',r.why)}catch(e){}}
 return out;
};
window.__AZ_QUEEN_GENOME262={version:VERSION,LINEAGES,ROLES,names,validLineage:valid,detail,state,normalize,award,research,birth,mutateCompanion,openQueen,openRegistry};
})();
