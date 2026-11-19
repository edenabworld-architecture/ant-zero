'use strict';
/* v27.7 — Testable startup identity / error-frequency diagnostics.
 * No gameplay changes. Verifies the server supplied the same build as the
 * loaded script, guarding against accidentally testing an older launch.
 */
(()=>{
 const RELEASE='30.61';
 const stats={version:RELEASE,server:'not-checked',serverBuild:'',mismatch:false,checks:0};
 function checkServer(){
  if(location.protocol!=='http:'||!['127.0.0.1','localhost'].includes(location.hostname))return;
  fetch('/__az_build.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{
   stats.checks++;
   if(!data){stats.server='legacy-or-other';return}
   stats.serverBuild=String(data.version||'');stats.mismatch=stats.serverBuild!==RELEASE;
   stats.server=stats.mismatch?'old-server':'current';
   if(!stats.mismatch){document.getElementById('az-old-build-warning')?.remove();return}
   if(stats.mismatch){
    if(document.getElementById('az-old-build-warning'))return;
    const n=document.createElement('div');n.id='az-old-build-warning';
    n.style.cssText='position:fixed;inset:0;z-index:100005;background:#091522ef;display:grid;place-items:center;color:#f5e0c2;font:17px system-ui';
    n.innerHTML=`<div style="padding:22px;max-width:620px;border:2px solid #e7ad73;background:#152637;border-radius:9px"><strong>이전 게임 서버가 실행 중입니다.</strong><p>기존 게임 서버를 종료한 뒤 RUN_WINDOWS_STABLE.bat를 다시 실행하십시오. 현재 서버 ${stats.serverBuild||'미확인'} / 필요한 버전 ${RELEASE}</p></div>`;
    document.body.appendChild(n);
   }
  }).catch(()=>{stats.server='unavailable'});
 }
 // Do not block the real game boot or alter external resource loading.
 // One matching server check must not leave a false blocking warning.
 setTimeout(checkServer,400);
 window.__AZ_BUILD277={stats,checkServer};
})();
