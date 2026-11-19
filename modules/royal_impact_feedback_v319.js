'use strict';
/* ANT//ZERO v30.19 — royal impact language for all 73 live royal profiles.
 * One focused feedback layer: real resolved telegraphs, actual player damage,
 * actual boss damage and genuine boss death drive bounded VFX/audio/hitstop.
 * Damage, hitboxes, AI, cooldowns, rewards, RNG and saves are never changed.
 */
(()=>{
 if(window.__AZ_ROYAL_IMPACT319)return;
 const T=window.__AZ_ROYAL_TACTICS302,P=window.__AZ_ROYAL_PROFILES302,E=window.__AZ_ROYAL_ECOLOGY304;
 if(!T||!P||!E||P.all.length!==73)throw Error('v30.19 royal impact requires 73 active profiles and ecology');
 const ROLE=Object.freeze({
  assault:{sound:'bite',shake:3.8,stop:.055,parts:11,speed:125,pattern:'cut'},
  bulwark:{sound:'slam',shake:5.4,stop:.068,parts:15,speed:82,pattern:'crush'},
  toxin:{sound:'acid',shake:2.2,stop:.038,parts:12,speed:70,pattern:'splash'},
  dash:{sound:'slam',shake:4.6,stop:.06,parts:13,speed:150,pattern:'cut'},
  scout:{sound:'hit',shake:2.4,stop:.04,parts:9,speed:115,pattern:'pierce'},
  sustain:{sound:'slam',shake:3.4,stop:.048,parts:10,speed:70,pattern:'pulse'},
  spiral:{sound:'crit',shake:3.1,stop:.045,parts:12,speed:105,pattern:'spiral'},
  tide:{sound:'spit',shake:2.8,stop:.043,parts:14,speed:78,pattern:'splash'},
  burrow:{sound:'slam',shake:5.0,stop:.064,parts:16,speed:100,pattern:'crush'},
  mirror:{sound:'crit',shake:2.8,stop:.044,parts:10,speed:110,pattern:'split'},
  frenzy:{sound:'bite',shake:4.1,stop:.055,parts:14,speed:145,pattern:'cut'},
  brood:{sound:'egg',shake:3.0,stop:.045,parts:12,speed:64,pattern:'pulse'}
 });
 const MODE=Object.freeze({
  jaw:{freq:430,dark:'#6d281d'},fungus:{freq:255,dark:'#315d45'},parasite:{freq:365,dark:'#53335f'},
  brood:{freq:310,dark:'#6f4b2d'},tide:{freq:285,dark:'#285a70'},shell:{freq:175,dark:'#39435f'},
  legion:{freq:220,dark:'#662f29'},nomad:{freq:345,dark:'#5f5127'},mimic:{freq:455,dark:'#523b6b'},
  honey:{freq:390,dark:'#675323'},shadow:{freq:205,dark:'#332b52'},dynasty:{freq:335,dark:'#633d3a'}
 });
 const stats={profiles:73,roles:12,modes:12,telegraphsTagged:0,telegraphImpacts:0,playerHits:0,bossHits:0,
  heavyBossHits:0,misses:0,finishes:0,bursts:0,rings:0,directional:0,sounds:0,tones:0,hitstops:0,
  shakes:0,reducedEvents:0,overflowDeferrals:0,restores:0,scans:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
 const active=(sc,e)=>!!(sc&&e&&G.sc===sc&&!sc.training&&!sc.done&&!sc.cleared&&sc.world&&sc.bossRef===e&&T.activeBoss(sc,e));
 function profile(sc,e){return active(sc,e)?T.activeBoss(sc,e):null;}
 function styleFor(p){const doc=E.byId.get(p.id),role=ROLE[p.role]||ROLE.assault,mode=MODE[doc?.mode]||MODE.dynasty;
  return{role:p.role,mode:doc?.mode||'dynasty',pattern:role.pattern,sound:role.sound,shake:role.shake,stop:role.stop,
   parts:role.parts,speed:role.speed,freq:mode.freq+(p.order%5)*17,color:doc?.arenaColor||p.color||'#e7bf91',dark:mode.dark,seed:p.seed||p.order||1};}
 function fresh(sc,e,p){return{world:sc.world,room:sc.node?.id,id:p.id,clock:0,lastSound:-99,lastBossHit:-99,lastPlayerHit:-99,
  lastFinish:false,seen:new WeakSet(),serial:0};}
 function state(sc,e,p){let z=e.__azImpact319;if(!z||z.world!==sc.world||z.room!==sc.node?.id||z.id!==p.id)e.__azImpact319=z=fresh(sc,e,p);return z;}
 function room(sc,e,p){return !!(G.sc===sc&&sc.world&&sc.bossRef===e&&sc.player?.hp>0&&!sc.done&&e.__azImpact319?.id===p.id);}
 function budget(parts=0,rings=0){if(FX.parts.length+parts>780||FX.rings.length+rings>145){stats.overflowDeferrals++;return false}return true;}
 function tone(s,phase=1,heavy=false){if(!Sfx.ctx||Sfx.muted)return false;const f=s.freq*(1+(phase-1)*.055);
  Sfx.tone(f,heavy?.13:.09,heavy?'sawtooth':'triangle',heavy?.07:.045,heavy?-f*.32:f*.12);
  if(heavy)Sfx.tone(Math.max(55,f*.28),.16,'sine',.09,-18,.015);stats.tones++;return true;}
 function sound(z,s,phase,heavy=false){if(z.clock-z.lastSound<(heavy?.16:.09))return false;z.lastSound=z.clock;
  try{Sfx.play(s.sound);tone(s,phase,heavy);stats.sounds++;return true}catch(_){return false}}
 function ring(x,y,r,col,life=.24,w=2){if(!budget(0,1))return false;FX.ring(x,y,r,col,life,w);stats.rings++;return true;}
 function particles(x,y,a,s,count,spread=.65,heavy=false){const reduced=!!Save.data?.opt?.reducedMotion,n=reduced?Math.max(3,Math.ceil(count*.42)):count;
  if(reduced)stats.reducedEvents++;if(!budget(n,0))return false;
  if(['cut','pierce'].includes(s.pattern)){FX.dir(x,y,a,n,[s.color,'#fff2d1',s.dark],s.speed,spread,.26,heavy?2:1);stats.directional++;}
  else if(s.pattern==='split'){const k=Math.ceil(n/2);FX.dir(x,y,a-.55,k,[s.color,'#f4e4ff'],s.speed,.25,.26,1);FX.dir(x,y,a+.55,k,[s.color,s.dark],s.speed,.25,.26,1);stats.directional+=2;}
  else if(s.pattern==='spiral'){for(let i=0;i<n;i++){const q=a+i*.62,sp=s.speed*(.45+(i%4)*.12);FX.p(x,y,Math.cos(q)*sp,Math.sin(q)*sp,.3,s.color,i%3?1:2,{drag:.9});}stats.bursts++;}
  else if(s.pattern==='splash'){FX.burst(x,y,n,[s.color,s.dark,'#dffaff'],s.speed,.34,heavy?2:1,{g:heavy?75:42,drag:.91});stats.bursts++;}
  else if(s.pattern==='crush'){FX.burst(x,y,n,[s.dark,s.color,'#f2d6aa'],s.speed,.31,heavy?3:2,{g:110,drag:.88});stats.bursts++;}
  else{FX.burst(x,y,n,[s.color,s.dark,'#fff0ca'],s.speed,.28,heavy?2:1,{drag:.9});stats.bursts++;}
  return true;
 }
 function feedbackBudget(s,heavy=false){const reduced=!!Save.data?.opt?.reducedMotion;
  FX.shake=Math.max(FX.shake,reduced?Math.min(1.1,s.shake*.24):s.shake*(Save.data?.opt?.shake===0?0:1));stats.shakes++;
  const stop=reduced?Math.min(.028,s.stop*.55):s.stop*(heavy?1.08:1);FX.hitstop=Math.max(FX.hitstop,cap(stop,0,.085));stats.hitstops++;
 }
 function groundImpact(sc,e,p,t,hit){const z=state(sc,e,p),s=styleFor(p),phase=cap(T.currentPhase(p,e),1,3);
  let x=t.x??e.x,y=t.y??e.y,a=t.a??Math.atan2((sc.player?.y||y)-e.y,(sc.player?.x||x)-e.x);
  if(t.kind==='line'&&!hit){const q=cap((t.len||90)*.78,35,250);x+=Math.cos(a)*q;y+=Math.sin(a)*q;}
  const radius=t.kind==='circle'?cap((t.r||24)*.75,16,54):22+phase*3;
  ring(x,y,radius,s.color,.22,hit?2:1);particles(x,y,a,s,hit?Math.ceil(s.parts*.7):Math.ceil(s.parts*.4),hit?.5:1.2,false);
  if(!hit)stats.misses++;stats.telegraphImpacts++;return true;
 }
 function playerImpact(sc,e,p,damage,x,y){const z=state(sc,e,p),s=styleFor(p),phase=cap(T.currentPhase(p,e),1,3),heavy=damage>=Math.max(12,(sc.player?.maxhp||100)*.11);
  const px=Number.isFinite(x)?x:sc.player.x,py=Number.isFinite(y)?y:sc.player.y,a=Math.atan2(sc.player.y-e.y,sc.player.x-e.x);
  ring(sc.player.x,sc.player.y,20+phase*3,heavy?'#fff0d5':s.color,.2,heavy?3:2);
  particles(sc.player.x,sc.player.y,a,s,heavy?s.parts:Math.ceil(s.parts*.72),.48,heavy);feedbackBudget(s,heavy);sound(z,s,phase,heavy);
  stats.playerHits++;return{px,py,heavy,style:s};
 }
 function bossImpact(sc,e,p,damage,angle,critical=false){const z=state(sc,e,p),s=styleFor(p),phase=cap(T.currentPhase(p,e),1,3),now=z.clock;
  if(now-z.lastBossHit<.055)return false;z.lastBossHit=now;const heavy=critical||damage>=Math.max(18,e.maxhp*.018),a=Number.isFinite(angle)?angle:Math.atan2(e.y-sc.player.y,e.x-sc.player.x);
  ring(e.x,e.y,cap((e.r||14)+10+(heavy?8:0),18,48),heavy?'#fff5d4':s.color,.18,heavy?3:1);
  particles(e.x,e.y,a,s,heavy?Math.ceil(s.parts*.8):Math.ceil(s.parts*.42),.55,heavy);
  if(heavy){feedbackBudget({...s,shake:s.shake*.58,stop:Math.min(.045,s.stop)},true);sound(z,{...s,sound:'crit'},phase,true);stats.heavyBossHits++;}
  stats.bossHits++;return true;
 }
 function finish(sc,e,p){const s=styleFor(p),z=state(sc,e,p),phase=3;if(z.lastFinish)return false;z.lastFinish=true;
  const reduced=!!Save.data?.opt?.reducedMotion,n=reduced?14:Math.min(34,s.parts*2+8);
  ring(e.x,e.y,58,s.color,.5,3);ring(e.x,e.y,34,'#fff2cf',.28,2);particles(e.x,e.y,z.clock+s.seed*.001,s,n,Math.PI,true);
  FX.shake=Math.max(FX.shake,reduced?1.2:7.5);FX.hitstop=Math.max(FX.hitstop,reduced?.055:.105);sound(z,{...s,sound:'die'},phase,true);
  stats.finishes++;return true;
 }
 function attach(sc,e,p,t){const z=state(sc,e,p);if(!t||t.__azImpact319||t.owner!==e||typeof t.fn!=='function'||!(t.dur>0))return false;
  const original=t.fn,world=sc.world,roomId=sc.node?.id,serial=++z.serial;t.__azImpact319={id:p.id,serial};
  t.fn=function(){const before=sc.player?.hp||0,valid=room(sc,e,p)&&sc.world===world&&sc.node?.id===roomId;const out=original.apply(this,arguments);
   if(valid){const hit=(sc.player?.hp||0)<before;groundImpact(sc,e,p,t,hit);}return out;};
  z.seen.add(t);stats.telegraphsTagged++;return true;
 }
 const playerHurt0=Player.prototype.hurt;
 Player.prototype.hurt=function(d,x,y){const sc=G.sc,e=sc?.bossRef,p=e&&profile(sc,e),before=this.hp,out=playerHurt0.apply(this,arguments);
  if(p&&this===sc.player&&this.hp<before)playerImpact(sc,e,p,before-this.hp,x,y);return out;};
 const enemyHurt0=Enemy.prototype.hurt;
 Enemy.prototype.hurt=function(d,angle,kb,o){const sc=G.sc,p=profile(sc,this),before=this.hp,out=enemyHurt0.apply(this,arguments);
  if(p&&this.hp<before&&this.hp>0)bossImpact(sc,this,p,before-this.hp,angle,!!o?.crit);return out;};
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const p=e===this.bossRef?profile(this,e):null,out=kill0.apply(this,arguments);if(p)finish(this,e,p);return out;};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const before=this.clock||0,out=update0.apply(this,arguments),e=this.bossRef,p=e&&profile(this,e);
  if(!p||UI.active)return out;const z=state(this,e,p),delta=cap((this.clock||0)-before,0,.12);z.clock+=delta;
  const list=this.world?.tele||[];let scanned=0;for(let i=list.length-1;i>=0&&scanned<24;i--){const t=list[i];if(t.owner!==e||t.t>=t.dur)continue;scanned++;if(!t.__azImpact319)attach(this,e,p,t);}stats.scans+=scanned;return out;};
 const restore0=RunState.restore;
 RunState.restore=function(sc,snap){const out=restore0.apply(this,arguments);if(out&&sc.bossRef)delete sc.bossRef.__azImpact319;stats.restores++;return out;};
 window.__AZ_ROYAL_IMPACT319=Object.freeze({version:'30.19',ROLE,MODE,stats,active,profile,styleFor,state,attach,
  groundImpact,playerImpact,bossImpact,finish,inspect:()=>({...stats,roleCoverage:new Set(P.all.map(x=>x.role)).size,
   modeCoverage:new Set(P.all.map(x=>E.byId.get(x.id)?.mode)).size})});
})();
