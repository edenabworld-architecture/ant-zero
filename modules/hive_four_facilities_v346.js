'use strict';
/* ANT//ZERO v30.46 — Four-Facility Hub Command Router & safe nested navigation
 * Focused consolidation of legacy 9-option command headquarters into four
 * authoritative player-facing facility entrances. No invented economy,
 * no replacement sprite/primitive artwork, no persistent save schema changes.
 * All purchasing, companion recruitment, gene research, codex and expedition
 * state continue to be owned by their pre-existing validated modules.
 */
(()=>{
 if(window.__AZ_HIVE_FOUR346)return;
 const SORTIE=window.__AZ_SORTIE344;
 const NEXUS=window.__AZ_HIVE_NEXUS224;
 const COMMAND=window.__AZ_HIVE_COMMAND140;
 if(!SORTIE||!NEXUS||!COMMAND||typeof HubScene!=='function'||typeof Save?.load!=='function'||!UI?.open)
  throw Error('ANT//ZERO v30.46: authoritative hub/expedition components missing');
 const VERSION='30.46-four-facility-return-navigation';
 const FACILITIES=Object.freeze([
  {id:'expedition',name:'원정 작전실',color:'#ebc688'},
  {id:'research',name:'형질 연구실',color:'#c9b1ed'},
  {id:'brood',name:'친위 번식실',color:'#a5dfb3'},
  {id:'archive',name:'기록 표본실',color:'#9acbdf'}
 ]);
 const STATION_ROUTE=Object.freeze({home:'home',entrance:'sortie',board:'sortie',research:'research',forge:'research',
   merchant:'depot',medic:'depot',nursery:'brood',training:'brood',archive:'archive',specimen:'archive'});
 const stats={homeOpens:0,facilityOpens:0,stationRouted:0,keyboardRouted:0,
  operationDelegations:0,legacyDelegations:0,saveMenuOpens:0,failedDelegations:0,childReturnByKey:0,childReturnByClick:0};
 const runtime={lastFacility:'expedition',lastRoute:null,childReturn:null,focusByRoute:Object.create(null)};
 const hub=()=>G.sc instanceof HubScene?G.sc:null;
 // A facility may delegate to a deeply nested legacy owner. That owner stays
 // authoritative for purchases, crafting and saves. A separate B/Backspace
 // affordance returns to the originating facility without rerunning the action.
 const seal=(fn)=>{
  stats.legacyDelegations++;
  const origin=runtime.lastRoute==='depot'?'depot':runtime.lastFacility;
  const before=UI.modal;
  runtime.childReturn=origin;
  try{
   const result=fn();
   if(!hub()||!UI.active||UI.modal===before||UI.modal?.__azHubMenu346)runtime.childReturn=null;
   return result;
  }catch(e){
   runtime.childReturn=null;
   stats.failedDelegations++;
   try{console.error('FourFacility legacy owner failure',e)}catch(_){};
   return false;
  }
 };
 const show=(title,line,rows,onPick,back=openHome)=>{
  const origin=runtime.lastRoute;
  runtime.childReturn=null;
  UI.open({type:'list',title,line,npc:'npc_archive',
   currency:()=>`${Save.data.resin||0} 수액 · ${Save.data.shards||0} 갑각`,
   rows:()=>rows,count:()=>rows.length+1,onPick:i=>{
    if(i===rows.length)return back();
    if(i<0||i>=rows.length)return false;
    if(origin)runtime.focusByRoute[origin]=i;
    return onPick(i);
   },esc:back,__azHubMenu346:true});
  // Returning from a child screen restores its parent option, rather than
  // snapping to the first row (which can trigger an unintended sortie).
  UI.sel=Math.min(rows.length,Math.max(0,runtime.focusByRoute[origin]||0));
  return true;
 };
 function openHome(){
  if(!hub())return false;
  runtime.lastRoute='home';
  stats.homeOpens++;
  const S=Save.data,C=COMMAND.readiness(),R=S.run,
        saveLabel=R&&Save.validRun(R)?'저장 원정 계속 가능':'추천 침공 3군체';
  const rows=[
   {n:'원정 작전실',d:`${saveLabel} · 전선·계약·보급·수액고`,right:'작전',rc:FACILITIES[0].color},
   {n:'형질 연구실',d:'DNA 형질·영구 연구·진화 기억·갑각 대장간',right:'연구',rc:FACILITIES[1].color},
   {n:'친위 번식실',d:`친위 ${S.loadout?.length||0}개체 · 보육·편성·전투 훈련`,right:'군단',rc:FACILITIES[2].color},
   {n:'기록 표본실',d:'도감·계급 표본·통치 의회·기록 및 저장',right:'기록',rc:FACILITIES[3].color}
  ];
  return show('제0군체 · 본진 4대 시설',`본진 준비도 ${C.value}% · 기존 시설·경제·원정 저장과 직접 연결`,rows,
   i=>openFacility(FACILITIES[i].id),()=>UI.close());
 }
 function openDepot(){
  runtime.lastRoute='depot';stats.facilityOpens++;
  const rows=[
   {n:'원정 수액고 · 보급 구매',d:'원본 상인 재고와 영구 수액·갑각 결제 시스템 사용',right:'상점',rc:'#e9be82'},
   {n:'보급품 제작·재고',d:'기존 군체 공방의 제작과 재고만 사용',right:'제작',rc:'#9ac9cd'},
   {n:'의무·회복',d:'기존 생체 치료·부활·연구 구매 시스템',right:'치료',rc:'#9cdaba'},
   {n:'일개미·작업 배치',d:'군체 생산·보급 생산라인을 기존 상태 그대로 운영',right:'생산',rc:'#b7d09d'}
  ];
  return show('원정 수액고 · 통합 보급', '판매·제작·의료·주민 작업을 하나의 입구에서 관리',rows,i=>{
   const h=hub();if(!h)return false;
   if(i===0)return seal(()=>openShop('merchant',h));
   if(i===1)return seal(()=>window.__AZ_HIVE_LOGISTICS_V42?.openCraft?.(h));
   if(i===2)return seal(()=>openShop('medic',h));
   if(i===3)return seal(()=>window.__AZ_HIVE_LOGISTICS_V42?.open?.(h));
   return openFacility('expedition');
  },()=>openFacility('expedition'));
 }
 function openFacility(which){
  const h=hub();if(!h)return false;
  runtime.lastFacility=which;runtime.lastRoute=which;stats.facilityOpens++;
  if(which==='expedition'){
   const rows=[
    {n:'원정 계속·추천 침공',d:'검증된 4선택·23군체 원정 작전 메뉴',right:'원정',rc:'#edcb95'},
    {n:'원정 수액고',d:'보급 구매·제작·의료·일개미 작업을 한곳에서 관리',right:'수액고',rc:'#e9be82'},
    {n:'군체 사냥 의뢰',d:'기존 일일·누적 의뢰, 완료 보상과 계급 기록',right:'의뢰',rc:'#a9ddb6'},
    {n:'건설·시설 성장',d:'기존 군체 지하 구조의 영구 건설과 성장',right:'건설',rc:'#b9ddc4'}
   ];
   return show('원정 작전실 · 통합 작전', '출정·물자·의뢰·건설을 하나의 작전 계통으로 관리',rows,i=>{
    if(i===0){stats.operationDelegations++;return seal(()=>SORTIE.openHome());}
    if(i===1)return openDepot();
    if(i===2)return seal(()=>window.__HOME_CMD?.openBounty?.(h,()=>openFacility('expedition')));
    if(i===3)return seal(()=>HiveHQ.openBuild(h));
    return openHome();
   });
  }
  if(which==='research'){
   const rows=[
    {n:'기초 형질 연구',d:'턱·다리·체력·회수·친위대 영구 강화',right:'연구',rc:'#c8b1ef'},
    {n:'군체 전선 연구',d:'정복 전선의 영구 능력 연구',right:'전선',rc:'#9ed2ba'},
    {n:'DNA 계통 연구',d:'기존 5계통 돌연변이와 진화축 연구',right:'계통',rc:'#ebb580'},
    {n:'진화 기억',d:'진화·숙련 기록과 장기 형질 해금',right:'기억',rc:'#bbadec'},
    {n:'갑각 대장간',d:'기존 설계도·강화·형질 장비',right:'제작',rc:'#e3ad8e'}
   ];
   return show('형질 연구실 · 생체 연구', '기초·전선·계통·진화 기억·생체 강화',rows,i=>{
    if(i===0)return seal(()=>openShop('research',h));
    if(i===1)return seal(()=>openFrontResearch());
    if(i===2)return seal(()=>COMMAND.openLineageResearch(h,()=>openFacility('research')));
    if(i===3)return seal(()=>window.__AZ_EVOLUTION222?.openMemory?.());
    if(i===4)return seal(()=>openForgeHub(h));
    return openHome();
   });
  }
  if(which==='brood'){
   const rows=[
    {n:'친위대 편성',d:'원본 친위대·4슬롯 성장 및 출전 배치',right:'편성',rc:'#a1e4b0'},
    {n:'보육·번식 관리',d:'원본 보육실·종족 역할 육성 기능',right:'보육',rc:'#e8c58e'},
    {n:'전투 훈련',d:'원정 보상 소모 없는 기초 무기 훈련',right:'훈련',rc:'#a0d9e9'}
   ];
   return show('친위 번식실 · 군단 편성','친위대 편성·보육·전투 실습',rows,i=>{
    if(i===0)return seal(()=>openNursery(h));
    if(i===1)return seal(()=>COMMAND.openBrood(h,()=>openFacility('brood')));
    if(i===2)return seal(()=>openTrainingGround());
    return openHome();
   });
  }
  if(which==='archive'){
   const rows=[
    {n:'군체 도감',d:'원본 종족·생태·계급·조우 도감',right:'도감',rc:'#baade9'},
    {n:'계급 표본실',d:'군체별 표본 완성·보상 수령',right:'표본',rc:'#eccd97'},
    {n:'원정·계급 기록',d:'처치·완주·군체 계급 보고서',right:'기록',rc:'#9fc9dc'},
    {n:'군체 통치 의회',d:'전쟁·관계·영토 정책과 지휘',right:'의회',rc:'#9dd7e1'},
    {n:'저장·백업 관리',d:'수동 슬롯·저장 복구·손상 기록 점검',right:'저장',rc:'#ddd6b6'}
   ];
   return show('기록 표본실 · 군체 연대기','도감·표본·계급·통치·저장 관리',rows,i=>{
    if(i===0)return seal(()=>openCodex(()=>openFacility('archive')));
    if(i===1)return seal(()=>window.__HOME_CMD?.openSpecimens?.(h));
    if(i===2)return seal(()=>window.__HOME_CMD?.openRank?.(()=>openFacility('archive')));
    if(i===3)return seal(()=>NEXUS.openCouncil(h));
    if(i===4){stats.saveMenuOpens++;return seal(()=>SaveUX.center(()=>openFacility('archive')));}
    return openHome();
   });
  }
  return openHome();
 }
 // Preserve the v30.44 rapid sortie entry. Redirect all other physical station
 // entrances to the same four owner menus; visual station assets stay intact.
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){
  const route=STATION_ROUTE[id];
  if(!route)return interact0.apply(this,arguments);
  if(route==='sortie')return interact0.apply(this,arguments);
  stats.stationRouted++;try{Sfx.play('click')}catch(_){}
  if(route==='home')return openHome();
  if(route==='depot')return openDepot();
  return openFacility(route);
 };
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){
  // An owner closed its child screen: discard the previous breadcrumb before
  // any unrelated pause/settings menu can be opened in a later frame.
  if(!UI.active&&runtime.childReturn)runtime.childReturn=null;
  if(!UI.active){
   const topClick=Input.mclick&&!Input.touch&&Input.mx>=429&&Input.mx<=861&&Input.my>=13&&Input.my<=96;
   if(Input.hit('KeyH')||topClick){Input.pressed.KeyH=false;Input.mclick=false;stats.keyboardRouted++;openHome();return}
   if(Input.hit('KeyG')){Input.pressed.KeyG=false;stats.keyboardRouted++;openFacility('archive');return}
   if(Input.hit('KeyV')){Input.pressed.KeyV=false;stats.keyboardRouted++;openFacility('research');return}
  }
  return update0.apply(this,arguments);
 };
 // These hooks are limited to an open legacy child menu while *physically*
 // inside the hub. Other scenes and stand-alone settings retain their owner.
 const canReturn=()=>!!(hub()&&runtime.childReturn&&UI.active&&!UI.modal?.__azHubMenu346);
 function goBackToOrigin(method){
  if(!canReturn())return false;
  const destination=runtime.childReturn;
  runtime.childReturn=null;
  if(method==='key')stats.childReturnByKey++;
  else stats.childReturnByClick++;
  return destination==='depot'?openDepot():openFacility(destination);
 }
 const uiUpdate0=UI.update;
 UI.update=function(dt){
  if(canReturn()){
   const click=Input.mclick&&Input.mx>=1020&&Input.mx<=1262&&Input.my>=4&&Input.my<=56;
   const key=Input.hit('Backspace')||Input.hit('KeyB');
   if(key||click){Input.mclick=false;Input.pressed.KeyB=false;Input.pressed.Backspace=false;return goBackToOrigin(key?'key':'click')}
  }
  return uiUpdate0.apply(this,arguments);
 };
 const uiDraw0=UI.draw;
 UI.draw=function(c){
  const result=uiDraw0.apply(this,arguments);
  if(canReturn()){
   c.save();
   box(c,1020,8,242,44,{cut:6,bd:'#9cbfc3',f1:'#1b2931',f2:'#0f1b24'});
   T(c,'[B / ←] 이전 시설',1141,37,{s:17,a:'center',c:'#f1e2c7'});
   c.restore();
  }
  return result;
 };
 const API={version:VERSION,facilities:FACILITIES,stationRoute:STATION_ROUTE,stats,runtime,
  canReturn,goBackToOrigin,
  openHome,openFacility,openDepot,audit:()=>({facilityCount:FACILITIES.length,homeRows:4,
   routeCount:Object.keys(STATION_ROUTE).length,assetSubstitutions:0,
   lastFacility:runtime.lastFacility,existingExpeditionVersion:SORTIE.version})};
 window.__AZ_HIVE_FOUR346=Object.freeze(API);
 if(window.AZ)window.AZ.version=VERSION;
})();
