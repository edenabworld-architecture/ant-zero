'use strict';
/* ANT//ZERO v6.9 — visual provenance and A/B review in the REAL game.
 * F8: compare legacy vs verified artwork live. F9: art status. F10: native screenshot.
 * This diagnostic intentionally NEVER presents procedural pictures as approved art.
 * Non-destructive: no Save changes, AI changes, or collision/geometry changes.
 */
const AZArtReview69=(()=>{
 const IDs=['medic','nursery','merchant','archive','research','forge','board','training','home'];
 const BOSSES=['leaf','jaw','weave','fire','army'].flatMap(f=>['princess','winged_royal','war_captain'].map(k=>`mid_${f}_${k}`));
 const metrics={toggles:0,captures:0,captureFailures:0,artModeReloads:0,errors:[]};
 const keyStates={open:false};
 let mode=window.__AZ_ART_MODE || (/[?&]art=legacy(?:&|$)/.test(location.search||'')?'legacy':'approved');
 let busy=false,notifyText='',notifyUntil=0;
 window.__AZ_ART_MODE=mode;
 const status=()=>{
  const s=window.__AZ_ART_LOCK?.status?.()||{};
  const approved=s.verified||0, installed=s.installed||0;
  return {version:'6.9',mode,approved,installed,manifest:s.manifest||'not-installed',
   missing:Math.max(0,35-approved),legacy:!!s.legacy,
   locked:installed>0&&approved>0,
   assets:s.hub||[],metrics:{...metrics,midboss:window.__AZ_MIDBOSS_ART?.metrics||null}};
 };
 function report(message){
  notifyText=message;notifyUntil=performance.now()+4600;
  try{console.info('[ANT//ZERO Visual QA]',message)}catch(_){}
 }
 async function setMode(next){
  if(busy)return false;
  if(next!=='approved'&&next!=='legacy')return false;
  if(next===mode)return true;
  busy=true;
  const prev=mode;mode=next;window.__AZ_ART_MODE=mode;
  try{
   if(next==='approved')await window.__AZ_ART_LOCK?.prewarmHub?.();
   if(window.__AZ_MIDBOSS_ART?.invalidate){
    window.__AZ_MIDBOSS_ART.invalidate();
    metrics.artModeReloads++;
    const sc=typeof G!=='undefined'?G.sc:null;
    if(sc?.world?.enemies)for(const e of sc.world.enemies){
     if(window.__AZ_MIDBOSS_ART.known.has(e.type))window.__AZ_MIDBOSS_ART.preload(e.type);
    }
   }
   metrics.toggles++;
   report(next==='legacy'?'비교: v6.6 원본 표시 (승인 원화 사용 안 함)':
      '비교: 승인 원화 우선 (미승인 영역은 v6.7로 대체)');
   return true;
  }catch(e){
   mode=prev;window.__AZ_ART_MODE=mode;metrics.errors.push(String(e));report('미술 모드 전환 오류');
   return false;
  }finally{busy=false}
 }
 function drawHUD(ctx){
  if(!keyStates.open&&notifyUntil<=performance.now())return;
  ctx.save();
  const s=status();
  const x=12,y=476,w=480,h=227;
  if(!keyStates.open){
   ctx.fillStyle='rgba(6,14,23,.93)';ctx.fillRect(x,y+170,w,45);
   ctx.font='15px sans-serif';ctx.fillStyle='#e8e6c2';ctx.fillText(notifyText,x+15,y+198);
   ctx.restore();return;
  }
  ctx.fillStyle='rgba(6,14,23,.92)';ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#69888c';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,w-2,h-2);
  ctx.font='bold 18px monospace';ctx.fillStyle='#e0f6ee';
  ctx.fillText('ANT//ZERO  /  VISUAL QA  v6.9',x+15,y+30);
  ctx.font='15px sans-serif';
  const lines=[
   `시각 모드: ${s.mode==='approved'?'승인 원화 우선':'기존 그림 (비교용)'}`,
   `원화 매니페스트: ${s.manifest}`,
   `검증된 원화: ${s.approved}장 / 등록 ${s.installed}장`,
   `검증 원화 체계: 잠금 ${s.approved}장 · 원정 계급 ${window.__AZ_CASTE170?.audit?.().loaded||0}장`,
   'F8 원본/승인 전환   F9 검수 정보   F10 화면 저장'
  ];
  for(let i=0;i<lines.length;i++){
   ctx.fillStyle=i===3?(s.approved?'#ffc971':'#ff9ca1'):'#bbd8d9';
   ctx.fillText(lines[i],x+15,y+65+i*30);
  }
  ctx.fillStyle='#b7cbd2';
  ctx.fillText('등록/검증 숫자는 미술 품질 승인을 뜻하지 않습니다.',x+15,y+208);
  ctx.restore();
 }
 function capture(){
  try{
   const wc=document.getElementById('az-world'),hud=document.getElementById('game');
   if(!wc||!hud)throw Error('game canvas unavailable');
   const out=document.createElement('canvas');out.width=1280;out.height=720;
   const c=out.getContext('2d',{alpha:false});c.imageSmoothingEnabled=false;
   c.drawImage(wc,0,0,1280,720);c.drawImage(hud,0,0,1280,720);
   const stamp=new Date().toISOString().replace(/[.:]/g,'-');
   const a=document.createElement('a');a.download=`ANT_ZERO_ART_QA_${mode}_${stamp}.png`;
   a.href=out.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();
   metrics.captures++;report(`화면 캡처 생성: ${mode}`);
   return true;
  }catch(e){metrics.captureFailures++;metrics.errors.push(String(e));report('화면 캡처 실패');return false}
 }
 function onKey(e){
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(!['F8','F9','F10'].includes(e.code))return;
  e.preventDefault();e.stopPropagation();
  if(e.code==='F8')setMode(mode==='legacy'?'approved':'legacy');
  if(e.code==='F9'){keyStates.open=!keyStates.open;report(keyStates.open?'미술 검수 정보 표시':'미술 검수 정보 숨김')}
  if(e.code==='F10')capture();
 }
 window.addEventListener('keydown',onKey,{capture:true});
 function wrapHUD(proto){
  if(!proto||!proto.hud)return;
  const old=proto.hud;
  proto.hud=function(x){const r=old.apply(this,arguments);drawHUD(x);return r};
 }
 wrapHUD(typeof HubScene!=='undefined'?HubScene.prototype:null);
 wrapHUD(typeof RunScene!=='undefined'?RunScene.prototype:null);
 return {version:'6.9',status,setMode,capture,drawHUD,metrics,openPanel:()=>{keyStates.open=true},closePanel:()=>{keyStates.open=false}};
})();
window.__AZ_ART_REVIEW=AZArtReview69;
