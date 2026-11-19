'use strict';
/* ANT//ZERO v28.5 — D10: queen caste laboratories / two-lineage living brood.
 * 23 eligible primary genomes x 22 secondary genomes x six specialised castes.
 * All production happens at the actual nest with paid resources and persistent brood.
 * No simulated enemy boss or unreleased Q-001..Q-073 DNA is awarded here.
 */
(()=>{
if(window.__AZ_FUSION285)return;
const BASE=window.__AZ_QUEEN_GENOME262,RARE=window.__AZ_RARE_DNA283,QUEEN=window.__AZ_QUEEN_NEST261,BROOD=window.__AZ_BROOD_LOOP;
if(!BASE||!RARE||!QUEEN||!BROOD)throw Error('D10 requires D08/D09 queen genome and living brood');
const V='28.5-queen-caste-fusion',IDS=BASE.names(),IDSET=new Set(IDS);
const CASTES=Object.freeze({
 vanguard:{name:'성채 호위병',role:'guard',color:'#b4e5a8',nameShort:'성채',effect:'군단 피해 경감 · 아군 보호'},
 lancer:{name:'파쇄 돌격병',role:'guard',color:'#f6c48c',nameShort:'파쇄',effect:'중갑 파쇄 · 경직'},
 spitter:{name:'산액 사격병',role:'ranged',color:'#b6f58d',nameShort:'산액',effect:'원거리 산액 · 둔화'},
 skirmisher:{name:'그림자 유격병',role:'scout',color:'#bcaef9',nameShort:'유격',effect:'우회 공격 · 연쇄타'},
 seer:{name:'신경 표식병',role:'ranged',color:'#a5dcff',nameShort:'표식',effect:'표적 각인 · 합동 집중'},
 nurse:{name:'여왕 양육병',role:'medic',color:'#f0b9db',nameShort:'양육',effect:'지속 치유 · 부상자 구조'}
});
const CIDS=Object.keys(CASTES);
const n=(v,max=999999)=>Number.isFinite(Number(v))?Math.max(0,Math.min(max,Math.floor(Number(v)))):0;
const t=(v)=>Number.isFinite(Number(v))?Math.max(0,Math.min(1e8,Number(v))):0;
const validFusion=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&IDSET.has(v.donor)&&CIDS.includes(v.caste)&&n(v.level,3)>=1;
const cleanFusion=v=>validFusion(v)?{donor:v.donor,caste:v.caste,level:n(v.level,3)}:null;
const seed=()=>({version:1,doctrines:{},produced:0,ledger:[],attempts:0});
function normalize(raw){const r=seed(),a=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 for(const c of CIDS){const lv=n(a.doctrines?.[c],3);if(lv)r.doctrines[c]=lv;}
 r.produced=n(a.produced);r.attempts=n(a.attempts);
 r.ledger=Array.isArray(a.ledger)?a.ledger.filter(z=>z&&IDSET.has(z.primary)&&IDSET.has(z.donor)&&CIDS.includes(z.caste)&&Number.isInteger(z.id)).slice(-60).map(z=>({id:z.id,primary:z.primary,donor:z.donor,caste:z.caste,tier:['basic','rare','royal'].includes(z.tier)?z.tier:'basic'})):[];
 return r;
}
function state(){const S=Save.data;if(!S)return seed();if(!S.casteFusion285)S.casteFusion285=seed();return S.casteFusion285}
const def0=Save.def;Save.def=function(){const v=def0.apply(this,arguments);v.casteFusion285=seed();return v};
const load0=Save.load;Save.load=function(){const r=load0.apply(this,arguments);if(this.data)this.data.casteFusion285=normalize(this.data.casteFusion285);return r};
function atomic(fn){const S=Save.data;if(!S)return{ok:false,why:'군체 저장이 준비되지 않았습니다'};
 const snap=JSON.stringify({casteFusion285:S.casteFusion285,brood:S.brood,resin:S.resin,hiveOps:S.hiveOps});
 let r;try{r=fn()}catch(e){r={ok:false,why:String(e?.message||e)}}
 if(!r?.ok||!Save.save()){const b=JSON.parse(snap);for(const k of Object.keys(b))S[k]=b[k];return{ok:false,why:r?.why||Save.lastError||'저장 실패: 수액·식량·유전자·알 복원'}}
 return r;
}
function unlockedCount(){return IDS.filter(id=>!!BASE.state().learned[id]).length}
function research(caste){return atomic(()=>{
 const c=CASTES[caste],s=state();if(!c)return{ok:false,why:'등록되지 않은 유전 계급'};
 if(!QUEEN.roomOpen('research'))return{ok:false,why:'연구실 굴착이 필요합니다'};
 if(unlockedCount()<2)return{ok:false,why:'서로 다른 정규 군체 DNA 2종을 먼저 계승하세요'};
 const current=n(s.doctrines[caste],3);if(current===3)return{ok:false,why:'계급 연구 3단계가 완료되었습니다'};
 const cost=55+current*58,food=14+current*18;
 if(n(Save.data.resin)<cost||n(Save.data.hiveOps?.stock?.food)<food)return{ok:false,why:`연구 비용: 수액 ${cost} · 식량 ${food}`} ;
 Save.data.resin-=cost;Save.data.hiveOps.stock.food-=food;s.doctrines[caste]=current+1;s.attempts++;
 return{ok:true,caste,level:current+1,cost:{resin:cost,food}};
});}
function parent(g){if(typeof g!=='string')return null;const x=g.split(':');if(x.length!==2||!IDSET.has(x[1]))return null;
 if(x[0]==='basic')return{id:x[1],tier:'basic'};
 if(!['rare','royal'].includes(x[0])||!RARE.validGene(g,x[1]))return null;
 return{id:x[1],tier:x[0]};}
function price(tier,level){const rate=tier==='royal'?3:tier==='rare'?2:1;return {resin:42+rate*20+level*16,food:18+rate*10+level*7};}
function produce(primaryGene,donor,caste){return atomic(()=>{
 const p=parent(primaryGene),c=CASTES[caste],s=state(),lv=n(s.doctrines[caste],3);
 if(!p||!c||!IDSET.has(donor)||donor===p.id)return{ok:false,why:'서로 다른 두 정규 군체의 유전자를 지정하세요'};
 if(!lv)return{ok:false,why:'해당 계급의 융합 연구부터 완료하세요'};
 if(!QUEEN.roomOpen('research')||!QUEEN.roomOpen('nursery'))return{ok:false,why:'연구실과 보육실 개통이 필요합니다'};
 if(!BASE.state().learned[p.id]||!BASE.state().learned[donor])return{ok:false,why:'부모 양측 군체의 영구 DNA 계승이 필요합니다'};
 if(p.tier!=='basic'&&!RARE.state().learned[primaryGene])return{ok:false,why:'희귀/왕실 DNA는 실제 원정 표본으로 영구 계승해야 합니다'};
 const b=BROOD.state(),max=window.__AZ_HIVE_PROGRESS263?.broodCap?.()||32;
 if(b.units.length>=max)return{ok:false,why:`보육실 한도 ${max}개체`};
 const cost=price(p.tier,lv);if(n(Save.data.resin)<cost.resin||n(Save.data.hiveOps?.stock?.food)<cost.food)
  return{ok:false,why:`융합 산란 비용: 수액 ${cost.resin} · 식량 ${cost.food}`};
 Save.data.resin-=cost.resin;Save.data.hiveOps.stock.food-=cost.food;
 const id=b.nextId++,family=BASE.detail(p.id).family,donorSeed=IDS.indexOf(donor)+1;
 const gene=(Math.imul(id,0x9e3779b1)^Math.imul(IDS.indexOf(p.id)+1,0x61c88647)^Math.imul(donorSeed,0x5bd1e995)^Math.imul(CIDS.indexOf(caste)+1,0x27d4eb2d))>>>0;
 const quality=p.tier==='royal'?3:p.tier==='rare'?Math.max(2,Math.min(3,lv)):Math.min(3,Math.max(1,lv));
 const u={id,kind:'egg',family,quality,rank:p.tier==='royal'?1:0,progress:3,need:3,ready:true,gene,attempts:0,lineage:p.id,
  fusion:{donor,caste,level:lv}};
 if(p.tier!=='basic')u.rareGene=primaryGene;
 b.units.push(u);b.graduated++;
 s.produced++;s.ledger.push({id,primary:p.id,donor,caste,tier:p.tier});s.ledger=s.ledger.slice(-60);
 return{ok:true,unit:u,cost,caste,primary:p.id,donor};
});}
function roleFor(f){return CASTES[f?.caste]?.role||null;}
function describe(u){const f=cleanFusion(u?.fusion);if(!f)return'';
 const name=BASE.detail(f.donor)?.name||f.donor;
 return `${CASTES[f.caste].name} Lv${f.level} · 부혈통 ${name} · ${CASTES[f.caste].effect}`;
}
function mutateCompanion(c,u){const f=cleanFusion(u?.fusion);if(!c||!f||!IDSET.has(u?.lineage)||u.lineage===f.donor)return c;
 // The companion is fresh on field assignment/restore. Never write into brood's base values.
 const p=BASE.detail(u.lineage),d=BASE.detail(f.donor);if(!p||!d)return c;
 c.broodFusion={...f};c.broodFusionName=CASTES[f.caste].name;
 const tier=u.rareGene?.startsWith('royal:')?2:u.rareGene?.startsWith('rare:')?1:0;
 const hpFactor=1+(f.caste==='vanguard'?.16:.04)+.035*f.level+.022*tier;
 const before=c.maxHp||1,ratio=Math.max(0,Math.min(1,(c.hp||before)/before));
 c.maxHp=Math.round(before*hpFactor);c.hp=Math.max(1,Math.min(c.maxHp,Math.round(c.maxHp*ratio)));
 c.__az285Affinity=p.family===d.family?'native':'cross';c.__az285DonorRole=d.specialism;
 return c;
}
function active(c){const f=c?.broodFusion,sc=G.sc;
 return !!f&&!c.down&&sc instanceof RunScene&&!sc.training&&!sc.done&&sc.world&&sc.comps?.includes(c)&&validFusion(f);
}
const stats={casts:{},hit:0,guard:0,healed:0,marks:0,extra:0};
const add=(name)=>{stats.casts[name]=(stats.casts[name]||0)+1};
const hurt0=Enemy.prototype.hurt;
Enemy.prototype.hurt=function(d,angle,kb,o){
 const slot=Number.isInteger(o?.compSlot)?o.compSlot:-1;
 const c=slot>=0&&(o?.src==='comp'||o?.src==='proj')?G.sc?.comps?.[slot]:null;
 if(!active(c)||this.dead||this.spawnT>0)return hurt0.apply(this,arguments);
 const f=c.broodFusion,now=Number.isFinite(G.sc.elapsed)?G.sc.elapsed:0,lev=f.level||1;
 const pow=1+lev*.055+(c.__az285Affinity==='cross'?.05:.035);
 // On-hit synergy is flat bounded and uses the same existing enemy phase gates.
 if(f.caste==='lancer')d*=1.14+lev*.07;
 else if(f.caste==='skirmisher')d*=1.085+lev*.045;
 else if(f.caste==='spitter')o={...o,poison:true};
 if(this.__az285Mark&&this.__az285Mark.until>now&&this.type!=='queen'&&this.__az285Mark.owner!==c.broodId)d*=1+Math.min(.21,.065*this.__az285Mark.level);
 d*=pow;
 if(f.caste==='vanguard'&&now>=(c.__az285Next||0)){c.__az285GuardUntil=now+2.5;const allies=G.sc.comps.filter(z=>z&&!z.down&&Math.hypot(z.x-c.x,z.y-c.y)<85);
  for(const a of allies)a.__az285GuardUntil=Math.max(a.__az285GuardUntil||0,now+1.2);c.__az285Next=now+4.5;stats.guard++;add('vanguard');}
 if(f.caste==='lancer'&&this.type!=='queen'&&!this.D?.eliteGate&&!this.D?.rankMidboss&&now>=(c.__az285Next||0)){
  this.stun=Math.max(this.stun||0,.13+lev*.055);c.__az285Next=now+1.9;add('lancer');}
 if(f.caste==='spitter'&&this.type!=='queen'&&now>=(c.__az285Next||0)){
  this.__az284SlowUntil=Math.max(this.__az284SlowUntil||0,now+1.2);this.__az284SlowMul=Math.min(this.__az284SlowMul||1,.83-lev*.055);
  c.__az285Next=now+2.6;add('spitter');}
 if(f.caste==='seer'&&now>=(c.__az285Next||0)&&this.type!=='queen'){
  this.__az285Mark={until:now+2.8+lev*.7,level:lev,owner:c.broodId};c.__az285Next=now+3.6;stats.marks++;add('seer');}
 if(f.caste==='nurse'&&now>=(c.__az285Next||0)){
  const allies=G.sc.comps.filter(z=>z&&!z.down&&z.hp<z.maxHp&&Math.hypot(z.x-c.x,z.y-c.y)<130).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp);
  const heal=2+lev*3;if(allies[0]){allies[0].hp=Math.min(allies[0].maxHp,allies[0].hp+heal);stats.healed+=heal;}
  if(G.sc.player?.hp<G.sc.player?.maxhp&&Math.hypot(G.sc.player.x-c.x,G.sc.player.y-c.y)<135)G.sc.player.heal?.(Math.max(1,lev),false);
  c.__az285Next=now+3.5;add('nurse');}
 // The secondary parent has a different inheritable combat imprint independent of caste.
 if(now>=(c.__az285DonorNext||0)&&this.type!=='queen'){
  const role=c.__az285DonorRole;if(role==='toxin')this.pois=Math.max(this.pois||0,.25+.14*lev);
  if(role==='dash')this.stun=Math.max(this.stun||0,.08);
  if(role==='scout')this.__az285Mark={until:now+1.4,level:1,owner:c.broodId};
  if(role==='bulwark')c.__az285GuardUntil=Math.max(c.__az285GuardUntil||0,now+1.0);
  if(role==='sustain')c.hp=Math.min(c.maxHp,c.hp+2+lev);
  if(role==='assault')d*=1.04+.025*lev;
  c.__az285DonorNext=now+3.9;
 }
 const result=hurt0.call(this,d,angle,kb,o);if(result!==false)stats.hit++;
 if(result!==false&&f.caste==='skirmisher'&&now>=(c.__az285Next||0)){
  c.__az285Next=now+2.7;
  const next=G.sc.world.enemies.find(e=>e!==this&&!e.dead&&e.spawnT<=0&&e.type!=='queen'&&Math.hypot(e.x-this.x,e.y-this.y)<48);
  if(next){next.hurt(Math.min(11,4+lev*2),Math.atan2(next.y-c.y,next.x-c.x),25,{src:'fusion285'});stats.extra++;add('skirmisher');}
 }
 return result;
};
// An actual medic cannot attack by design: let the caste perform a timed heal
// in the LIVE companion update loop, not via an artificial on-hit simulation.
// Vanguard protection likewise works while defending, even without hitting.
const compUpdate0=Companion.prototype.update;
Companion.prototype.update=function(dt,w,p,mode){const out=compUpdate0.apply(this,arguments);
 if(mode!=='run'||!active(this)||!w||!p)return out;
 const f=this.broodFusion,now=Number.isFinite(G.sc.elapsed)?G.sc.elapsed:0;
 if(now<(this.__az285PassiveNext||0))return out;
 if(f.caste==='nurse'){
  const mates=G.sc.comps.filter(z=>z&&!z.down&&z.hp<z.maxHp&&Math.hypot(z.x-this.x,z.y-this.y)<145);
  mates.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp);
  const downed=G.sc.comps.find(z=>z!==this&&z.down&&Math.hypot(z.x-this.x,z.y-this.y)<105);
  if(downed)downed.downT=Math.max(0,downed.downT-2.4-.7*f.level);
  if(mates[0]){const amount=5+f.level*3;mates[0].hp=Math.min(mates[0].maxHp,mates[0].hp+amount);stats.healed+=amount;}
  if(p.hp<p.maxhp&&Math.hypot(p.x-this.x,p.y-this.y)<130)p.heal(Math.max(2,f.level*2),false);
  if(mates.length||downed||p.hp<p.maxhp){try{FX.ring(this.x,this.y,22,CASTES.nurse.color,.38,1)}catch(_){}}
  this.__az285PassiveNext=now+Math.max(2.8,4.0-.3*f.level);add('nurse');
 }else if(f.caste==='vanguard'){
  for(const mate of G.sc.comps){if(!mate||mate.down||Math.hypot(mate.x-this.x,mate.y-this.y)>85)continue;
   mate.__az285GuardUntil=Math.max(mate.__az285GuardUntil||0,now+.95+.28*f.level);}
  this.__az285PassiveNext=now+1.35;add('vanguard');
 }
 return out;
};
const compHurt0=Companion.prototype.hurt;
Companion.prototype.hurt=function(d){const now=G.sc instanceof RunScene?(G.sc.elapsed||0):0;
 if(active(this)&&now<(this.__az285GuardUntil||0)){d*=.80;stats.guard++;}
 return compHurt0.call(this,d);
};
const state0=Companion.prototype.state;
Companion.prototype.state=function(){const s=state0.apply(this,arguments);if(this.broodFusion){s.az285Next=t(this.__az285Next);s.az285DonorNext=t(this.__az285DonorNext);s.az285GuardUntil=t(this.__az285GuardUntil);s.az285PassiveNext=t(this.__az285PassiveNext);}return s};
const restore0=Companion.prototype.restore;
Companion.prototype.restore=function(s){const r=restore0.apply(this,arguments);if(this.broodFusion&&s){const bound=Number.isFinite(G.sc?.elapsed)?G.sc.elapsed+30:999999;
  for(const [a,b] of [['__az285Next','az285Next'],['__az285DonorNext','az285DonorNext'],['__az285GuardUntil','az285GuardUntil'],['__az285PassiveNext','az285PassiveNext']])this[a]=Math.min(bound,t(s[b]));}return r;};
const draw0=Companion.prototype.draw;
Companion.prototype.draw=function(ctx){const result=draw0.apply(this,arguments);if(!this.broodFusion||!ctx)return result;
 const color=CASTES[this.broodFusion.caste]?.color||'#bde1bc';try{ctx.save();ctx.globalAlpha=this.down?.3:.85;ctx.strokeStyle=color;ctx.lineWidth=1;
  // A small caste chevron below the actual D09 native species sprite, never repaint it.
  const x=Math.round(this.x),y=Math.round(this.y);ctx.beginPath();ctx.moveTo(x-5,y+9);ctx.lineTo(x,y+12);ctx.lineTo(x+5,y+9);ctx.stroke();ctx.restore();}catch(e){try{ctx.restore()}catch(_){}}return result;};
function currency(){return `수액 ${Save.data?.resin||0} · 식량 ${Save.data?.hiveOps?.stock?.food||0} · 보육 ${BROOD.state().units.length}/${window.__AZ_HIVE_PROGRESS263?.broodCap?.()||32}`;}
function tell(result,hub,title){try{Sfx.play(result.ok?'buy':'deny');HUD.say(result.ok?title:'왕실 융합 실패',result.ok?'#a9f0c4':'#f5a2a6',result.ok?`#${result.unit?.id||''} ${CASTES[result.caste]?.name||''} · 출전 편성 가능`:result.why);if(result.ok)BROOD.hubSync?.(hub)}catch(e){}return result}
function researchMenu(hub){const rows=()=>CIDS.map(id=>{const lv=state().doctrines[id]||0,c=CASTES[id];return{n:`${c.name} · 연구 ${lv}/3`,d:`${c.effect} · ${lv<3?`다음 단계 수액 ${55+lv*58}·식량 ${14+lv*18}`:'완성'}`,right:lv>=3?'최대':'연구',rc:c.color,off:lv>=3};}).concat([{n:'유전 계급실로 돌아가기',d:'생산 설계 및 여왕 산란',right:'뒤로'}]);
 UI.open({type:'list',title:'여왕 유전 계급 연구 · 6계급 × 3단계',line:'정규 원정에서 연구한 서로 다른 군체 DNA 2종 필요 · 연구실 가동',npc:'npc_nurse',currency,rows,count:()=>rows().length,
 onPick:i=>{if(i>=CIDS.length)return open(hub);tell(research(CIDS[i]),hub,'계급 교리 심화');researchMenu(hub)},esc:()=>open(hub)});
}
function choosePrimary(hub){const base=IDS.filter(id=>BASE.state().learned[id]);const list=base.flatMap(id=>['basic','rare','royal'].filter(t=>t==='basic'||RARE.state().learned[t+':'+id]).map(t=>({gene:`${t}:${id}`,name:`${t==='basic'?'기본':t==='rare'?'희귀':'왕실'} · ${BASE.detail(id).name}`,id})));
 const rows=()=>list.map(v=>({n:v.name,d:`계통 ${BASE.detail(v.id).family} · 주혈통 · 부혈통은 다른 군체 DNA 필수`,right:'선택',rc:BASE.detail(v.id).color})).concat([{n:'돌아가기',d:'유전 계급실',right:'뒤로'}]);
 UI.open({type:'list',title:'이종 유전 조합 · 주혈통 선택',line:`계승 군체 ${base.length}/23 · 기본/희귀/왕실에 따라 생산 비용·능력 상이`,npc:'npc_nurse',currency,rows,count:()=>rows().length,
 onPick:i=>i<list.length?chooseDonor(hub,list[i].gene):open(hub),esc:()=>open(hub)});
}
function chooseDonor(hub,primary){const p=parent(primary),list=IDS.filter(id=>id!==p?.id&&BASE.state().learned[id]);
 const rows=()=>list.map(id=>{const d=BASE.detail(id);return{n:d.name,d:`${d.trait} · ${d.specialism} 계급 · 유전 각인`,right:'결합',rc:d.color}}).concat([{n:'주혈통 다시 선택',d:'선택 단계로 돌아가기',right:'뒤로'}]);
 UI.open({type:'list',title:'이종 유전 조합 · 부혈통 선택',line:`주혈통 ${BASE.detail(p?.id)?.name||''} · 다른 군체의 이미 계승한 유전자만 사용`,npc:'npc_nurse',currency,rows,count:()=>rows().length,
 onPick:i=>i<list.length?chooseCaste(hub,primary,list[i]):choosePrimary(hub),esc:()=>choosePrimary(hub)});
}
function chooseCaste(hub,primary,donor){const p=parent(primary),list=CIDS;
 const rows=()=>list.map(id=>{const c=CASTES[id],lv=state().doctrines[id]||0,cost=price(p.tier,lv);return{n:`${c.name} · ${lv}/3`,d:`${c.effect} · 수액 ${cost.resin} · 식량 ${cost.food}`,right:lv?'산란':'미연구',rc:c.color,off:!lv}}).concat([{n:'부혈통 다시 선택',d:'군체 유전자를 다시 고르기',right:'뒤로'}]);
 UI.open({type:'list',title:'여왕의 이종 계급 산란 · 최종 결정',line:`${BASE.detail(p.id).name} × ${BASE.detail(donor).name} · 실제 살아 있는 개체를 생산`,npc:'npc_nurse',currency,rows,count:()=>rows().length,
 onPick:i=>{if(i>=list.length)return chooseDonor(hub,primary);const r=tell(produce(primary,donor,list[i]),hub,'이종 융합 개체 탄생');chooseCaste(hub,primary,donor)},esc:()=>chooseDonor(hub,primary)});
}
function open(hub){const s=state(),studied=CIDS.filter(c=>s.doctrines[c]).length;
 const rows=()=>[
 {n:'6계급 연구·3단계 심화',d:`계급 연구 ${studied}/6 · 전술 발현과 특수 능력 강화`,right:'연구',rc:'#a9dacc'},
 {n:'주혈통 × 부혈통 · 여왕 산란',d:`계승 ${unlockedCount()}/23 · 기본/희귀/왕실 3단계 · 이종 혼성 생산`,right:'생산',rc:'#e9c7a2'},
 {n:'혼성 친위대 · 보육실 편성',d:`생산 ${s.produced}개체 · 기존 지휘·전투·저장 유지`,right:'편성',rc:'#b8cbfb'},
 {n:'기존 왕실 계승실로 돌아가기',d:'73종 여왕 설계 도감·희귀/왕실 표본 연구 유지',right:'뒤로'}];
 UI.open({type:'list',title:'여왕 계급 유전 융합 · D10',line:'두 종족의 실제 계승 DNA를 결합하여 각기 다른 6개 특수 전투 계급을 산란합니다',npc:'npc_nurse',currency,rows,count:()=>rows().length,
 onPick:i=>i===0?researchMenu(hub):i===1?choosePrimary(hub):i===2?BROOD.open(hub):RARE.openQueen(hub),esc:()=>RARE.openQueen(hub)});
}
window.__AZ_FUSION285={version:V,CASTES,IDS,validFusion,cleanFusion,normalize,state,unlockedCount,research,parent,price,produce,roleFor,describe,mutateCompanion,stats,open,researchMenu,choosePrimary,chooseDonor,chooseCaste};
})();
