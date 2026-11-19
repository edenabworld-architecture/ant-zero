'use strict';
/* ANT//ZERO v30.7 — visible morphology, rule-bearing level cards and bounded growth.
 * Existing pick keys/save data stay authoritative. This module changes what each
 * pick means, guarantees three distinct card roles, renders the selected anatomy
 * on Zero, adds bounded attack verbs and applies one final offensive budget.
 */
(()=>{
 if(window.__AZ_GROWTH_MORPH307)return;
 if(typeof Player!=='function'||typeof RunScene!=='function'||typeof UPG!=='object')throw Error('v30.7 growth morphology dependencies missing');
 const VERSION='30.7-growth-morphology';
 const KINDS={stat:{label:'수치형',color:'#e8bd72'},rule:{label:'규칙형',color:'#79d8df'},trade:{label:'교환형',color:'#d7a0df'}};
 const META={
  jaw:{kind:'stat',anatomy:'큰턱',keyword:'분쇄',color:'#f0b36f',desc:'피해 +8% 상당의 덧셈 성장. 2단계부터 일정 타격마다 전방 분쇄 충격.' ,apply:m=>m.dmg+=.11},
  fast:{kind:'stat',anatomy:'턱 인대',keyword:'연타',color:'#f2d083',desc:'공격 속도 +7%. 2단계부터 네 번째 공격의 회수 동작 단축.',apply:m=>m.atk+=.075},
  legs:{kind:'stat',anatomy:'보행절',keyword:'질주',color:'#88d9ca',desc:'이동 속도 +5%. 계속 이동한 뒤 첫 공격에 질주 가속 부여.',apply:m=>m.spd+=.055},
  chitin:{kind:'stat',anatomy:'가슴 장갑',keyword:'갑각판',color:'#9fb6dc',desc:'최대 체력 +16. 2단계부터 방마다 첫 유효 피해를 갑각판으로 감소.',apply:m=>m.hp+=16},
  reach:{kind:'rule',anatomy:'긴 더듬이',keyword:'연장',color:'#8edce5',desc:'근접 사거리 +5. 투사체 수명과 시각 길이도 함께 증가.',apply:m=>m.range+=5},
  wide:{kind:'rule',anatomy:'넓은 머리',keyword:'분기',color:'#f4c58a',desc:'공격 부채꼴 증가. 2단계부터 주기적으로 양옆 파편탄 발사.',apply:m=>m.arc+=.12},
  crit:{kind:'rule',anatomy:'감각점',keyword:'노출',color:'#ffe26f',desc:'치명타 +4.5%. 치명타가 적의 약점을 노출해 다음 직접타를 강화.',apply:m=>m.crit+=.045},
  spring:{kind:'rule',anatomy:'도약근',keyword:'착지파',color:'#8dc7ff',desc:'대시 대기 감소. 대시 뒤 첫 공격이 근접 착지 충격을 발생.',apply:m=>m.dashCd-=.055},
  nose:{kind:'trade',anatomy:'후각모',keyword:'회수파',color:'#9ee7c3',desc:'획득 범위 +45%, 이동 -1%. 주기적 공격이 방의 전리품을 끌어당김.',apply:m=>{m.magnet+=.45;m.spd-=.012}},
  hunger:{kind:'trade',anatomy:'포식 복부',keyword:'혈림프',color:'#ef8f83',desc:'처치 회복 +0.35, 최대 체력 -4. 처치 뒤 다음 공격이 잠시 강화.',apply:m=>{m.killHeal+=.35;m.hp-=4}},
  command:{kind:'trade',anatomy:'지휘관',keyword:'공격 신호',color:'#d6a8e8',desc:'친위대 출력 증가, 개인 피해 소폭 감소. 연속 공격으로 동료 재사용 단축.',apply:m=>{m.comp+=.14;m.dmg-=.025}},
  thorn:{kind:'trade',anatomy:'등가시',keyword:'반격',color:'#df977a',desc:'피격 반사 +5, 공격 속도 소폭 감소. 등가시가 접촉 공격을 되돌림.',apply:m=>{m.thorns+=5;m.atk-=.025}}
 };
 const ORDER=Object.keys(META);
 const stats={recalcs:0,caps:0,offers:0,picks:0,draws:0,projectiles:0,crushes:0,sideBursts:0,
  rapidReturns:0,strideHits:0,landingWaves:0,weakpoints:0,weakpointHits:0,lootPulses:0,commandPulses:0,plates:0,feasts:0};
 const lim=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const ranks=p=>Object.fromEntries(ORDER.map(k=>[k,lim(Math.floor(Number(p?.picks?.[k])||0),0,UPG[k]?.max||9)]));
 function offense(m){const expected=1+lim(m.crit,0,.95)*(lim(m.critDmg,1,5)-1);return (m.dmg/1.3)*(m.atk/1.12)*(expected/1.064)}
 function applyCaps(p){
  const m=p?.m;if(!m)return null;const before=offense(m);
  m.killHeal=lim(m.killHeal,0,2);m.dashCd=lim(m.dashCd,.58,1.5);m.crit=lim(m.crit,0,.35);m.critDmg=lim(m.critDmg,1.2,2.6);
  m.dr=lim(m.dr,0,.55);m.comp=lim(m.comp,.65,2.35);m.spd=lim(m.spd,.72,1.75);m.atk=lim(m.atk,.65,2.25);
  m.dmg=lim(m.dmg,.55,5);m.thorns=lim(m.thorns,0,24);m.magnet=lim(m.magnet,.6,4);
  const budget=offense(m);if(budget>3.8){m.dmg*=3.8/budget;stats.caps++}
  p.__az307={ranks:ranks(p),rawOffense:before,offense:offense(m),budget:3.8};
  stats.recalcs++;return p.__az307;
 }
 for(const k of ORDER){const d=META[k],u=UPG[k];if(!u)throw Error('v30.7 missing upgrade '+k);
  u.d=d.desc;u.ap=d.apply;u.kind=d.kind;u.anatomy=d.anatomy;u.keyword=d.keyword;u.color=d.color;
 }
 const recalc0=Player.prototype.recalc;
 Player.prototype.recalc=function(init){const out=recalc0.apply(this,arguments);applyCaps(this);return out};
 function chosen(pool){const out=[];for(const kind of Object.keys(KINDS)){const a=shuffle(pool.filter(k=>META[k].kind===kind&&!out.includes(k)));if(a[0])out.push(a[0])}
  for(const k of shuffle(pool))if(out.length<3&&!out.includes(k))out.push(k);return out.slice(0,3);
 }
 function stageNote(p,k){const n=ranks(p)[k],max=UPG[k].max;return `${META[k].anatomy} · ${n+1}/${max}단계 · ${META[k].keyword}`}
 RunScene.prototype.openLevel=function(){const p=this.player,pool=ORDER.filter(k=>(p.picks[k]||0)<UPG[k].max),ks=chosen(pool);
  if(!ks.length){this.pendingLv=0;return}stats.offers++;Sfx.play('level');FX.ring(p.x,p.y,40,'#fff25c',.5,2);
  UI.open({type:'cards',title:`LEVEL ${p.lvl} · 형태 진화`,sub:'수치형 · 규칙형 · 교환형 중 하나를 선택하세요',cw:270,
   cards:ks.map(k=>{const d=META[k],kind=KINDS[d.kind];return{key:k,title:UPG[k].n,tag:`${kind.label} · ${d.keyword}`,desc:UPG[k].d,color:d.color,note:stageNote(p,k),noteC:kind.color}}),
   onPick:i=>{const k=ks[i];if(!k)return;p.picks[k]=(p.picks[k]||0)+1;p.__az307LastPick=k;p.recalc(false);p.heal(6,true);
    UI.close();this.pendingLv=Math.max(0,this.pendingLv-1);stats.picks++;Sfx.play('buy');FX.ring(p.x,p.y,30,META[k].color,.4,2);
    HUD.say(`${META[k].anatomy} ${p.picks[k]}단계`,META[k].color,`${KINDS[META[k].kind].label} · ${META[k].keyword}`);this.snapshot('live')},
   esc:undefined});
 };
 const update0=Player.prototype.update;
 Player.prototype.update=function(dt,w,mode){const wasDash=this.dashT>0,out=update0.apply(this,arguments),r=ranks(this),now=this.dashT>0;
  if(mode==='run'){
   if(this.moving&&!now)this.__az307Stride=lim((this.__az307Stride||0)+dt,0,2);else if(!this.moving)this.__az307Stride=Math.max(0,(this.__az307Stride||0)-dt*1.8);
   if(!wasDash&&now&&r.spring>0)this.__az307Spring=2.1;
   this.__az307Spring=Math.max(0,(this.__az307Spring||0)-dt);this.__az307Feast=Math.max(0,(this.__az307Feast||0)-dt);
  }return out;
 };
 function directBurst(p,w,damage,range,arc,knock,source){let hit=0;for(const e of w.enemies||[]){if(hit>=10||e.dead||e.spawnT>0)continue;
   const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)-e.r,a=Math.atan2(dy,dx);if(d>range||Math.abs(angDiff(p.face,a))>arc/2&&d>7)continue;
   e.hurt(damage,a,knock,{src:source});hit++}return hit;
 }
 const attack0=Player.prototype.attack;
 Player.prototype.attack=function(w){const r=ranks(this),beforeAtk=this.atkT,beforeCombo=this.combo||0,beforeProj=w.projs.length,base=this.m.dmg;
  const stride=r.legs>=2&&(this.__az307Stride||0)>=1.1,landing=r.spring>0&&(this.__az307Spring||0)>0,feast=r.hunger>0&&(this.__az307Feast||0)>0;
  if(stride)this.m.dmg*=1+.025*r.legs;if(feast)this.m.dmg*=1+.018*r.hunger;
  let out;try{out=attack0.apply(this,arguments)}finally{this.m.dmg=base}
  const fired=this.atkT>beforeAtk+.001||(this.combo||0)>beforeCombo||w.projs.length>beforeProj;if(!fired)return out;
  this.__az307Attack=(this.__az307Attack||0)+1;const serial=this.__az307Attack;
  if(stride){this.__az307Stride=0;stats.strideHits++;try{FX.dir(this.x,this.y,this.face,6,['#fff',META.legs.color],85,.3,.2)}catch(_){}}
  if(feast){this.__az307Feast=0;stats.feasts++;try{FX.ring(this.x,this.y,24,META.hunger.color,.25,1)}catch(_){}}
  for(let i=beforeProj;i<w.projs.length;i++){const q=w.projs[i];if(q.team!=='p'||q.compSlot!==undefined)continue;
   q.life+=.055*r.reach;q.r=lim(q.r+.08*r.jaw,1.5,4.2);if(r.crit>=3&&serial%5===0)q.pierce=Math.min(4,(q.pierce||0)+1);
   q.__az307Morph={reach:r.reach,wide:r.wide,crit:r.crit,nose:r.nose,command:r.command};stats.projectiles++;
  }
  if(r.jaw>=2&&serial%Math.max(4,7-Math.floor(r.jaw/2))===0){const n=directBurst(this,w,(3+1.5*r.jaw)*this.m.dmg,42+r.jaw*3,1.05,140+r.jaw*18,'az307_crush');
   if(n){stats.crushes++;try{FX.ring(this.x+Math.cos(this.face)*16,this.y+Math.sin(this.face)*16,24,META.jaw.color,.25,2)}catch(_){}}}
  if(r.fast>=2&&serial%4===0){this.atkT*=lim(.88-.025*r.fast,.72,.84);stats.rapidReturns++;try{FX.dir(this.x,this.y,this.face+Math.PI,4,['#fff',META.fast.color],55,.2,.15)}catch(_){}}
  if(r.wide>=2&&serial%Math.max(3,6-r.wide)===0&&w.projs.length<150){for(const side of [-1,1]){const a=this.face+side*(.36+.025*r.wide);
    const q=new Projectile(this.x+Math.cos(a)*7,this.y+Math.sin(a)*7,a,205,{team:'p',dmg:(3.5+r.wide)*this.m.dmg,col:META.wide.color,life:.58+.05*r.reach,r:2,pierce:0});
    q.__az307Morph={reach:r.reach,wide:r.wide,crit:0,nose:0,command:0,side:true};w.projs.push(q)}stats.sideBursts++;try{Sfx.play('spit')}catch(_){}}
  if(landing){this.__az307Spring=0;const n=directBurst(this,w,(3+2*r.spring)*this.m.dmg,36+3*r.spring,TAU,190,'az307_landing');
   if(n){stats.landingWaves++;for(const e of w.enemies||[])if(!e.dead&&e.spawnT<=0&&Math.hypot(e.x-this.x,e.y-this.y)<39+e.r&&e.type!=='queen')e.stun=Math.max(e.stun||0,.07*r.spring)}
   try{FX.ring(this.x,this.y,38+3*r.spring,META.spring.color,.32,2)}catch(_){}}
  if(r.nose>=2&&serial%Math.max(5,8-r.nose)===0){for(const q of w.pickups||[])q.mag=true;stats.lootPulses++;try{FX.ring(this.x,this.y,70,META.nose.color,.35,1)}catch(_){}}
  if(r.command>=2&&serial%Math.max(4,7-r.command)===0){for(const c of G.sc?.comps||[]){c.atkT=Math.max(0,(c.atkT||0)-.12*r.command);c.sk=Math.max(0,(c.sk||0)-.06*r.command)}
   stats.commandPulses++;try{FX.ring(this.x,this.y,52,META.command.color,.3,2)}catch(_){}}
  return out;
 };
 const enterNode0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,o){const out=enterNode0.apply(this,arguments),r=ranks(this.player);this.player.__az307Plate=r.chitin>=2?1:0;return out};
 const hurt0=Player.prototype.hurt;
 Player.prototype.hurt=function(d,x,y){const r=ranks(this),plate=(this.__az307Plate||0)>0&&r.chitin>=2,before=this.hp;
  const out=hurt0.call(this,plate?d*(1-lim(.14+.04*r.chitin,.18,.38)):d,x,y);
  if(plate&&out&&this.hp<before){this.__az307Plate=0;stats.plates++;try{FX.ring(this.x,this.y,21,META.chitin.color,.3,2);FX.text(this.x,this.y-19,'갑각판',META.chitin.color)}catch(_){}}
  return out;
 };
 const enemyHurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,a,kb,o={}){const p=G.sc?.player,r=ranks(p),direct=p&&(o.src==='bite'||o.src==='proj'&&o.compSlot===undefined);
  const marked=direct&&this.__az307WeakTo>(Number(G.time)||0)&&!o.crit;if(marked){d*=1+.03*r.crit;this.__az307WeakTo=0;stats.weakpointHits++}
  const hp=this.hp,out=enemyHurt0.call(this,d,a,kb,o);
  if(direct&&o.crit&&r.crit>0&&this.hp<hp&&!this.dead){this.__az307WeakTo=(Number(G.time)||0)+1.6;stats.weakpoints++}
  return out;
 };
 const enemyDraw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const out=enemyDraw0.apply(this,arguments);if(this.__az307WeakTo>(Number(G.time)||0)&&!this.dead){const x=Math.round(this.x),y=Math.round(this.y-this.r-5),s=3;
   c.save();c.strokeStyle=META.crit.color;c.globalAlpha=.65+.25*Math.sin(G.time*9);c.lineWidth=1;c.strokeRect(x-s,y-s,s*2,s*2);c.fillStyle='#fff';c.fillRect(x,y,1,1);c.restore()}return out};
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const out=kill0.apply(this,arguments),p=this.player,r=ranks(p);if(r.hunger>0&&!this.training){p.__az307Feast=2.5;stats.feasts++}return out};
 function drawMorph(c,p){const r=ranks(p);if(!ORDER.some(k=>r[k]>0))return;const f=p.face||0,x=Math.round(p.x),y=Math.round(p.y);
  c.save();c.translate(x,y);c.rotate(f);c.lineWidth=1;c.globalAlpha=.78;
  const line=(col,x1,y1,x2,y2)=>{c.strokeStyle=col;c.beginPath();c.moveTo(Math.round(x1)+.5,Math.round(y1)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.stroke()};
  if(r.jaw){c.strokeStyle=META.jaw.color;for(const s of [-1,1]){c.beginPath();c.moveTo(5,s*2);c.lineTo(10+r.jaw*1.2,s*(3+r.jaw*.55));c.lineTo(8+r.jaw*.7,s*.8);c.stroke()}}
  if(r.fast&&p.openT>0){for(const s of [-1,1])line(META.fast.color,7,s*(5+r.fast),12+r.fast,s*(6+r.fast))}
  if(r.legs){for(const xx of [-3,0,3])for(const s of [-1,1])line(META.legs.color,xx,s*3,xx-2,s*(7+r.legs*.7))}
  if(r.chitin){c.strokeStyle=META.chitin.color;c.strokeRect(-5,-4,9,8);for(let i=1;i<Math.min(4,r.chitin);i++)line(META.chitin.color,-4+i*2,-4,-4+i*2,4)}
  if(r.reach){for(const s of [-1,1]){line(META.reach.color,5,s*1,10+r.reach*2,s*(3+r.reach*1.2));c.fillStyle=META.reach.color;c.fillRect(Math.round(10+r.reach*2),Math.round(s*(3+r.reach*1.2)),1+r.reach%2,1)}}
  if(r.wide){c.fillStyle=META.wide.color;for(const s of [-1,1])c.fillRect(1,s*(4+r.wide)-1,5+r.wide,2)}
  if(r.crit){c.fillStyle=META.crit.color;c.fillRect(4,-3,1+r.crit%2,1+r.crit%2);c.fillRect(4,2,1+r.crit%2,1+r.crit%2)}
  if(r.spring){for(const s of [-1,1]){line(META.spring.color,-2,s*4,-7-r.spring,s*(7+r.spring));line(META.spring.color,-7-r.spring,s*(7+r.spring),-2-r.spring,s*(9+r.spring))}}
  if(r.nose){c.fillStyle=META.nose.color;for(const s of [-1,1])c.fillRect(11+r.reach*2,s*(4+r.reach)-1,2,2)}
  if(r.hunger){c.fillStyle=META.hunger.color;for(let i=0;i<r.hunger;i++)c.fillRect(-10-i%2,-4+i*2,4,1)}
  if(r.command){c.fillStyle=META.command.color;c.fillRect(-1,-7,3,2);for(let i=0;i<r.command;i++)c.fillRect(i*3-4,-9-Math.min(2,i),2,3)}
  if(r.thorn){c.strokeStyle=META.thorn.color;for(let i=0;i<r.thorn+1;i++){const xx=-7+i*3;line(META.thorn.color,xx,-3,xx-2,-6-i%2);line(META.thorn.color,xx,3,xx-2,6+i%2)}}
  c.restore();stats.draws++;
 }
 const playerDraw0=Player.prototype.draw;
 Player.prototype.draw=function(c){const out=playerDraw0.apply(this,arguments);drawMorph(c,this);return out};
 const projectileDraw0=Projectile.prototype.draw;
 Projectile.prototype.draw=function(c){const out=projectileDraw0.apply(this,arguments),m=this.__az307Morph;if(!m)return out;const a=Math.atan2(this.vy,this.vx);
  c.save();c.translate(Math.round(this.x),Math.round(this.y));c.rotate(a);c.globalAlpha=.82;
  if(m.reach){c.fillStyle=META.reach.color;c.fillRect(-3-m.reach,0,6+m.reach*2,1)}
  if(m.wide){c.fillStyle=META.wide.color;c.fillRect(-1,-2-m.wide*.3,2,1);c.fillRect(-1,2+m.wide*.3,2,1)}
  if(m.crit){c.strokeStyle=META.crit.color;c.lineWidth=1;c.strokeRect(-2,-2,4,4)}
  if(m.nose){c.strokeStyle=META.nose.color;c.beginPath();c.ellipse(0,0,4+m.nose,2+m.nose*.5,0,0,TAU);c.stroke()}
  if(m.command){c.fillStyle=META.command.color;c.fillRect(-1,-4,2,2)}
  c.restore();return out};
 const api={version:VERSION,META,KINDS,ORDER,stats,ranks,offense,applyCaps,chosen,drawMorph,xpFor:playerXpRequirement,
  audit:p=>({cards:ORDER.length,kinds:Object.fromEntries(Object.keys(KINDS).map(k=>[k,ORDER.filter(x=>META[x].kind===k).length])),xp:Array.from({length:12},(_,i)=>playerXpRequirement(i+1)),
   player:p?{ranks:ranks(p),offense:offense(p.m),stats:{dmg:p.m.dmg,atk:p.m.atk,crit:p.m.crit,critDmg:p.m.critDmg,killHeal:p.m.killHeal,dashCd:p.m.dashCd,comp:p.m.comp,dr:p.m.dr}}:null})};
 window.__AZ_GROWTH_MORPH307=Object.freeze(api);
 if(window.AZ)window.AZ.version=VERSION;
})();
