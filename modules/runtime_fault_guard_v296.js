'use strict';
/* ANT//ZERO v29.6 — A07 runtime failure containment.
 * A recurring Hub/Title fault must not silently send the player to Title
 * or invalidate the last expedition checkpoint. A single explicit recovery
 * interface owns the decision, while gameplay state remains untouched.
 * RunScene restart is delegated to the transactional v29.6 room restorer.
 */
(()=>{
 const LIMIT=48,events=[],stats={version:'29.6',pauses:0,retries:0,titleRequests:0,
  runDelegations:0,nonRunFaults:0,diagnostics:0,repeatedSignatures:0};
 const signatures=new Map();let active=null,overlay=null;
 function issue(err,phase,scene){
  const message=String(err?.message||err||'Unknown failure').slice(0,300);
  const tag=[phase,scene?.constructor?.name||'unknown',message].join('|');
  const now=Date.now(),last=signatures.get(tag)||0;
  if(now-last<5000)stats.repeatedSignatures++;
  else{
   signatures.set(tag,now);
   events.push({time:new Date(now).toISOString(),phase:String(phase).slice(0,64),
    scene:scene?.constructor?.name||'unknown',message});
   if(events.length>LIMIT)events.shift();
  }
  if(signatures.size>96)for(const [key,t] of signatures){if(now-t>30000)signatures.delete(key)}
  return message;
 }
 function dismiss(){if(overlay){overlay.remove();overlay=null}}
 function exportReport(){
  const report={version:'29.6',at:new Date().toISOString(),stats:{...stats},events:events.slice(),
   priorErrors:(window.__AZ_ERROR_JOURNAL272?.entries||[]).slice(-8).map(e=>({
    time:e.at,phase:String(e.phase||'').slice(0,64),message:String(e.message||'').slice(0,240)})),
   savedRunValid:(()=>{try{return !!Save?.data?.run&&Save.validRun(Save.data.run)}catch(_){return false}})(),
   caveat:'No save payloads, player IDs or filesystem paths are included.'};
  const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='ANT_ZERO_A07_RECOVERY_V296.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  stats.diagnostics++;return report;
 }
 function pause(scene,err,phase){
  stats.pauses++;const error=issue(err,phase,scene);active={origin:scene,next:null};dismiss();
  const root=document.createElement('div');root.id='az-a07-recovery';
  root.style.cssText='position:fixed;inset:0;z-index:100001;display:flex;align-items:center;justify-content:center;background:#091521f0;color:#f2e7d2;font:16px system-ui';
  const box=document.createElement('section');
  box.style.cssText='width:min(620px,calc(100vw - 32px));padding:23px;background:#172635;border:2px solid #e7bd7d;border-radius:10px';
  const h=document.createElement('h2');h.textContent='게임 상태 보호 · 일시정지';
  h.style.cssText='color:#ffe5a0;font-size:22px;margin:0 0 13px';
  const p=document.createElement('p');p.textContent='반복 오류로 현재 화면의 실행만 중단했습니다. 진행 기록과 마지막 저장을 자동 삭제하거나 타이틀로 이동하지 않습니다.';
  const pre=document.createElement('pre');pre.textContent=String(phase)+' · '+error;
  pre.style.cssText='font:12px monospace;white-space:pre-wrap;word-break:break-word;padding:9px;background:#0b1824';
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
  const btn=(label,fn)=>{const e=document.createElement('button');e.textContent=label;e.type='button';
   e.style.cssText='padding:10px;background:#294659;color:#ffefcf;border:1px solid #80a5b3;border-radius:5px;cursor:pointer';e.onclick=fn;actions.append(e)};
  btn('현재 화면 다시 시도',()=>{stats.retries++;active.next=scene;dismiss()});
  btn('타이틀로 이동 (선택)',()=>{stats.titleRequests++;active.next=new TitleScene();dismiss()});
  btn('진단 파일 저장',()=>exportReport());
  box.append(h,p,pre,actions);root.append(box);document.body.append(root);overlay=root;
  const suspended={__az296Paused:true,origin:scene,enter(){},update(){},render(ctx){
   ctx.save();ctx.fillStyle='#0d1d29';ctx.fillRect(0,0,640,360);
   ctx.fillStyle='#ffe6b2';ctx.font='18px sans-serif';ctx.textAlign='center';
   ctx.fillText('화면 오류 · 기존 저장 보호',320,164);ctx.restore();},hud(){}};
  return{scene:suspended,paused:true};
 }
 function onRepeated(scene,err,phase){
  issue(err,phase,scene);
  if(scene instanceof RunScene){stats.runDelegations++;
   return window.__AZ_STAGE_RECOVERY271?.onRepeated?.(scene,err,phase)||pause(scene,err,phase)}
  stats.nonRunFaults++;return pause(scene,err,phase);
 }
 function pollPaused(scene){
  if(!scene?.__az296Paused||!active?.next)return null;
  const next=active.next;active=null;return next;
 }
 window.__AZ_RUNTIME_RECOVERY296={version:'29.6',stats,events,onRepeated,pollPaused,exportReport,
  get paused(){return !!overlay}};
})();
