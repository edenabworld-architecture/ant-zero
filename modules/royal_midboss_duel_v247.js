'use strict';
/* ANT//ZERO v24.7 — 15 MIDBOSS ROYAL DUEL COUNTERPLAY
 * True, damage-driven windup interruption; deliberate recovery windows;
 * role/family readable telegraph and synchronized projectile / dash launch.
 * Preserves 22-queen theatre and Claude native PNGs. No enemy additions.
 */
(function(){
 const native=window.__AZ_MIDBOSS;
 if(!native||!Array.isArray(native.ids)||native.ids.length!==15)throw Error('v24.7 requires the original 15 native midboss archetypes');
 const CONFIG=Object.freeze({
  princess:{label:'왕실 공주',poise:2,recover:1.7,weak:1.95,color:'#f5c5d8',pitch:370},
  winged_royal:{label:'비행 왕실',poise:2,recover:1.5,weak:1.6,color:'#dbc8ff',pitch:470},
  war_captain:{label:'전투 지휘관',poise:3,recover:1.25,weak:1.45,color:'#f7c596',pitch:250}
 });
 const WIND=new Set(['mb_wind_fan','mb_wind_call','mb_wind_ring','mb_wind_lunge','mb_wind_silk','mb_wind_charge','mb_wind_slam']);
 const DIRECT=new Set(['bite','proj','neural','wrath','ram','lance']);
 const stats={rooms:0,windups:0,releases:0,phase2:0,successfulStrikes:0,interrupts:0,counters:0,blockedDoT:0,expired:0,restores:0,render:0,tones:0,byRole:Object.create(null)};
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+v)?+v:lo));
 const role=e=>e?.type?.startsWith('mid_')?e.type.replace(/^mid_[^_]+_/,''):null;
 const cfg=e=>CONFIG[role(e)]||null;
 const active=(s,e=s?.bossRef)=>!!(s&&!s.training&&!s.done&&!s.cleared&&s.node?.type==='midboss'&&s.world&&s.player&&e&&!e.dead&&s.bossRef===e&&e.D?.rankMidboss&&native.ids.includes(e.type)&&cfg(e));
 function first(e){return{world:G.sc?.world,role:role(e),phase:Math.max(1,e.mbPhase||1),wind:'',charge:0,weak:0,lock:0,serial:0,lastRelease:0,interrupts:0,successfulStrikes:0,elapsed:0};}
 function ensure(e){const s=G.sc;if(!e.__azDuel247||e.__azDuel247.world!==s?.world)e.__azDuel247=first(e);return e.__azDuel247;}
 function color(e){return ANT_COLONIES[e.D.family]?.color||cfg(e).color;}
 function sound(e,when){if(!Sfx.ctx||Sfx.muted||!Sfx.sfxGain)return;const z=cfg(e),v=when==='release'?1.12:when==='break'?.74:1;
  Sfx.tone(z.pitch*v,when==='release'?.14:.11,'triangle',.058,when==='release'?-110:56);stats.tones++;}
 function dangerOwner(e){const s=G.sc;if(!s?.world?.tele)return 0;const before=s.world.tele.length;
  s.world.tele=s.world.tele.filter(t=>t.owner!==e);return before-s.world.tele.length;}
 function stagger(e,z){const c=cfg(e),s=G.sc;
  // Cancel the attack AND its native warning together. No delayed strike on a canceled cast.
  dangerOwner(e);e.state='mb_recover';e.st=Math.max(.62,c.recover*.54);e.mbCd=Math.max(e.mbCd||0,c.recover+1.1);e.mbChain=0;e.hitP=false;e.wind=0;e.lunge=0;e.stun=Math.max(e.stun||0,.55);
  z.charge=0;z.wind='';z.weak=c.weak;z.lock=Math.max(z.lock,3.3);z.serial++;z.interrupts++;stats.interrupts++;stats.byRole[z.role]=(stats.byRole[z.role]||0)+1;
  FX.ring(e.x,e.y,e.r+23,c.color,.42,2);if(FX.parts.length<150)FX.burst(e.x,e.y,9,[c.color,'#f7f8e8'],34,.26,1);
  HUD.say(`${c.label} · 공격 파훼`,c.color,`준비 공격 저지 · ${c.weak.toFixed(1)}초 직접 공격 피해 +16%`);
  Sfx.play('break');sound(e,'break');return true;
 }
 const hurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,angle,kb,opt){const s=G.sc,yes=active(s,this),o=opt||{},c=yes?cfg(this):null,z=yes?ensure(this):null;
  const direct=yes&&DIRECT.has(o.src)&&Number.isFinite(d)&&d>0;
  const wasWind=!!(yes&&WIND.has(this.state));
  const before=this.hp;
  if(direct&&z.weak>0&&this.spawnT<=0&&!(this.invul>0))d*=1.16;
  const out=hurt0.call(this,d,angle,kb,opt);
  const dealt=!!(yes&&this.hp<before);
  if(yes&&!direct&&dealt&&wasWind)stats.blockedDoT++;
  if(direct&&dealt&&z.weak>0){stats.counters++;}
  if(direct&&dealt&&wasWind&&!this.dead&&z.lock<=0&&this.spawnT<=0){
   if(z.wind!==this.state){z.wind=this.state;z.charge=0;z.serial++;}
   // Heavy landed hits contribute twice; raw intent or invulnerable hits do not.
   const heavy=(before-this.hp)>=Math.max(12,this.maxhp*.055);
   z.charge=Math.min(c.poise,z.charge+(heavy?2:1));z.successfulStrikes++;stats.successfulStrikes++;
   if(z.charge>=c.poise)stagger(this,z);
  }
  return out;
 };
 const update0=Enemy.prototype.update;
 Enemy.prototype.update=function(dt,w,p){const s=G.sc,yes=active(s,this),pre= yes?this.state:null,oldPh=yes?(this.mbPhase||1):0;
  const out=update0.apply(this,arguments);
  if(!yes||this.dead||!Number.isFinite(dt)||dt<=0)return out;
  const z=ensure(this),step=clamp(dt,0,.06);z.elapsed+=step;z.lock=Math.max(0,z.lock-step);z.weak=Math.max(0,z.weak-step);
  if((this.mbPhase||1)>oldPh){z.phase=this.mbPhase;z.charge=0;z.wind='';z.weak=0;z.lock=Math.max(z.lock,1.0);stats.phase2++;
   // Original AI already speaks and plays its roar at the phase boundary.
   if(FX.rings.length<100)FX.ring(this.x,this.y,this.r+31,color(this),.55,2);
  }
  if(WIND.has(this.state)&&this.state!==z.wind){z.wind=this.state;z.charge=0;z.serial++;stats.windups++;}
  if(pre&&WIND.has(pre)&&this.state!==pre){
   if(this.state==='chase'||this.state==='mb_lunge'||this.state==='mb_charge'){
    stats.releases++;z.lastRelease=z.elapsed;sound(this,'release');
    if(FX.rings.length<100)FX.ring(this.x,this.y,this.r+10,cfg(this).color,.2,1);
   }
   z.charge=0;z.wind='';
  }
  if(z.weak===0&&z.lastWeak>0)stats.expired++;
  z.lastWeak=z.weak;
  return out;
 };
 const draw0=Enemy.prototype.draw;
 Enemy.prototype.draw=function(c){const out=draw0.apply(this,arguments),s=G.sc;
  if(!active(s,this))return out;
  const z=ensure(this),info=cfg(this),wind=WIND.has(this.state),exposed=z.weak>0;
  if(!wind&&!exposed)return out;
  const x=Math.round(this.x),y=Math.round(this.y-this.r-16),width=24;
  const fill=exposed?Math.min(1,z.weak/info.weak):Math.min(1,z.charge/info.poise);
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=.94;c.fillStyle='#0d1821';c.fillRect(x-14,y-3,28,7);
  c.strokeStyle=exposed?'#c6fbff':'#e6bb8a';c.lineWidth=1;c.strokeRect(x-14.5,y-3.5,29,8);
  c.fillStyle=exposed?'#91eff4':info.color;c.fillRect(x-12,y-1,Math.max(1,Math.round(width*fill)),3);
  // A three-notch strike threshold is visible without placing a large HUD over art.
  if(wind){for(let i=1;i<info.poise;i++){c.fillStyle='#1b2530';c.fillRect(x-12+Math.floor(width*i/info.poise),y-1,1,3);}}
  else {c.fillStyle='#d5ffff';c.fillRect(x-2,y+7,4,2);}
  c.restore();stats.render++;return out;
 };
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(node,opt){const out=enter0.apply(this,arguments);if(node?.type==='midboss')stats.rooms++;return out;};
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);
  if(ok&&active(s)){
   const e=s.bossRef;e.__azDuel247=first(e);e.__azDuel247.lock=2.4;
   // There is no serialized poised attack in the old format: clear only a
   // pending midboss windup so a restored checkpoint can react safely.
   if(WIND.has(e.state)){dangerOwner(e);e.state='mb_recover';e.st=.85;e.mbCd=Math.max(2.1,e.mbCd||0);e.mbChain=0;}
   stats.restores++;
  }return ok;
 };
 window.__AZ_DUEL247={version:'24.7',native: native.ids,CONFIG,stats,active,ensure,stagger,role,WIND,DIRECT};
})();
