'use strict';
/* ANT//ZERO v28.0 — F06 Squad combo library
 * All combo effects are authoritative combat actions, never automatic rewards.
 * Requires different real attackers hitting the SAME living target inside a
 * short time window. Boss damage travels through the original phase gates.
 * Attack cooldowns and counters persist in the original checkpoint.
 */
(function(){
 if(window.__AZ_COMBOS280)return;
 const VERSION='28.0-squad-combos',WINDOW=3.25;
 const finite=(v,a,b,fb=a)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):fb};
 const PAIRS={
  'guard|hero': ['갑각 파쇄','#fed28c','break'],
  'hero|scout':['교차 돌진','#f9b88b','rush'],
  'hero|ranged':['유도 포화','#a1eaff','barrage'],
  'hero|medic':['생체 재생','#b8ffac','heal'],
  'guard|scout':['포위 압착','#ffd183','pin'],
  'guard|ranged':['압제 사격','#8cf2ee','barrage'],
  'guard|medic':['수호 보육','#a9ffc3','heal'],
  'ranged|scout':['측면 십자','#edb9ff','cross'],
  'medic|scout':['독침 연계','#afffb3','venom'],
  'medic|ranged':['후방 제압','#a5d6ff','suppress'],
 };
 const COMBAT_ROLES=['hero','guard','scout','ranged','medic'];
 const stats={hits:0,pairs:0,triples:0,grand:0,denied:0,blocks:0,aoeHits:0,restores:0,saves:0,draws:0};
 const fresh=()=>({version:1,pairAt:-9999,tripleAt:-9999,grandAt:-9999,
  pairs:0,triples:0,grand:0,lastName:'',targets:new WeakMap(),lastTarget:null,lastTeam:0});
 const normalize=o=>{
  const s=fresh();if(!o||o.version!==1||typeof o!=='object')return s;
  for(const k of ['pairAt','tripleAt','grandAt'])s[k]=finite(o[k],-9999,1e7,-9999);
  for(const k of ['pairs','triples','grand'])s[k]=Math.floor(finite(o[k],0,1e6,0));
  s.lastName=String(o.lastName||'').slice(0,32);return s;
 };
 const ensure=sc=>sc?(sc.__az280||(sc.__az280=fresh())):null;
 function serial(sc){const s=ensure(sc)||fresh();return {version:1,pairAt:s.pairAt,tripleAt:s.tripleAt,
  grandAt:s.grandAt,pairs:s.pairs,triples:s.triples,grand:s.grand,lastName:s.lastName};}
 function roleFor(sc,slot){
  if(slot===-1)return 'hero';
  if(!Number.isInteger(slot)||slot<0||slot>3)return null;
  const c=sc?.comps?.[slot];
  if(!c||c.down)return null;
  const base=(typeof ROLES==='object'&&ROLES[c.role]?.base)||ROLES_ALIAS[c.role]||c.role;
  return COMBAT_ROLES.includes(base)?base:null;
 }
 // 23 genes preserve their lineage art and statistics; this lookup only extracts
 // the four existing battlefield roles, never changes their original role keys.
 const ROLES_ALIAS=Object.freeze({leaf_guard:'guard',leaf_scout:'scout',leaf_ranged:'ranged',leaf_medic:'medic',
  weave_guard:'guard',weave_scout:'scout',weave_ranged:'ranged',weave_medic:'medic',
  jaw_guard:'guard',jaw_scout:'scout',jaw_ranged:'ranged',jaw_medic:'medic',
  fire_guard:'guard',fire_scout:'scout',fire_ranged:'ranged',fire_medic:'medic',
  army_guard:'guard',army_scout:'scout',army_ranged:'ranged',army_medic:'medic'});
 function scene(){const sc=G?.sc;return sc instanceof RunScene&&!sc.done&&!sc.training&&sc.world&&sc.player?sc:null;}
 function now(sc){return finite(sc.elapsed,0,1e7,0)}
 function attackers(hit){const roles=[];for(const role of hit.values())roles.push(role);return roles}
 function emit(sc,e,title,color,detail){try{
  FX.ring(e.x,e.y,Math.max(22,Math.min(50,(e.r||8)+19)),color,.33,2);
  FX.text(e.x,e.y-(e.r||8)-24,title,color);
  HUD.say('군체 연계 · '+title,color,detail);
 }catch(_){}}
 function impact(sc,e,raw,col,source='pair'){
  if(e.dead||e.spawnT>0)return 0;
  // Queen / noble phase invulnerability and caps remain authoritative.
  const max=(e.type==='queen'||e.D?.rankNoble||e.D?.eliteGate)?Math.min(30,Math.max(3,(e.maxhp||500)*.009)):140;
  const amount=Math.min(max,Math.max(1,Math.round(raw)));
  const hp=e.hp;
  e.hurt(amount,Math.atan2(e.y-sc.player.y,e.x-sc.player.x),source==='grand'?110:60,{src:'squad_combo280'});
  return Math.max(0,hp-e.hp);
 }
 function splash(sc,e,raw,radius,limit){
  let n=0;for(const other of sc.world.enemies){if(n>=limit)break;
   if(!other||other===e||other.dead||other.spawnT>0)continue;
   if(Math.hypot(other.x-e.x,other.y-e.y)>radius+(other.r||0))continue;
   if(impact(sc,other,raw,'#d6ecff','splash')>0){n++;stats.aoeHits++;}
  }return n;
 }
 function recover(sc,amount){const p=sc.player;
  if(!Number.isFinite(p.hp)||!Number.isFinite(p.maxhp)||p.hp>=p.maxhp)return false;
  p.hp=Math.min(p.maxhp,p.hp+Math.max(1,Math.round(amount)));return true;
 }
 function pair(sc,e,group,at){const s=ensure(sc);if(at-s.pairAt<4.8)return false;
  const key=group.slice(0,2).sort().join('|'),recipe=PAIRS[key]||['집단 견제','#c8ebff','suppress'];
  const [label,color,kind]=recipe;
  const squadCount=sc.comps.filter(c=>c&&!c.down).length;
  const level=finite(sc.player.lvl,1,200,1);
  const base=7+Math.min(28,level*.8)+squadCount*2;
  const bonus=['focus','flank'].includes(sc.command)?1.14:1;
  if(impact(sc,e,base*bonus,color)>0){
   if(kind==='break'||kind==='pin'){
    if(e.type!=='queen'&&!e.D?.rankNoble)e.stun=Math.max(e.stun||0,.19);
    e.__az280MarkTo=Math.max(e.__az280MarkTo||0,at+2.6);
   }else if(kind==='rush'||kind==='cross')splash(sc,e,base*.5,38,2);
   else if(kind==='barrage'||kind==='suppress'){
    e.__az280MarkTo=Math.max(e.__az280MarkTo||0,at+3.2);
    if(kind==='barrage')splash(sc,e,base*.6,45,2);
   }else if(kind==='venom'){e.pois=Math.max(e.pois||0,2.3);e.poisT=Math.max(e.poisT||0,.45);}
   else if(kind==='heal'){recover(sc,3+level*.12);for(const c of sc.comps)if(c&&!c.down&&c.hp<c.maxHp){c.hp=Math.min(c.maxHp,c.hp+3);break}}
  }
  s.pairAt=at;s.pairs++;s.lastName=label;stats.pairs++;
  emit(sc,e,label,color,'2인 합동 전술 · 서로 다른 공격자 연계');return true;
 }
 function triple(sc,e,group,at){const s=ensure(sc);if(at-s.tripleAt<11)return false;
  const squad=sc.comps.filter(c=>c&&!c.down),roles=new Set(group);
  let name='제0 삼중 포위',color='#fff1a8',damage=21+squad.length*2;
  if(roles.has('ranged')&&roles.has('scout')){name='교차 사격망';color='#a5eafa';damage+=5}
  else if(roles.has('guard')&&roles.has('medic')){name='수호 역습';color='#a3ffd4';sc.player.ward=Math.min(4,(sc.player.ward||0)+1)}
  else if(roles.has('hero')&&roles.has('guard')){name='집결 돌파';color='#ffdc9c';damage+=4}
  impact(sc,e,damage,color,'triple');splash(sc,e,damage*.65,57,3);
  if(e.type!=='queen'&&!e.D?.rankNoble)e.stun=Math.max(e.stun||0,.28);
  e.__az280MarkTo=Math.max(e.__az280MarkTo||0,at+2.5);
  s.tripleAt=at;s.triples++;s.lastName=name;stats.triples++;
  emit(sc,e,name,color,'3개 공격자 합동 · 근방 적 제압');return true;
 }
 function grand(sc,e,group,at){const s=ensure(sc);if(at-s.grandAt<25)return false;
  const name='제0 군단 합동기',color='#e4b8ff',level=finite(sc.player.lvl,1,200);
  const value=35+Math.min(32,level*1.3);
  impact(sc,e,value,color,'grand');splash(sc,e,value*.7,75,5);
  for(const c of sc.comps){if(!c||c.down)continue;c.inv=Math.max(c.inv||0,.28)}
  if(sc.command==='phalanx'||sc.command==='redeploy')sc.player.ward=Math.min(4,(sc.player.ward||0)+1);
  s.grandAt=at;s.grand++;s.lastName=name;stats.grand++;
  emit(sc,e,name,color,'4개 공격자 합동 · 넓은 범위 제압');return true;
 }
 function register(sc,e,who,role,at){
  stats.hits++;
  const s=ensure(sc),table=s.targets;
  let seq=table.get(e);
  if(!seq||at-seq.start>WINDOW||at-seq.last>WINDOW){seq={start:at,last:at,slots:new Map(),pairDone:false,tripleDone:false,grandDone:false};table.set(e,seq)}
  seq.last=at;seq.slots.set(who,role);
  const group=attackers(seq.slots),n=group.length;
  s.lastTarget=e;s.lastTeam=n;
  if(n>=2&&!seq.pairDone)seq.pairDone=pair(sc,e,group,at)||false;
  if(n>=3&&!seq.tripleDone)seq.tripleDone=triple(sc,e,group,at)||false;
  if(n>=4&&!seq.grandDone)seq.grandDone=grand(sc,e,group,at)||false;
 }
 // Medics provide a REAL support strike in the chain only when a healing
 // pulse actually fires near an ongoing battle. They cannot fabricate a combo
 // in an empty room or from their heal cooldown alone.
 const oldCompUpdate=Companion.prototype.update;
 Companion.prototype.update=function(dt,w,p,mode){
  const previous=this.sk,sc=scene(),role=sc?roleFor(sc,this.slot):null;
  const out=oldCompUpdate.apply(this,arguments);
  if(!sc||mode!=='run'||role!=='medic'||this.down||!(previous<=0&&this.sk>1))return out;
  const at=now(sc),s=ensure(sc);
  let best=null,near=160;
  for(const e of w.enemies){if(!e||e.dead||e.spawnT>0)continue;
   const seq=s.targets.get(e);if(!seq||at-seq.last>WINDOW||seq.slots.has(this.slot))continue;
   const d=Math.hypot(e.x-this.x,e.y-this.y);
   if(d<near){near=d;best=e;}
  }
  if(best)register(sc,best,this.slot,'medic',at);
  return out;
 };
 const oldHurt=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,angle,kb,o={}){
  const sc=scene(),slot=o?.compSlot;
  const normal=o?.src==='comp'||o?.src==='bite'||o?.src==='proj';
  const who=normal?(Number.isInteger(slot)?slot:(o?.src==='comp'?null:-1)):null;
  const role=sc&&who!==null?roleFor(sc,who):null;
  const eligible=!!(sc&&role&&this.spawnT<=0&&!this.dead&&this.hp>0);
  const at=eligible?now(sc):0;
  const boost=eligible&&this.__az280MarkTo>at?1.065:1;
  const result=oldHurt.call(this,boost===1?d:d*boost,angle,kb,o);
  if(!eligible||this.dead||this.hp<=0)return result;
  register(sc,this,who,role,at);
  return result;
 };
 const oldNode=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(){const out=oldNode.apply(this,arguments),s=ensure(this);
  s.targets=new WeakMap();s.lastTarget=null;s.lastTeam=0;return out;};
 const oldEnter=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){const out=oldEnter.apply(this,arguments),rest=this.o?.resume?.squadCombo280;
  this.__az280=rest?normalize(rest):fresh();if(rest)stats.restores++;return out;};
 const oldDraw=Enemy.prototype.draw;
 Enemy.prototype.draw=function(g){const out=oldDraw.apply(this,arguments),sc=scene();
  if(!sc||this.dead)return out;
  const seq=ensure(sc).targets.get(this);
  if(!seq||now(sc)-seq.last>WINDOW)return out;
  try{g.save();g.strokeStyle='#caefff';g.lineWidth=1;g.globalAlpha=.55;
   for(let i=0;i<Math.min(4,seq.slots.size);i++){
    g.fillStyle=i===3?'#e4b8ff':'#f7d59a';g.fillRect(this.x-8+i*5,this.y-(this.r||10)-15,3,4)}
   g.restore()}catch(_){}
  return out;
 };
 const oldHUD=RunScene.prototype.hud;
 RunScene.prototype.hud=function(g){const out=oldHUD.apply(this,arguments),s=ensure(this);
  try{if(s&&s.lastName){T(g,`연계 ${s.lastName} · 2인 ${s.pairs} / 3인 ${s.triples} / 군단 ${s.grand}`,26,352,
    {s:11,c:'#e8d1ff'});stats.draws++}}catch(_){}return out;
 };
 window.__AZ_COMBOS280={version:VERSION,stats,PAIRS,serialize:serial,normalize,
  inspect:sc=>{const s=ensure(sc);return s?{pairs:s.pairs,triples:s.triples,grand:s.grand,lastName:s.lastName,lastTeam:s.lastTeam,
   cooldowns:{pair:Math.max(0,4.8-(now(sc)-s.pairAt)),triple:Math.max(0,11-(now(sc)-s.tripleAt)),grand:Math.max(0,25-(now(sc)-s.grandAt))}}:null}};
})();
