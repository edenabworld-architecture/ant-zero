'use strict';
/* ANT//ZERO v22.4 — HIVE NEXUS
 * One authoritative home flow over existing facilities. No economy or combat
 * rules are duplicated: every row delegates to the system that owns its data. */
(function(){
 const VERSION='22.4-hive-nexus',GOLD='#ffe08a',CYAN='#86d8ff',GREEN='#9dffb0',PURPLE='#d6a8ff',ORANGE='#f4bf83',DIM='#a8afb5';
 const stats={opens:0,departmentOpens:0,routedInteractions:0,hotkeys:0,visualDraws:0,legacyDelegations:0};
 const DEPTS={
  expedition:{name:'원정 작전부',color:GOLD,desc:'전선·표적 군체·계약·출정 준비'},
  evolution:{name:'진화 연구부',color:PURPLE,desc:'영구 연구·전선 연구·계통 연구·진화 기억'},
  logistics:{name:'병참 제작부',color:ORANGE,desc:'생산·보급·장비·상점·의무'},
  brood:{name:'친위 군단부',color:GREEN,desc:'친위대 편성·훈련·군체 전술'},
  council:{name:'통치 정보부',color:CYAN,desc:'외교 의회·도감·표본·전투 기록'}
 };
 const ROUTES={entrance:'expedition',board:'expedition',research:'evolution',forge:'logistics',merchant:'logistics',medic:'logistics',nursery:'brood',training:'brood',archive:'council',specimen:'council',home:'nexus'};
 const fresh=()=>({version:1,visits:0,last:'expedition'});
 function norm(v){const s=v&&typeof v==='object'&&!Array.isArray(v)?v:{},o=fresh();o.visits=Math.max(0,Math.min(999999,Math.floor(Number(s.visits)||0)));o.last=DEPTS[s.last]?s.last:'expedition';return o}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.hiveNexus=fresh();return d};
 const load0=Save.load;Save.load=function(){const out=load0.apply(this,arguments);if(this.data)this.data.hiveNexus=norm(this.data.hiveNexus);return out};
 function state(){if(!Save.data)Save.data=Save.def();if(!Save.data.hiveNexus)Save.data.hiveNexus=fresh();return Save.data.hiveNexus}
 function hub(){return G.sc instanceof HubScene?G.sc:null}
 function closeThen(fn){UI.close();stats.legacyDelegations++;return fn&&fn()}
 function logisticsState(){return window.__AZ_HIVE_LOGISTICS_V42?.state?.()||{stock:{resin:0,fiber:0,food:0},kits:{},crew:{}}}
 function summary(){const S=Save.data,H=HiveHQ.state(),L=logisticsState(),M=window.__AZ_EVOLUTION222?.memory?.(),D=window.__AZ_DIPLOMACY223?.data?.(),front=CAMPAIGNS[campaignKey(S.nextCampaign)],target=window.__AZ_TARGET200?.nameOf(S.nextTarget)||'기본 군체';return{
  front:front.short,target,contract:CONTRACTS[S.nextContract||'none']?.n||'표준 원정',companions:(S.loadout||[]).length,slots:Math.min(4,2+(S.upg?.slot||0)),hive:Object.values(H).reduce((a,b)=>a+b,0),stock:L.stock||{},kits:Object.values(L.kits||{}).reduce((a,b)=>a+b,0),memory:M||{level:0,essence:0},council:D||{level:0,influence:0},resin:S.resin||0,shards:S.shards||0
 }}
 function mark(k){const s=state();s.last=k;s.visits++;stats.departmentOpens++;Save.save()}
 function list(title,line,rows,pick,back=openNexus){UI.open({type:'list',title,line,npc:'npc_archive',rows:()=>rows,count:()=>rows.length,onPick:i=>pick(i,rows[i]),esc:()=>back(hub())})}

 function openExpedition(h){mark('expedition');const q=summary(),rows=[
  {n:'원정 게시판 · 전선과 표적',d:`${q.front} · ${q.target} · ${q.contract}`,right:'작전 설정',rc:GOLD},
  {n:'원정 통합 준비실',d:`친위대 ${q.companions}/${q.slots} · 장비와 보급 확인`,right:'준비',rc:'#f6d58b'},
  {n:'즉시 출정 준비',d:'현재 전선·표적·계약으로 무기와 난이도 선택',right:'출정',rc:'#ffcf7a'},
  {n:'훈련장',d:'보상 소모 없이 무기와 이동을 연습',right:'훈련',rc:GREEN},
  {n:'군체 중추로',d:'본진 전체 기능으로 돌아갑니다',right:'뒤로',rc:DIM}];
  list('군체 중추 · 원정 작전부',DEPTS.expedition.desc,rows,(i)=>{if(i===0)return closeThen(openExpeditionBoard);if(i===1)return HiveHQ.openPlan(h);if(i===2)return closeThen(()=>openPrep(Save.data.nextContract||'none',boardSeed(Save.data),Save.data.nextCampaign));if(i===3)return closeThen(openTrainingGround);openNexus(h)},openNexus)}
 function openEvolution(h){mark('evolution');const M=window.__AZ_EVOLUTION222?.memory?.()||{level:0,essence:0},lineage=window.__AZ_HIVE_COMMAND140?.state?.().lineageResearch||{},rows=[
  {n:'영구 군체 연구',d:'피해·속도·체력·회수·친위대 슬롯 강화',right:'연구',rc:PURPLE},
  {n:'전선 영구 연구',d:'전선별 갑각 조각 연구와 보너스',right:'전선 연구',rc:'#b5e6c4'},
  {n:'원정군 계통 연구',d:`돌연변이 연구 ${Object.values(lineage).reduce((a,b)=>a+b,0)}/15`,right:'계통 연구',rc:'#e9b56b'},
  {n:'진화 기억 격자',d:`기억 Lv${M.level} · 정수 ${M.essence} · 숙련 전설형`,right:'진화 기록',rc:PURPLE},
  {n:'군체 중추로',d:'본진 전체 기능으로 돌아갑니다',right:'뒤로',rc:DIM}];
  list('군체 중추 · 진화 연구부',DEPTS.evolution.desc,rows,(i)=>{if(i===0)return closeThen(()=>openShop('research',h));if(i===1)return closeThen(openFrontResearch);if(i===2)return window.__AZ_HIVE_COMMAND140?.openLineageResearch?.(h,()=>openEvolution(h));if(i===3)return window.__AZ_EVOLUTION222?.openMemory?.();openNexus(h)},openNexus)}
 function openLogistics(h){mark('logistics');const L=logisticsState(),rows=[
  {n:'군체 운영센터',d:`창고 수액 ${L.stock?.resin||0} · 섬유 ${L.stock?.fiber||0} · 식량 ${L.stock?.food||0}`,right:'생산',rc:GREEN},
  {n:'군체 공방 · 원정 보급',d:`제작 보급품 ${Object.values(L.kits||{}).reduce((a,b)=>a+b,0)}개`,right:'제작',rc:'#b8e5f1'},
  {n:'갑각 대장간',d:Save.data.forgeGear?EQ.name(Save.data.forgeGear):'영구 강화와 장비 설계도',right:'대장간',rc:ORANGE},
  {n:'상인 보급',d:'부활 젤리·시작 유물·원정 물자',right:'상점',rc:GOLD},
  {n:'의무실',d:'생존 연구와 잔류 상태 치료',right:'치료',rc:'#a8dfb2'},
  {n:'군체 중추로',d:'본진 전체 기능으로 돌아갑니다',right:'뒤로',rc:DIM}];
  list('군체 중추 · 병참 제작부',DEPTS.logistics.desc,rows,(i)=>{if(i===0)return window.__AZ_HIVE_LOGISTICS_V42?.open?.(h);if(i===1)return window.__AZ_HIVE_LOGISTICS_V42?.openCraft?.(h);if(i===2)return closeThen(()=>openForgeHub(h));if(i===3)return closeThen(()=>openShop('merchant',h));if(i===4)return closeThen(()=>openShop('medic',h));openNexus(h)},openNexus)}
 function openBrood(h){mark('brood');const rows=[
  {n:'친위대 편성',d:`현재 ${(Save.data.loadout||[]).length}/${Math.min(4,2+(Save.data.upg?.slot||0))}개체 출전`,right:'편성',rc:GREEN},
  {n:'친위 군단 훈련',d:'무기·친위대 조합을 안전하게 시험',right:'훈련',rc:'#8fd7ff'},
  {n:'보육·알 관리',d:'보육실의 동료·부화·역할 기능',right:'보육',rc:'#b8e99b'},
  {n:'군체 중추로',d:'본진 전체 기능으로 돌아갑니다',right:'뒤로',rc:DIM}];
  list('군체 중추 · 친위 군단부',DEPTS.brood.desc,rows,(i)=>{if(i===0)return closeThen(()=>openNursery(h));if(i===1)return closeThen(openTrainingGround);if(i===2)return window.__AZ_HIVE_COMMAND140?.openBrood?.(h,()=>openBrood(h));openNexus(h)},openNexus)}
 function openCouncil(h){mark('council');const D=window.__AZ_DIPLOMACY223?.data?.()||{level:0,influence:0},rows=[
  {n:'군체 통치 의회',d:`의회 Lv${D.level} · 영향력 ${D.influence} · 22개 군체 관계`,right:'의회',rc:CYAN},
  {n:'군체 도감',d:'발견한 종족·계급·전투 개체 기록',right:'도감',rc:PURPLE},
  {n:'계급 표본관',d:'군체별 계급 표본과 완성 보상',right:'표본',rc:GOLD},
  {n:'군체 계급·전투 기록',d:'정복·처치·원정 성과 분석',right:'기록',rc:'#6ff2ff'},
  {n:'군체 중추로',d:'본진 전체 기능으로 돌아갑니다',right:'뒤로',rc:DIM}];
  list('군체 중추 · 통치 정보부',DEPTS.council.desc,rows,(i)=>{if(i===0)return window.__AZ_DIPLOMACY223?.openCouncil?.();if(i===1)return closeThen(()=>openCodex(()=>openCouncil(h)));if(i===2)return window.__HOME_CMD?.openSpecimens?.(h);if(i===3)return window.__HOME_CMD?.openRank?.(()=>openCouncil(h));openNexus(h)},openNexus)}
 function openNexus(h=hub()){if(!h)return false;const s=state(),q=summary();s.visits++;stats.opens++;Save.save();const rows=[
  {key:'expedition',n:DEPTS.expedition.name,d:`${q.front} · ${q.target} · ${q.contract}`,right:'작전',rc:DEPTS.expedition.color},
  {key:'evolution',n:DEPTS.evolution.name,d:`진화 기억 Lv${q.memory.level} · 정수 ${q.memory.essence}`,right:'연구',rc:DEPTS.evolution.color},
  {key:'logistics',n:DEPTS.logistics.name,d:`창고 수액 ${q.stock.resin||0} · 보급품 ${q.kits}개`,right:'병참',rc:DEPTS.logistics.color},
  {key:'brood',n:DEPTS.brood.name,d:`친위대 ${q.companions}/${q.slots} · 본부 발전 ${q.hive}/9`,right:'군단',rc:DEPTS.brood.color},
  {key:'council',n:DEPTS.council.name,d:`의회 Lv${q.council.level} · 영향력 ${q.council.influence}`,right:'통치',rc:DEPTS.council.color},
  {key:'construction',n:'본진 건설·시설 성장',d:`관제·정원·저장고 발전 ${q.hive}/9`,right:'건설',rc:'#93dcc8'},
  {key:'report',n:'군체 성장 현황',d:`수액 ${q.resin} · 갑각 ${q.shards} · 전체 진행 보고`,right:'현황',rc:'#d4bef5'},
  {key:'save',n:'저장·백업 관리',d:Save.lastOK?'최근 저장과 슬롯 확인':'저장 상태 점검 필요',right:'관리',rc:Save.lastOK?'#e4ce9b':'#f49b9b'},
  {key:'close',n:'군체 중추 닫기',d:'본진으로 돌아갑니다',right:'닫기',rc:DIM}];
  UI.open({type:'list',title:'나의 둥지 · 군체 중추',line:`본부 ${q.hive}/9 · 의회 Lv${q.council.level} · 진화 기억 Lv${q.memory.level} · 마지막 ${DEPTS[s.last].name}`,npc:'npc_archive',currency:()=>`${q.resin} 수액 · ${q.shards} 갑각 · 영향력 ${q.council.influence}`,rows:()=>rows,count:()=>rows.length,onPick:i=>{const k=rows[i]?.key;if(k==='expedition')openExpedition(h);else if(k==='evolution')openEvolution(h);else if(k==='logistics')openLogistics(h);else if(k==='brood')openBrood(h);else if(k==='council')openCouncil(h);else if(k==='construction')HiveHQ.openBuild(h);else if(k==='report')HiveHQ.openReport(h);else if(k==='save')SaveUX.center(()=>openNexus(h));else UI.close()},esc:()=>UI.close()});return true}

 const interact0=HubScene.prototype.interact;HubScene.prototype.interact=function(id){const route=ROUTES[id];if(!route)return interact0.apply(this,arguments);Sfx.play('click');stats.routedInteractions++;if(route==='nexus')return openNexus(this);if(route==='expedition')return openExpedition(this);if(route==='evolution')return openEvolution(this);if(route==='logistics')return openLogistics(this);if(route==='brood')return openBrood(this);return openCouncil(this)};
 const update0=HubScene.prototype.update;HubScene.prototype.update=function(dt){if(!UI.active){const topClick=Input.mclick&&!Input.touch&&Input.mx>=429&&Input.mx<=861&&Input.my>=13&&Input.my<=96;if(Input.hit('KeyH')||topClick){Input.pressed.KeyH=false;Input.mclick=false;stats.hotkeys++;openNexus(this);return}if(Input.hit('KeyG')){Input.pressed.KeyG=false;stats.hotkeys++;openCouncil(this);return}if(Input.hit('KeyV')){Input.pressed.KeyV=false;stats.hotkeys++;openEvolution(this);return}}return update0.apply(this,arguments)};
 const drawFront0=HubScene.prototype.drawFront;HubScene.prototype.drawFront=function(c){const out=drawFront0?.apply(this,arguments),home=this.alcId?.home;if(!home)return out;const t=this.t||0,keys=Object.keys(DEPTS);c.save();for(let i=0;i<keys.length;i++){const a=-Math.PI/2+i*TAU/keys.length,x=home.x+Math.cos(a)*31,y=home.y+Math.sin(a)*19,col=DEPTS[keys[i]].color;c.globalAlpha=.55+.25*Math.sin(t*2+i);c.fillStyle=col;c.fillRect(Math.round(x-2),Math.round(y-2),4,4);c.globalAlpha=.2;c.strokeStyle=col;c.beginPath();c.moveTo(home.x,home.y);c.lineTo(x,y);c.stroke()}c.restore();stats.visualDraws++;return out};
 const hud0=HubScene.prototype.hud;HubScene.prototype.hud=function(c){const out=hud0.apply(this,arguments);if(UI.active)return out;const q=summary();c.save();c.fillStyle='rgba(8,12,18,.94)';c.fillRect(958,644,132,70);c.strokeStyle='#537f91';c.strokeRect(958.5,644.5,131,69);T(c,'[H] 군체 중추',1024,668,{s:15,a:'center',c:CYAN});T(c,'[G] 통치  [V] 진화',1024,693,{s:12,a:'center',c:'#c8d7dc',b:false});c.restore();return out};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_HIVE_NEXUS224={version:VERSION,stats,departments:DEPTS,routes:ROUTES,norm,state,summary,openNexus,openExpedition,openEvolution,openLogistics,openBrood,openCouncil,verify:()=>({departments:Object.keys(DEPTS),routes:{...ROUTES},summary:summary()})};
})();
