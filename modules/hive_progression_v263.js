/* ANT//ZERO v26.3 — large-system underground facilities / real gameplay economy.
 * Uses Claude's v26.0 geometry unchanged, v26.2 queen/brood/warfront authoritative.
 * Facility effects occur ONLY during actual runs, research, and valid room clears;
 * no idle-time farming, no art replacement, and no reimplementation of old systems. */
(()=>{
'use strict';
if(window.__AZ_HIVE_PROGRESS263)return;
const VERSION='26.3';
const DEF={
 medic:{name:'의무실',branch:'sanctuary',color:'#7fe5ad',desc:l=>`원정 최대 체력 +${8*l} · 왕실 생존 지원`},
 merchant:{name:'상인 굴',branch:'storehouse',color:'#f6c57f',desc:l=>`원정 수액 획득 +${4*l}%`},
 nursery:{name:'보육실',branch:'sanctuary',color:'#f5a8c2',desc:l=>`보육 상한 ${32+l*4}개체 · 산란/부화 식량 -${l}`},
 forge:{name:'갑각 대장간',branch:'command',color:'#ee9470',desc:l=>`원정 공격 피해 +${3*l}%`},
 research:{name:'연구실',branch:'command',color:'#94e8ef',desc:l=>`원정 경험치 +${6*l}% · 23군체 연구비 -${4*l} 수액`},
 training:{name:'훈련장',branch:'command',color:'#e6d290',desc:l=>`원정 친위대 공격 피해 +${5*l}%`},
 archive:{name:'기록 보관소',branch:'storehouse',color:'#bea9ef',desc:l=>`전투방 클리어 생산 식량·섬유 +${l*1}씩`}
};
const KEYS=Object.keys(DEF),MAX=3;
const BASE_COST=[{resin:45,shards:0,food:0},{resin:110,shards:1,food:8},{resin:210,shards:3,food:14}];
const HQ_REQ=[1,3,6];
const amount=(v,hi=3)=>Number.isFinite(Number(v))?Math.min(hi,Math.max(0,Math.floor(Number(v)))):0;
const blank=()=>({schema:1,rooms:{},purchases:0});
function norm(raw){const r=blank(),x=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 for(const id of KEYS){const v=amount(x.rooms?.[id]);if(v)r.rooms[id]=v}
 r.purchases=amount(x.purchases,100000);return r;
}
function state(){if(!Save.data)return blank();if(!Save.data.hiveProgress263)Save.data.hiveProgress263=blank();return Save.data.hiveProgress263}
function level(id){return DEF[id]?amount(state().rooms[id]):0}
function open(id){return !!window.__AZ_QUEEN_NEST261?.roomOpen?.(id)}
function hq(){return window.__AZ_HIVE_V41?.state?.()||{command:0,sanctuary:0,storehouse:0}}
function hqTotal(){const v=hq();return (v.command||0)+(v.sanctuary||0)+(v.storehouse||0)}
function price(id){if(!DEF[id])return null;const lv=level(id);if(lv>=MAX)return null;
 const c=BASE_COST[lv],branch=DEF[id].branch,support=amount(hq()[branch]);
 // Existing headquarters gives a bounded construction discount instead of a second unrelated economy.
 return{resin:Math.max(1,Math.ceil(c.resin*(1-.04*support))),shards:c.shards,food:c.food};
}
function digCost(id,base){const idBranch={medic:'sanctuary',merchant:'storehouse',nursery:'sanctuary',forge:'command',research:'command',training:'command',archive:'storehouse'};
 const baseNum=Number(base);if(!idBranch[id]||!Number.isFinite(baseNum))return base;
 return Math.max(1,Math.ceil(baseNum*(1-.04*amount(hq()[idBranch[id]]))));
}
function broodCap(){return 32+4*level('nursery')}
function nutritionDiscount(){return level('nursery')}
function productionBonus(){return level('archive')}
function purchase(id){const S=Save.data;if(!S||!DEF[id])return{ok:false,why:'유효하지 않은 개미굴 시설'};
 if(!open(id))return{ok:false,why:'이 굴방을 먼저 굴착해야 합니다'};
 const lv=level(id);if(lv>=MAX)return{ok:false,why:'시설이 최고 단계입니다'};
 if(hqTotal()<HQ_REQ[lv])return{ok:false,why:`본부 발전 ${HQ_REQ[lv]}/9 이상 필요 (현재 ${hqTotal()}/9)`};
 const p=price(id),food=S.hiveOps?.stock;
 if(!food)return{ok:false,why:'군체 식량 공급이 준비되지 않았습니다'};
 if((S.resin||0)<p.resin||(S.shards||0)<p.shards||(food.food||0)<p.food)
  return{ok:false,why:`수액 ${p.resin} · 갑각 ${p.shards} · 식량 ${p.food} 필요`};
 // Capture the full resource slice to roll back in-memory on storage quota failures.
 const previous=JSON.stringify({resin:S.resin,shards:S.shards,hiveOps:S.hiveOps,hiveProgress263:S.hiveProgress263});
 try{
  S.resin-=p.resin;S.shards-=p.shards;food.food-=p.food;state().rooms[id]=lv+1;state().purchases++;
  if(!Save.save())throw Error(Save.lastError||'저장에 실패했습니다');
  return{ok:true,id,level:lv+1,price:p};
 }catch(e){const before=JSON.parse(previous);for(const k of Object.keys(before))S[k]=before[k];return{ok:false,why:String(e?.message||e)}}
}
function openUpgrades(hub){if(!Save.data)return false;
 const rows=()=>[...KEYS.map(id=>{const d=DEF[id],lv=level(id),p=price(id),built=open(id),ready=hqTotal()>=HQ_REQ[Math.min(2,lv)];
  const status=lv>=MAX?'최고':!built?'미굴착':!ready?'본부 선행':`강화 ${p.resin} 수액`;
  const dline=lv>=MAX?d.desc(lv):`${d.desc(lv)} → ${d.desc(lv+1)}${p?` · 비용 ${p.resin} 수액 / ${p.shards} 갑각 / ${p.food} 식량`:''}`;
  return{n:`${d.name} · Lv ${lv}/${MAX}${built?'':' [굴착 필요]'}`,d:dline,right:status,rc:built?d.color:'#86838a',off:lv>=MAX||!built||!ready,id};
 }),{n:'본부 시설 업그레이드 · 관제/정원/보급',d:`기존 HQ ${hqTotal()}/9 · 굴방 경제와 할인 연계`,right:'본부'},{n:'굴착·새 방 개통',d:'통로와 굴방을 실제로 개통합니다',right:'굴착'},{n:'여왕 계승실로 돌아가기',d:'봉헌·산란·친위대 편성',right:'뒤로'}];
 UI.open({type:'list',title:'지하 개미굴 · 시설 성장',line:`본부 ${hqTotal()}/9 · 굴착된 방 개별 강화 · 시설 Lv1/2/3 본부 필요 ${HQ_REQ.join('/')}`,
 npc:'npc_forge',currency:()=>`수액 ${Save.data?.resin||0} · 갑각 ${Save.data?.shards||0} · 식량 ${Save.data?.hiveOps?.stock?.food||0}`,
 rows,count:()=>rows().length,onPick:i=>{
  if(i<KEYS.length){const id=KEYS[i],r=purchase(id);if(r.ok){try{Sfx.play('buy');HUD.say(`${DEF[id].name} Lv ${r.level}`,'#a8f0d0',DEF[id].desc(r.level))}catch(e){}}
  else{try{Sfx.play('deny');HUD.say('시설 강화 불가','#ffa5aa',r.why)}catch(e){}}return openUpgrades(hub)}
  if(i===KEYS.length){UI.close();return HiveHQ.openBuild(hub)}
  if(i===KEYS.length+1)return window.__AZ_QUEEN_NEST261?.openDig?.(hub);
  return window.__AZ_QUEEN_GENOME262?.openQueen?.(hub)||window.__AZ_QUEEN_NEST261?.openQueen?.(hub)||UI.close();
 },esc:()=>window.__AZ_QUEEN_GENOME262?.openQueen?.(hub)||window.__AZ_QUEEN_NEST261?.openQueen?.(hub)||UI.close()});return true;
}
// Schema extends Save.def/load chain; raw older profiles keep all earned rooms and lineage.
const def0=Save.def;Save.def=function(){const r=def0.apply(this,arguments);r.hiveProgress263=blank();return r};
const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data)this.data.hiveProgress263=norm(this.data.hiveProgress263);return out};
// Stat layer applies once per recalc, after all legacy HQ, gene, expedition and kit buffs.
const recalc0=Player.prototype.recalc;
Player.prototype.recalc=function(init){const ret=recalc0.apply(this,arguments);
 if(!(G.sc instanceof RunScene)||!this.m)return ret;
 const medical=8*level('medic'),prior=Math.max(1,this.maxhp);
 if(medical){this.m.hp+=medical;this.m.maxhp+=medical;this.maxhp+=medical;this.hp=init?this.maxhp:Math.min(this.maxhp,Math.max(1,Math.round(this.hp*this.maxhp/prior)))}
 this.m.resin*=1+.04*level('merchant');
 this.m.dmg*=1+.03*level('forge');
 this.m.xp*=1+.06*level('research');
 this.m.comp*=1+.05*level('training');
 return ret;
};
// A completed room can have gameplay effects despite Claude still developing its replacement visual art.
const api={version:VERSION,ROOMS:DEF,KEYS,HQ_REQ,BASE_COST,norm,state,level,hqTotal,price,digCost,broodCap,nutritionDiscount,productionBonus,purchase,openUpgrades,verify:()=>({levels:KEYS.map(k=>[k,level(k)]),hq:hqTotal(),broodCap:broodCap(),productionBonus:productionBonus()})};
window.__AZ_HIVE_PROGRESS263=api;
})();
