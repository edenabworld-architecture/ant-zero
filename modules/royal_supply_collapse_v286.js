'use strict';
/* ANT//ZERO v28.6 — F08 ROYAL SUPPLY COLLAPSE
 * Midbosses own one strategically legible royal support function. Defeating
 * the real midboss permanently sabotages that function for the current run.
 * Boss combat effects operate on native entities/projectiles; no cosmetic-only
 * progress, fake victory or new enemy/queen registrations.
 */
(()=>{
 if(window.__AZ_ROYAL_SUPPLY286)return;
 const SECTORS=Object.freeze({
  regalia:{name:'왕실 갑각 제련소',short:'갑각 파괴',desc:'모후 체력 -12% · 직접 타격 피해 +11%',col:'#efd49b'},
  command:{name:'왕실 지휘 중계소',short:'지휘망 차단',desc:'호위 병력 체력 -28% · 공격력 -20% · 속도 -12%',col:'#f2b58d'},
  brood:{name:'왕실 산란 보급로',short:'산란로 봉쇄',desc:'일반 모후 소환 수 -45% · 전체 증원 체력 -25%',col:'#e8aed0'},
  arsenal:{name:'왕실 원거리 병기고',short:'병기고 파괴',desc:'적 원거리 탄환 피해 -28% · 탄속 -12%',col:'#a0d9ed'},
  ward:{name:'모후 보호막 발생원',short:'보호막 정지',desc:'모후 체력 -9% · 페이즈 보호시간 -0.45초',col:'#c4e5ad'}
 });
 const clamp=(v,a,b)=>Number.isFinite(Number(v))?Math.min(b,Math.max(a,Number(v))):a;
 const stats={gates:0,neutralized:0,queensAffected:0,reinforcements:0,summonsCut:0,bulletsWeakened:0,damageAmplified:0,wardBreaks:0,restores:0,drawn:0};
 const sectorFor=e=>{
  const caste=e?.D?.caste||'';
  if(caste==='princess')return'brood';
  if(caste==='winged_royal')return'arsenal';
  if(caste==='war_captain')return'command';
  if(caste==='midboss'||e?.D?.targetColony)return'regalia';
  return'ward';
 };
 const pack=r=>r&&SECTORS[r.sector]?{
  version:1,sector:r.sector,bossType:String(r.bossType||'').slice(0,80),
  bossName:String(r.bossName||'').slice(0,80),family:String(r.family||'').slice(0,60),
  nodeId:Number.isInteger(r.nodeId)?r.nodeId:null,cleared:!!r.cleared
 }:null;
 const unpack=r=>{
  if(!r||r.version!==1||!SECTORS[r.sector]||typeof r.bossType!=='string'||r.bossType.length>80||
   (r.nodeId!==null&&!Number.isInteger(r.nodeId)))return null;
  return pack(r);
 };
 const isRun=s=>!!(s instanceof RunScene&&!s.training&&!s.done&&s.world&&s.player&&s.node);
 const good=s=>isRun(s)&&s.node.type==='boss'&&s.royalSupplyF08?.cleared&&SECTORS[s.royalSupplyF08.sector];
 const active=(s,e)=>!!(good(s)&&e&&!e.dead&&s.bossRef===e&&
  (e.type==='queen'||e.D?.caste==='queen'));
 const buff=s=>good(s)?SECTORS[s.royalSupplyF08.sector]:null;
 const announce=(title,detail,col)=>{if(typeof HUD!=='undefined'&&HUD.say)HUD.say(title,col,detail);};
 // Embed the single authoritative record in the existing run checkpoint.
 // A save taken before defeating the gate cannot fabricate a successful collapse.
 // The main snapshot object writes royalSupplyF08 using pack() at creation.
 const resume0=RunScene.prototype.enterResume;
 RunScene.prototype.enterResume=function(r){this.royalSupplyF08=unpack(r?.royalSupplyF08);if(this.royalSupplyF08)stats.restores++;return resume0.apply(this,arguments)};
 // The earlier room-family normalizer mistakenly converted foreign-family
 // midbosses into ordinary workers. Preserve all 15 authored bosses in their
 // dedicated gate chamber; do not relax ordinary room faction integrity.
 const normal0=AZColonyRooms.normalize;
 AZColonyRooms.normalize=function(sc,type){
  if(sc?.node?.type==='midboss'&&ENEMY[type]?.rankMidboss)return type;
  return normal0.apply(this,arguments);
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const ret=enter0.apply(this,arguments);
  if(!isRun(this))return ret;
  if(n?.type==='midboss'&&this.bossRef&&!this.cleared){
   const e=this.bossRef,sector=sectorFor(e);
   // A fresh gate supersedes the unfinished record; a restored gate keeps it.
   if(!opts?.resume||!this.royalSupplyF08||this.royalSupplyF08.nodeId!==n.id){
    this.royalSupplyF08={version:1,sector,bossType:e.type,bossName:e.D?.name||e.type,
     family:e.D?.family||'',nodeId:n.id,cleared:false};
    if(!opts?.resume)this.snapshot('entry');
   }
   stats.gates++;announce('왕실 기능 수호자 · '+SECTORS[sector].name,
    `이 지휘 개체를 쓰러뜨리면 ${SECTORS[sector].short} · 최종 여왕전 약화`,SECTORS[sector].col);
  }else if(n?.type==='boss'){
   const s=this.royalSupplyF08;
   if(s?.cleared){const x=SECTORS[s.sector];announce('왕실 지원 체계 붕괴',`${s.bossName} 격파 · ${x.desc}`,x.col);}
   else announce('왕실 지원 체계 유지','#3 군체 심장부 · 수호자를 제압하지 못한 상태', '#e3ac9f');
  }
  return ret;
 };
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const ret=kill0.apply(this,arguments),r=this.royalSupplyF08;
  if(isRun(this)&&this.node?.type==='midboss'&&this.bossRef===e&&e?.D&&r&&!r.cleared&&
   r.bossType===e.type&&r.nodeId===this.node.id){
   r.cleared=true;stats.neutralized++;
   const x=SECTORS[r.sector];FX.ring(e.x,e.y,Math.max(35,e.r*4),x.col,.75,3);
   FX.shake=Math.max(FX.shake,6);FX.flash=Math.max(FX.flash,.25);FX.flashCol=x.col;
   announce('왕실 기능 붕괴 · '+x.short,x.desc,x.col);
   Sfx.play('evolve');
   // Kill happens before room-cleared bookkeeping; save again immediately so
   // quitting after the boss death cannot accidentally revert the sabotage.
   this.snapshot('live');
  }
  return ret;
 };
 // Apply once, only to the ACTUAL boss created by native target/queen spawner.
 // The field is included in RunState's primitive-property checkpoint codec.
 const spawn0=RunScene.prototype.spawnEnemy;
 RunScene.prototype.spawnEnemy=function(type,x,y){const e=spawn0.apply(this,arguments),r=this.royalSupplyF08;
  if(!good(this)||!e||e.__azF08Applied)return e;
  const key=r.sector,isQueen=e.type==='queen'||e.D?.caste==='queen';
  if(isQueen){
   if(key==='regalia'||key==='ward'){
    const factor=key==='regalia'?.88:.91;
    e.maxhp=Math.max(1,Math.round(e.maxhp*factor));e.hp=Math.min(e.maxhp,Math.round(e.hp*factor));
   }
   e.__azF08Phase=Math.floor(e.azPhase||e.phase||1);
   stats.queensAffected++;
  }else if(this.bossRef&&!this.bossRef.dead){
   if(key==='command'||key==='brood'){
    const mult=key==='command'?.72:.75;
    e.maxhp=Math.max(1,Math.round(e.maxhp*mult));e.hp=Math.min(e.maxhp,Math.round(e.hp*mult));
    e.dmg*=key==='command'?.80:.88;
    if(key==='command')e.spd*=.88;
    stats.reinforcements++;
   }
  }
  e.__azF08Applied=1;return e;
 };
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,ang,kb,o){const s=G.sc;
  if(active(s,this)&&Number.isFinite(d)&&d>0&&o?.src!=='poison'){
   const sector=s.royalSupplyF08.sector;
   if(sector==='regalia'){d*=1.11;stats.damageAmplified++;}
  }
  return hurt0.call(this,d,ang,kb,o);
 };
 // Native Queen's brood wave count is decreased; independent 22 target queens
 // retain their own scripted summons, but the spawned minions lose durability.
 const summon0=Queen.prototype.summon;
 Queen.prototype.summon=function(type,count){const s=G.sc;
  if(active(s,this)&&s.royalSupplyF08.sector==='brood'&&Number.isFinite(count)&&count>1){
   const reduced=Math.max(1,Math.ceil(count*.55));stats.summonsCut+=count-reduced;
   return summon0.call(this,type,reduced);
  }
  return summon0.apply(this,arguments);
 };
 const updEnemy0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){const out=updEnemy0.apply(this,arguments),s=G.sc;
  if(active(s,this)&&s.royalSupplyF08.sector==='ward'){
   const phase=Math.floor(this.azPhase||this.phase||1);
   if(!Number.isFinite(this.__azF08Phase))this.__azF08Phase=phase;
   else if(phase>this.__azF08Phase){
    this.__azF08Phase=phase;this.invul=Math.max(0,(this.invul||0)-.45);stats.wardBreaks++;
    FX.ring(this.x,this.y,this.r+23,SECTORS.ward.col,.52,2);
    announce('왕실 보호막 미복구',`페이즈 ${phase} · 무적시간 0.45초 감소`,SECTORS.ward.col);
   }
  }
  return out;
 };
 // Damage weakening is marked on each projectile once, so pause/resume cannot
 // reduce a restored bullet for a second time. The same hostile projectile is
 // used by every base and target-family queen.
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,ret=update0.apply(this,arguments);
  if(good(this)&&this.clock>before&&this.royalSupplyF08.sector==='arsenal'){
   for(const pr of this.world.projs){if(pr.team!=='e'||pr.__azF08Shot||pr.dead)continue;
    pr.__azF08Shot=true;pr.dmg*=.72;pr.vx*=.88;pr.vy*=.88;stats.bulletsWeakened++;
   }
  }
  return ret;
 };
 // Small tactical readout belongs in the scene, not a full-screen interrupt.
 const draw0=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){const out=draw0?.apply(this,arguments),r=this.royalSupplyF08;
  if(!isRun(this)||!r||!SECTORS[r.sector]||UI.active||!['midboss','boss'].includes(this.node.type))return out;
  const v=SECTORS[r.sector],won=!!r.cleared,x=418,y=36;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.88;
  c.fillStyle='#0e1721';c.fillRect(x,y,205,28);c.strokeStyle=won?v.col:'#a78d78';c.lineWidth=1;c.strokeRect(x+.5,y+.5,204,27);
  c.fillStyle=won?v.col:'#e4c5a1';c.font='10px sans-serif';c.textBaseline='middle';c.textAlign='left';
  c.fillText(won?'제압 완료 · 왕실 약화':'왕실 기능 수호 중',x+9,y+9);
  c.fillStyle='#f5eee3';c.font='11px sans-serif';c.fillText(v.name,x+9,y+21);
  c.restore();stats.drawn++;return out;
 };
 window.__AZ_ROYAL_SUPPLY286={version:'28.6',SECTORS,stats,pack,unpack,sectorFor,active,good,buff};
})();
