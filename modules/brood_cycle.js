'use strict';
/* ANT//ZERO — Brood Salvage -> Incubation -> Promotion -> Field Deployment
   Retains existing nursery/companions/hive logistics and old v1/v2 checkpoints.
   Every irreversible mutation is saved atomically; no offline/free production. */
const AZBroodCycle=(()=>{
 const FAMILY=['leaf','weave','jaw','fire','army'];
 const KIND={egg:{name:'알',need:3,food:5,rate:.50},larva:{name:'애벌레',need:2,food:7,rate:.56},cocoon:{name:'고치',need:2,food:8,rate:.64},golden:{name:'황금 유충',need:1,food:13,rate:.22}};
 const RANK=['일개미','병정','숙련병','정예','장군'];
 const RARITY=[{name:'보통',color:'#e0cfb0'},{name:'희귀',color:'#80c7ff'},{name:'특이',color:'#d3a5ff'},{name:'변이',color:'#ffd36f'}];
 const TRAIT={leaf:'갑각',weave:'실샘',jaw:'도약',fire:'독샘',army:'돌격'};
 const ROLE={leaf:'guard',weave:'ranged',jaw:'scout',fire:'ranged',army:'guard'};
 const cap=40,maxCargo=8;
 const maxUnits=()=>window.__AZ_HIVE_PROGRESS263?.broodCap?.()||32;
 const blank=()=>({stock:[],units:[],selected:[],receipts:[],nextId:1,rescued:0,graduated:0});
 const number=(x,hi=999999)=>Number.isFinite(Number(x))?Math.max(0,Math.min(hi,Math.floor(Number(x)))):0;
 const validFamily=k=>FAMILY.includes(k)?k:'leaf';
 const safeKind=k=>KIND[k]?k:'egg';
 const sanitizeCargo=x=>Array.isArray(x)?x.slice(0,maxCargo).filter(v=>v&&KIND[v.kind]&&FAMILY.includes(v.family)).map(v=>({kind:v.kind,family:v.family})):[];
 const capStock=x=>Array.isArray(x)?x.slice(0,cap).filter(v=>v&&KIND[v.kind]&&FAMILY.includes(v.family)).map(v=>({kind:v.kind,family:v.family})):[];
 function normalize(raw){
  const o=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},s=blank();
  s.stock=capStock(o.stock);s.nextId=Math.max(1,number(o.nextId,100000000));
  const ids=new Set();
  if(Array.isArray(o.units))for(const v of o.units.slice(0,maxUnits())){
   if(!v||!Number.isInteger(v.id)||v.id<1||v.id>100000000||ids.has(v.id)||!FAMILY.includes(v.family)||!KIND[v.kind])continue;
   ids.add(v.id);const quality=number(v.quality,3),rank=number(v.rank,4),need=KIND[v.kind].need;
   const u={id:v.id,kind:v.kind,family:v.family,quality,rank,
    progress:number(v.progress,need),need,ready:v.ready===true||number(v.progress,need)>=need,
    gene:number(v.gene,4294967295),attempts:number(v.attempts,99)};
   // Royal faction lineage is stored on the brood member and survives reloads.
   if(typeof v.lineage==='string'&&window.__AZ_QUEEN_GENOME262?.validLineage?.(v.lineage))u.lineage=v.lineage;
   if(typeof v.rareGene==='string'&&window.__AZ_RARE_DNA283?.validGene?.(v.rareGene,u.lineage))u.rareGene=v.rareGene;
   if(u.lineage&&window.__AZ_FUSION285?.validFusion?.(v.fusion)&&v.fusion.donor!==u.lineage)u.fusion=window.__AZ_FUSION285.cleanFusion(v.fusion);
   s.units.push(u);
   s.nextId=Math.max(s.nextId,v.id+1);
  }
  const uniq=new Set();s.selected=Array.isArray(o.selected)?o.selected.filter(id=>{if(!ids.has(id)||uniq.has(id))return false;uniq.add(id);return true}).slice(0,4):[];
  s.receipts=Array.isArray(o.receipts)?o.receipts.filter(v=>typeof v==='string'&&/^[a-z0-9:_\/-]{2,82}$/i.test(v)).slice(-256):[];
  s.rescued=number(o.rescued,999999);s.graduated=number(o.graduated,999999);
  return s;
 }
 function state(){const S=Save.data;if(!S)return blank();S.brood=normalize(S.brood);return S.brood}
 function food(){return number(Save.data?.hiveOps?.stock?.food,120)}
 function slots(){return Math.min(4,2+number(Save.data?.upg?.slot,2))}
 function mature(s,id){return s.units.find(u=>u.id===id&&u.ready)}
 function unitName(u){const v=u.lineage&&window.__AZ_QUEEN_GENOME262?.detail?.(u.lineage),r=u.rareGene&&window.__AZ_RARE_DNA283?.recipe?.(u.rareGene);return `${u.fusion&&window.__AZ_FUSION285?.CASTES?.[u.fusion.caste]?window.__AZ_FUSION285.CASTES[u.fusion.caste].name+' · ':''}${r?.name||v?.name||ANT_COLONIES[u.family]?.name||u.family} · ${RANK[u.rank]}`}
 function unitLine(u){return `${unitName(u)} · ${RARITY[u.quality].name}`}
 function isSelected(u){return state().selected.includes(u.id)}
 function atomic(action){
  const S=Save.data;const before=JSON.stringify(state()),beforeFood=food(),beforeResin=S.resin;
  let r;try{r=action(state())}catch(e){r={ok:false,why:String(e?.message||e)}}
  if(!r?.ok){S.brood=JSON.parse(before);S.hiveOps.stock.food=beforeFood;S.resin=beforeResin;return r||{ok:false,why:'작업 실패'}}
  if(!Save.save()){
   S.brood=JSON.parse(before);S.hiveOps.stock.food=beforeFood;S.resin=beforeResin;
   return {ok:false,why:Save.lastError||'저장 실패 · 변경 내용 복구'};
  }
  return r;
 }
 function incubate(kind){
  return atomic(s=>{
   const i=s.stock.findIndex(v=>v.kind===kind);if(i<0)return{ok:false,why:'회수한 알·고치가 없습니다'};
   if(s.units.length>=maxUnits())return{ok:false,why:`보육실 최대 ${maxUnits()}개체`};
   const incubateFood=Math.max(1,KIND[kind].food-(window.__AZ_HIVE_PROGRESS263?.nutritionDiscount?.()||0));
   if(food()<incubateFood)return{ok:false,why:`식량 ${incubateFood} 필요 · 군체 작업반에서 생산하세요`};
   const b=s.stock.splice(i,1)[0];Save.data.hiveOps.stock.food-=incubateFood;
   const id=s.nextId++,gene=(Math.imul(id,2654435761)^(FAMILY.indexOf(b.family)+1)*0x61c88647^(b.kind==='golden'?0x5b91e:0))>>>0;
   const rng=mulberry32(gene),q=rng()+(kind==='golden'?0.50:kind==='cocoon'?0.18:0),quality=q>.985?3:q>.76?2:q>.46?1:0;
   const u={id,kind:b.kind,family:b.family,quality,rank:0,progress:0,need:KIND[kind].need,ready:false,gene,attempts:0};
   s.units.push(u);return{ok:true,unit:u};
  });
 }
 function feed(id){return atomic(s=>{
  const u=s.units.find(z=>z.id===id);if(!u||u.ready)return{ok:false,why:'이미 부화했거나 대상이 없습니다'};
  const cost=4;if(food()<cost)return{ok:false,why:'식량 4 필요'};
  Save.data.hiveOps.stock.food-=cost;u.progress=Math.min(u.need,u.progress+1);
  if(u.progress>=u.need){u.ready=true;s.graduated++}return{ok:true,unit:u};
 })}
 function promote(id){return atomic(s=>{
  const u=s.units.find(z=>z.id===id);if(!u||!u.ready)return{ok:false,why:'먼저 부화시켜야 합니다'};
  if(u.rank>=4)return{ok:false,why:'최대 계급'};
  const f=5+u.rank*5,res=18+u.rank*23;
  if(food()<f||Save.data.resin<res)return{ok:false,why:`식량 ${f} · 수액 ${res} 필요`};
  Save.data.hiveOps.stock.food-=f;Save.data.resin-=res;
  const chance=u.rank===0?1:Math.min(.85,[1,.67,.43,.27][u.rank]*(1+.15*u.quality)+Math.min(.18,u.attempts*.06));
  const rng=mulberry32((u.gene^(Math.imul(u.attempts+1,0x7f4a7c15))^u.rank*233)|0);
  const success=rng()<chance;u.attempts++;
  if(success){u.rank++;u.attempts=0}
  return{ok:true,success,rank:u.rank,unit:u,chance};
 })}
 function toggle(id){return atomic(s=>{
  const u=mature(s,id);if(!u)return{ok:false,why:'부화한 개체만 출전 가능합니다'};
  if(s.selected.includes(id)){s.selected=s.selected.filter(z=>z!==id);return{ok:true,selected:false}}
  if(s.selected.length>=slots())return{ok:false,why:`출전 슬롯 최대 ${slots()}개`};
  s.selected.push(id);return{ok:true,selected:true};
 })}
 function checkReceipt(run,node){return`${String(run.hiveRunId||`legacy:${run.campaign||'origin'}:${run.map?.layers?.[0]?.[0]?.seed||0}`).slice(0,55)}/${number(node.id,999)}`}
 function progress(run){if(!run||run.training||!run.node||!['combat','elite','midboss','boss','golden'].includes(run.node.type))return{ok:false,why:'전투방만 성장'};
  const key=checkReceipt(run,run.node);if(state().receipts.includes(key))return{ok:false,why:'이미 처리된 방'};
  return atomic(s=>{
   if(s.receipts.includes(key))return{ok:false,why:'중복 성장'};
   s.receipts.push(key);if(s.receipts.length>256)s.receipts.shift();let progressed=0,hatched=0;
   for(const u of s.units){if(u.ready)continue;
    u.progress=Math.min(u.need,u.progress+1);progressed++;
    if(u.progress>=u.need){u.ready=true;hatched++;s.graduated++}
   }
   return{ok:true,progressed,hatched};
  });
 }
 function onBreak(w,prop){
  const run=G.sc;
  if(!(run instanceof RunScene)||run.training||run.world!==w||!['egg','cocoon','golden'].includes(prop.kind))return false;
  const R=mulberry32(((prop.lootSeed|0)^(w.seed|0)^0x35a41d7f)|0);
  if(R()>=KIND[prop.kind].rate)return false;
  const inWorld=(w.pickups||[]).filter(pk=>pk.type==='brood'&&!pk.dead).length;
  const hold=(run.broodCargo||[]).length;
  if(inWorld+hold>=maxCargo)return false;
  const pk=new Pickup('brood',prop.x,prop.y,1);
  pk.broodKind=prop.kind==='cocoon'&&R()<.45?'larva':prop.kind;pk.family=validFamily(run.roomFamily);pk.mag=false;
  w.pickups.push(pk);return true;
 }
 function deliver(run,win,quit){
  const cargo=sanitizeCargo(run.broodCargo);const taken=win?cargo:quit?cargo.slice(0,Math.ceil(cargo.length/2)):[];
  if(run.training||!taken.length)return{ok:false,count:0};
  const key=String(run.hiveRunId||`legacy:${run.campaign||'origin'}:${run.map?.layers?.[0]?.[0]?.seed||0}`).slice(0,70)+':return';
  let n=0;const result=atomic(s=>{
   if(s.receipts.includes(key))return{ok:false,why:'이미 귀환 처리됨'};
   const room=Math.max(0,cap-s.stock.length);
   const items=taken.slice(0,room);s.stock.push(...items);n=items.length;s.rescued+=n;
   s.receipts.push(key);if(s.receipts.length>256)s.receipts.shift();return{ok:true,count:n};
  });
  return result.ok?{ok:true,count:n}:result;
 }
 // Keep the existing role/caste system; brood members occupy slots first, then classic companions fill gaps.
 function currentSelected(){const s=state();return s.selected.map(id=>mature(s,id)).filter(Boolean).slice(0,slots())}
 function applyMember(c,u,preserve=false){
  c.broodId=u.id;c.broodFamily=u.family;c.broodRank=u.rank;c.broodQuality=u.quality;
  const oldHp=c.maxHp||1,ratio=preserve?c.hp/oldHp:1;
  const factor=1+.09*u.rank+.06*u.quality;
  c.maxHp=Math.round(c.maxHp*factor);c.hp=Math.min(c.maxHp,Math.max(1,Math.round(c.maxHp*ratio)));
  c.lvl=Math.max(c.lvl,1+Math.floor(u.rank/2));
  if(u.lineage)window.__AZ_QUEEN_GENOME262?.mutateCompanion?.(c,u);
  if(u.rareGene)window.__AZ_RARE_DNA283?.mutateCompanion?.(c,u);
  if(u.fusion)window.__AZ_FUSION285?.mutateCompanion?.(c,u);
  return c;
 }
 function compose(p,existing){
  const selected=currentSelected(),out=selected.map((u,i)=>applyMember(new Companion(window.__AZ_FUSION285?.roleFor?.(u.fusion)||ROLE[u.family],i,p),u));
  const count=slots(),base=Array.isArray(existing)?existing:[];
  for(const c of base){if(out.length>=count)break;if(c.broodId)continue;c.slot=out.length;out.push(c)}
  return out;
 }
 function hubSync(hub){if(!(hub instanceof HubScene))return;hub.comps=compose(hub.player,Save.data.loadout.slice(0,slots()).map((r,i)=>new Companion(r,i,hub.player)));hub.world.comps=hub.comps}
 function msg(r,hub,done){if(!r?.ok){Sfx.play('deny');HUD.say('보육 작업 불가','#ff8d9d',r?.why||'자원을 확인하세요')}else{Sfx.play('pick');HUD.say('보육실 작업 완료','#a8eccc',done||'다음 출정 준비')};hubSync(hub);return r}
 function openUnit(hub,id){
  const s=state(),u=s.units.find(z=>z.id===id);if(!u)return open(hub);
  const options=()=>{
   const r=state().units.find(z=>z.id===id),ready=r.ready;
   const feedCost=ready?0:4,promoFood=5+r.rank*5,promoRes=18+r.rank*23;
   return [
    {n:ready?`성장 완료 · ${RANK[r.rank]}`:`먹이 공급 · 성장 ${r.progress}/${r.need}`,d:ready?'전투방 클리어로 성장하며 바로 편성 가능':`식량 ${feedCost} → 성장 1칸 진행`,right:ready?'부화':'급여',off:ready},
    {n:isSelected(r)?'원정 편성 해제':'출전 친위대에 편성',d:`${TRAIT[r.family]} 형질 · ${RARITY[r.quality].name} · ${RANK[r.rank]} · 출전 중 능력 적용`,right:isSelected(r)?'해제':'편성',off:!ready},
    {n:`승급 훈련 · ${RANK[r.rank]}${r.rank<4?' → '+RANK[r.rank+1]:''}`,d:r.rank===0?'첫 승급은 성공 확정':`식량 ${promoFood}, 수액 ${promoRes} · 상위 계급은 확률 승급`,right:r.rank>=4?'최대':`식량 ${promoFood} / 수액 ${promoRes}`,off:!ready||r.rank>=4},
    {n:'다른 개체 보기',d:'보육실 명단으로 돌아갑니다',right:'뒤로'}
   ];
  };
  UI.open({type:'list',title:`개체 #${id} · ${unitName(u)}`,line:window.__AZ_FUSION285?.describe?.(u)||`${RARITY[u.quality].name} · ${TRAIT[u.family]} 계열 · 계급은 게임적 각색`,npc:'npc_nurse',currency:()=>`식량 ${food()} · 수액 ${Save.data.resin}`,rows:options,count:()=>4,
   onPick:i=>{
    if(i===3){open(hub);return}
    const r=i===0?feed(id):i===1?toggle(id):promote(id);
    const note=i===2&&r.ok?(r.success?'승급 성공!':'훈련 실패 · 다음 도전 확률 보정'):'보육·편성 상태 갱신';
    msg(r,hub,note);openUnit(hub,id);
   },esc:()=>open(hub)});
 }
 function open(hub){
  const rows=()=>{
   const s=state(),a=[{n:'기본 친위대 편성 · 기존 시스템',d:'기존 수호병·사수·의무병 등 구매/교체 메뉴',right:'편성',kind:'old'}];
   const q=window.__AZ_COMPANION_RULE306?.quote?.();if(q?.count)a.push({n:`부상 친위대 치료·충원 · ${q.count}개체`,d:`다음 출정 전 편성 회복 · 식량 ${q.food}, 수액 ${q.resin}`,right:'치료',kind:'replenish'});
   for(const k of Object.keys(KIND)){
    const n=s.stock.filter(v=>v.kind===k).length;
    a.push({n:`노획 ${KIND[k].name} · ${n}개`,d:`먹이 저장고 식량 ${KIND[k].food}으로 보육 시작 · 자동 진행은 전투방 클리어`,right:n?`부화 ${KIND[k].food}식량`:'미보유',off:!n,kind:'start',k});
   }
   for(const u of s.units){a.push({n:`#${u.id} ${unitName(u)}  ${s.selected.includes(u.id)?'◆ 출전':''}`,d:u.ready?`${RARITY[u.quality].name} · ${TRAIT[u.family]} 형질 · 승급/편성 가능`:`${KIND[u.kind].name} · 부화 ${u.progress}/${u.need}`,right:u.ready?'성장 관리':'보육 중',kind:'unit',id:u.id})}
   a.push({n:'돌아가기',d:'보육실을 나갑니다',kind:'exit'});return a;
  };
  UI.open({type:'list',title:'보육실 · 약탈 개체 성장과 병단',line:`노획 알·고치 → 식량 보육 → 승급 → 출전 · 현재 ${state().selected.length}/${slots()}개체 편성`,npc:'npc_nurse',currency:()=>`보육 식량 ${food()} · 수액 ${Save.data.resin}`,rows,count:()=>rows().length,
   onPick:i=>{
    const r=rows()[i];if(!r||r.kind==='exit'){UI.close();return}
    if(r.kind==='old'){originalNursery(hub);const modal=UI.modal;if(modal?.onPick){const pick=modal.onPick;modal.onPick=function(){const v=pick.apply(this,arguments);hubSync(hub);return v}}return}
    if(r.kind==='replenish'){msg(window.__AZ_COMPANION_RULE306.replenish(),hub,'부상 친위대를 치료하고 다음 원정 편성을 복구했습니다');open(hub);return}
    if(r.kind==='start'){msg(incubate(r.k),hub,'새로운 알·고치를 보육실에 입고했습니다');open(hub);return}
    if(r.kind==='unit')return openUnit(hub,r.id);
   },esc:()=>UI.close()});
 }
 const originalNursery=openNursery;
 openNursery=function(hub){return open(hub)};
 // Fresh spawn must recompose before an entry checkpoint with the correct brood units.
 const enter0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){
  this.broodCargo=sanitizeCargo(this.o?.resume?.broodCargo);
  const r=enter0.apply(this,arguments);
  if(!this.o?.resume&&!this.training){
   this.comps=compose(this.player,this.comps);
   this.world.comps=this.comps;
   if(!this.snapshot('entry'))HUD.say('친위 편성 저장 확인 필요','#ff9898',Save.lastError||'저장 창을 확인하세요');
  }
  return r;
 };
 // Snapshot captures cargo before existing HiveKit transactional Save.save wrapper commits.
 const snap0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(){const outer=Save.save,run=this;
  Save.save=function(){if(Save.data?.run)Save.data.run.broodCargo=sanitizeCargo(run.broodCargo);return outer.apply(this,arguments)};
  try{return snap0.apply(this,arguments)}finally{Save.save=outer}
 };
 // Compatible with old saves: brood pickups are a new optional type; save schema remains v2.
 const collect0=RunScene.prototype.collect;
 RunScene.prototype.collect=function(pk){
  if(pk.type!=='brood')return collect0.call(this,pk);
  this.broodCargo=sanitizeCargo(this.broodCargo);
  if(this.broodCargo.length>=maxCargo)return;
  const b={kind:safeKind(pk.broodKind),family:validFamily(pk.family)};
  this.broodCargo.push(b);
  FX.text(this.player.x,this.player.y-23,`노획 ${KIND[b.kind].name}`,'#ffe2ac',true);
  Sfx.play('pick');
  HUD.say('생체 전리품 회수','#ffe2ac',`${KIND[b.kind].name} · ${ANT_COLONIES[b.family]?.name||b.family} · ${this.broodCargo.length}/${maxCargo}`);
 };
 const finish0=RunScene.prototype.finish;
 RunScene.prototype.finish=function(win,quit){
  if(this.done||this.training)return finish0.apply(this,arguments);
  const old=Save.save,run=this;let delivered=0,attempted=false;
  Save.save=function(){
   // Do not commit brood separately from reward/cleared run metadata.
   if(attempted)return old.apply(this,arguments);
   attempted=true;const S=Save.data,previous=JSON.stringify(state());
   const cargo=sanitizeCargo(run.broodCargo),taken=win?cargo:quit?cargo.slice(0,Math.ceil(cargo.length/2)):[];
   if(taken.length){const st=state(),key=String(run.hiveRunId||`legacy:${run.campaign||'origin'}:${run.map?.layers?.[0]?.[0]?.seed||0}`).slice(0,70)+':return';
    if(!st.receipts.includes(key)){
     const items=taken.slice(0,Math.max(0,cap-st.stock.length));st.stock.push(...items);st.rescued+=items.length;delivered=items.length;
     st.receipts.push(key);if(st.receipts.length>256)st.receipts.shift();
    }
   }
   const ok=old.apply(this,arguments);
   if(!ok){S.brood=JSON.parse(previous);delivered=0}
   return ok;
  };
  try{const r=finish0.apply(this,arguments);
   if(delivered&&UI.modal?.type==='result'){
    UI.modal.rows.splice(8,0,['본진 회수',`${delivered}개 알·고치`,'#ffe2ac']);
   }
   return r;
  }finally{Save.save=old}
 };
 // Each combat chamber yields exactly one incubation tick per expedition receipt.
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(){const was=this.cleared;const r=clear0.apply(this,arguments);
  if(!was&&this.cleared&&!this.training){const d=progress(this);if(d.ok&&d.hatched)HUD.say('본진 보육 성공','#aaffd3',`${d.hatched}개체 부화 완료 · 다음 허브에서 편성`)}
  return r;
 };
 const state0=Companion.prototype.state;
 Companion.prototype.state=function(){const r=state0.call(this);if(this.broodId)r.broodId=this.broodId;return r};
 const restore0=Companion.prototype.restore;
 Companion.prototype.restore=function(o){restore0.call(this,o);
  if(Number.isInteger(o?.broodId)){
   const u=mature(state(),o.broodId);
   if(u&&(window.__AZ_FUSION285?.roleFor?.(u.fusion)||ROLE[u.family])===this.role)applyMember(this,u,true);
  }
 };
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,ang,kb,o={}){
  if(o.compSlot!==undefined&&o.src!=='poison'){
   const c=G.sc?.comps?.[o.compSlot];if(c?.broodId){
    const rank=number(c.broodRank,4),quality=number(c.broodQuality,3);
    d*=1+.14*rank+.065*quality;
    if(c.broodFamily==='fire')o={...o,poison:true};
    if(c.broodFamily==='jaw'&&!this.D.rankMidboss&&!this.D.eliteGate&&this.type!=='queen'&&rank>=2)this.stun=Math.max(this.stun,0.10+rank*0.03);
   }
  }
  return hurt0.call(this,d,ang,kb,o);
 };
 const draw0=Companion.prototype.draw;
 Companion.prototype.draw=function(ctx){draw0.call(this,ctx);if(!this.broodId)return;
  const col=ANT_COLONIES[this.broodFamily]?.color||'#e5c887';
  ctx.save();ctx.fillStyle=col;ctx.globalAlpha=this.down?0.4:0.92;
  ctx.fillRect(Math.round(this.x-3),Math.round(this.y+3),7,2);
  for(let i=0;i<Math.min(4,this.broodRank);i++)ctx.fillRect(Math.round(this.x-4+i*3),Math.round(this.y-19),2,2);
  if(this.broodQuality>=2){ctx.strokeStyle='#f5daff';ctx.strokeRect(Math.round(this.x-6),Math.round(this.y-11),12,11)}ctx.restore();
 };
 const enterHub0=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const r=enterHub0.apply(this,arguments);hubSync(this);return r};
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(x){hud0.call(this,x);if(this.broodCargo?.length){
  T(x,`노획 생체 표본  ${this.broodCargo.length}/${maxCargo}  ·  승리 시 전량, 중도 귀환 시 절반 회수`,26,306,{s:13,c:'#ffe0ad',b:false});
 }};
 const def0=Save.def;
 Save.def=function(){const d=def0.apply(this,arguments);d.brood=blank();return d};
 const load0=Save.load;
 Save.load=function(){const r=load0.apply(this,arguments);if(this.data)this.data.brood=normalize(this.data.brood);return r};
 const api={version:'6.0-brood',KIND,RANK,RARITY,TRAIT,ROLE,blank,normalize,sanitizeCargo,state,food,slots,incubate,feed,promote,toggle,progress,onBreak,deliver,hubSync,compose,openUnit,open,get selected(){return currentSelected()}};
 window.__AZ_BROOD_LOOP=api;
 return api;
})();
