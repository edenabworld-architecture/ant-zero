"use strict";
/* FIX18: one registry for selectable weapon identities and new combat verbs. */
const AZ_WEAPONS=(()=>{
 const defs={
 jaw:{name:'탄성 큰턱',tag:'근접 · 절삭',desc:'전방 절삭 · 탄 제거',color:'#ffe9a0',spr:'player',base:'jaw',part:'jaw',fit:['jaw','wide','fast'],cooldown:.38,min:.16},
 spit:{name:'산성 분비낭',tag:'원거리 · 부식',desc:'원거리 · 관통 · 중독',color:'#b9ff72',spr:'player_acid',base:'spit',part:'abdomen',fit:['reach','fast','crit'],cooldown:.39,min:.18},
 ram:{name:'방패머리 충각',tag:'근접 · 강타',desc:'광역 탄막 파괴',color:'#8eb6d8',spr:'player_shell',base:'ram',part:'thorax',fit:['chitin','spring','jaw'],cooldown:.88,min:.32},
 lance:{name:'신경독 바늘턱',tag:'직선 · 정밀',desc:'끝거리 강화 · 관통',color:'#6ff2ff',spr:'player_war',base:'lance',part:'jaw',fit:['reach','crit','spring'],cooldown:.53,min:.22},
 sting:{name:'맹독 독침',tag:'단일 · 중독',desc:'집중 독침 · 단일 대상',color:'#eab881',spr:'player_neural',base:'lance',part:'abdomen',fit:['crit','fast','reach'],cooldown:.59,min:.29,damage:1.12,reach:26,arc:.82,mode:'sting',source:['venom','little_fire','rime']},
 fan:{name:'개미산 분무낭',tag:'산성 · 부채꼴',desc:'5방향 분무 · 근중거리',color:'#a5e87b',spr:'player_acid',base:'spit',part:'abdomen',fit:['wide','reach','fast'],cooldown:.72,min:.34,damage:1.6,reach:102,arc:1.12,mode:'fan',source:['venom','tideglass_littoral','tide']},
 snap:{name:'스프링 트랩죠',tag:'급습 · 단일 강타',desc:'전방 급습 · 짧은 이동',color:'#f1b278',spr:'player_war',base:'jaw',part:'jaw',fit:['spring','jaw','crit'],cooldown:.82,min:.38,damage:2.0,reach:23,arc:.65,mode:'snap',source:['dune','raider','abyss','abyssal_gravecurrent']},
 silk:{name:'점착 수지낭',tag:'원거리 · 둔화',desc:'직선 점착탄 · 이동 억제',color:'#d7bd9b',spr:'player_acid',base:'spit',part:'abdomen',fit:['reach','wide','fast'],cooldown:.63,min:.30,damage:1.05,reach:145,arc:.2,mode:'silk',source:['tar','mycel','fungal_ossuary','mana_bloom_canopy']},
 burst:{name:'복부 방어 분출',tag:'근접 · 원형',desc:'360° 분출 · 긴 회수',color:'#ff9e85',spr:'player_shell',base:'ram',part:'abdomen',fit:['chitin','wide','jaw'],cooldown:1.18,min:.57,damage:1.65,reach:43,arc:6.283185307,mode:'burst',source:['blast','ashen_hellforge','bloom']},
 cleaver:{name:'거대 절단턱',tag:'차징 · 광역 절단',desc:'홀드 → 릴리스 · 부채꼴',color:'#f6ce80',spr:'player_war',base:'jaw',part:'jaw',fit:['jaw','wide','crit'],cooldown:.82,min:.42,damage:2.6,reach:56,arc:1.95,mode:'cleaver',charge:1.15,source:['raider','thorn_savanna','rune']},
 chargeRam:{name:'축력 충돌갑각',tag:'차징 · 돌진 충돌',desc:'홀드 → 릴리스 · 직선',color:'#a3bfe8',spr:'player_shell',base:'ram',part:'thorax',fit:['chitin','spring','jaw'],cooldown:1.05,min:.60,damage:2.9,reach:105,arc:.8,mode:'chargeRam',charge:1.20,source:['ruin','geode']},
 jawLeap:{name:'반동 도약턱',tag:'도약 · 착지 충격파',desc:'도약 → 착지 · 원형',color:'#f3ac75',spr:'player_war',base:'ram',part:'jaw',fit:['spring','legs','wide'],cooldown:1.25,min:.65,damage:1.9,reach:44,arc:6.283185307,mode:'jawLeap',source:['dune','abyss']},
 volt:{name:'전격 방전낭',tag:'전기 · 연쇄',desc:'최대 4대상 · 감쇠',color:'#8de9ff',spr:'player_neural',base:'lance',part:'abdomen',fit:['reach','crit','fast'],cooldown:.90,min:.43,damage:1.7,reach:98,arc:1.15,mode:'volt',source:['storm','echo','geode']},
 flame:{name:'작열 분사낭',tag:'화염 · 지속 피해',desc:'부채꼴 · 화상 3초',color:'#ff925c',spr:'player_acid',base:'spit',part:'abdomen',fit:['wide','reach','fast'],cooldown:.85,min:.40,damage:1.25,reach:70,arc:1.20,mode:'flame',source:['little_fire','ashen_hellforge','gehenna']}
 };
 for(const d of Object.values(defs)){Object.freeze(d.fit);if(d.source)Object.freeze(d.source);Object.freeze(d)}Object.freeze(defs);
 const keys=Object.freeze(Object.keys(defs)),has=k=>Object.hasOwn(defs,k),get=k=>has(k)?defs[k]:defs.jaw;
 // Existing permanent lineage research is the single source of unlocks. Legacy active/used weapons are grandfathered.
 function legacy(S){return [...new Set([...(Array.isArray(S?.weaponLegacy20)?S.weaponLegacy20:[]),S?.sortie344?.weapon,S?.run?.p?.weapon,...(Array.isArray(S?.campaignHistory)?S.campaignHistory.map(r=>r?.weapon):[])].filter(k=>has(k)&&!!defs[k].source))];}
 function access(k,S=Save.data){const d=get(k),sources=d.source||[],learned=S?.queenGenome262?.learned||{},samples=S?.queenGenome262?.samples||{};const inherited=legacy(S).includes(k);return {open:has(k)&&(!sources.length||inherited||sources.some(id=>learned[id]===1||learned[id]===true)),inherited,sources:sources.map(id=>({id,learned:learned[id]===1||learned[id]===true,sample:Number(samples[id])>0}))};}
 function card(k,training=false){const d=get(k),a=access(k),off=training!==true&&!a.open;return {key:k,title:d.name,tag:d.tag,desc:d.desc,color:d.color,spr:d.spr,off,weaponAccess:a,training:training===true,note:d.charge?`충전 ${d.charge.toFixed(2)}초 · ${d.cooldown.toFixed(2)}초`:d.mode?`${d.reach} · ${d.cooldown.toFixed(2)}초`:`${d.cooldown.toFixed(2)}초`};}
 function installUnlock(){const old=Save.load;Save.load=function(){const r=old.apply(this,arguments);if(this.data)this.data.weaponLegacy20=legacy(this.data);return r;};}
 // Transient combat state: never persisted into a checkpoint.
 function cancel(p){p.azCharge19=null;p.azRelease19=null;p.azLeap19=null;p.azLift19=0;p.azStrike21=null;}
 function input(p,w,dt,mode){
  const d=get(p.weapon),held=!!Input.mdown;
  if(mode!=='run'||p.hp<=0||p.dashT>0||Input.dash()||UI.active){cancel(p);return;}
  if(p.azLeap19){const j=p.azLeap19;if(j.w!==w||j.k!==p.weapon){cancel(p);return;}
   const step=Math.min(dt,j.left);p.vx=p.vy=0;const blocked=moveCombatActor(w,p,Math.cos(j.a)*j.speed*step,Math.sin(j.a)*j.speed*step,false);j.left-=step;p.azLift19=Math.sin(Math.PI*(1-j.left/j.dur))*15;
   if(blocked||j.left<=.00001){p.azLeap19=null;p.azLift19=0;area(p,w,j.d,j.a,j.base,j.critical, j.range,true);AZ_WEAPON_ART.landing(p,w,j.a);FX.ring(p.x,p.y,j.range,j.d.color,.32,3);FX.shake=Math.max(FX.shake,3);Sfx.play('slam');}return;
  }
  if(!d.charge){p.azCharge19=null;if(p.atkT<=0)p.attack(w);return;}
  let q=p.azCharge19;
  if(q&&(q.w!==w||q.k!==p.weapon)){p.azCharge19=null;q=null;}
  if(p.atkT>0){p.azCharge19=null;return;}
  if(held){const a=p.aimAngle(w);if(a===null)return;if(!q)q=p.azCharge19={w,k:p.weapon,t:0,a};q.t=Math.min(d.charge,q.t+dt);q.a=a;p.face=a;p.atkFace=.10;return;}
  if(q){p.azCharge19=null;if(q.t<.12)return;p.azRelease19={a:q.a,f:Math.min(1,q.t/d.charge)};try{p.attack(w)}finally{p.azRelease19=null;}}
 }
 function area(p,w,d,a,base,critical,range,radial=false){let n=0;const arc=d.arc,ok=e=>!e.dead&&e.spawnT<=0&&dist(p,e)-(e.r||0)<=range&&w.los(p.x,p.y,e.x,e.y)&&(radial||Math.abs(angDiff(a,Math.atan2(e.y-p.y,e.x-p.x)))<=arc/2);
  for(const e of w.enemies.filter(ok).sort((a,b)=>dist(p,a)-dist(p,b)).slice(0,8)){const ang=Math.atan2(e.y-p.y,e.x-p.x),hp=e.hp;const resist=d.mode==='flame'&&['ashen_hellforge','gehenna','little_fire','blast'].includes(e.D?.targetColony)?.72:1;
   e.hurt(AZ_COMBAT_BALANCE12.damage(e,d.base,ang,base*Math.max(.5,1-n*.08)*resist),ang,d.mode==='chargeRam'||radial?220:100,{src:'bite',weapon:d.base,crit:critical,azWeaponVisual23:p.weapon});n++;
   if(e.hp<hp&&!e.dead){if(d.mode==='flame'){if(!(e.azBurn19>0))e.azBurnTick19=.5;e.azBurn19=3;e.azBurnD19=Math.min(16,Math.max(1,base*.13*resist));}else if(d.mode==='chargeRam'||radial)AZ_COMBAT_BALANCE12.impact(e,.24);}
   FX.dir(e.x,e.y,ang,5,[d.color,'#fff'],90,.3,.2);
  }
  for(const e of (w.props||[]).filter(e=>!e.dead&&dist(p,e)-(e.r||0)<=range&&w.los(p.x,p.y,e.x,e.y)&&(radial||Math.abs(angDiff(a,Math.atan2(e.y-p.y,e.x-p.x)))<=arc/2)).slice(0,8))damageBreakableProp(w,e,base*.65,a);
 }
 function special(p,w,d,a,base,critical,range){const mode=d.mode;
  if(!['cleaver','chargeRam','jawLeap','volt','flame'].includes(mode))return false;
  if(d.charge&&!p.azRelease19)return true;
  p.atkT=p.atkInt;if(!p.m.war)p.combo=(p.combo||0)+1;
  if(d.charge){const f=p.azRelease19.f;base*=.40+.95*f;range*=.60+.40*f;}
  if(mode==='chargeRam'){const len=range,dx=Math.cos(a),dy=Math.sin(a),targets=w.enemies.filter(e=>!e.dead&&e.spawnT<=0&&w.los(p.x,p.y,e.x,e.y)).map(e=>({e,t:(e.x-p.x)*dx+(e.y-p.y)*dy,side:Math.abs((e.x-p.x)*dy-(e.y-p.y)*dx)})).filter(v=>v.t>=0&&v.t<=len+v.e.r&&v.side<=v.e.r+p.r+3).sort((x,y)=>x.t-y.t);const step=Math.min(len,targets.length?Math.max(0,targets[0].t-targets[0].e.r-p.r):len);moveCombatActor(w,p,dx*step,dy*step,false);p.vx=p.vy=0;area(p,w,d,a,base,critical,22,false);FX.ring(p.x,p.y,24,d.color,.26,2);Sfx.play('slam');return true;}
  if(mode==='jawLeap'){p.azLeap19={w,k:p.weapon,a,d,base,critical,range,dur:.28,left:.28,speed:210};p.vx=p.vy=0;FX.ring(p.x,p.y,12,d.color,.18,1);return true;}
  if(mode==='volt'){let x=p.x,y=p.y,seen=new Set();for(let i=0;i<4;i++){const e=w.enemies.filter(e=>!e.dead&&e.spawnT<=0&&!seen.has(e)&&Math.hypot(e.x-x,e.y-y)<= (i?48:range)+e.r&&w.los(x,y,e.x,e.y)&&(i||Math.abs(angDiff(a,Math.atan2(e.y-y,e.x-x)))<=d.arc/2)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(!e)break;seen.add(e);const hp=e.hp,ang=Math.atan2(e.y-y,e.x-x);e.hurt(AZ_COMBAT_BALANCE12.damage(e,d.base,ang,base*Math.pow(.68,i)),ang,25,{src:'bite',weapon:d.base,crit:critical,azWeaponVisual23:p.weapon});AZ_WEAPON_ART.arcSegment(w,x,y,e.x,e.y,i);for(let z=0;z<=1;z+=.125)FX.p(x+(e.x-x)*z,y+(e.y-y)*z,0,0,.14,d.color,2);if(e.hp<hp&&!e.dead)AZ_COMBAT_BALANCE12.impact(e,.10);else break;x=e.x;y=e.y;}Sfx.play('spit');return true;}
  area(p,w,d,a,base,critical,range,false);slashFX(p,a,d.arc,range,mode==='cleaver',d.color);if(mode==='flame')for(let i=0;i<12;i++){const dir=a+(i/11-.5)*d.arc;FX.p(p.x+Math.cos(dir)*range*.65,p.y+Math.sin(dir)*range*.65,Math.cos(dir)*30,Math.sin(dir)*30,.22,d.color,2);}Sfx.play(mode==='flame'?'spit':'slam');return true;
 }
 function attack(p,w,k,a){const d=get(k);if(!d.mode)return false;
  if(d.charge&&!p.azRelease19)return true;const m=p.m,critical=Math.random()<m.crit,shock=m.war&&(++p.combo%3===0),base=(24+p.lvl*.8)*m.dmg*d.damage*(critical?m.critDmg:1)*(shock?1.35:1),color=critical?'#fff25c':d.color;
  if(special(p,w,d,a,base,critical,d.reach+Math.max(0,m.range||0)*.65))return true;
  p.atkT=p.atkInt;const los=(x,y)=>w.los(p.x,p.y,x,y),range=d.reach+Math.max(0,m.range||0)*.65;
  if(d.mode==='fan'||d.mode==='silk'){
   const n=d.mode==='fan'?5:1,speed=d.mode==='fan'?190:170,life=Math.min(1.4,range/speed);
   for(let i=0;i<n;i++){const dir=a+(n===1?0:(i/(n-1)-.5)*d.arc);w.projs.push(new Projectile(p.x,p.y,dir,speed,{team:'p',azWeaponVisual23:k,dmg:base/n,col:critical?d.color:color,life,r:d.mode==='silk'?3.3:2.5,poison:d.mode==='fan'||m.poison>0,azSilkSlow18:d.mode==='silk'?1.6:0,pierce:0,azBalanceWeapon12:d.mode==='fan'?'spit':'lance'}))}
   FX.dir(p.x,p.y,a,5,[d.color,'#fff'],80,.3,.25);Sfx.play('spit');return true;
  }
  if(d.mode==='snap'){
   // Short committed movement, no dash immunity, never through walls or through selected target.
   const candidates=w.enemies.filter(e=>!e.dead&&e.spawnT<=0&&los(e.x,e.y)&&Math.abs(angDiff(a,Math.atan2(e.y-p.y,e.x-p.x)))<.55&&dist(p,e)<70).sort((x,y)=>dist(p,x)-dist(p,y));
   const step=Math.min(27,Math.max(0,candidates.length?dist(p,candidates[0])-candidates[0].r-p.r-4:27));
   moveCombatActor(w,p,Math.cos(a)*step,Math.sin(a)*step,false);
  }
  const inArc=e=>dist(p,e)-(e.r||0)<=range&&los(e.x,e.y)&&(d.mode==='burst'||Math.abs(angDiff(a,Math.atan2(e.y-p.y,e.x-p.x)))<=d.arc/2);
  const candidates=w.enemies.filter(e=>!e.dead&&e.spawnT<=0&&inArc(e)).sort((x,y)=>dist(p,x)-dist(p,y));
  const limit=d.mode==='burst'?8:1;let count=0;
  for(const e of candidates.slice(0,limit)){const angle=Math.atan2(e.y-p.y,e.x-p.x),hp=e.hp,damage=AZ_COMBAT_BALANCE12.damage(e,d.base,angle,base*(d.mode==='burst'?Math.max(.45,1-count*.10):1));e.hurt(damage,angle,d.mode==='burst'?180:d.mode==='snap'?210:45,{src:'bite',weapon:d.base,crit:critical,azWeaponVisual23:p.weapon,poison:d.mode==='sting'||m.poison>0});if(e.hp<hp&&!e.dead&&d.mode==='snap')AZ_COMBAT_BALANCE12.impact(e,.20);count++;FX.dir(e.x,e.y,angle,5,[d.color,'#fff'],95,.3,.25)}
  const props=(w.props||[]).filter(e=>!e.dead&&inArc(e)).sort((x,y)=>dist(p,x)-dist(p,y));for(const e of props.slice(0,Math.max(0,limit-count)))damageBreakableProp(w,e,base*.7,Math.atan2(e.y-p.y,e.x-p.x));
  if(d.mode==='burst')FX.ring(p.x,p.y,range,d.color,.30,2);else slashFX(p,a,d.arc,range,d.mode==='snap',d.color);
  if(m.acid){const n=Math.min(3,Math.max(1,m.acid|0));for(let i=0;i<n;i++){const dir=a+(i-(n-1)/2)*.15;w.projs.push(new Projectile(p.x,p.y,dir,170,{team:'p',dmg:12*m.dmg,col:'#b9ff72',life:1.1,poison:true,azBalanceWeapon12:'spit',r:2.5}));}}
  Sfx.play(d.mode==='burst'?'slam':'bite');return true;
 }
 return Object.freeze({defs,keys,has,get,card,access,installUnlock,attack,input,cancel});
})();
