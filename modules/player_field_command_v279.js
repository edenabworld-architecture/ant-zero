'use strict';
/* ANT//ZERO v27.9 — F05 PLAYER FIELD COMMAND / CASTE AUTHORITY
 * One coherent combat-command layer on top of the existing four orders.
 * No asset replacement, enemy balance rewrite, or new permanent-save schema.
 * In-run authority is earned through hero level + an ACTIVE field squad;
 * issued orders affect companion target acquisition, positioning and damage.
 */
(function(){
 if(window.__AZ_FIELD_COMMAND279)return;
 const VERSION='27.9-field-command';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(Number(v))?Number(v):a));
 const ORDERS={
  follow:{label:'추종',need:0,color:'#76d9ec',desc:'기존 밀착 추종·근거리 대응'},
  assault:{label:'공격',need:0,color:'#eeac65',desc:'기존 적극 추격·자율 공격'},
  guard:{label:'호위',need:0,color:'#a5db8c',desc:'기존 주인 근방 방어'},
  rally:{label:'집결',need:0,color:'#c1a4e8',desc:'기존 지정지 방어 · R로 위치 변경'},
  focus:{label:'십인장 · 집중 표적',need:1,color:'#f4d27b',desc:'지정 적 1개체 우선 추적 · 해당 적 연계 피해 증가'},
  phalanx:{label:'백인장 · 방어진',need:2,color:'#8debc6',desc:'전열/후열 분화 · 근거리 방어·피해 경감'},
  flank:{label:'장군 · 양익 기동',need:3,color:'#e6a1fa',desc:'척후와 사격병 측면 압박 · 합동 추격 강화'},
  redeploy:{label:'군단장 · 재집결',need:4,color:'#fdc98f',desc:'분대 긴급 복귀 · 지휘 신호로 보호막 1회'}
 };
 const NAMES=['일개미','십인장','백인장','장군','군단장'];
 const REQ_ACTIVE={follow:0,assault:0,guard:0,rally:0,focus:1,phalanx:2,flank:2,redeploy:3};
 const stats={menus:0,orders:0,denied:0,focusChanges:0,focusedHits:0,formed:0,flanks:0,shielded:0,
  signals:0,signalRejected:0,saves:0,restores:0,checkpoints:0,draws:0};
 const fresh=()=>({version:1,mode:'follow',lastSignal:-100000,signalCD:0,signals:0});
 function serial(sc){const s=sc?.__az279||fresh();return{version:1,mode:ORDERS[sc?.command]?sc.command:'follow',
  lastSignal:clamp(s.lastSignal,-100000,720000),signalCD:clamp(s.signalCD,0,40),signals:Math.floor(clamp(s.signals,0,100000))}}
 function normalize(v){const d=fresh();if(!v||typeof v!=='object'||v.version!==1)return d;
  d.mode=ORDERS[v.mode]?v.mode:'follow';d.lastSignal=clamp(v.lastSignal,-100000,720000);
  d.signalCD=clamp(v.signalCD,0,40);d.signals=Math.floor(clamp(v.signals,0,100000));return d;}
 function ensure(sc){if(!sc.__az279)sc.__az279=fresh();return sc.__az279;}
 const activeComps=sc=>(sc?.comps||[]).filter(c=>c&&!c.down);
 function authority(sc){const lv=Math.floor(clamp(sc?.player?.lvl,1,200));let tier=lv>=14?4:lv>=10?3:lv>=6?2:lv>=3?1:0;
  // The early game retains all four original orders; advanced privileges grow
  // only with an operational squad, never from nominal rank in an empty nest.
  return{tier,name:NAMES[tier],level:lv,active:activeComps(sc).length};}
 function permitted(sc,mode){const o=ORDERS[mode];if(!o)return false;
  const a=authority(sc);return a.tier>=o.need&&a.active>=REQ_ACTIVE[mode];}
 function nearest(sc,preferCursor=false){const w=sc?.world,p=sc?.player;if(!w||!p)return null;
  const pos=preferCursor&&Input.mx>=0&&Input.my>=0?{x:Input.mx/SC,y:Input.my/SC}:p;
  let result=null,best=Infinity;for(const e of w.enemies){if(!e||e.dead||e.spawnT>0)continue;
   const dp=Math.hypot(e.x-p.x,e.y-p.y);if(dp>285)continue;
   const near=Math.hypot(e.x-pos.x,e.y-pos.y);
   const boss=e.D?.rankGeneral||e.D?.rankNoble||e.type==='queen'||e.type==='captain';
   const score=near*.75+dp*.25-(boss?20:0);
   if(score<best){best=score;result=e}
  }return result;
 }
 function target(sc){const s=ensure(sc),w=sc.world,p=sc.player;
  if(!w||!p)return null;
  const old=s.target;
  if(old&&!old.dead&&old.spawnT<=0&&w.enemies.includes(old)&&Math.hypot(old.x-p.x,old.y-p.y)<310)return old;
  if(G.time<(s.nextAim||0))return null;
  s.nextAim=G.time+.27;s.target=nearest(sc,false);
  if(s.target!==old&&s.target)stats.focusChanges++;
  return s.target;
 }
 function context(sc,c,w,p){if(!sc||G.sc!==sc||sc.training||!sc.comps?.includes(c))return null;
  const mode=sc.command||'follow';if(!ORDERS[mode]||ORDERS[mode].need===0)return null;
  if(!permitted(sc,mode))return {baseOrder:'follow',power:1,speed:1,position:null,priority:null};
  const f=target(sc),alive=activeComps(sc),t={baseOrder:'follow',priority:null,power:1,speed:1,position:null};
  if(mode==='focus'){
   t.baseOrder='assault';if(f&&(!c.role||c.role!=='ranged'||w.los(c.x,c.y,f.x,f.y)))t.priority=f;
   t.power=t.priority?1.115:1;
  }else if(mode==='phalanx'){
   t.baseOrder='guard';
   const a=f?Math.atan2(f.y-p.y,f.x-p.x):p.face||0;
   const forward=(c.role==='guard'||c.role==='scout')?28:-30,side=(c.slot%2?1:-1)*((c.role==='medic')?17:20);
   t.position={x:p.x+Math.cos(a)*forward-Math.sin(a)*side,
    y:p.y+Math.sin(a)*forward+Math.cos(a)*side};
   t.power=c.role==='guard'?1.035:0.96;
   stats.formed++;
  }else if(mode==='flank'){
   t.baseOrder='assault';
   if(f){t.priority=f;
    if(c.role==='scout'||c.role==='ranged'){
     const a=Math.atan2(f.y-p.y,f.x-p.x),side=(c.slot%2?1:-1);
     const lateral=(c.role==='scout'?34:65)*side,back=c.role==='ranged'?-98:-12;
     t.position={x:f.x+Math.cos(a)*back-Math.sin(a)*lateral,
      y:f.y+Math.sin(a)*back+Math.cos(a)*lateral};
     t.speed=1.14;
    }
   }
   t.power=c.role==='scout'||c.role==='ranged'?1.13:1.035;
   stats.flanks++;
  }else if(mode==='redeploy'){
   t.baseOrder='guard';
   const a=(c.slot+(alive.length?1/alive.length:0))*Math.PI*.5;
   t.position={x:p.x+Math.cos(a)*16,y:p.y+Math.sin(a)*13};
   t.speed=1.17;t.power=.88;
  }
  return t;
 }
 function issue(sc,mode,{quiet=false}={}){
  if(!ORDERS[mode]||!permitted(sc,mode)){stats.denied++;return false}
  const s=ensure(sc);sc.command=mode;s.mode=mode;s.target=null;s.nextAim=0;
  if(mode==='rally'&&!sc.rallyPoint)sc.rallyPoint={x:sc.player.x,y:sc.player.y};
  if(['focus','flank'].includes(mode)){s.target=nearest(sc,true);s.nextAim=G.time+.25;}
  stats.orders++;
  if(!quiet){try{HUD.say('군체 지휘 · '+ORDERS[mode].label,ORDERS[mode].color,
   `활성 친위 ${authority(sc).active}기 · [T] 전술 신호`);Sfx.play('click');
   FX.ring(sc.player.x,sc.player.y,25,ORDERS[mode].color,.3,1)}catch(_){}}
  if(!sc.training&&Save.data?.run){const prev=Save.data.run.fieldCommand279,oldCmd=Save.data.run.command;
   Save.data.run.command=mode;Save.data.run.fieldCommand279=serial(sc);
   if(!Save.save()){Save.data.run.command=oldCmd;Save.data.run.fieldCommand279=prev;}
   else stats.saves++;
  }
  return true;
 }
 function signal(sc){if(!sc||sc.done||sc.training||UI.active||!permitted(sc,sc.command)||!ORDERS[sc.command]||ORDERS[sc.command].need<1){stats.signalRejected++;return false;}
  const s=ensure(sc),now=clamp(sc.elapsed,0,720000);
  const cooldown=sc.command==='redeploy'?22:sc.command==='phalanx'?17:sc.command==='flank'?15:12;
  if(now-s.lastSignal<cooldown){stats.signalRejected++;return false;}
  const living=activeComps(sc);if(!living.length){stats.signalRejected++;return false;}
  s.lastSignal=now;s.signalCD=cooldown;s.signals++;stats.signals++;
  const p=sc.player,t=target(sc);
  if(sc.command==='focus'&&t){t.__az279MarkedTo=now+4;
   try{FX.ring(t.x,t.y,Math.max(17,t.r+11),'#f6d27d',.35,2)}catch(_){}
  }else if(sc.command==='phalanx'){
   for(const c of living)c.inv=Math.max(c.inv,.35);
   p.ward=Math.min(4,(p.ward||0)+1);
  }else if(sc.command==='flank'){
   for(const c of living)if(c.role==='scout'||c.role==='ranged')c.atkT=Math.min(c.atkT,.18);
  }else if(sc.command==='redeploy'){
   p.ward=Math.min(4,(p.ward||0)+1);
   for(const c of living)c.inv=Math.max(c.inv,.55);
  }
  // A tactical signal changes authoritative combat state (ward/invulnerability).
  // Commit a live checkpoint once; a reload must never grant the same pulse twice.
  if(sc.node&&!sc.done&&!sc.training){try{sc.snapshot('live')}catch(_){}}
  try{HUD.say('지휘 신호 발령',ORDERS[sc.command].color,
   `전술 ${ORDERS[sc.command].label} · 재사용 ${cooldown}초`);Sfx.play('warn');
   FX.ring(p.x,p.y,45,ORDERS[sc.command].color,.4,2)}catch(_){ }
  return true;
 }
 // On loading old saves, legacy base commands are preserved. The authoritative
 // checkpoint includes only a tiny, finite command-state object.
 const previousEnter=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const out=previousEnter.apply(this,arguments);
  const old=this.o?.resume?.fieldCommand279,st=old?normalize(old):fresh();
  this.__az279=st;
  const legacy=this.command;
  if(old&&ORDERS[st.mode]&&permitted(this,st.mode))this.command=st.mode;
  else if(ORDERS[legacy]&&ORDERS[legacy].need===0)this.command=legacy;
  else this.command='follow';
  if(old)stats.restores++;
  return out;
 };
 const oldNode=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=oldNode.apply(this,arguments),s=ensure(this);
  s.target=null;s.nextAim=0;return out;
 };
 const oldTactics=RunScene.prototype.openTactics;
 RunScene.prototype.openTactics=function(){if(this.training||!this.player||!this.comps)return oldTactics.apply(this,arguments);
  const sc=this,a=authority(sc);stats.menus++;
  const keys=Object.keys(ORDERS),rows=()=>keys.map(key=>{
   const o=ORDERS[key],available=permitted(sc,key),note=available?'작전 가능':a.tier<o.need?`${NAMES[o.need]} 계급 필요`:`활성 동료 ${REQ_ACTIVE[key]}기 필요`;
   return{n:(sc.command===key?'● ':'')+o.label,d:o.desc,right:note,rc:available?o.color:'#7b6b75',off:!available};
  });
  UI.open({type:'list',title:`친위대 전술 · ${a.name}`,line:`제0개체 Lv${a.level} · 활성 ${a.active}/${sc.comps.length} · Q 기존 명령 · T 상급 신호`,
   rows,count:()=>keys.length+1,onPick:i=>{if(i>=keys.length){UI.close();return}
    if(!issue(sc,keys[i]))return Sfx.play('deny');UI.close();},esc:()=>UI.close()});
 };
 const prevUpdate=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){if(!this.done&&!this.training&&!UI.active&&G.sc===this&&Input.hit('KeyT'))signal(this);
  const s=ensure(this);if(s.signalCD>0)s.signalCD=Math.max(0,s.signalCD-clamp(dt,0,.1));
  // Persisted rank can exceed the operational squad's current strength; do
  // not erase the order or award buffs while companions are down.
  return prevUpdate.apply(this,arguments);
 };
 const prevHurt=Companion.prototype.hurt;
 Companion.prototype.hurt=function(d){const sc=G.sc;
  if(sc instanceof RunScene&&sc.comps?.includes(this)&&permitted(sc,sc.command)){
   if(sc.command==='phalanx'&&this.role==='guard')d*=.80;
   if(sc.command==='redeploy')d*=.86;
  }return prevHurt.call(this,d);
 };
 const prevPlayerHurt=Player.prototype.hurt;
 Player.prototype.hurt=function(d,sx,sy){const sc=G.sc;
  if(sc instanceof RunScene&&sc.player===this&&['phalanx','redeploy'].includes(sc.command)&&permitted(sc,sc.command)){
   const guard=activeComps(sc).find(c=>c.role==='guard'&&Math.hypot(c.x-this.x,c.y-this.y)<52);
   if(guard){d*=sc.command==='phalanx'?.86:.92;stats.shielded++;}
  }return prevPlayerHurt.call(this,d,sx,sy);
 };
 const prevHud=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){const out=prevHud.apply(this,arguments);if(!this.player||!c)return out;
  const a=authority(this),o=ORDERS[this.command]||ORDERS.follow,s=ensure(this);
  try{T(c,`지휘 ${a.name} · ${o.label}  [TAB] 명령  [T] 신호 ${s.signalCD>0?'('+Math.ceil(s.signalCD)+'초)':''}`,26,337,
    {s:12,c:o.color,b:false});stats.draws++}catch(_){ }return out;
 };
 const prevEnemyDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const out=prevEnemyDraw.apply(this,arguments),sc=G.sc;
  if(sc?.command==='focus'&&sc.__az279?.target===this&&!this.dead&&this.spawnT<=0){
   try{c.save();c.strokeStyle='#ffe195';c.lineWidth=1;
    c.beginPath();c.ellipse(this.x,this.y,this.r+6,(this.r+6)*.68,0,0,Math.PI*2);c.stroke();c.restore()}catch(_){}}
  return out;
 };
 const API={version:VERSION,stats,ORDERS,NAMES,authority,permitted,context,issue,signal,serialize:serial,normalize,
  focusTarget:sc=>target(sc),inspect:sc=>({rank:authority(sc),order:sc?.command,permitted:Object.keys(ORDERS).filter(k=>permitted(sc,k)),state:serial(sc)})};
 window.__AZ_FIELD_COMMAND279=API;
})();
