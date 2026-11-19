'use strict';
/* ANT//ZERO v30.44 — Expedition Quick Command
 * One focused system: the hub's expedition entry, safe quick sortie, campaign
 * recommendations, legacy 23-colony access, and transactional continuity.
 * Original Claude-code pixel sources, enemy sprites and encounter logic are untouched.
 */
(()=>{
 if(window.__AZ_SORTIE344)return;
 const BOARD=window.__AZ_EXPEDITION_BOARD306,
       PICKER=window.__AZ_PICKER326,
       TARGET=window.__AZ_TARGET200,
       OPS=window.__AZ_OPERATIONS215;
 if(!BOARD||!PICKER||!TARGET||!OPS||typeof RunScene!=='function'||typeof Save?.validRun!=='function')
  throw Error('ANT//ZERO v30.44 sortie requires original command board, picker, save and RunScene');
 const VERSION='30.44-expedition-quick-command',
       WEAPONS=['jaw','spit','ram','lance'],
       WEAPON_NAME={jaw:'탄성 큰턱',spit:'산성 분비낭',ram:'방패머리 충각',lance:'신경독 바늘턱'},
       SPECIAL=['thorn_savanna','fungal_ossuary','tideglass_littoral'];
 const stats={home:0,recommendScreens:0,preparations:0,recommendLaunched:0,preparedLaunched:0,
  continued:0,blocked:0,saveFailures:0,rollbacks:0,confirmations:0,uncancelledCheckpoints:0,
  frontFallbacks:0,weaponChanges:0,difficultyChanges:0,recommendations:0};
 const state={pickerReturn:false,advancedReturn:false,lastChoices:[],lastLaunch:null};
 const s=()=>Save.data;
 const isTarget=id=>TARGET.keys.includes(id);
 const nice=id=>TARGET.nameOf?.(id)||(TARGET.COLONIES?.[id]?.name||id);
 const qualifiedRun=()=>!!s()?.run&&Save.validRun(s().run);
 const hasCheckpoint=()=>!!s()?.run;
 const config=()=>{
  const p=s()?.sortie344;
  const weapon=WEAPONS.includes(p?.weapon)?p.weapon:'jaw';
  const hard=!!p?.hard&&!!s()?.hardUnlocked;
  return {weapon,hard};
 };
 const safeFront=()=>{
  const id=campaignKey(s()?.nextCampaign);
  if(campaignUnlocked(s(),id))return id;
  stats.frontFallbacks++;
  return CAMPAIGN_ORDER.find(f=>campaignUnlocked(s(),f))||'origin';
 };
 const groupOf=id=>OPS.profiles?.[id]?.style||'control';
 const count=id=>{const h=s()?.campaignHistory||[];return{wins:h.filter(x=>x?.target===id&&x.won).length,
  attempts:h.filter(x=>x?.target===id).length};};
 // Deterministic and progression-aware. Three different targets; unvanquished
 // and three approved vertical-slice colonies receive initial priority.
 function recommend(){
  const active=isTarget(s()?.nextTarget)?s().nextTarget:null,
        sorted=TARGET.keys.slice().sort((a,b)=>{
         const aa=count(a),bb=count(b),pa=SPECIAL.indexOf(a),pb=SPECIAL.indexOf(b);
         const sa=(aa.wins?100:0)+aa.attempts*5+(pa<0?24:pa*2)-(a===active?8:0);
         const sb=(bb.wins?100:0)+bb.attempts*5+(pb<0?24:pb*2)-(b===active?8:0);
         return sa-sb||a.localeCompare(b);
        });
  const picked=[],seen=new Set();
  for(const id of sorted){if(!seen.has(groupOf(id))){picked.push(id);seen.add(groupOf(id))}if(picked.length===3)break}
  for(const id of sorted){if(picked.length===3)break;if(!picked.includes(id))picked.push(id)}
  state.lastChoices=picked.slice();stats.recommendations++;
  return picked.map(id=>({id,front:safeFront(),name:nice(id),style:groupOf(id),
   record:count(id),color:TARGET.COLONIES[id]?.color||'#9dcbd0',
   threat:OPS.profiles?.[id]?.threat||TARGET.COLONIES[id]?.desc||'고유 군체 생태 전투'}));
 }
 function warn(label,reason){stats.blocked++;try{Sfx.play('deny')}catch(_){}
  try{HUD.say(label,'#f0a4ab',reason||Save.lastError||'선택이 유지되었습니다')}catch(_){}return false;}
 function transaction(change){
  const S=s();if(!S)return false;
  const fields=['nextTarget','nextCampaign','sortie344','run'];
  const old={};for(const key of fields)old[key]=S[key];
  change(S);
  let ok=false;try{ok=Save.save()===true}catch(_){}
  if(!ok){for(const key of fields){if(old[key]===undefined)delete S[key];else S[key]=old[key]}
   stats.rollbacks++;stats.saveFailures++;return warn('출정 선택 저장 실패','기존 원정·보급·설정은 변경되지 않았습니다')}
  return true;
 }
 function dispatch(entry,prepared){
  if(!s()||Save.corruptRun)return warn('저장 점검 필요','저장 손상 기록이 있습니다. 먼저 저장·백업을 확인하세요.');
  const id=entry.id,front=entry.front;
  if(id!=='none'&&!isTarget(id))return warn('군체 표적 오류','등록되지 않은 원정 대상입니다');
  if(!Object.hasOwn(CAMPAIGNS,front)||!campaignUnlocked(s(),front))return warn('전선 잠김','해금된 전선만 출정 가능합니다');
  const {weapon,hard}=config();
  if(!WEAPONS.includes(weapon))return warn('전투기관 오류','출정 가능한 무기가 아닙니다');
  const previous=qualifiedRun();
  if(previous){stats.confirmations++;const r=s().run;
   const node=r.layers.flat().find(n=>n.id===r.nodeId);
   UI.open({type:'list',title:'진행 중인 원정 보존 확인',
    line:`현재 ${node?node.layer+1:'?'}층의 저장 원정이 있습니다. 새로운 출정을 시작하면 현재 원정만 폐기됩니다.`,
    npc:'npc_archive',rows:()=>[
     {n:'기존 원정 이어하기',d:'지금 선택한 새 원정을 취소하고 저장된 방으로 돌아갑니다.',right:'보존',rc:'#96e2c6'},
     {n:`기존 원정을 폐기하고 ${nice(id)} 침공`,d:'명시적으로 기존 원정을 폐기합니다. 영구 성장·보유 수액은 유지됩니다.',right:'새 출정',rc:'#e8b388'},
     {n:'취소 · 기존 저장 그대로 유지',d:'현재 본진으로 돌아갑니다.',right:'취소',rc:'#adb9c2'}],count:()=>3,
    onPick:i=>{if(i===0)return resume();if(i===1)return commitStart(entry,prepared,true);stats.uncancelledCheckpoints++;return openHome()},esc:()=>{stats.uncancelledCheckpoints++;openHome()}});
   return false;
  }
  if(hasCheckpoint())return warn('원정 저장 점검 필요','복원할 수 없는 원정 데이터가 있습니다. 새 출정 전 백업을 권장합니다.');
  return commitStart(entry,prepared,false);
 }
 function commitStart(entry,prepared,discard){
  const {weapon,hard}=config(),c=campaignKey(entry.front),contract=s().nextContract||'none';
  if((discard&&!qualifiedRun())||(!discard&&hasCheckpoint())||!campaignUnlocked(s(),c))
   return warn('원정 상태 변경','진행 상태가 변경되었습니다. 다시 선택해 주세요.');
  if(!transaction(S=>{S.nextTarget=entry.id;S.nextCampaign=c;
   S.sortie344={weapon,hard};if(discard)S.run=null;}))return false;
  const seed=boardSeed(s());
  state.lastLaunch={id:entry.id,front:c,weapon,hard,contract,seed,discarded:discard,prepared:!!prepared};
  if(prepared)stats.preparedLaunched++;else stats.recommendLaunched++;
  UI.close();go(new RunScene({weapon,hard,contract,campaign:c,target:entry.id,seed}));return true;
 }
 function resume(){
  if(!qualifiedRun())return warn('원정 계속 불가','정상 저장된 원정이 없습니다.');
  const checkpoint=s().run;
  stats.continued++;UI.close();go(new RunScene({resume:checkpoint}));return true;
 }
 function openRecommended(){
  stats.recommendScreens++;
  const rec=recommend();const options=rec.map(({id,front,name,style,record,color,threat})=>({
   n:`${name} · ${BOARD.GROUPS.find(g=>g.key===style)?.name||'고유 전술'}`,
   d:`${CAMPAIGNS[front].short} · ${record.wins?'정복 '+record.wins+'회':record.attempts?'정찰 '+record.attempts+'회':'미정찰'} · ${threat}`,
   right:'즉시 출정',rc:color,id,front
  }));
  UI.open({type:'list',title:'추천 침공 · 3개 군체',
   line:`원정 설정: ${WEAPON_NAME[config().weapon]} · ${config().hard?'깊은 둥지':'군체 외곽'} · ${CONTRACTS[s().nextContract||'none']?.n||'표준 원정'}`,
   npc:'npc_archive',rows:()=>options,
   count:()=>4,onPick:i=>i===3?openHome():dispatch(options[i],false),esc:openHome});
  return rec;
 }
 function savePrefs(next){
  const old=config(),v={weapon:WEAPONS.includes(next.weapon)?next.weapon:old.weapon,
    hard:!!next.hard&&!!s().hardUnlocked};
  if(!transaction(S=>{S.sortie344=v}))return false;
  return true;
 }
 function openPreparation(){
  stats.preparations++;
  const rows=()=>{const p=config(),f=safeFront(),t=s().nextTarget;
   return [
    {n:`전투기관 · ${WEAPON_NAME[p.weapon]}`,d:'선택할 때마다 기존 4종 무기 순환 · 다음 출정부터 적용',right:'변경',rc:'#e1c995'},
    {n:`위험도 · ${p.hard?'깊은 둥지':'군체 외곽'}`,d:s().hardUnlocked?'일반/심층 난이도 변경 (원정 중에는 변경 불가)':'모후 최초 격파 시 깊은 둥지 해금',right:s().hardUnlocked?'변경':'잠김',rc:p.hard?'#f19a92':'#a4d7c3',off:!s().hardUnlocked},
    {n:`전선·군체·계약 · ${CAMPAIGNS[f].short}`,d:`현재 표적 ${nice(t)} · ${CONTRACTS[s().nextContract||'none']?.n||'표준 원정'} · 23군체 전체 설정`,right:'상세',rc:'#a5cbec'},
    {n:`친위대·보급 · ${(s().loadout||[]).length}개체`,d:'기존 본부의 출정 보급·장비·동료 편성을 계속 사용합니다.',right:'확인',rc:'#a5e5c5'},
    {n:`현재 설정으로 출정 · ${nice(t)}`,d:`${WEAPON_NAME[p.weapon]} · ${p.hard?'깊은 둥지':'군체 외곽'} · ${CAMPAIGNS[f].short}`,right:'출정',rc:'#f3d29a'}];
  };
  UI.open({type:'list',title:'원정 준비 · 전투기관과 난이도',
   line:'5개 설정 + 돌아가기 · 원본 픽셀 에셋과 기존 전투 난이도를 그대로 사용',npc:'npc_merchant',rows,count:()=>6,
   onPick:i=>{
    if(i===0){const p=config(),at=WEAPONS.indexOf(p.weapon);if(savePrefs({weapon:WEAPONS[(at+1)%4],hard:p.hard}))stats.weaponChanges++;return}
    if(i===1){if(!s().hardUnlocked)return warn('심층 잠금','여왕을 먼저 처치해 주세요');const p=config();if(savePrefs({weapon:p.weapon,hard:!p.hard}))stats.difficultyChanges++;return}
    if(i===2){state.advancedReturn=true;BOARD.openBoard();return}
    if(i===3){const h=G.sc instanceof HubScene?G.sc:null;
     return h?HiveHQ.openPlan(h):openHome()}
    if(i===4)return dispatch({id:isTarget(s().nextTarget)?s().nextTarget:'none',front:safeFront()},true);
    openHome();
   },esc:openHome});
 }
 function openHome(){
  state.advancedReturn=false;state.pickerReturn=false;stats.home++;
  const has=qualifiedRun();
  const rows=()=>[
   {n:'원정 계속',d:has?`현재 ${((s().run?.layers||[]).flat().find(n=>n.id===s().run?.nodeId)?.layer??0)+1}층 체크포인트 · 저장된 무기와 상태 복원`:'진행 중인 저장 원정이 없습니다',right:has?'이어하기':'없음',rc:has?'#9ae2ca':'#8a989a',off:!has},
   {n:'추천 침공',d:'미정복·군체 전술에 맞춘 추천 군체 3개 · 기본 무기와 난이도로 빠른 출정',right:'추천 3',rc:'#f2d29e'},
   {n:'다른 군체',d:'23개 군체 전체 탐색 · 전술·정찰·정복 상태 필터',right:'군체 선택',rc:'#9ccdea'},
   {n:'원정 준비',d:'전투기관·위험도·전선·계약·친위대 설정 후 출정',right:'설정',rc:'#c5afed'}];
  UI.open({type:'list',title:'원정 작전실 · 제0군체',
   line:'계속 / 추천 침공 / 다른 군체 / 원정 준비',npc:'npc_archive',rows,count:()=>5,
   onPick:i=>{
    if(i===4)return UI.close();
    if(i===0)return resume();if(i===1)return openRecommended();
    if(i===2){state.pickerReturn=true;return PICKER.open()}
    return openPreparation();
   },esc:()=>UI.close()});
 }
 // Existing 23-colony picker and expert dossier remain the source of truth.
 // Only shortcut-return navigation is intercepted, without replacing their art.
 const uiOpen0=UI.open;
 UI.open=function(modal){
  if(modal?.type==='expboard'&&state.pickerReturn){state.pickerReturn=false;return openHome()}
  if(modal?.type==='expboard'&&state.advancedReturn){
   const original=modal.onPick,oldEsc=modal.esc;
   modal.onPick=function(i,rect){if(i===7){state.advancedReturn=false;return openPreparation()}
    if(i===6)state.advancedReturn=false;
    return original(i,rect)};
   modal.esc=function(){state.advancedReturn=false;return openPreparation()};
  }
  return uiOpen0.apply(this,arguments);
 };
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){
  if(id==='entrance'||id==='board'){try{Sfx.play('click')}catch(_){};openHome();return}
  return interact0.apply(this,arguments);
 };
 openExpeditionBoard=openHome;
 const api={version:VERSION,stats,state,config,recommend,safeFront,openHome,openRecommended,
  openPreparation,dispatch,resume,savePrefs,qualifiedRun,
  audit:()=>({recommendations:state.lastChoices.slice(),lastLaunch:state.lastLaunch,
   settings:config(),hasCheckpoint:qualifiedRun(),homeRows:4,recommendRows:4,preparationRows:6,
   assetReplacementCount:0,legacyColonyCount:TARGET.keys.length})};
 window.__AZ_SORTIE344=Object.freeze(api);
 if(window.AZ)window.AZ.version=VERSION;
})();
