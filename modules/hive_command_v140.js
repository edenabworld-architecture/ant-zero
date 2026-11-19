'use strict';
/* ANT//ZERO v14.0 — Unified Hive Command.
 * Existing canonical shops, forge, nursery, board, archive and training remain
 * the single source of truth. This layer replaces scattered station routing
 * with five departments, adds a central command chamber, and makes permanent
 * lineage research visible in both the hub and player mutation calculations.
 */
(function(){
 const FAMILIES=['trap','bombard','needle','glide','shield'];
 const META={
  trap:{name:'모래잠복 연구',color:'#e9b56b',effect:'기습 피해·대시 순환 강화'},
  bombard:{name:'압력산 연구',color:'#baf06c',effect:'산성 피해·독성 단계 강화'},
  needle:{name:'신경독 장침 연구',color:'#e96a78',effect:'치명타·공격 사거리 강화'},
  glide:{name:'수막 활강 연구',color:'#70dcd0',effect:'이동·대시 순환 강화'},
  shield:{name:'왕문 방패두 연구',color:'#e0c77a',effect:'최대 체력·피해 감소 강화'}
 };
 const DEPTS={operations:{name:'원정 지휘',color:'#ffd96a'},research:{name:'진화 연구',color:'#6ff2ff'},logistics:{name:'병참·의무',color:'#ff9b6b'},brood:{name:'친위·훈련',color:'#8fffc6'},intel:{name:'기록·표본',color:'#c69cff'}};
 const stats={enters:0,commandOpens:0,departmentOpens:0,researchPurchases:0,routedInteractions:0,visualDraws:0,saveRepairs:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const blank=()=>({version:1,lineageResearch:{trap:0,bombard:0,needle:0,glide:0,shield:0},visits:0,lastDepartment:'operations'});
 function norm(v){const d=blank(),x=v&&typeof v==='object'&&!Array.isArray(v)?v:{};d.visits=cap(Math.floor(Number(x.visits)||0),0,999999);d.lastDepartment=Object.hasOwn(DEPTS,x.lastDepartment)?x.lastDepartment:'operations';for(const k of FAMILIES)d.lineageResearch[k]=cap(Math.floor(Number(x.lineageResearch?.[k])||0),0,3);return d}
 const def0=Save.def;Save.def=function(){const d=def0.apply(this,arguments);d.hiveCommand=blank();return d};
 const load0=Save.load;Save.load=function(){const r=load0.apply(this,arguments);if(this.data){const before=JSON.stringify(this.data.hiveCommand||null);this.data.hiveCommand=norm(this.data.hiveCommand);if(before!==JSON.stringify(this.data.hiveCommand))stats.saveRepairs++}return r};
 function state(){if(!Save.data.hiveCommand)Save.data.hiveCommand=blank();return Save.data.hiveCommand}
 function uniqueSeen(S){let n=0;for(const [k,v] of Object.entries(S.seen||{}))if(v>0&&ENEMY[k])n++;return n}
 function levels(S=Save.data){const rank=window.__HOME_CMD?.rankInfo?.(S)?.i||0,up=Object.values(S.upg||{}).reduce((a,v)=>a+(Number(v)||0),0),front=Object.values(S.frontResearch||{}).reduce((a,v)=>a+(Number(v)||0),0),lin=Object.values(state().lineageResearch).reduce((a,v)=>a+v,0),forge=Object.values(S.forge||{}).reduce((a,v)=>a+(Number(v)||0),0)+(S.forgeGear?.refine||0),wins=Object.values(S.campaignWins||{}).filter(v=>v>0).length;
  return{operations:cap((wins+(S.hardUnlocked?1:0)+(S.stats?.wins||0)/8)/7,0,1),research:cap((up+front+lin)/55,0,1),logistics:cap((forge+(S.forgeGear?2:0)+(S.revive?1:0)+(S.startRelic?1:0)+(S.startDna?1:0))/16,0,1),brood:cap(((S.roles?.length||0)+(S.loadout?.length||0)+(S.upg?.slot||0)*2)/12,0,1),intel:cap((uniqueSeen(S)/75+rank/8+(S.camp?.done||0)/30),0,1)}
 }
 function readiness(S=Save.data){const L=levels(S),value=Math.round(Object.values(L).reduce((a,v)=>a+v,0)/5*100);return{value,tier:value>=85?'왕실 사령군체':value>=65?'대원정 군체':value>=45?'전선 군체':value>=25?'성장 군체':'초기 군체',levels:L}}
 function prepText(S=Save.data){const camp=CAMPAIGNS[campaignKey(S.nextCampaign)],contract=CONTRACTS[S.nextContract]||CONTRACTS.none,gear=S.forgeGear?EQ.name(S.forgeGear)+' +'+(S.forgeGear.refine||0):'설계도 없음';return`${camp.short} · ${contract.n} · 친위 ${Math.min(S.loadout?.length||0,4)} · ${gear}`}
 function menu(title,line,rows,onPick,back){UI.open({type:'list',title,line,currency:()=>`${Save.data.resin} 수액 · 갑각 ${Save.data.shards||0}`,rows:()=>rows,count:()=>rows.length,onPick,esc:()=>{UI.close();back&&back()}})}
 function go(fn){UI.close();fn()}
 function openOperations(hub,back){stats.departmentOpens++;state().lastDepartment='operations';const S=Save.data,rows=[
  {n:'원정 게시판 · 전선과 계약',d:prepText(S),right:'구성',rc:DEPTS.operations.color},
  {n:'군체 사냥 의뢰',d:`완료 ${S.camp?.done||0}회 · 진행은 처치 기록과 자동 연결`,right:'의뢰',rc:'#8fffc6'},
  {n:'즉시 출정 준비',d:'현재 선택한 전선과 계약으로 무기·난이도를 선택합니다',right:'출정',rc:COL.gold},
  {n:'통합 지휘실로',d:'본진 전체 현황으로 돌아갑니다',right:'뒤로'}];
  menu('원정 지휘부',`현재 작전 · ${prepText(S)}`,rows,i=>{if(i===0)return go(()=>openExpeditionBoard());if(i===1)return go(()=>window.__HOME_CMD?.openBounty(hub,()=>openOperations(hub,back)));if(i===2)return go(()=>openPrep(S.nextContract,undefined,S.nextCampaign));UI.close();back&&back()},back)}
 function researchCost(l){return 2+l*2}
 function openLineageResearch(hub,back){const S=Save.data,C=state();const rows=()=>FAMILIES.map(k=>{const l=C.lineageResearch[k],max=l>=3,cost=researchCost(l);return{n:`${META[k].name}  Lv ${l}/3`,d:META[k].effect,right:max?'완성':`${cost} 갑각`,rc:max?COL.green:(S.shards>=cost?META[k].color:COL.red),off:max,key:k,cost}}).concat([{n:'연구부로',d:'상위 연구 메뉴로 돌아갑니다',right:'뒤로'}]);
  const open=()=>menu('원정군 돌연변이 연구','원정군 표본 분석을 영구 연구로 전환합니다. 해당 제2 진화축을 선택했을 때 적용됩니다.',rows(),i=>{if(i>=FAMILIES.length){UI.close();back&&back();return}const r=rows()[i];if(r.off||S.shards<r.cost)return Sfx.play('deny');const old=S.shards;S.shards-=r.cost;C.lineageResearch[r.key]++;if(!Save.save()){S.shards=old;C.lineageResearch[r.key]--;return Sfx.play('deny')}stats.researchPurchases++;Sfx.play('buy');HUD.say('돌연변이 연구 완료',META[r.key].color,`${META[r.key].name} Lv ${C.lineageResearch[r.key]}/3`);open()},back);open()}
 function openResearch(hub,back){stats.departmentOpens++;state().lastDepartment='research';const L=levels().research,rows=[
  {n:'기초 군체 연구',d:'턱·다리·후각·채집·친위 슬롯의 영구 성장',right:'연구',rc:'#6ff2ff'},
  {n:'정복 전선 연구',d:'정복한 다섯 전선의 영구 전술을 갑각으로 강화',right:'전선',rc:'#7de6cb'},
  {n:'원정군 돌연변이 연구',d:'제2 진화축 5계통을 본진 연구와 연결',right:`${Object.values(state().lineageResearch).reduce((a,v)=>a+v,0)}/15`,rc:'#e9b56b'},
  {n:'통합 지휘실로',d:`연구부 가동률 ${Math.round(L*100)}%`,right:'뒤로'}];
  menu('진화 연구부',`영구 성장과 전선·돌연변이 연구를 한 부서에서 관리합니다`,rows,i=>{if(i===0)return go(()=>openShop('research',hub));if(i===1)return go(()=>openFrontResearch());if(i===2)return go(()=>openLineageResearch(hub,()=>openResearch(hub,back)));UI.close();back&&back()},back)}
 function openLogistics(hub,back){stats.departmentOpens++;state().lastDepartment='logistics';const S=Save.data,rows=[
  {n:'갑각 대장간',d:S.forgeGear?`설계도 ${EQ.name(S.forgeGear)} +${S.forgeGear.refine||0}`:'영구 연구와 원정 설계도 제작',right:'대장간',rc:'#ff9b6b'},
  {n:'의무실',d:`최대 체력 연구 ${S.upg.hp}/6 · 방 치유 ${S.upg.regen}/4`,right:S.revive?'부활 보유':'치료',rc:'#8fffc6'},
  {n:'원정 보급',d:`시작 유물 ${S.startRelic?'보유':'없음'} · DNA 앰풀 ${S.startDna?'보유':'없음'}`,right:'보급',rc:'#ffd96a'},
  {n:'통합 지휘실로',d:'대장간·의무실·상점의 중복 진입을 병참부로 통합',right:'뒤로'}];
  menu('병참·의무부',prepText(S),rows,i=>{if(i===0)return go(()=>openForgeHub(hub));if(i===1)return go(()=>openShop('medic',hub));if(i===2)return go(()=>openShop('merchant',hub));UI.close();back&&back()},back)}
 function openBrood(hub,back){stats.departmentOpens++;state().lastDepartment='brood';const S=Save.data,rows=[
  {n:'친위대 편성',d:`보유 ${S.roles.length}종 · 출전 ${S.loadout.length}/${hub.slots()}`,right:'편성',rc:'#8fffc6'},
  {n:'무기 전투 훈련',d:'강철 턱·산성 분사·가시 곤봉·신경 충격창',right:'훈련',rc:'#6ff2ff'},
  {n:'통합 지휘실로',d:'보육실과 훈련장의 준비 상태를 함께 관리',right:'뒤로'}];
  menu('친위·훈련부','친위대와 플레이어 전투 훈련을 관리합니다',rows,i=>{if(i===0)return go(()=>openNursery(hub));if(i===1)return go(()=>openTrainingGround());UI.close();back&&back()},back)}
 function openIntel(hub,back){stats.departmentOpens++;state().lastDepartment='intel';const S=Save.data,r=window.__HOME_CMD?.rankInfo?.(S),rows=[
  {n:'군체 도감',d:`발견한 전투 개체 ${uniqueSeen(S)}종`,right:'도감',rc:'#c69cff'},
  {n:'계급 표본관',d:'군체별 계급 표본과 완성 보상을 확인',right:'표본',rc:'#ffd96a'},
  {n:'군체 계급 기록',d:r?`${r.name} · 점수 ${r.score}`:'기록 분석 중',right:'계급',rc:'#6ff2ff'},
  {n:'통합 지휘실로',d:'도감·표본관·계급 기록을 정보부로 통합',right:'뒤로'}];
  menu('기록·표본부','발견·처치·계급·표본 기록을 한곳에서 관리합니다',rows,i=>{if(i===0)return go(()=>openCodex(()=>openIntel(hub,back)));if(i===1)return go(()=>window.__HOME_CMD?.openSpecimens(hub));if(i===2)return go(()=>window.__HOME_CMD?.openRank(()=>openIntel(hub,back)));UI.close();back&&back()},back)}
 function openCommand(hub){const C=state();C.visits++;stats.commandOpens++;Save.save();const open=()=>{const R=readiness(),L=R.levels,rows=Object.entries(DEPTS).map(([k,d])=>({n:`${d.name}  ${Math.round(L[k]*100)}%`,d:k==='operations'?prepText():k==='research'?`돌연변이 연구 ${Object.values(C.lineageResearch).reduce((a,v)=>a+v,0)}/15`:k==='logistics'?(Save.data.forgeGear?EQ.name(Save.data.forgeGear):'설계도 없음'):k==='brood'?`친위 ${Save.data.loadout.length}/${hub.slots()}`:`발견 ${uniqueSeen(Save.data)}종`,right:'열기',rc:d.color,key:k})).concat([{n:'지휘실 닫기',d:'본진으로 돌아갑니다',right:'닫기'}]);
   menu(`군체 통합 지휘실 · ${R.tier}`,`본진 준비도 ${R.value}% · 시설 기능은 기존 단일 데이터와 직접 연결됩니다`,rows,i=>{if(i>=5){UI.close();return}const k=rows[i].key,C=state();C.lastDepartment=k;Save.save();if(k==='operations')return openOperations(hub,open);if(k==='research')return openResearch(hub,open);if(k==='logistics')return openLogistics(hub,open);if(k==='brood')return openBrood(hub,open);openIntel(hub,open)},()=>UI.close())};open()}
 const recalc0=Player.prototype.recalc;
 Player.prototype.recalc=function(init){const oldMax=this.maxhp||100,oldHp=Number.isFinite(this.hp)?this.hp:oldMax,ratio=init?1:cap(oldHp/Math.max(1,oldMax),0,1),out=recalc0.apply(this,arguments),k=this.lineageMutation,l=state().lineageResearch[k]||0;if(!k||!l)return out;
  if(k==='trap'){this.m.dmg*=1+.025*l;this.m.dashCd*=1-.02*l}else if(k==='bombard'){this.m.dmg*=1+.015*l;if(l>=2)this.m.poison+=1}else if(k==='needle'){this.m.crit+=.015*l;this.m.range+=l}else if(k==='glide'){this.m.spd*=1+.02*l;this.m.dashCd*=1-.015*l}else if(k==='shield'){this.m.hp+=6*l;this.m.dr+=.01*l}
  this.m.maxhp=Math.round((100+this.m.hp)*this.m.hpMul);this.maxhp=this.m.maxhp;this.hp=init?this.maxhp:Math.max(1,Math.min(this.maxhp,Math.round(this.maxhp*ratio)));return out};
 const enter0=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const out=enter0.apply(this,arguments),home=this.alcId?.home;if(home&&!this.npcs.some(n=>n.id==='home'))this.npcs.push({id:'home',x:home.x,y:home.y,r:38,label:'군체 통합 지휘실',spr:null,alc:home});this.__commandPulse=0;stats.enters++;return out};
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){const route={entrance:'operations',board:'operations',research:'research',forge:'logistics',medic:'logistics',merchant:'logistics',nursery:'brood',training:'brood',archive:'intel',specimen:'intel',home:'command'}[id];if(!route)return interact0.call(this,id);Sfx.play('click');stats.routedInteractions++;if(route==='command')return openCommand(this);const back=()=>openCommand(this);if(route==='operations')return openOperations(this,back);if(route==='research')return openResearch(this,back);if(route==='logistics')return openLogistics(this,back);if(route==='brood')return openBrood(this,back);return openIntel(this,back)};
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){const out=update0.apply(this,arguments),L=levels();this.__commandPulse=(this.__commandPulse||0)+dt;const map={board:'operations',research:'research',forge:'logistics',medic:'logistics',merchant:'logistics',nursery:'brood',training:'brood',archive:'intel',home:'operations'};for(const [id,k] of Object.entries(map)){const a=this.alcId?.[id];if(a?.light){a.light.a=.28+.42*L[k];a.light.r=14+10*L[k]}}return out};
 const back0=HubScene.prototype.drawBack;
 HubScene.prototype.drawBack=function(c){if(back0)back0.apply(this,arguments);const t=this.__commandPulse||0,R=readiness(),home=this.alcId?.home;if(!home)return;c.save();const nodes={operations:this.alcId?.board,research:this.alcId?.research,logistics:this.alcId?.forge,brood:this.alcId?.nursery,intel:this.alcId?.archive};for(const [k,n] of Object.entries(nodes)){if(!n)continue;c.strokeStyle=DEPTS[k].color;c.globalAlpha=.08+.16*R.levels[k];c.lineWidth=1+R.levels[k];c.setLineDash([2,5]);c.lineDashOffset=-(Save.data.opt?.reducedMotion?0:t*7);c.beginPath();c.moveTo(home.x,home.y);c.quadraticCurveTo(320,220,n.x,n.y);c.stroke()}c.setLineDash([]);c.globalAlpha=.14+.16*Math.sin(t*2.2);c.fillStyle='#ffd96a';c.beginPath();c.ellipse(home.x,home.y,25+R.value*.06,15+R.value*.035,0,0,TAU);c.fill();c.restore();stats.visualDraws++};
 const front0=HubScene.prototype.drawFront;
 HubScene.prototype.drawFront=function(c){if(front0)front0.apply(this,arguments);const R=readiness(),home=this.alcId?.home;if(!home)return;c.save();c.textAlign='center';c.font='10px '+FONT;c.fillStyle='#ffd96a';c.globalAlpha=.9;c.fillText(`${R.value}%`,home.x,home.y-30);let i=0;for(const [k,v] of Object.entries(R.levels)){c.fillStyle=DEPTS[k].color;c.globalAlpha=.45+.45*v;c.fillRect(Math.round(home.x-13+i*6),Math.round(home.y-23),4,2);i++}c.restore()};
 const hud0=HubScene.prototype.hud;
 HubScene.prototype.hud=function(c){const out=hud0.apply(this,arguments),R=readiness();T(c,`본진 준비도 ${R.value}% · ${R.tier}`,1266,190,{s:13,a:'right',c:'#ffd96a',b:false});return out};
 window.__AZ_HIVE_COMMAND140={version:'14.0',FAMILIES,META,DEPTS,stats,norm,state,levels,readiness,prepText,openCommand,openOperations,openResearch,openLogistics,openBrood,openIntel,openLineageResearch};
})();
