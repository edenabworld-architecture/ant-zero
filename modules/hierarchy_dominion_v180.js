'use strict';
/* ANT//ZERO v18.0 — HIERARCHY DOMINION
 * A single 17-step fictional command hierarchy now drives combat registration,
 * seeded field appearances, stats, insignia, drops, codex and home bounties. */
(function(){
 const VERSION='18.0-hierarchy-dominion',FAMILIES=['leaf','jaw','weave','fire','army'];
 const ORDER=['runt','worker','soldier','centurion','captain','commander','maid','drone','princess','consort','super','champion','general','lord','king','emperor','queen'];
 const META={
  runt:{name:'무녀리',tier:0,base:'worker',hp:.55,dmg:.58,spd:1.18,r:.78,xp:.45,mark:'dot'},
  worker:{name:'일개미',tier:1},soldier:{name:'병정',tier:2},
  centurion:{name:'십인장',tier:3,base:'soldier',hp:1.28,dmg:1.12,spd:1.04,r:1.08,xp:1.35,mark:'bar'},
  captain:{name:'백인장',tier:4,base:'commander',hp:.82,dmg:.94,spd:1.08,r:.92,xp:.92,mark:'chevron'},
  commander:{name:'지휘개체',tier:5},
  maid:{name:'왕실 시녀',tier:6,base:'princess',hp:.72,dmg:.78,spd:1.12,r:.88,xp:.82,mark:'diamond'},
  drone:{name:'수개미',tier:7},princess:{name:'공주',tier:8},consort:{name:'왕',tier:9},super:{name:'초대형 엘리트',tier:10},
  champion:{name:'챔피언',tier:11,base:'super',hp:1.32,dmg:1.2,spd:1.03,r:1.12,xp:1.42,mark:'crown'},
  general:{name:'장군',tier:12},lord:{name:'로드',tier:13},king:{name:'킹',tier:14},emperor:{name:'엠페러',tier:15},queen:{name:'여왕',tier:16}
 };
 const CREATED=['runt','centurion','captain','maid','champion'],stats={registered:0,patrols:0,spawned:0,casts:0,wards:0,restores:0,draws:0};
 const cap=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
 const color=f=>ANT_COLONIES[f]?.color||'#ffd96a';
 function register(f,caste){const m=META[caste],source=`${f}_${m.base}`,b=ENEMY[source],s=SPEC[source]||SPEC[b?.spr];if(!b||!s)throw new Error(`hierarchy base missing ${source}`);const id=`${f}_${caste}`;
  const features=caste==='runt'?[]:caste==='centurion'?['armor']:caste==='captain'?['armor','crest']:caste==='maid'?['wings','crest']:['armor','royal','crown','spikes'];
  SPEC[id]={...s,L:Math.max(15,Math.round((s.L||24)*(caste==='runt'?.72:caste==='centurion'?1.08:caste==='captain'?1.03:caste==='maid'?.9:1.16))),
   head:(s.head||1)*(caste==='runt'?.82:caste==='champion'?1.16:1),abd:(s.abd||1)*(caste==='maid'?1.18:caste==='champion'?1.2:1),mand:(s.mand||1)*(caste==='centurion'?1.14:caste==='champion'?1.28:caste==='runt'?.72:1),
   f:[...new Set([...(s.f||[]),...features])]};
  ENEMY[id]={...b,hp:Math.round(b.hp*m.hp),dmg:Math.max(2,Math.round(b.dmg*m.dmg)),spd:Math.round(b.spd*m.spd),r:Math.max(4,Math.round(b.r*m.r*10)/10),xp:Math.max(1,Math.round(b.xp*m.xp)),
   res:caste==='runt'?[0,1]:caste==='centurion'?[3,5]:caste==='captain'?[4,7]:caste==='maid'?[4,7]:[8,13],spr:id,family:f,caste,
   hierarchyTier:m.tier,hierarchyRank:caste,rankChampion:caste==='champion',superElite:false,eliteGate:false,rankNoble:false,rankGeneral:false,royalSupport:caste==='maid',
   name:`${ANT_COLONIES[f].name.replace(' 군체','')} ${m.name}`,rar:`군체 계급 ${m.tier+1}/17 · ${m.name}`};
  Enemy.prototype['ai_'+id]=function(dt,p,w){hierarchyAI(this,dt,p,w)};stats.registered++;return id;
 }
 for(const f of FAMILIES)for(const caste of CREATED)register(f,caste);
 // Existing types participate in the same registry without changing their authored AI.
 for(const f of FAMILIES)for(const caste of ORDER){const e=ENEMY[`${f}_${caste}`];if(e){e.hierarchyTier=META[caste].tier;e.hierarchyRank=caste}}
 function warn(e,p,w,pattern){const col=color(e.D.family),aim=Math.atan2(p.y-e.y,p.x-e.x),dur=pattern==='maid'?.82:.72;e.state='hier180_wind';e.st=dur;e.cx=aim;e.__hX=p.x;e.__hY=p.y;e.__hPattern=pattern;
  w.tele.push(pattern==='maid'?{kind:'circle',owner:e,x:e.x,y:e.y,r:48,t:0,dur,col,hierarchy180:true}:{kind:'line',owner:e,x:e.x,y:e.y,a:aim,len:pattern==='champion'?205:165,w:pattern==='champion'?28:18,t:0,dur,col,hierarchy180:true});Sfx.play('warn')}
 function projectile(w,e,a,speed,mul,col){if(w.projs.length>=176)return;w.projs.push(new Projectile(e.x,e.y,a,speed,{team:'e',dmg:e.dmg*mul,col,life:2.4,r:2.8,big:true}))}
 function fire(e,p,w){const k=e.D.caste,col=color(e.D.family),aim=e.cx||0;stats.casts++;
  if(k==='runt'){e.state='chase';e.cd=2.2;return}
  if(k==='centurion'){for(let i=-2;i<=2;i++)projectile(w,e,aim+i*.09,146,.38,col);FX.dir(e.x,e.y,aim,8,[col,'#fff'],82,.3,.22)}
  else if(k==='captain'){for(let i=-3;i<=3;i++)projectile(w,e,aim+i*.075,161,.4,col);for(const a of w.enemies)if(a!==e&&!a.dead&&a.D?.family===e.D.family&&dist(a,e)<105){a.cd=Math.max(0,(a.cd||0)-.7);a.__hierRally=1.6}FX.ring(e.x,e.y,47,col,.38,2)}
  else if(k==='maid'){let target=null;for(const a of w.enemies)if(a!==e&&!a.dead&&a.D?.family===e.D.family&&(!target||a.hp/a.maxhp<target.hp/target.maxhp))target=a;if(target){target.hp=Math.min(target.maxhp,target.hp+Math.max(12,target.maxhp*.09));target.__hierWard=Math.max(target.__hierWard||0,2.4);stats.wards++;FX.ring(target.x,target.y,target.r+11,col,.4,2)}for(let i=0;i<8;i++)projectile(w,e,i*TAU/8,92,.25,col)}
  else {for(let i=-3;i<=3;i++)projectile(w,e,aim+i*.085,188,.44,col);e.x+=Math.cos(aim)*34;e.y+=Math.sin(aim)*34;FX.shake=Math.max(FX.shake,3);FX.ring(e.x,e.y,51,col,.4,3)}
  Sfx.play(k==='maid'?'egg':'slam');e.state='chase';e.st=0;e.cd=k==='champion'?3.1:3.9;
 }
 function hierarchyAI(e,dt,p,w){
  if(e.__hierWard>0)e.__hierWard=Math.max(0,e.__hierWard-dt);if(e.__hierRally>0)e.__hierRally=Math.max(0,e.__hierRally-dt);
  if(e.state==='hier180_wind'){e.st-=dt;e.face+=angDiff(e.face,e.cx)*Math.min(1,dt*10);if(e.st<=0)fire(e,p,w);return}
  const k=e.D.caste,d=dist(e,p);e.cd=(e.cd??(1.4+e.x%1.7))-dt;
  if(k==='runt'){if(d<75)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd);else if(d<e.r+p.r+2)e.melee(dt,p,e.r+p.r+2,e.spd*.6);return}
  if(e.cd<=0&&d<230&&w.tele.filter(t=>t.hierarchy180).length<8){warn(e,p,w,k);return}
  const range=k==='maid'?92:k==='centurion'||k==='captain'?105:48;if(d>range+18)e.steer(dt,p.x,p.y,e.spd*(e.__hierRally>0?1.18:.78));else if(d<range-12)e.steer(dt,e.x-(p.x-e.x),e.y-(p.y-e.y),e.spd*.7);if(d<e.r+p.r+3)e.melee(dt,p,e.r+p.r+3,e.spd*.75);
 }
 function rankFor(layer,seed,hard){const r=mulberry32(((seed|0)^0x18d0710^(layer*65537))|0)();if(layer<=0)return r<.25?'runt':null;if(layer===1)return r<.16?'centurion':null;if(layer===2)return r<.14?'centurion':r<.23?'captain':null;if(layer===3)return r<.1?'captain':r<.18?'maid':null;if(layer===4)return r<.09?'maid':r<.16?'champion':null;if(layer>=5){if(hard&&r>.994)return'emperor';if(r>.975)return'king';if(r>.91)return'lord';if(r<.12)return'champion'}return null}
 function spawnPatrol(s,n,forcedRank=null){const caste=forcedRank||rankFor(n.layer,n.seed,s.hard),f=s.roomFamily||AZColonyRooms.family(s.campaign,n.layer,n.seed),id=caste?`${f}_${caste}`:null;if(!id||!ENEMY[id]||s.world.enemies.length>(s.cap||52)-4)return[];
  const count=['runt','centurion'].includes(caste)?2:1,made=[];for(let i=0;i<count;i++){const edge=s.world.randomEdge(.72),e=s.spawnEnemy(id,edge.x,edge.y);if(e){e.spawnT=Math.max(e.spawnT||0,.7+i*.1);made.push(e)}}if(made.length){stats.patrols++;stats.spawned+=made.length;HUD.say(`군체 계급 출현 · ${META[caste].name}`,color(f),`${META[caste].tier+1}/17 계급 · 전용 보상과 전술`)}return made}
 const enterNode0=RunScene.prototype.enterNode;RunScene.prototype.enterNode=function(n,opts={}){const out=enterNode0.apply(this,arguments);if(!opts.resume&&!this.training&&['combat','elite'].includes(n?.type)){const made=spawnPatrol(this,n);if(made.length)this.snapshot?.('entry')}return out};
 const hurt0=Enemy.prototype.hurt;Enemy.prototype.hurt=function(d){if(this.__hierWard>0&&d>0)d*=.68;return hurt0.call(this,d,...Array.prototype.slice.call(arguments,1))};
 const draw0=Enemy.prototype.draw;Enemy.prototype.draw=function(c){draw0.apply(this,arguments);const k=this.D?.hierarchyRank,m=META[k];if(!m||this.dead||this.spawnT>0)return;const tier=m.tier,col=color(this.D.family),x=Math.round(this.x),y=Math.round(this.y-this.r-17);c.save();c.fillStyle='#120d16';c.fillRect(x-9,y-4,19,5);c.fillStyle=col;const bars=Math.min(5,1+Math.floor(tier/4));for(let i=0;i<bars;i++)c.fillRect(x-8+i*4,y-3,3,2);if(this.__hierWard>0){c.strokeStyle='#fff2a8';c.globalAlpha=.72;c.beginPath();c.ellipse(this.x,this.y,this.r+7,(this.r+7)*.68,0,0,TAU);c.stroke()}c.restore();stats.draws++};
 const restore0=RunState.restore;RunState.restore=function(s,data){const ok=restore0.call(this,s,data);if(ok)for(const e of s.world.enemies)if(e.D?.hierarchyRank){stats.restores++;if(e.state==='hier180_wind'){e.state='chase';e.st=0;e.cd=Math.max(e.cd||0,1.1)}}return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_HIERARCHY180={version:VERSION,ORDER,META,CREATED,FAMILIES,stats,rankFor,spawnPatrol,warn,fire};
})();
