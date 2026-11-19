'use strict';
/* ANT//ZERO v12.0 — Expedition Lineage Mutation Dominion.
 * Five visiting lineages now feed a second, independent three-rank evolution
 * axis. One mutation may be chosen per expedition, producing twenty primary
 * evolution combinations before existing stage-2/3 hybrids and equipment.
 */
(function(){
 const M={
  trap:{name:'모래잠복 골격',tag:'함정 · 기습',color:'#e9b56b',desc:'대시 후 첫 공격이 강화됩니다. 단계가 오를수록 기습 피해와 회피 순환이 빨라집니다.',apply:(m,l)=>{m.dmg*=1+.06*l;m.dashCd*=1-.045*l;m.mutTrap=l}},
  bombard:{name:'압력산 분비낭',tag:'폭발 · 독성',color:'#baf06c',desc:'연속 공격마다 방사형 산성 폭발을 일으킵니다. 단계가 오르면 발동 간격이 짧아집니다.',apply:(m,l)=>{m.dmg*=1+.04*l;m.poison+=1;m.mutBombard=l}},
  needle:{name:'신경독 장침',tag:'관통 · 치명',color:'#e96a78',desc:'연속 공격마다 장거리 관통 독침을 발사합니다. 치명타와 사거리가 증가합니다.',apply:(m,l)=>{m.crit+=.045*l;m.range+=3*l;m.mutNeedle=l}},
  glide:{name:'수막 활강근',tag:'기동 · 절단',color:'#70dcd0',desc:'대시가 길어지고 접촉한 적을 절단합니다. 이동과 회피 재사용이 강화됩니다.',apply:(m,l)=>{m.spd*=1+.045*l;m.dashCd*=1-.065*l;m.mutGlide=l}},
  shield:{name:'왕문 방패두',tag:'방어 · 반격',color:'#e0c77a',desc:'최대 체력과 피해 감소가 증가하고 방마다 방패 충전을 얻습니다.',apply:(m,l)=>{m.hp+=15*l;m.dr+=.035*l;m.mutShield=l}}
 };
 const NEED=[0,2,4,6];
 const stats={samples:0,choices:0,upgrades:0,trapAmbushes:0,bombBursts:0,needleShots:0,glideHits:0,shieldCounters:0,restores:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const safe=fn=>{try{return fn()}catch(_){}};
 function ensure(p){if(!p)return null;p.lineageSamples=p.lineageSamples&&typeof p.lineageSamples==='object'?p.lineageSamples:{};
  for(const k of Object.keys(M))p.lineageSamples[k]=cap(Math.floor(Number(p.lineageSamples[k])||0),0,99);
  if(!Object.hasOwn(M,p.lineageMutation)){p.lineageMutation=null;p.lineageLevel=0}else p.lineageLevel=cap(Math.floor(Number(p.lineageLevel)||1),1,3);
  return p;
 }
 function choices(p){ensure(p);if(p.lineageMutation){const n=Math.min(3,p.lineageLevel+1);return p.lineageLevel<3&&p.lineageSamples[p.lineageMutation]>=NEED[n]?[p.lineageMutation]:[];}
  return Object.keys(M).filter(k=>p.lineageSamples[k]>=NEED[1]);
 }
 function apply(p){ensure(p);const d=M[p.lineageMutation];if(d&&p.lineageLevel)d.apply(p.m,p.lineageLevel);}
 const recalc0=Player.prototype.recalc;
 Player.prototype.recalc=function(init){const oldMax=this.maxhp||100,oldHp=Number.isFinite(this.hp)?this.hp:oldMax,ratio=init?1:cap(oldHp/Math.max(1,oldMax),0,1),r=recalc0.apply(this,arguments);ensure(this);apply(this);
  this.m.maxhp=Math.round((100+this.m.hp)*this.m.hpMul);this.maxhp=this.m.maxhp;this.hp=init?this.maxhp:Math.max(1,Math.min(this.maxhp,Math.round(this.maxhp*ratio)));return r};
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const r=kill0.apply(this,arguments),key=e?.D?.lineage;if(!key||!M[key]||this.training)return r;
  const role=e.D.lineageRole,rate=role==='champion'?1:(role==='specialist'?.42:.12);
  const salt=((this.roomKills||0)+String(e.type||'').length)|0,roll=((Math.imul(((this.node?.seed||1)^salt)|0,2246822519)>>>0)%1000)/1000;
  if(roll<rate&&this.world.pickups.length<455){const p=new Pickup('dna',e.x,e.y,1);p.lineage=key;p.family=null;this.world.pickups.push(p);safe(()=>FX.ring(e.x,e.y,24,M[key].color,.35,2));}return r};
 const collect0=RunScene.prototype.collect;
 RunScene.prototype.collect=function(pk){const r=collect0.apply(this,arguments);if(pk?.type==='dna'&&M[pk.lineage]){const p=ensure(this.player),k=pk.lineage;p.lineageSamples[k]=Math.min(99,p.lineageSamples[k]+1);stats.samples++;
   FX.text(p.x,p.y-42,`${M[k].name} 표본 +1`,M[k].color,true);this.geneReady=true;}return r};
 function openChoice(s){const p=ensure(s.player),list=choices(p);if(!list.length)return false;
  const next=Math.min(3,(p.lineageLevel||0)+1);UI.open({type:'cards',title:p.lineageMutation?'원정군 돌연변이 강화':'원정군 DNA · 제2 진화축',
   sub:p.lineageMutation?`${M[p.lineageMutation].name} ${next}단계 · 누적 표본 ${p.lineageSamples[p.lineageMutation]}/${NEED[next]}`:'기본 진화와 별도로 한 원정군 돌연변이를 선택합니다',cw:260,
   cards:list.map(k=>({key:k,title:M[k].name,tag:`${M[k].tag} · ${next}/3단계`,desc:M[k].desc,color:M[k].color,spr:`x_${k}_champion`})),
   onPick:i=>{const k=list[i];if(!k)return;const lv=p.lineageMutation?Math.min(3,p.lineageLevel+1):1;p.lineageMutation=k;p.lineageLevel=lv;p.lineageSamples[k]=Math.max(0,p.lineageSamples[k]-NEED[lv]);p.recalc(false);
    stats.choices++;if(lv>1)stats.upgrades++;UI.close();FX.ring(p.x,p.y,62,M[k].color,.65,4);HUD.say(lv===1?'제2 진화축 각성':'돌연변이 강화',M[k].color,`${M[k].name} · ${lv}/3단계`);Sfx.play('evolve');s.snapshot('map')},
   esc:()=>{UI.close();s.geneReady=false}});return true;
 }
 const gene0=RunScene.prototype.openGeneChoice;
 RunScene.prototype.openGeneChoice=function(){if(openChoice(this))return true;return gene0.apply(this,arguments)};
 const enterNode0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const r=enterNode0.apply(this,arguments),p=ensure(this.player);if(p?.lineageMutation==='shield')p.ward=Math.max(p.ward||0,1+(p.lineageLevel>=3?1:0));return r};
 const update0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){ensure(this);const was=this.dashT>0,r=update0.apply(this,arguments),now=this.dashT>0,k=this.lineageMutation,l=this.lineageLevel||0;
  if(!was&&now){this.__mutDashSerial=(this.__mutDashSerial||0)+1;this.__mutDashHits=new Set();if(k==='trap'){this.__mutTrapReady=2.8;safe(()=>FX.ring(this.x,this.y,25,M.trap.color,.3,2))}if(k==='glide'){this.dashT+=.025*l;safe(()=>FX.dir(this.x,this.y,this.face+Math.PI,7,['#eaffff',M.glide.color],85,.34,.2))}}
  if(this.__mutTrapReady>0)this.__mutTrapReady=Math.max(0,this.__mutTrapReady-dt);
  if(k==='glide'&&now&&mode==='run'){for(const e of w.enemies){if(e.dead||e.spawnT>0||this.__mutDashHits?.has(e)||Math.hypot(e.x-this.x,e.y-this.y)>e.r+13)continue;this.__mutDashHits.add(e);e.hurt(8+7*l,this.face,170,{src:'lineage_glide'});e.stun=Math.max(e.stun||0,.08+.05*l);stats.glideHits++;safe(()=>FX.dir(e.x,e.y,this.face,5,['#fff',M.glide.color],70,.3,.18));}}
  return r};
 const attack0=Player.prototype.attack;
 Player.prototype.attack=function(w){ensure(this);const k=this.lineageMutation,l=this.lineageLevel||0,before=this.atkT,proj=w.projs.length,boost=k==='trap'&&this.__mutTrapReady>0;
  const baseDmg=this.m.dmg;if(boost)this.m.dmg*=1.22+.12*l;const r=attack0.apply(this,arguments);this.m.dmg=baseDmg;
  const fired=this.atkT>before+1e-5||w.projs.length>proj;if(!fired)return r;this.__mutAttack=(this.__mutAttack||0)+1;
  if(boost){this.__mutTrapReady=0;stats.trapAmbushes++;safe(()=>{FX.ring(this.x,this.y,38,M.trap.color,.38,2);FX.shake=Math.max(FX.shake,2)})}
  if(k==='bombard'&&this.__mutAttack%Math.max(2,5-l)===0&&w.projs.length<165){const n=5+l;for(let i=0;i<n;i++)w.projs.push(new Projectile(this.x,this.y,i*TAU/n,125+8*l,{team:'p',dmg:(7+3*l)*this.m.dmg,col:M.bombard.color,life:1.25,r:2.7,poison:true,pierce:0}));stats.bombBursts++;safe(()=>{FX.ring(this.x,this.y,45,M.bombard.color,.35,3);Sfx.play('spit')})}
  if(k==='needle'&&this.__mutAttack%Math.max(2,4-l)===0&&w.projs.length<170){w.projs.push(new Projectile(this.x,this.y,this.face,275,{team:'p',dmg:(18+5*l)*this.m.dmg,col:M.needle.color,life:1.05,r:2.2,poison:true,pierce:1+l}));stats.needleShots++;safe(()=>FX.dir(this.x,this.y,this.face,9,['#fff',M.needle.color],150,.38,.16))}
  if(k==='shield'&&l>=2&&this.__mutAttack%(5-l)===0){for(const e of w.enemies)if(!e.dead&&e.spawnT<=0&&Math.hypot(e.x-this.x,e.y-this.y)<42+e.r){e.hurt(7+5*l,Math.atan2(e.y-this.y,e.x-this.x),190,{src:'lineage_shield'});e.stun=Math.max(e.stun||0,.12*l)}stats.shieldCounters++;safe(()=>FX.ring(this.x,this.y,46,M.shield.color,.4,3))}
  return r};
 const hurt0=Player.prototype.hurt;
 Player.prototype.hurt=function(d,x,y){ensure(this);const shield=this.lineageMutation==='shield'?this.lineageLevel||0:0,before=this.hp,r=hurt0.call(this,shield?d*(1-.04*shield):d,x,y);
  if(shield>=3&&this.hp<before){const w=G.sc?.world;for(const e of w?.enemies||[])if(!e.dead&&e.spawnT<=0&&Math.hypot(e.x-this.x,e.y-this.y)<34+e.r)e.stun=Math.max(e.stun||0,.22);stats.shieldCounters++;safe(()=>FX.ring(this.x,this.y,36,M.shield.color,.32,2))}return r};
 const draw0=Player.prototype.draw;
 Player.prototype.draw=function(c){const r=draw0.apply(this,arguments),p=ensure(this),d=M[p.lineageMutation];if(!d||!p.lineageLevel)return r;const t=G.time,l=p.lineageLevel,x=Math.round(p.x),y=Math.round(p.y);
  c.save();c.globalAlpha=.58+.14*Math.sin(t*5);c.strokeStyle=d.color;c.fillStyle=d.color;c.lineWidth=1.5;
  if(p.lineageMutation==='trap'){for(const side of [-1,1]){const a=p.face+side*.42;c.beginPath();c.moveTo(x+Math.cos(p.face)*5,y+Math.sin(p.face)*5);c.lineTo(x+Math.cos(a)*(11+2*l),y+Math.sin(a)*(11+2*l));c.stroke()}}
  else if(p.lineageMutation==='bombard'){c.beginPath();c.ellipse(x-Math.cos(p.face)*7,y-Math.sin(p.face)*7,5+l,3+l*.5,p.face,0,TAU);c.stroke()}
  else if(p.lineageMutation==='needle'){c.beginPath();c.moveTo(x-Math.cos(p.face)*5,y-Math.sin(p.face)*5);c.lineTo(x-Math.cos(p.face)*(14+3*l),y-Math.sin(p.face)*(14+3*l));c.stroke()}
  else if(p.lineageMutation==='glide'){for(const side of [-1,1]){const a=p.face+side*Math.PI/2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*(10+2*l),y+Math.sin(a)*(10+2*l));c.lineTo(x-Math.cos(p.face)*6,y-Math.sin(p.face)*6);c.closePath();c.fill()}}
  else{c.beginPath();c.arc(x+Math.cos(p.face)*7,y+Math.sin(p.face)*7,5+l,0,TAU);c.stroke()}
  for(let i=0;i<l;i++)c.fillRect(x-5+i*5,y-16,3,2);c.restore();return r};
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(c){return hud0.apply(this,arguments)};
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(data){const r=resume0.apply(this,arguments),p=ensure(this.player),q=data?.p||{},savedRatio=cap(Number(q.lineageHpRatio),0,1);p.lineageMutation=Object.hasOwn(M,q.lineageMutation)?q.lineageMutation:null;p.lineageLevel=p.lineageMutation?cap(Math.floor(Number(q.lineageLevel)||1),1,3):0;
  p.lineageSamples={};for(const k of Object.keys(M))p.lineageSamples[k]=cap(Math.floor(Number(q.lineageSamples?.[k])||0),0,99);p.recalc(false);if(Number.isFinite(Number(q.lineageHpRatio)))p.hp=Math.max(1,Math.min(p.maxhp,Math.round(p.maxhp*savedRatio)));return r};
 const snapshot0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(stage){const p=ensure(this.player),ratio=cap(p.hp/Math.max(1,p.maxhp),0,1),ok=snapshot0.apply(this,arguments),q=Save.data?.run?.p;if(ok&&q){q.lineageMutation=p.lineageMutation;q.lineageLevel=p.lineageLevel;q.lineageSamples={...p.lineageSamples};q.lineageHpRatio=ratio;Save.save()}return ok};
 const capture0=RunState.capture,restore0=RunState.restore;
 RunState.capture=function(s){const out=capture0.apply(this,arguments),p=ensure(s.player);out.lineageEvolution120={version:1,mutation:p.lineageMutation,level:p.lineageLevel,samples:{...p.lineageSamples},attack:p.__mutAttack||0,trap:p.__mutTrapReady||0};return out};
 RunState.restore=function(s,data){const ok=restore0.apply(this,arguments);if(!ok)return false;const p=ensure(s.player),a=data?.lineageEvolution120;
  if(a?.version===1){p.lineageMutation=Object.hasOwn(M,a.mutation)?a.mutation:null;p.lineageLevel=p.lineageMutation?cap(a.level,1,3)|0:0;for(const k of Object.keys(M))p.lineageSamples[k]=cap(Math.floor(Number(a.samples?.[k])||0),0,99);p.__mutAttack=cap(a.attack,0,99999)|0;p.__mutTrapReady=cap(a.trap,0,3);p.recalc(false);stats.restores++;}return true};
 window.__AZ_MUTATION120={version:'12.0',M,NEED,stats,ensure,choices,apply,openChoice};
})();
