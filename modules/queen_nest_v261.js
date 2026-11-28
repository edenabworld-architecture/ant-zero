/* ANT//ZERO v26.1 — Royal genome + underground excavation
   Retains the v25.9 brood, HQ, warfront and storage; no art replacements. */
(()=>{
'use strict';
if(window.__AZ_QUEEN_NEST261)return;
const VERSION='26.1';
const FAMILIES=['leaf','weave','jaw','fire','army'];
const KIND={egg:'알',larva:'애벌레',cocoon:'고치',golden:'황금 유충'};
const COLORS={leaf:'#99d78e',weave:'#95dda8',jaw:'#e5b36e',fire:'#ee8880',army:'#a3baf2'};
const NAMES={leaf:'잎꾼 계통',weave:'베짜기 계통',jaw:'덫턱 계통',fire:'불개미 계통',army:'군대개미 계통'};
const ROOMS=[
 {id:'board',name:'원정 게시판',t:0},{id:'home',name:'여왕 산실',t:0},
 {id:'medic',name:'의무실',t:1},{id:'merchant',name:'상인 굴',t:1},
 {id:'nursery',name:'보육실',t:2},{id:'forge',name:'갑각 대장간',t:2},
 {id:'research',name:'연구실',t:3},{id:'training',name:'훈련장',t:3},
 {id:'archive',name:'기록 보관소',t:4}
];
const DIG_PRICE={medic:30,merchant:30,nursery:65,forge:65,research:110,training:110,archive:165};
let rev=0;
const nonneg=(v,max)=>Number.isFinite(+v)?Math.max(0,Math.min(max,Math.floor(+v))):0;
const fresh=()=>({version:1,digs:[],traits:{},offered:0,produced:0,records:[]});
function normalize(raw,oldSave){
 const x=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{},o=fresh();
 o.digs=Array.isArray(x.digs)?[...new Set(x.digs.filter(id=>ROOMS.some(r=>r.id===id&&r.t>0)))]:[];
 // Legacy colonies already invested in HQ; never relock their earned facilities.
 if(!raw&&oldSave){let lv=0;for(const k of ['command','sanctuary','storehouse'])lv+=nonneg(oldSave.hive?.[k],3);
  o.digs=ROOMS.filter(r=>r.t>0&&lv>=[0,1,3,5,7][r.t]).map(r=>r.id);
 }
 for(const f of FAMILIES){const v=nonneg(x.traits?.[f],999);if(v)o.traits[f]=v}
 o.offered=nonneg(x.offered,1000000);o.produced=nonneg(x.produced,1000000);
 o.records=Array.isArray(x.records)?x.records.slice(-40).filter(z=>z&&FAMILIES.includes(z.family)&&KIND[z.kind]).map(z=>({family:z.family,kind:z.kind})):[];
 return o;
}
function state(){const S=Save.data;if(!S)return fresh();if(!S.queenNest261)S.queenNest261=fresh();return S.queenNest261}
function roomOpen(id){return !!Save.data?.queenNest261?.digs?.includes(id)}
function tierOpen(t){return ROOMS.some(r=>r.t===t&&roomOpen(r.id))}
function hatchResource(){return window.__AZ_BROOD_LOOP?.state?.()}
function foodStock(){try{return window.__AZ_HIVE_LOGISTICS_V42?.state?.().stock}catch(e){return null}}
function atomic(change){
 const S=Save.data;if(!S)return{ok:false,why:'저장 상태가 없습니다'};
 const before=JSON.stringify({queenNest261:S.queenNest261,brood:S.brood,hiveOps:S.hiveOps,resin:S.resin,shards:S.shards,forgeGear:S.forgeGear,frontResearch:S.frontResearch});
 let out;try{out=change()}catch(e){out={ok:false,why:String(e?.message||e)}}
 if(!out?.ok||!Save.save()){
  const b=JSON.parse(before);for(const k of Object.keys(b))S[k]=b[k];
  return{ok:false,why:out?.why||Save.lastError||'저장에 실패하여 재화와 개체 상태를 복구했습니다'};
 }
 rev++;return out;
}
function donate(stockIndex){return atomic(()=>{
 const st=hatchResource();const item=st?.stock?.[stockIndex];
 if(!item||!FAMILIES.includes(item.family)||!KIND[item.kind])return{ok:false,why:'봉헌 가능한 알·고치가 없습니다'};
 st.stock.splice(stockIndex,1);
 const s=state();s.traits[item.family]=(s.traits[item.family]||0)+1;s.offered++;
 s.records.push({family:item.family,kind:item.kind});s.records=s.records.slice(-40);
 return{ok:true,item,first:s.traits[item.family]===1};
})}
function lay(family){return atomic(()=>{
 if(!FAMILIES.includes(family)||!state().traits[family])return{ok:false,why:'여왕이 아직 이 계통의 유전자를 계승하지 못했습니다'};
 const brood=hatchResource(),stock=foodStock();
 if(!brood||!stock)return{ok:false,why:'보육·군체 식량 시스템이 준비되지 않았습니다'};
 const limit=window.__AZ_HIVE_PROGRESS263?.broodCap?.()||32;
 if(brood.units.length>=limit)return{ok:false,why:`보육실 ${limit}개체 상한입니다. 기존 개체를 편성해주세요`};
 const FOOD=Math.max(7,14-(window.__AZ_HIVE_PROGRESS263?.nutritionDiscount?.()||0)),RESIN=18;
 if((stock.food||0)<FOOD||(Save.data.resin||0)<RESIN)return{ok:false,why:`산란에 식량 ${FOOD}, 수액 ${RESIN} 필요`};
 stock.food-=FOOD;Save.data.resin-=RESIN;
 const id=brood.nextId++;
 const gene=(Math.imul(id,2654435761)^Math.imul(FAMILIES.indexOf(family)+1,0x61c88647))>>>0;
 const quality=Math.min(3,((gene>>>7)%100<8?2:((gene>>>13)%100<28?1:0)));
 const u={id,kind:'egg',family,quality,rank:0,progress:3,need:3,ready:true,gene,attempts:0};
 brood.units.push(u);brood.graduated++;state().produced++;
 return{ok:true,unit:u};
})}
function excavate(id){return atomic(()=>{
 const room=ROOMS.find(r=>r.id===id&&r.t>0);
 if(!room)return{ok:false,why:'굴착할 수 없는 방'};
 const s=state();if(s.digs.includes(id))return{ok:false,why:'이미 개통된 방'};
 if(room.t>1&&!tierOpen(room.t-1))return{ok:false,why:`먼저 ${room.t-1}층에 굴을 연결해야 합니다`};
 const cost=window.__AZ_HIVE_PROGRESS263?.digCost?.(id,DIG_PRICE[id])??DIG_PRICE[id];if(Save.data.resin<cost)return{ok:false,why:`수액 ${cost} 필요`};
 Save.data.resin-=cost;s.digs.push(id);
 return{ok:true,room};
})}
function notice(okTitle,result,hub,message){
 if(!result.ok){try{Sfx.play('deny');HUD.say('군체 작업 불가','#f09d9d',result.why)}catch(e){};return}
 try{Sfx.play('buy');HUD.say(okTitle,'#a8e8c6',message||'성장 내용이 저장되었습니다');
  if(hub&&window.__AZ_BROOD_LOOP?.hubSync)window.__AZ_BROOD_LOOP.hubSync(hub);
 }catch(e){}
}
function ui(hub,title,line,rows,onPick,back){
 UI.open({type:'list',title,line,npc:'npc_nurse',currency:()=>{const stock=foodStock();return `수액 ${Save.data.resin||0} · 식량 ${stock?.food||0} · 회수 ${hatchResource()?.stock?.length||0}`;},
 rows,count:()=>rows().length,onPick,esc:()=>back?back():UI.close()});
}
function openOffer(hub){
 const rows=()=>[...(hatchResource()?.stock||[]).map((b,i)=>({n:`${NAMES[b.family]} · ${KIND[b.kind]}`,d:'여왕에게 봉헌하여 이 계통 생산법을 계승합니다',right:state().traits[b.family]?'계통 강화':'첫 해금',rc:COLORS[b.family],i})),{n:'여왕 산실로 돌아가기',d:'DNA 계승 및 산란 현황',right:'뒤로'}];
 ui(hub,'여왕 봉헌 · 알/고치 유전 계승','원정에서 회수한 알·고치를 1개씩 여왕에게 봉헌합니다.',rows,i=>{
  const a=rows();if(i>=a.length-1)return openQueen(hub);
  const r=donate(i);notice('여왕의 유전 계승',r,hub,r.ok?`${NAMES[r.item.family]} ${r.first?'생산법 해금':'계통 강화'}`:'');openOffer(hub);
 },()=>openQueen(hub));
}
function openLay(hub){
 const rows=()=>[...FAMILIES.map(f=>({n:`${NAMES[f]} · 계승 ${state().traits[f]||0}`,d:`식량 ${Math.max(7,14-(window.__AZ_HIVE_PROGRESS263?.nutritionDiscount?.()||0))} · 수액 18 → 왕실 급속 부화한 일개미 1개체`,right:state().traits[f]?'즉시 산란·부화':'미계승',rc:COLORS[f],off:!state().traits[f],family:f})),{n:'여왕 산실로 돌아가기',d:'봉헌한 계통으로만 신규 병종 생산 가능',right:'뒤로'}];
 ui(hub,'여왕의 산란 · 왕실 급속 부화','게임 규칙상 산란과 성장에 긴 대기시간을 요구하지 않습니다.',rows,i=>{
  if(i>=FAMILIES.length)return openQueen(hub);
  const f=FAMILIES[i],r=lay(f);notice('왕실 개체 탄생',r,hub,r.ok?`${NAMES[f]} · 보육실에서 편성 가능`:'');openLay(hub);
 },()=>openQueen(hub));
}
function openDig(hub){
 const rows=()=>[
  ...ROOMS.slice(2).map(r=>{const built=roomOpen(r.id),possible=r.t===1||tierOpen(r.t-1);return{
   n:`${r.t+1}층 · ${r.name} ${built?'◆ 개통':''}`,
   d:built?'실제 굴 통로와 시설 이용 가능':possible?`굴착 수액 ${window.__AZ_HIVE_PROGRESS263?.digCost?.(r.id,DIG_PRICE[r.id])??DIG_PRICE[r.id]} · 실제 굴방/통로 개통`:`먼저 ${r.t}층 연결굴 필요`,
   right:built?'개통':possible?'굴착':'잠김',rc:built?'#9fe0bb':possible?'#e6c58c':'#827c84',off:built||!possible,id:r.id};}),
  {n:'기존 굴방 시설 강화 · 성장',d:'굴착 완료한 방의 성능·경제·친위대 효과 업그레이드',right:'강화'},
  {n:'돌아가기',d:'여왕 산실 및 본부',right:'뒤로'}];
 ui(hub,'지하 개미굴 · 굴착 관리','굴방은 수액을 사용해 한 번씩 개통하며, 기존 본부 시설 강화와 별개입니다.',rows,i=>{
  if(i===7)return window.__AZ_HIVE_PROGRESS263?.openUpgrades?.(hub)||openQueen(hub);
  if(i>=8)return openQueen(hub);
  const r=excavate(ROOMS[i+2].id);notice('새로운 굴방 개통',r,hub,r.ok?r.room.name:'');openDig(hub);
 },()=>openQueen(hub));
}
function openQueen(hub){
 const s=state(),brood=hatchResource();
 const count=FAMILIES.filter(f=>s.traits[f]).length;
 const rows=()=>[
  {n:'알·고치 봉헌 → 유전 계승',d:`회수 표본 ${brood?.stock?.length||0}개 · 해금 계통 ${count}/5`,right:'봉헌',rc:'#e6d1a4'},
  {n:'여왕 산란 → 즉시 부화',d:`생산 개체 ${s.produced} · 보육실 대기 ${brood?.units?.length||0}/32`,right:'산란',rc:'#b9e5c1'},
  {n:'지하 개미굴 굴착',d:`개통 ${s.digs.length+2}/9개 공간 · 수액으로 굴착`,right:'굴착',rc:'#8cc2c6'},
  {n:'굴방 기능 강화 · 성장',d:'본부 발전과 연결된 굴방별 3단계 업그레이드',right:'성장',rc:'#9cdabc'},
  {n:'친위대 · 보육실 편성',d:'여왕이 생산한 개체의 전투 배치·진급·관리',right:'편성',rc:'#d8b4c7'},
  {n:'군체 본부 · 기존 기능',d:'기존 원정·건설·외교·장비·기록 기능 보존',right:'본부',rc:'#edc88a'},
  {n:'산실에서 나가기',d:'본진으로 돌아갑니다',right:'닫기'}];
 ui(hub,'여왕 산실 · 제0군체의 기원',`누적 봉헌 ${s.offered}개 · 계통 ${count}/5 · 왕실 생산 ${s.produced}개`,rows,i=>{
  if(i===0)return openOffer(hub);if(i===1)return openLay(hub);if(i===2)return openDig(hub);
  if(i===3)return window.__AZ_HIVE_PROGRESS263?.openUpgrades?.(hub);
  if(i===4)return window.__AZ_BROOD_LOOP?.open?.(hub);
  if(i===5)return window.__AZ_HIVE_NEXUS224?.openNexus?.(hub)||HiveHQ.open(hub);
  UI.close();
 },()=>UI.close());
}
const def0=Save.def;
Save.def=function(){return def0.apply(this,arguments)};
const load0=Save.load;
Save.load=function(){const old=load0.apply(this,arguments);if(this.data){
 // Old profiles have no queenNest261; preserve all HQ-based rooms on first migration.
 const existing=this.data.queenNest261;this.data.queenNest261=normalize(existing,existing?null:this.data);
 }rev++;return old};
const interact0=HubScene.prototype.interact;
HubScene.prototype.interact=function(id){if(id==='queen'){try{Sfx.play('click')}catch(e){};return openQueen(this)}return interact0.apply(this,arguments)};
const update0=HubScene.prototype.update;
HubScene.prototype.update=function(dt){if(!UI.active&&Input.hit('KeyB')){
 // The NEST scene is now the authoritative cutaway; never open the obsolete v7 illustration.
 Input.pressed.KeyB=false;openDig(this);return;
 }return update0.apply(this,arguments)};
window.__AZ_QUEEN_NEST261={version:VERSION,ROOMS,FAMILIES,roomOpen,tierOpen,revision:()=>rev,state,normalize,transaction:atomic,donate,lay,excavate,openQueen,openOffer,openLay,openDig};
})();
