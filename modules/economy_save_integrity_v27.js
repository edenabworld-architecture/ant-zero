'use strict';
/* FIX27 — single durable settlement boundary; preserve v2 codec and award rules.
   All existing settlement modules execute, including their staged ledger checks.
   A failure keeps the previous durable checkpoint and a frozen retry candidate.
   No re-execution of economic side effects on a storage retry. */
(()=>{
 const metrics={attempts:0,commits:0,stagedWrites:0,failedCommits:0,retries:0,deferred:0,aborts:0,saveMs:[]};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const validMoney=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER;
 const originalProfile=Save.validProfile;
 Save.validProfile=function(d){return originalProfile.call(this,d)&&['resin','shards'].every(k=>d[k]===undefined||validMoney(d[k]))&&['runs','wins','kills','bestRooms','queenKills','bestTime'].every(k=>d.stats[k]===undefined||validMoney(d.stats[k]))};
 const originalRun=Save.validRun;
 Save.validRun=function(r){if(!r||!['entry','live','map','pending_victory','room',undefined].includes(r.stage))return false;
  if(r.contract!==undefined&&!Object.hasOwn(CONTRACTS,r.contract))return false;
  for(const k of ['resinRun','shardsRun','elapsed'])if(r[k]!==undefined&&!validMoney(r[k]))return false;
  return originalRun.call(this,r);
 };
 const label0=SaveUX.label;
 SaveUX.label=function(d){if(d?.run?.stage==='pending_victory')return `${CAMPAIGNS[d.run.campaign||'origin']?.short||'원정'} · 7/7층 · 승리 정산 대기 · 수액 ${d.resin||0}`;return label0.call(this,d)};
 SaveUX.status=function(){const main=Save.savedRecord(),back=Save.readBackup(),undo=Save.readUndo();return [
  {t:Save.lastOK&&main?'● 저장 정상':'● 저장 확인 필요',c:Save.lastOK&&main?'#9fe6b6':'#ff9aaa',s:21,h:35},
  `기본 · ${this.clock(main?.time)} · ${this.label(main?.data)}`,
  `백업 · ${this.clock(back?.time)}`,`복원 취소 · ${this.clock(undo?.time)}`,
  `자동 저장 · ${Save.data.opt.autoSave?'ON':'OFF'}`,`출처 · ${Save.recoveredFrom||'기본 저장'}`,
  ...(!Save.lastOK?[`오류 · ${String(Save.lastError||'확인 필요').slice(0,120)}`]:[]),
  'K 저장  /  JSON 외부 백업 권장'];};
 function showRetry(sc){const p=sc.__az27Pending;
  UI.close();UI.open({type:'info',title:'정산 저장 대기',lines:['● 보상 미확정','● 이전 저장 보존',String(Save.lastError||'저장 실패').slice(0,110)],btn:'다시 저장',count:()=>1,onPick:()=>commit(sc),esc:()=>{}});
 }
 function commit(sc){const p=sc.__az27Pending;if(!p)return false;
  const old=Save.data;Save.data=p.profile;
  const start=performance.now();let ok=false;try{ok=Save.save()===true&&JSON.stringify(Save.savedRecord()?.data)===JSON.stringify(Save.data);if(!ok&&!Save.lastError)Save.lastError='최종 정산 원장 불일치'}catch(e){Save.lastError=String(e?.message||e);Save.lastOK=false;}
  const ms=performance.now()-start;metrics.saveMs.push(ms);if(metrics.saveMs.length>100)metrics.saveMs.shift();
  if(!ok){p.profile=Save.data;Save.data=old;Save.lastOK=false;metrics.failedCommits++;p.failed=true;showRetry(sc);return false;}
  if(p.failed)metrics.retries++;metrics.commits++;
  sc.__az27Pending=null;sc.done=true;
  if(p.modal?.rows){const rows=p.modal.rows;const update=(label,value,color)=>{const q=rows.find(r=>r[0]===label);if(q)q[1]=String(value);else rows.push([label,String(value),color])};const sign=n=>(n>=0?'+':'')+n;update('보유 수액',Save.data.resin,COL.resin);update('보유 갑각',Save.data.shards,COL.gold);update('수액 순증감',sign(Save.data.resin-p.beforeResin),COL.resin);update('갑각 순증감',sign(Save.data.shards-p.beforeShards),COL.gold);}
  UI.close();if(p.modal)UI.open(p.modal);
  if(p.sound)Sfx.play(p.sound);return p.result;
 }
 function install(){if(metrics.installed)return;metrics.installed=true;const previous=RunScene.prototype.finish;
  // Initial equipment/consumables, run identity and first checkpoint are committed together.
  const enter0=RunScene.prototype.enter;
  RunScene.prototype.enter=function(){const sc=this;if(sc.o?.resume||sc.o?.training)return enter0.apply(sc,arguments);
   const before=clone(Save.data),tx={calls:0,record:null,error:''};let result,error='';
   Save.__az27Tx=tx;
   try{result=enter0.apply(sc,arguments);if(!tx.calls||tx.error||!Save.validRun(Save.data.run))throw Error(tx.error||'첫 원정 체크포인트 검증 실패');}
   catch(e){error=String(e?.message||e)}finally{delete Save.__az27Tx;}
   const proposal=Save.data;
   function denied(){Save.data=before;sc.done=true;Save.lastOK=false;UI.close();UI.open({type:'info',title:'출정 저장 실패',lines:['● 보급품 미소비','● 이전 원정 기록 유지',String(Save.lastError||'첫 저장 실패').slice(0,100)],btn:'본진으로',count:()=>1,onPick:()=>{UI.close();go(new HubScene())},esc:()=>{}});return false;}
   if(error){Save.lastError=error;metrics.entryFailures=(metrics.entryFailures||0)+1;return denied();}
   try{if(Save.save()!==true||JSON.stringify(Save.savedRecord()?.data)!==JSON.stringify(Save.data))throw Error(Save.lastError||'첫 원정 저장 불일치');}
   catch(e){Save.lastError=String(e?.message||e);metrics.entryFailures=(metrics.entryFailures||0)+1;return denied();}
   metrics.entryCommits=(metrics.entryCommits||0)+1;return result;
  };

  // Defense is a separate strategic mission; its commander and territory receipts
  // must also cross the same commit boundary before the result can be confirmed.
  const D=window.__AZ_DEFENSE252, defense0=D?.DefenseScene?.prototype.finish;
  if(defense0)D.DefenseScene.prototype.finish=function(win,quit){const sc=this;
   if(sc.__az27Pending)return commit(sc);
   if(sc.done||D.data().active?.nonce!==sc.nonce)return false;
   const before=clone(Save.data),tx={calls:0,record:null,error:''},play=Sfx.play;
   let result,modal,sound=null,error='';Save.__az27Tx=tx;
   Sfx.play=function(n){if(n==='win'||n==='lose'){sound=n;return;}return play.apply(this,arguments)};
   try{result=defense0.apply(sc,arguments);modal=UI.modal;
    if(result!==true||!tx.calls||tx.error||D.data().active||!D.data().history.some(x=>x.nonce===sc.nonce)||modal?.type!=='info')throw Error(tx.error||'수비 정산 검증 실패');
   }catch(e){error=String(e?.message||e)}finally{delete Save.__az27Tx;Sfx.play=play;}
   if(error){Save.data=before;Save.lastOK=false;Save.lastError=error;sc.done=true;UI.close();UI.open({type:'info',title:'수비 정산 중단',lines:['● 이전 수비 기록 유지',error.slice(0,100)],btn:'저장 다시 읽기',count:()=>1,onPick:()=>{UI.close();Save.load();go(new TitleScene())},esc:()=>{}});return false;}
   sc.__az27Pending={profile:Save.data,modal,sound,result,failed:false,beforeResin:before.resin||0,beforeShards:before.shards||0};Save.data=before;return commit(sc);
  };
  RunScene.prototype.finish=function(win,quit){const sc=this;
   if(sc.__az27Pending)return commit(sc);
   if(sc.done||sc.training)return previous.apply(sc,arguments);
   const dip=window.__AZ_DIPLOMACY212;
   // Ask before any economic decorator mutates the profile. A selection is not a payment.
   if(win&&!quit&&dip?.isTarget(sc.target)&&!sc.__dipResolved&&!sc.__az27Choice){
    if(UI.modal?.type==='cards'&&sc.__dipPending)return false;
    metrics.deferred++;dip.openDecision(sc,()=>sc.finish(true,false));return false;
   }
   const before=clone(Save.data),tx={calls:0,record:null,error:''},play=Sfx.play;
   let result,modal,sound=null,error='';metrics.attempts++;
   Save.__az27Tx=tx;Sfx.play=function(n){if(n==='win'||n==='lose'){sound=n;return;}return play.apply(this,arguments)};
   try{
    if(sc.__az27Choice&&!sc.__dipResolved&&!dip.applyDecision(sc,sc.__az27Choice))throw Error('외교 선택 검증 실패');
    result=previous.apply(sc,arguments);modal=UI.modal;
    if(!sc.done||!tx.calls||tx.error||Save.data.run!=null||!Save.validProfile(Save.data)||modal?.type!=='result')throw Error(tx.error||Save.lastError||'정산 준비 실패');
   }catch(e){error=String(e?.message||e)}finally{delete Save.__az27Tx;Sfx.play=play;}
   metrics.stagedWrites+=tx.calls;
   if(error){Save.data=before;Save.lastOK=false;Save.lastError=error;sc.done=true;metrics.aborts++;
    UI.close();UI.open({type:'info',title:'정산 중단',lines:['● 보상 미확정','● 기존 체크포인트 유지',error.slice(0,110)],btn:'저장 기록 다시 읽기',count:()=>1,onPick:()=>{UI.close();Save.load();go(new TitleScene())},esc:()=>{}});return false;}
   // The result's rows already reference this candidate; keep the same object.
   sc.__az27Pending={profile:Save.data,modal,sound,result,failed:false,beforeResin:before.resin||0,beforeShards:before.shards||0};Save.data=before;
   return commit(sc);
  };
 }
 window.__AZ_ECONOMY_SAVE27={install,metrics};
})();
