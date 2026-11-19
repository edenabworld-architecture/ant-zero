'use strict';
/* ANT//ZERO v21.5 — TARGET COLONY OPERATIONS
 * Coherent seven-chamber campaign identity for all 22 selectable target
 * colonies. Does not alter art, base enemy stats, boss damage, run rewards,
 * enemy hitboxes, diplomacy or checkpoint structure.
 *
 * Chapter mood -> transparent encounter-role mix -> capped director rhythm ->
 * real playtest telemetry. Every room remains beatable by the existing rules.
 */
(function(){
 const T=window.__AZ_TARGET200,D=window.__AZ_DIRECTOR190;
 if(!T||!D||typeof AZColonyRooms==='undefined')throw Error('v21.5 needs target colonies, colony rooms and director');
 const raw={
  thorn_savanna:['spear','창진 돌격·가시 울타리','일직선 창끝을 피해 양익으로 우회',['메마른 흔적','장창 정찰대','가시 포위선','덤불의 관문','부러진 창진','황혼의 사냥대','가시왕관의 최후']],
  tideglass_littoral:['control','밀침·염분 탄막','물결이 닿기 전 건조한 측면 확보',['소금물의 흔적','조수 감시초','유리 파식선','염해 관문','만조의 파편','수정 포말진','만조 모후의 심장']],
  fungal_ossuary:['attrition','감염 포자·사체 재기동','시체 밀집 지역에서 이탈하고 포자 회피',['백골 입구','매장 균사','사체 부화장','포자 매장관','부패한 회랑','흰 포자 심부','백골 모후의 둥지']],
  ashen_hellforge:['siege','용광 화선·작열 균열','화선이 닫히기 전에 빈 지대로 돌파',['재의 경계','용혈 통로','유리화된 모래','화로 수문장','용암 배수구','불멸의 봉쇄선','회왕의 심장부']],
  abyssal_gravecurrent:['ambush','압력 고리·심연 잠복','고리의 안과 밖을 번갈아 확보',['무광 해구','심층 유인등','침강 추적자','수압 집행자','역류 심층','발광낭 회랑','심연 모후의 부름']],
  mana_bloom_canopy:['control','수정꽃·마나 속박','발아 위치를 기억하고 폭발 전에 이동',['수정 수액길','꽃바늘 숲길','비전 개화장','수림 의장','마나 사슬굴','영원의 화원','만개 모후의 왕좌']],
  gehenna:['siege','사슬 포획·작열 방벽','긴 사슬 예고선의 측면으로 이탈',['검은 사슬문','징벌 회랑','연옥 전열','게헨나 수호장','봉인의 사슬','불타는 집행진','지옥 군주의 옥좌']],
  mycel:['attrition','균사 포위·독성 포자','균사 구름과 적 분대를 분리',['젖은 포자길','균맥 창고','포위 균사','포자 수호군주','병든 수로','균핵 왕실','균사 모체의 심장']],
  tide:['control','파도 밀침·껍질 방패','가로막는 방패 우회 후 돌격 방지',['검푸른 물길','조개 망루','파식 장벽','물결 수문장','폭포 틈새','만조 친위대','심조의 왕좌']],
  geode:['siege','교차 수정광·공명','경고선이 교차하는 중앙을 비우기',['수정 기슭','공명 회랑','석영 사선','결정 방위관','쪼개진 광맥','반사의 천장','석영 군주의 홀']],
  abyss:['ambush','유인등·심연 압박','빛이 모이는 곳을 오래 지키지 않기',['빛 없는 입구','유인등 갱도','밤의 매복','심해 집행관','심연 역류','추적등 대열','암류 모체의 둥지']],
  echo:['control','이중 공명파·둔화','서로 다른 폭발 반경을 읽고 회피',['귓속의 울림','공명벽','반향 포위','울림 수호장','흩어진 소리','장송의 합창','공명 군주의 심장']],
  dune:['rush','사막 양익돌격·흙먼지','돌진선을 두 차례에 나눠 회피',['모래 경계','주행 능선','양익 사냥대','사구 문지기','유사 언덕','모래폭풍 대열','사막 군주의 둥지']],
  rune:['siege','봉인 룬진·속박','룬 문양이 닫히기 전에 탈출',['부서진 룬','봉인된 통로','룬진 포위','부호 수호장','봉인의 회랑','왕실 새김진','고문자의 제단']],
  raider:['rush','약탈 기동·전투깃발','깃발 지휘관부터 처치',['약탈 흔적','전리품 창고','전선 깃발','약탈 투사장','금속 파편대','최후의 노획진','약탈왕의 막사']],
  venom:['attrition','개미산 일제사격·중독','산성 표식을 남기는 사선을 피하기',['산성 흔적','독액 맥','개미산 격자','산액 집행관','부식 갱도','독침 전열','산액 여왕의 심부']],
  blast:['rush','지연 자폭·연쇄 폭발','두 폭발 원 사이의 탈출구 파악',['폭발 자국','점화실','두 겹의 도화선','폭파 수문장','점멸 화약고','연쇄 점화선','폭쇄 군주의 중심']],
  rime:['control','서리 방진·냉각 둔화','냉기 고리가 넓어지기 전에 이탈',['서릿발 문','얼음굴 정찰','빙판 방진','동결 관문','깨진 빙맥','한기의 수호진','서리 군주의 심장']],
  storm:['rush','뇌운 교차 낙뢰·급습','낙뢰선 사이의 공간을 계속 확보',['고원의 번개','전류 통로','교차 낙뢰선','폭풍 감시관','난류 절벽','폭풍 전위대','뇌운 군주의 홀']],
  ruin:['siege','돌갑 방어·회랑 봉쇄','방패가 있는 전열보다 지휘관을 노리기',['무너진 성문','옛 석조길','회랑 방진','폐허 문지기','갈라진 성채','마지막 돌갑진','유적 군주의 전당']],
  bloom:['control','꽃가루 삼각진·지연 폭발','꽃 세 곳 중 비어 있는 방향 확보',['발아 경계','풀꽃 터널','포자 화단','수림 관문','뿌리 격자','활짝 핀 방진','꽃의 모체왕좌']],
  tar:['attrition','점착 포위·느린 구속','접착 지대를 우회해 공격 거리 유지',['검은 점액길','타르 웅덩이','점착 두 갈래','수지 문지기','끈적한 저장고','검은 구속진','점액 군주의 심장']]
 };
 const DRILLS={
  spear:{worker:.81,soldier:.20,late:.13,rest:2.0,name:'장창 진형'},
  control:{worker:.82,soldier:.25,late:.07,rest:2.1,name:'지형 봉쇄'},
  attrition:{worker:.86,soldier:.22,late:.06,rest:2.3,name:'지속 소모'},
  siege:{worker:.78,soldier:.31,late:.16,rest:2.2,name:'전열 압박'},
  ambush:{worker:.89,soldier:.24,late:.10,rest:2.0,name:'매복 추격'},
  rush:{worker:.73,soldier:.36,late:.15,rest:1.85,name:'기동 돌격'}
 };
 const profiles={};
 for(const [id,[style,threat,counter,chapters]] of Object.entries(raw)){
  const col=T.COLONIES[id];if(!col||chapters.length!==7||!DRILLS[style])throw Error('v21.5 missing '+id);
  profiles[id]=Object.freeze({id,style,threat,counter,chapters:Object.freeze(chapters.slice()),name:col.name,color:col.color});
 }
 const expected=T.boardOptions.filter(o=>o.id!=='none').map(o=>o.id);
 if(expected.length!==22||expected.some(id=>!profiles[id]))throw Error('v21.5 profile coverage mismatch');
 const STOR_KEY='ANT_ZERO_V215_COMBAT_REPORTS',MAX_REPORTS=240;
 let reports=[];
 try{const v=JSON.parse(localStorage.getItem(STOR_KEY)||'[]');if(Array.isArray(v))reports=v.slice(-MAX_REPORTS).filter(o=>o&&profiles[o.target]);}catch{}
 const stats={rooms:0,combatBeats:0,breathers:0,climaxes:0,compositionRemaps:0,summoned:0,summonDeferrals:0,reported:reports.length};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:a));
 const profile=sc=>profiles[sc?.target]||null;
 const active=sc=>!!(profile(sc)&&!sc.training&&sc.world&&sc.node&&sc.roomFactionCurve===1);
 const tactics=(id,layer)=>{const p=profiles[id];return p?`${p.chapters[clamp(layer|0,0,6)]} · ${DRILLS[p.style].name}`:''};
 function maybeRemap(sc,r,type){
  if(!active(sc)||sc.node.type!=='combat')return type;
  const p=profile(sc),f=T.COLONIES[p.id].f,d=ENEMY[type];
  // The Claude EX1 rare, commanders and any non-base wildlife must stay intact.
  if(!d||d.family!==f||!['worker','soldier'].includes(d.caste)||!ENEMY[f+'_worker']||!ENEMY[f+'_soldier'])return type;
  const q=DRILLS[p.style],layer=clamp(sc.layer|0,0,6),r0=clamp(r,0,.999999);
  let soldierChance=layer===0?Math.min(.22,1-q.worker):q.soldier+Math.min(.13,(layer-1)*.032);
  const dir=sc.__azDir190,phase=dir?.phase||0;
  if(phase===2||phase===4)soldierChance+=q.late;
  if(phase===3)soldierChance-=.11; // Real breather, not just a HUD label.
  soldierChance=clamp(soldierChance,.08,.58);
  const chosen=r0>=1-soldierChance?f+'_soldier':f+'_worker';
  if(chosen!==type)stats.compositionRemaps++;
  return chosen;
 }
 const oldUnit=AZColonyRooms.unit,oldOpening=AZColonyRooms.opening,oldTactical=AZColonyRooms.tactical;
 AZColonyRooms.unit=function(sc,r){return maybeRemap(sc,r,oldUnit.apply(this,arguments))};
 AZColonyRooms.opening=function(sc,r){return maybeRemap(sc,r,oldOpening.apply(this,arguments))};
 AZColonyRooms.tactical=function(sc,type,r){return maybeRemap(sc,r,oldTactical.apply(this,arguments))};
 // Recon contains actual combat threats, counterplay and the final commander.
 // Keep original array order, row count and selection/save callbacks unchanged.
 for(const opt of T.boardOptions){const p=profiles[opt.id];if(!p)continue;
  opt.desc=`${p.threat} · 대응: ${p.counter}`;
  opt.reward=`7층 · ${DRILLS[p.style].name}`;
 }
 function announce(sc){const p=profile(sc),n=sc.node;if(!p||!n)return;
  const ch=p.chapters[clamp(sc.layer|0,0,6)];
  if(n.type==='boss'){HUD.say(`${p.name} · 최후의 원정`,p.color,`${ch} · ${p.counter}`);}
  else if(n.type==='midboss'||n.type==='elite'){HUD.say(`전술 정보 · ${ch}`,p.color,`${p.threat} · ${p.counter}`);}
  else if(n.type==='combat'){HUD.say(`전선 정찰 · ${ch}`,p.color,`적 전술: ${p.threat} · 대응: ${p.counter}`);}
 }

 // Bounded summoned-host populations: retain the unique fungus/raider summons
 // without letting recursively supported foes triple the run or its drops.
 // Works through one explicit hook at the two EX1 summon call sites; decoy
 // illusions remain in their original mechanic.
 function summon(sc,w,type,x,y){
  if(!sc||sc.world!==w||!ENEMY[type])return null;
  const total=clamp(w.__azSummonTotal215||0,0,999);
  const limit=sc.node?.type==='boss'?24:sc.node?.type==='midboss'?18:
   clamp(Math.round((sc.quota||60)*.14),12,24);
  const living=w.enemies.reduce((n,e)=>n+(!e.dead&&!!e.__azSummon215?1:0),0);
  if(total>=limit||living>=7||w.enemies.length>=Math.min(46,sc.cap||38)){
   stats.summonDeferrals++;return null;
  }
  const unit=sc.spawnEnemy(type,x,y);
  if(unit){unit.__azSummon215=1;w.__azSummonTotal215=total+1;stats.summoned++;}
  return unit;
 }
 const capture0=RunState.capture;
 RunState.capture=function(sc){const state=capture0.apply(this,arguments);
  if(sc?.world&&state?.globals){state.globals.azSummonTotal215=clamp(sc.world.__azSummonTotal215||0,0,999);}
  return state;
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=enter0.apply(this,arguments);
  if(active(this)){const d=D.get(this);this.__azOp215={target:this.target,nodeId:n.id,phase:d.phase||0,layer:this.layer};stats.rooms++;announce(this)}
  return out;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const success=restore0.apply(this,arguments);
  if(success&&sc.world)sc.world.__azSummonTotal215=clamp(snap?.globals?.azSummonTotal215||0,0,999);
  if(success&&active(sc)){const dir=D.get(sc);sc.__azOp215={target:sc.target,nodeId:sc.node?.id,phase:dir.phase||0,layer:sc.layer};}
  return success;
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);
  if(!active(this)||this.node.type!=='combat'||this.cleared||this.done||!Number.isFinite(dt)||dt<=0)return out;
  const st=this.__azOp215,dir=D.get(this),phase=dir.phase;
  if(!st||st.nodeId!==this.node.id||phase<=st.phase)return out;
  st.phase=phase;const p=profile(this),tempo=DRILLS[p.style];
  // Capped pacing intervention: no stat edits, hidden damage buffs or extra spawns.
  if(phase===2){stats.combatBeats++;HUD.say('적의 군체 전술 강화',p.color,`${p.threat} · ${p.counter}`)}
  else if(phase===3){stats.breathers++;this.spawnT=Math.max(this.spawnT,tempo.rest);
   HUD.say('전술적 재정비','#a2ddca',`${p.chapters[this.layer]} · 잠시 증원이 느려집니다`)}
  else if(phase===4){stats.climaxes++;this.spawnT=Math.min(Math.max(.32,this.spawnT),.94);
   HUD.say('군체 최종 공세',p.color,`${p.chapters[this.layer]} · 지휘관의 명령을 경계하십시오`)}
  return out;
 };
 const objective0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){const original=objective0.apply(this,arguments);
  if(!active(this)||this.cleared||this.node.type!=='combat')return original;
  return original+' · '+DRILLS[profile(this).style].name;
 };
 function record(sc,kind){const p=profile(sc);if(!p)return;
  const row={target:p.id,front:sc.campaign,layer:sc.layer,kind,hard:!!sc.hard,contract:sc.contract||'none',weapon:sc.player?.weapon||'',
   seconds:Math.round(clamp(sc.roomT,0,36000)),hits:Math.round(clamp(sc.roomHits,0,999)),kills:Math.round(clamp(sc.roomKills,0,4000)),
   hpPercent:Math.round(100*clamp(sc.player.hp/Math.max(1,sc.player.maxhp),0,1)),
   spawned:Math.round(clamp(sc.spawned,0,5000)),chapter:p.chapters[clamp(sc.layer|0,0,6)]};
  reports.push(row);if(reports.length>MAX_REPORTS)reports=reports.slice(-MAX_REPORTS);stats.reported=reports.length;
  try{localStorage.setItem(STOR_KEY,JSON.stringify(reports))}catch{}
 }
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(){if(this.cleared||this.training)return clear0.apply(this,arguments);
  const kind=this.node?.type,out=clear0.apply(this,arguments);
  if(this.cleared&&['combat','elite','midboss','boss'].includes(kind))record(this,kind);
  return out;
 };
 const finish0=RunScene.prototype.finish;
 RunScene.prototype.finish=function(win,quit){if(!this.done&&!win&&!this.training&&profile(this))record(this,'defeat');return finish0.apply(this,arguments)};

 // 22 selectable enemies do not belong in the same scrolling list as fronts,
 // contracts and upgrades. Offer a focused board -> doctrine -> scout dossier
 // flow while using the ORIGINAL campaign gating / Save.save / openPrep.
 const GROUPS=[
  {key:'spear',name:'장창·포위 군체',detail:'방진을 관통하거나 전열의 옆을 노리기'},
  {key:'control',name:'지형·속박 군체',detail:'예고된 지대를 읽고 이동 경로 관리'},
  {key:'attrition',name:'균사·지속전 군체',detail:'독·감염과 장기 소환에 대응'},
  {key:'siege',name:'성채·봉쇄 군체',detail:'전열 장갑과 포격을 깨뜨리기'},
  {key:'ambush',name:'심층·매복 군체',detail:'갑작스러운 잠복과 압력 습격 회피'},
  {key:'rush',name:'기동·돌격 군체',detail:'양익돌격·자폭·낙뢰의 틈 노리기'}
 ];
 const winsOf=(S,id)=>Array.isArray(S.campaignHistory)?S.campaignHistory.filter(v=>v?.target===id&&v.won).length:0;
 function saveSelection(field,value,returnTo){const S=Save.data,before=S[field];S[field]=value;
  if(!Save.save()){S[field]=before;HUD.say('선택 저장 실패','#ff829a',Save.lastError||'기존 선택을 유지합니다');Sfx.play('deny');return false}
  Sfx.play('click');if(returnTo)returnTo();return true;
 }
 function showTargets(style){const S=Save.data,ids=Object.keys(profiles).filter(id=>profiles[id].style===style);
  const group=GROUPS.find(g=>g.key===style);
  const rows=()=>[...ids.map(id=>{const p=profiles[id],cnt=winsOf(S,id);return{
   n:(T.selected(S)===id?'◆ ':'')+p.name,
   d:`${p.threat} · 회피: ${p.counter}`,
   right:cnt?`${cnt}회 정복`:'미정복',rc:p.color
  }}),{n:'전술 유형 목록으로',d:'다른 군체 유형을 살펴봅니다',right:'뒤로',rc:'#c1c7ca'}];
  UI.open({type:'list',title:`군체 정찰 · ${group.name}`,line:group.detail,npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>{if(i===ids.length)return chooseGroup();if(ids[i])showDossier(ids[i],style)},esc:chooseGroup});
 }
 function showDossier(id,style){const p=profiles[id];if(!p)return chooseGroup();
  const wins=winsOf(Save.data,id);
  const lines=[
   `군체: ${p.name} · ${DRILLS[p.style].name}`,
   `주요 위협: ${p.threat}`,
   `대응 전술: ${p.counter}`,
   `전개 1층: ${p.chapters[0]}`,
   `관문 4층: ${p.chapters[3]}`,
   `결전 7층: ${p.chapters[6]}`,
   `정복 기록: ${wins}회 · 기존 7층 원정 규칙 유지`
  ];
  UI.open({type:'info',title:'원정 표적 군체 · 정찰서',lines,btn:'이 군체를 표적으로 지정',count:()=>1,
   onPick:()=>saveSelection('nextTarget',id,()=>openExpeditionBoard()),esc:()=>showTargets(style)});
 }
 function chooseGroup(){const S=Save.data;
  const rows=()=>[
   {n:(T.selected(S)==='none'?'◆ ':'')+'기본 전선 · 표적 없음',d:'기존 5개 전선의 원래 군체 조합으로 출정합니다',right:'기본',rc:'#c5cbd0'},
   ...GROUPS.map(g=>({n:g.name,d:g.detail,right:`${Object.values(profiles).filter(p=>p.style===g.key).length}군체`,rc:'#e1c59a'})),
   {n:'원정게시판으로',d:'전선과 계약을 결정합니다',right:'뒤로',rc:'#c1c7ca'}];
  UI.open({type:'list',title:'원정게시판 · 표적 군체 탐색',line:'전술 유형을 선택하여 각각의 군체와 위험을 살펴보세요',npc:'npc_archive',rows,count:()=>rows().length,
   onPick:i=>{if(i===0)return saveSelection('nextTarget','none',openExpeditionBoard);
    if(i===GROUPS.length+1)return openExpeditionBoard();return showTargets(GROUPS[i-1].key)},esc:openExpeditionBoard});
 }
 function chooseFront(){const S=Save.data,keys=CAMPAIGN_ORDER;
  const rows=()=>[...keys.map(k=>({n:(S.nextCampaign===k?'◆ ':'')+CAMPAIGNS[k].name,d:CAMPAIGNS[k].desc,
   right:campaignUnlocked(S,k)?`보상 ×${CAMPAIGNS[k].reward}`:'미해금',rc:CAMPAIGNS[k].color,off:!campaignUnlocked(S,k)})),
   {n:'원정게시판으로',d:'현재 전선 선택을 유지하고 돌아갑니다',right:'뒤로',rc:'#c1c7ca'}];
  UI.open({type:'list',title:'원정게시판 · 전선 선택',line:'기존 5개 전선 해금 조건을 유지합니다',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i===keys.length)return openExpeditionBoard();const k=keys[i];if(!campaignUnlocked(S,k))return Sfx.play('deny');saveSelection('nextCampaign',k,openExpeditionBoard)},esc:openExpeditionBoard});
 }
 function chooseContract(){const S=Save.data,keys=Object.keys(CONTRACTS);
  const rows=()=>[...keys.map(k=>({n:(S.nextContract===k?'◆ ':'')+CONTRACTS[k].n,d:CONTRACTS[k].d,
   right:k==='none'?'기본 보상':k==='nightmare'?'수액 ×1.8':'수액 ×1.35',rc:CONTRACTS[k].c})),
   {n:'원정게시판으로',d:'기존 계약 선택 유지',right:'뒤로',rc:'#c1c7ca'}];
  UI.open({type:'list',title:'원정게시판 · 위험 계약',line:'계약은 기존 수치·보상 규칙을 사용합니다',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i===keys.length)return openExpeditionBoard();saveSelection('nextContract',keys[i],openExpeditionBoard)},esc:openExpeditionBoard});
 }
 const legacyBoard=openExpeditionBoard;
 openExpeditionBoard=function(){const S=Save.data;
  if(!S||!T?.boardOptions||!Array.isArray(CAMPAIGN_ORDER))return legacyBoard();
  const target=T.selected(S),p=profiles[target],front=CAMPAIGNS[campaignKey(S.nextCampaign)],contract=CONTRACTS[S.nextContract]||CONTRACTS.none;
  const rows=()=>[
   {n:'작전 전선 · '+front.short,d:front.desc,right:'전선 선택',rc:front.color},
   {n:'상대 군체 · '+(p?.name||'기본 전선'),d:p?`${p.threat} · 대응: ${p.counter}`:'기존 전선의 혼합 군체',right:'종족 탐색',rc:p?.color||'#b8c6c7'},
   {n:'위험 계약 · '+contract.n,d:contract.d,right:'계약 선택',rc:contract.c},
   {n:'군체 정찰 · '+(p?.name||'기본 군체'),d:p?`7층 작전 · ${p.chapters[0]} → ${p.chapters[6]}`:'표적을 선택하면 종족별 작전 정보를 볼 수 있습니다',right:'정보',rc:p?.color||'#c5d2cd'},
   {n:'선택한 표적으로 출정 준비',d:`${front.short} · ${p?.name||'기본 군체'} · ${contract.n} · 7층`,right:'출정',rc:'#f3ce81'},
   {n:'군체 전선 영구 연구',d:'기존 갑각 조각 연구를 유지합니다',right:`${S.shards||0} 갑각`,rc:'#7de6cb'},
   {n:'돌아가기',d:'원정게시판을 닫습니다',right:'닫기',rc:'#a2adb5'}];
  UI.open({type:'list',title:'군체 전선 · 원정 게시판',line:'전선 → 상대 군체 정찰 → 계약 → 출정',npc:'npc_merchant',rows,count:()=>rows().length,
   onPick:i=>{if(i===0)return chooseFront();if(i===1)return chooseGroup();if(i===2)return chooseContract();
    if(i===3)return p?showDossier(target,p.style):chooseGroup();
    if(i===4){UI.close();return openPrep(S.nextContract||'none',boardSeed(S),S.nextCampaign)}
    if(i===5){UI.close();return openFrontResearch()}
    UI.close();},esc:()=>UI.close()});
 };
 const exportJson=()=>JSON.stringify({version:'21.5',profiles:Object.keys(profiles).length,reports:reports.slice(),stats:{...stats}},null,2);
 const exportCsv=()=>{const cols=['target','front','layer','kind','hard','contract','weapon','seconds','hits','kills','hpPercent','spawned','chapter'];
  return [cols.join(','),...reports.map(row=>cols.map(k=>'"'+String(row[k]??'').replace(/"/g,'""')+'"').join(','))].join('\n')};
 window.__AZ_OPERATIONS215={version:'21.5',profiles,DRILLS,stats,active,maybeRemap,summon,chapter:tactics,getReports:()=>reports.slice(),exportJson,exportCsv};
})();
