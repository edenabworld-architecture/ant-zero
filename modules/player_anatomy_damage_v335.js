'use strict';
/* ANT//ZERO v30.35 | anatomical combat state
 * Non-destructive extension of the original ant art, combat and saves.
 * All arithmetic is bounded, and absent legacy anatomy creates a healthy ant.
 */
(()=>{
 if(window.__AZ_ANATOMY335)return;
 if(typeof Player!=='function'||typeof RunScene!=='function'||typeof RunState!=='object'||typeof UI!=='object'||typeof HUD!=='object')throw Error('v335 anatomy: combat dependencies missing');
 const VERSION='30.35-anatomical-damage';
 const P={head:{name:'머리',func:'공격 반응 · 감각',col:'#e6b99b'},jaw:{name:'큰턱',func:'근접 피해량',col:'#e5b86e'},antenna:{name:'더듬이',func:'탐지 · 공격 사거리',col:'#9cd7d7'},thorax:{name:'가슴 갑각',func:'방어 · 갑각',col:'#8eacc5'},abdomen:{name:'복부',func:'혈림프 · 치유',col:'#d6a4ad'},legL:{name:'왼쪽 다리',func:'보행 · 회피',col:'#a9d3b1'},legR:{name:'오른쪽 다리',func:'보행 · 회피',col:'#a9d3b1'}};
 const KEYS=Object.keys(P),NAMES=['정상','손상','중상','결손'];
 const COLOR=['#a6dfb0','#ead080','#e7a476','#df6b75'];
 const stats={injuryHits:0,prevented:0,bleedTicks:0,repairs:0,restRepairs:0,evolutionRepairs:0,revivalRepairs:0,saveCaptures:0,saveRestores:0,corruptRejected:0,panels:0,draws:0};
 const finite=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d;
 const lim=(n,a,b)=>Math.min(b,Math.max(a,finite(n,a)));
 function fresh(){return{version:1,hits:0,bleed:0,bleedClock:0,parts:Object.fromEntries(KEYS.map(k=>[k,{hp:100,fracture:false}]))}}
 function ensure(p){if(!p.__azAnatomy335)p.__azAnatomy335=fresh();return p.__azAnatomy335}
 function tier(n){return n>=75?0:n>=48?1:n>=20?2:3}
 function state(p,k){const z=ensure(p).parts[k],t=tier(z.hp);return{...z,t,level:z.fracture&&t<2?2:t,label:z.fracture?'골절':NAMES[t],strength:Math.round(z.hp)}}
 function hardened(p,k){return k==='thorax'&&(finite(p?.m?.dr)>0.17||finite(p?.picks?.chitin)>=2)}
 function effects(p){const s=k=>state(p,k).t;
  const leg=(s('legL')+s('legR'));
  return{move:lim(1-.047*leg,.72,1),atk:lim(1-.055*s('head'),.82,1),damage:lim(1-.072*s('jaw'),.78,1),range:Math.max(-9,-2.5*s('antenna')),crit:Math.max(0,-.018*s('antenna')),dash:1+.04*leg,defense:1+.064*s('thorax'),healing:lim(1-.095*s('abdomen'),.69,1)};
 }
 function choose(p,srcX,srcY,z){const delta=((Math.atan2(finite(srcY,p.y)-p.y,finite(srcX,p.x)-p.x)-finite(p.face)) +Math.PI*3)%(Math.PI*2)-Math.PI;
  const a=Math.abs(delta),flip=(z.hits%5);
  if(!Number.isFinite(srcX)||!Number.isFinite(srcY)||(Math.abs(srcX-p.x)+Math.abs(srcY-p.y))<.5)return KEYS[(z.hits*3+2)%KEYS.length];
  if(a<Math.PI*.32)return ['jaw','head','antenna','thorax','jaw'][flip];
  if(a>Math.PI*.70)return ['abdomen','thorax','abdomen','legL','legR'][flip];
  return delta>0?['legR','thorax','legR','abdomen','antenna'][flip]:['legL','thorax','legL','abdomen','antenna'][flip];
 }
 function injury(p,lost,x,y){const z=ensure(p),part=choose(p,x,y,z);z.hits++;const curr=z.parts[part];const resistance=hardened(p,part)?.65:1;
  const n=Math.round(lim((4.5+lost*.72)*resistance,1,48));curr.hp=lim(curr.hp-n,0,100);
  if((part==='legL'||part==='legR')&&curr.hp<=19)curr.fracture=true;
  if((part==='abdomen'||part==='thorax')&&curr.hp<=47)z.bleed=lim(Math.max(z.bleed,6.5+(47-curr.hp)*.16),0,14);
  stats.injuryHits++;const s=state(p,part);
  if(s.t>=2&&z.hits%2===1&&typeof HUD.say==='function')HUD.say(`${P[part].name} ${s.label}`,COLOR[s.t],`${P[part].func} 저하 · I키 부위 상태`);
  return part;
 }
 function repair(p,n,reason='heal'){if(!p)return false;const z=ensure(p);const amount=lim(n,0,80);if(amount<=0)return false;
  const slots=KEYS.map(k=>({k,v:z.parts[k]})).filter(e=>e.v.hp<100).sort((a,b)=>a.v.hp-b.v.hp);
  if(!slots.length){z.bleed=Math.max(0,z.bleed-amount*.15);return false}
  let remain=amount;for(const {v} of slots){if(remain<=0)break;const add=Math.min(100-v.hp,remain);v.hp+=add;remain-=add;if(v.hp>=38)v.fracture=false}
  z.bleed=Math.max(0,z.bleed-amount*.25);stats.repairs++;
  if(reason==='rest')stats.restRepairs++;if(reason==='evolution')stats.evolutionRepairs++;if(reason==='revival')stats.revivalRepairs++;
  return true;
 }
 function serialize(p){const z=ensure(p);return {version:1,hits:lim(Math.floor(z.hits),0,999999),bleed:lim(z.bleed,0,30),bleedClock:lim(z.bleedClock,0,30),parts:Object.fromEntries(KEYS.map(k=>[k,{hp:Math.round(lim(z.parts[k].hp,0,100)),fracture:!!z.parts[k].fracture}]))}}
 function deserialize(p,v){if(!p)return false;const z=fresh();
  if(v==null){p.__azAnatomy335=z;return true}
  if(typeof v!=='object'||Array.isArray(v)||v.version!==1||!v.parts||typeof v.parts!=='object'){stats.corruptRejected++;p.__azAnatomy335=z;return false}
  for(const k of KEYS){const s=v.parts[k];if(!s||typeof s!=='object'||!Number.isFinite(s.hp)||s.hp<0||s.hp>100||typeof s.fracture!=='boolean'){stats.corruptRejected++;p.__azAnatomy335=z;return false}
   z.parts[k]={hp:lim(s.hp,0,100),fracture:s.fracture&&(k==='legL'||k==='legR')};
  }
  z.hits=lim(Math.floor(v.hits),0,999999);z.bleed=lim(v.bleed,0,30);z.bleedClock=lim(v.bleedClock,0,30);
  p.__azAnatomy335=z;stats.saveRestores++;return true;
 }
 function tick(p,dt){const z=ensure(p);if(z.bleed<=0)return;
  z.bleed=Math.max(0,z.bleed-dt);z.bleedClock+=dt;
  if(z.bleedClock>=2.5){z.bleedClock=0;if(p.hp>1){p.hp=Math.max(1,p.hp-1);stats.bleedTicks++;
   if(typeof FX!=='undefined'&&typeof FX.p==='function')FX.p(p.x,p.y,0,3,.35,'#ad5065',1)}}
 }
 const hurt0=Player.prototype.hurt;
 Player.prototype.hurt=function(d,sx,sy){const before=this.hp;const e=effects(this);
  const actual=finite(d,0)*e.defense;const ok=hurt0.call(this,actual,sx,sy);
  if(ok&&this.hp<before)injury(this,before-this.hp,sx,sy);else stats.prevented++;
  return ok;
 };
 const heal0=Player.prototype.heal;
 Player.prototype.heal=function(amount,quiet){return heal0.call(this,finite(amount)*effects(this).healing,quiet)};
 const attack0=Player.prototype.attack;
 Player.prototype.attack=function(w){const m=this.m;if(!m)return attack0.apply(this,arguments);const e=effects(this),old={dmg:m.dmg,range:m.range,crit:m.crit};
  if(AZ_WEAPONS.get(this.weapon).part==='jaw')m.dmg*=e.damage;
  m.range+=e.range;m.crit=Math.max(0,m.crit+e.crit);
  try{return attack0.apply(this,arguments)}finally{Object.assign(m,old)}
 };
 const update0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){const m=this.m,e=effects(this);if(!m)return update0.apply(this,arguments);
  const old={spd:m.spd,atk:m.atk,dashCd:m.dashCd};m.spd*=e.move;m.atk*=e.atk;m.dashCd*=e.dash;
  try{const out=update0.apply(this,arguments);if(mode==='run'&&this.hp>0&&Number.isFinite(dt)&&dt>0)tick(this,Math.min(.08,dt));return out}
  finally{Object.assign(m,old)}
 };
 const recalc0=Player.prototype.recalc;
 Player.prototype.recalc=function(init){const previous=this.__azAnatomyEvo335??this.evoStage??0;const out=recalc0.apply(this,arguments);
  if(this.__azAnatomy335&&this.evoStage>previous)repair(this,16+(this.evoStage-previous)*8,'evolution');
  this.__azAnatomyEvo335=this.evoStage||0;return out;
 };
 const capture0=RunState.capture;
 RunState.capture=function(sc){const result=capture0.apply(this,arguments);if(result&&sc?.player){result.anatomy335=serialize(sc.player);stats.saveCaptures++}return result};
 const restore0=RunState.restore;
 RunState.restore=function(sc,v){const ok=restore0.apply(this,arguments);if(ok&&sc?.player&&v?.anatomy335)deserialize(sc.player,v.anatomy335);return ok};
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){const out=resume0.apply(this,arguments);if(r?.p&&this.player)deserialize(this.player,r.stage==='live'&&r.live?.anatomy335?r.live.anatomy335:r.p.anatomy335);return out};
 const rest0=RunScene.prototype.openRest;
 RunScene.prototype.openRest=function(cb){const out=rest0.apply(this,arguments),m=UI.modal;
  if(m?.title==='회복 둥지'&&Array.isArray(m.cards)){
   if(m.cards[0])m.cards[0].desc='체력 55% 회복 · 최중상 부위 치료 · 동료 소생';
   if(m.cards[2])m.cards[2].desc='최대 체력 증가 · 갑각 손상 일부 복원';
   const orig=m.onPick,scene=this;m.onPick=function(i){if((i===0||i===2)&&scene.player)repair(scene.player,i===0?48:22,'rest');return orig.apply(this,arguments)};
  }return out;
 };
 const updateRun0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){if(!UI.active&&!this.done&&Input.hit('KeyI')){show(this);return}
  const oldRev=!!this.revived;const out=updateRun0.apply(this,arguments);
  if(!oldRev&&this.revived&&this.player)repair(this.player,30,'revival');return out;
 };
 function show(sc){if(!sc?.player)return false;stats.panels++;UI.open({type:'anatomy335',title:'외골격 · 신체 상태',p:sc.player,esc:()=>UI.close(),count:()=>1,onPick:()=>UI.close()});return true}
 const openUI0=UI.open;
 UI.open=function(m){if(m?.type==='menu'&&G?.sc instanceof RunScene&&typeof m.rows==='function'&&!m.__anatomy335){
   const oldRows=m.rows,oldPick=m.onPick,oldCount=m.count;m.__anatomy335=true;
   m.rows=()=>{const r=oldRows();return Array.isArray(r)?[...r.slice(0,4),{n:'신체 부위 상태 [I]'},...r.slice(4)]:r};
   m.count=()=>typeof oldCount==='function'?oldCount()+1:7;
   m.onPick=function(i){if(i===4){return show(G.sc)}return oldPick?.call(this,i>4?i-1:i)};
  }return openUI0.apply(this,arguments)};
 UI.draw_anatomy335=function(x,m){const p=m.p;if(!p){UI.close();return}const z=ensure(p);stats.draws++;
  const px=205,py=68,pw=870,ph=584;box(x,px,py,pw,ph,{cut:13,bd:'#8d8c7b',f1:'#25232b',f2:'#0e111a'});
  T(x,'ANT // ZERO   ·   외골격 / 손상',640,119,{s:31,a:'center',c:'#e7cf99'});
  T(x,'원정 중 공격 방향에 따라 손상 부위가 결정됩니다 · 휴식 둥지에서 치료',640,149,{s:15,a:'center',c:'#b9b9ad',b:false});
  box(x,239,180,240,374,{cut:11,bd:'#607879',f1:'#19282b',f2:'#0c181b'});
  T(x,'현재 개체',359,214,{s:19,a:'center',c:'#a4dbd6'});
  try{const s=(window.__AZ_DIRECTIONAL?.sprite(p,window.__AZ_DIRECTIONAL.getPose(p)))||Spr.ant(p.sprite,p.face,p.walk,false,false);
   x.imageSmoothingEnabled=false;const im=s?.c;if(im){const scale=Math.min(4.5,190/Math.max(im.width,im.height));const ww=im.width*scale,hh=im.height*scale;
    x.drawImage(im,Math.round(359-ww/2),Math.round(335-hh/2),ww,hh)}}catch(_){ /* preserve gameplay on missing optional preview */ }
  const worst=KEYS.reduce((a,k)=>Math.min(a,ensure(p).parts[k].hp),100),color=COLOR[tier(worst)];
  T(x,`체력  ${Math.max(0,Math.ceil(p.hp))} / ${p.maxhp}`,359,460,{s:17,a:'center',c:'#e8e1d1'});
  T(x,`외골격 최저 완전도 ${Math.round(worst)}%`,359,494,{s:14,a:'center',c:color});
  T(x,'골절 · 출혈 · 독성은 전투에 직접 영향',359,526,{s:11,a:'center',c:'#a9bbb5',b:false});
  const effectsList=effects(p);
  const rows=[['head',`공격 속도 ${(effectsList.atk*100).toFixed(0)}%`],['jaw',`근접 피해 ${(effectsList.damage*100).toFixed(0)}%`],['antenna',`사거리 ${effectsList.range.toFixed(0)} 보정`],['thorax',`받는 피해 ×${effectsList.defense.toFixed(2)}`],['abdomen',`회복 효율 ${(effectsList.healing*100).toFixed(0)}%`],['legL',`이동 효율 ${(effectsList.move*100).toFixed(0)}%`],['legR',`대시 재사용 ×${effectsList.dash.toFixed(2)}`]];
  for(let i=0;i<rows.length;i++){const [k,desc]=rows[i],s=state(p,k),yy=180+i*56;
   x.fillStyle=i%2?'#171e25':'#1b232a';x.fillRect(502,yy,538,51);
   T(x,P[k].name,518,yy+21,{s:17,c:'#e4ded0'});T(x,s.label,665,yy+21,{s:15,c:COLOR[s.t]});
   T(x,desc,1017,yy+22,{s:14,a:'right',c:'#b9c5bd',b:false});
   x.fillStyle='#101b21';x.fillRect(521,yy+32,478,5);x.fillStyle=COLOR[s.t];x.fillRect(521,yy+32,478*s.hp/100,5);
   if(hardened(p,k))T(x,'보강',710,yy+21,{s:11,c:'#86c6d1'});
  }
  const illness=[z.bleed>0?'출혈':'',finite(p.venomT)>0?'독성':'',state(p,'legL').fracture||state(p,'legR').fracture?'다리 골절':''].filter(Boolean);
  T(x,illness.length?`이상 상태: ${illness.join(' · ')}`:'이상 상태 없음',506,588,{s:15,c:illness.length?'#ec8c94':'#98caba'});
  const rr={x:867,y:597,w:171,h:37};this.rects=[rr];box(x,rr.x,rr.y,rr.w,rr.h,{bd:this.sel===0?'#e8d9a3':'#73827b',cut:6,f1:'#27302e'});
  T(x,'닫기 [Esc]',rr.x+rr.w/2,rr.y+26,{s:17,a:'center',c:'#f3dfb4'});
 };
 const drawHUD0=HUD.draw;
 HUD.draw=function(x,sc){drawHUD0.apply(this,arguments);if(!(sc instanceof RunScene)||!sc.player)return;
  const p=sc.player,z=ensure(p),warnings=KEYS.map(k=>({k,s:state(p,k)})).filter(v=>v.s.t>=2).sort((a,b)=>a.s.hp-b.s.hp);
  const status=[];if(z.bleed>0)status.push({text:'출혈',col:'#eb7f8b'});
  if(finite(p.venomT)>0)status.push({text:'독성',col:'#a0d987'});
  for(const v of warnings.slice(0,2)){status.push({text:`${P[v.k].name} ${v.s.label}`,col:COLOR[v.s.t]})}
  if(status.length){x.fillStyle='rgba(10,16,20,.85)';x.fillRect(16,115,Math.min(390,25+status.length*112),28);
   let xx=30;for(const s of status.slice(0,3)){T(x,s.text,xx,136,{s:14,c:s.col});xx+=Math.min(132,10+s.text.length*15)}
  }
 };
 window.__AZ_ANATOMY335={version:VERSION,parts:P,keys:KEYS,stats,fresh,ensure,state,effects,choose,injury,repair,serialize,deserialize,show};
})();
