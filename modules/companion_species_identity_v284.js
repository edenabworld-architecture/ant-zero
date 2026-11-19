"use strict";
/* ANT//ZERO v28.4 — D09 living species identity for the 23 currently playable
 * enemy colonies' inherited brood. 23 independent on-hit signatures, active
 * target/formation decisions, and 23 transparent native-density pixel markers.
 * Both rare and royal units inherit the SAME species identity at distinct power.
 * Original sprites/queen HP gates, F05/F06/F07, and unrelated troops stay intact.
 */
(()=>{
if(window.__AZ_SPECIES284)return;
const BASE=window.__AZ_QUEEN_GENOME262,RARE=window.__AZ_RARE_DNA283;
if(!BASE||!RARE||!window.__AZ_BROOD_LOOP)throw Error('D09 requires D08 genetic brood');
const VERSION='28.4-brood-species-identity';
const PROFILES={
  'thorn_savanna':{name:'가시 척후창',ability:'picket',stance:'flank',priority:'elite',color:'#d7bd7e',motif:'thorn',cooldown:5.4},
  'tideglass_littoral':{name:'염수 역류',ability:'surge',stance:'kite',priority:'ranged',color:'#83d9ef',motif:'wave',cooldown:6.3},
  'fungal_ossuary':{name:'포자 배양공세',ability:'spore',stance:'swarm',priority:'cluster',color:'#b2ce84',motif:'spore',cooldown:6.5},
  'ashen_hellforge':{name:'용광 점화',ability:'forge',stance:'charge',priority:'weak',color:'#ffac75',motif:'flame',cooldown:5.3},
  'abyssal_gravecurrent':{name:'심연 수압격',ability:'pressure',stance:'guard',priority:'elite',color:'#a1b8e4',motif:'shell',cooldown:6.8},
  'mana_bloom_canopy':{name:'수림 생기수혈',ability:'canopy',stance:'support',priority:'weak',color:'#d9b8ff',motif:'petal',cooldown:7.2},
  'gehenna':{name:'연옥 사슬',ability:'chain',stance:'charge',priority:'leader',color:'#f2a0a5',motif:'chain',cooldown:6.4},
  'mycel':{name:'균사 얽기',ability:'mycel',stance:'swarm',priority:'cluster',color:'#99dea8',motif:'root',cooldown:6.0},
  'tide':{name:'방파 공명',ability:'tide',stance:'guard',priority:'leader',color:'#93e4eb',motif:'ripple',cooldown:6.6},
  'geode':{name:'석영 반사갑',ability:'geode',stance:'guard',priority:'elite',color:'#e1c8f1',motif:'crystal',cooldown:6.7},
  'abyss':{name:'심해 표식',ability:'lure',stance:'ambush',priority:'weak',color:'#8caff3',motif:'eye',cooldown:5.9},
  'echo':{name:'반향 진동',ability:'echo',stance:'orbit',priority:'cluster',color:'#c2b6ef',motif:'sound',cooldown:5.6},
  'dune':{name:'사구 질주',ability:'dune',stance:'flank',priority:'ranged',color:'#edd0a0',motif:'sand',cooldown:5.5},
  'rune':{name:'봉인각 압박',ability:'rune',stance:'guard',priority:'leader',color:'#c5b7fb',motif:'rune',cooldown:6.4},
  'raider':{name:'약탈 측후',ability:'raid',stance:'ambush',priority:'weak',color:'#f0b891',motif:'banner',cooldown:5.4},
  'venom':{name:'산액 표적화',ability:'acid',stance:'kite',priority:'elite',color:'#b5ea7c',motif:'stinger',cooldown:5.8},
  'blast':{name:'희생폭음',ability:'blast',stance:'charge',priority:'cluster',color:'#ff9568',motif:'spark',cooldown:7.0},
  'rime':{name:'빙맥 포위',ability:'rime',stance:'guard',priority:'elite',color:'#c0edf6',motif:'frost',cooldown:6.3},
  'storm':{name:'연쇄 낙뢰',ability:'storm',stance:'flank',priority:'cluster',color:'#c1cfff',motif:'bolt',cooldown:6.8},
  'ruin':{name:'고대 성채',ability:'ruin',stance:'guard',priority:'leader',color:'#cfb59c',motif:'stone',cooldown:7.0},
  'bloom':{name:'발아 치유',ability:'bloom',stance:'support',priority:'weak',color:'#e2b3da',motif:'flower',cooldown:6.5},
  'tar':{name:'흑수지 덫',ability:'tar',stance:'kite',priority:'ranged',color:'#af9cbd',motif:'tar',cooldown:5.9},
  'little_fire':{name:'점화 연타',ability:'ember',stance:'swarm',priority:'weak',color:'#ffa182',motif:'ember',cooldown:4.7},
};
const NAMES=BASE.names();
if(NAMES.length!==23||NAMES.some(k=>!PROFILES[k])||Object.keys(PROFILES).length!==23)
 throw Error('D09 active species registry must match 23 known factions');
const stats={brains:0,skill:{},hits:{},draws:{},loaded:0,failed:0,restores:0,blocked:0};
const ART={};
function cap(v,lo,hi,def=lo){v=Number(v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):def;}
function identity(c,sc=G.sc){
 if(!c||c.down||!c.broodId||!sc||sc.training||sc.done||!sc.world||!Array.isArray(sc.comps)||!sc.comps.includes(c))return null;
 const id=c.broodLineage;
 if(!BASE.validLineage(id)||!PROFILES[id])return null;
 if(c.broodRareGene){const d=RARE.recipe(c.broodRareGene);if(!d||(d.tier!=='slot'&&d.id!==id))return null;}
 return PROFILES[id];
}
function tier(c){return c.broodRareTier==='royal'?1.28:c.broodRareTier==='rare'?1.13:1;}
function remember(c,s){const z=c.__az284||(c.__az284={next:1.2,target:null,scan:0});return z;}
function targetScore(c,e,p,profile){const dp=Math.hypot(e.x-p.x,e.y-p.y),dc=Math.hypot(e.x-c.x,e.y-c.y);let score=dc*.67+dp*.33;
 const hp=e.maxhp>0?cap(e.hp/e.maxhp,0,1,1):1;
 if(profile.priority==='weak')score-=58*(1-hp);
 if(profile.priority==='elite'&&(e.type==='elite'||e.D?.rankMidboss||e.D?.rankChampion||e.D?.eliteGate))score-=45;
 if(profile.priority==='leader'&&(e.type==='captain'||e.type==='centurion'||e.D?.caste==='commander'))score-=55;
 if(profile.priority==='ranged'&&(/spit|shoot|caster|needle/.test(e.type)||e.D?.ranged))score-=45;
 if(profile.priority==='cluster'){let count=0;const es=G.sc?.world?.enemies||[];for(let i=0;i<es.length&&count<4;i++){const t=es[i];if(t!==e&&!t.dead&&Math.hypot(t.x-e.x,t.y-e.y)<37)count++;}score-=count*15;}
 return score;
}
function behavior(c,w,p,order,command){const profile=identity(c);if(!profile||!w||!p)return null;
 const sc=G.sc,z=remember(c),now=cap(sc.elapsed,0,1e8);
 if(now>=z.scan||z.target?.dead||!w.enemies.includes(z.target)){
  let best=Infinity,pick=null;for(const e of w.enemies){if(e.dead||e.spawnT>0||Math.hypot(e.x-p.x,e.y-p.y)>260)continue;
   if(c.role==='ranged'&&!w.los(c.x,c.y,e.x,e.y))continue;
   const score=targetScore(c,e,p,profile);if(score<best){best=score;pick=e;}}
  z.target=pick;z.scan=now+.18+(c.slot%3)*.025;stats.brains++;
 }
 const t=z.target;if(!t)return null;
 // User-issued high-rank F05 field orders outrank the genetic instinct.
 const underCommand=!!(command&&command.position||command?.priority||['focus','flank','phalanx','redeploy'].includes(sc.command));
 if(underCommand)return null;
 const a=Math.atan2(t.y-p.y,t.x-p.x), nx=Math.cos(a),ny=Math.sin(a),sx=-ny,sy=nx;
 const side=c.slot%2?-1:1;let bx=t.x,by=t.y,offset=38,speed=1;
 if(profile.stance==='guard'){bx=p.x+nx*24+sx*side*22;by=p.y+ny*24+sy*side*22;speed=1.02;}
 if(profile.stance==='flank'){bx=t.x-nx*18+sx*side*34;by=t.y-ny*18+sy*side*34;speed=1.14;}
 if(profile.stance==='kite'){bx=t.x-nx*100+sx*side*31;by=t.y-ny*100+sy*side*31;speed=1.08;}
 if(profile.stance==='charge'){bx=t.x-nx*16+sx*side*9;by=t.y-ny*16+sy*side*9;speed=1.15;}
 if(profile.stance==='ambush'){bx=t.x+nx*34+sx*side*21;by=t.y+ny*34+sy*side*21;speed=1.12;}
 if(profile.stance==='orbit'){const spin=now*.75+side*Math.PI/2;bx=t.x+Math.cos(spin)*58;by=t.y+Math.sin(spin)*43;speed=1.10;}
 if(profile.stance==='swarm'){bx=t.x-nx*(14+c.slot*3)+sx*side*(14+c.slot*4);by=t.y-ny*(14+c.slot*3)+sy*side*(14+c.slot*4);speed=1.08;}
 if(profile.stance==='support'){bx=p.x-nx*40+sx*side*24;by=p.y-ny*40+sy*side*24;speed=.98;}
 return{target:t,position:{x:cap(bx,22,618),y:cap(by,22,338)},speed};
}
function effects(c,e,sc,profile){const id=c.broodLineage,w=sc.world,now=cap(sc.elapsed,0,1e8),power=tier(c);
 const has=(x)=>x&&!x.dead&&x.spawnT<=0;
 const nearby=(n,r)=>{let found=[];for(const o of w.enemies){if(o!==e&&has(o)&&Math.hypot(o.x-e.x,o.y-e.y)<=r){found.push(o);if(found.length>=n)break;}}return found};
 const damage=(o,d)=>{if(!has(o)||o.type==='queen'&&o.hp<=1)return false;
  // Every extra attack uses the authoritative hurt gate (including queen phases).
  sc.__az284Reentrant=true;try{return o.hurt(cap(d*power,0,18),Math.atan2(o.y-c.y,o.x-c.x),30,{src:'species284'});}finally{sc.__az284Reentrant=false;}};
 const protect=(g,sec)=>{g.__az284GuardUntil=Math.max(g.__az284GuardUntil||0,now+sec);};
 const slow=(o,v,sec)=>{if(o.type!=='queen')o.__az284SlowUntil=Math.max(o.__az284SlowUntil||0,now+sec),o.__az284SlowMul=Math.min(o.__az284SlowMul||1,v);};
 const stun=(o,sec)=>{if(o.type!=='queen'&&!o.D?.eliteGate)o.stun=Math.max(o.stun||0,sec);};
 const heal=(u,h)=>{if(!u.down)u.hp=Math.min(u.maxHp,u.hp+h*power);};
 const guards=()=>sc.comps.filter(x=>x&&!x.down&&Math.hypot(c.x-x.x,c.y-x.y)<95);
 switch(id){
  case 'thorn_savanna':slow(e,.73,1.0);stun(e,.11);break;
  case 'tideglass_littoral':{const a=Math.atan2(e.y-c.y,e.x-c.x);if(e.type!=='queen'){e.kx=(e.kx||0)+Math.cos(a)*75;e.ky=(e.ky||0)+Math.sin(a)*55;}break;}
  case 'fungal_ossuary':e.pois=Math.max(e.pois||0,1.4*power);for(const o of nearby(1,28))o.pois=Math.max(o.pois||0,.6*power);break;
  case 'ashen_hellforge':e.__az284BurnUntil=now+2;e.__az284BurnTick=now+.65;break;
  case 'abyssal_gravecurrent':stun(e,.22);slow(e,.83,1.25);break;
  case 'mana_bloom_canopy':for(const u of guards())heal(u,6);break;
  case 'gehenna':stun(e,.18);for(const o of nearby(1,34))stun(o,.15);break;
  case 'mycel':slow(e,.48,1.65);e.pois=Math.max(e.pois||0,.75);break;
  case 'tide':for(const u of guards())protect(u,2.0);break;
  case 'geode':protect(c,3.0);for(const u of guards().slice(0,1))protect(u,1.2);break;
  case 'abyss':e.__az284MarkUntil=now+2.8;break;
  case 'echo':for(const o of nearby(2,42)){damage(o,4.2);stun(o,.1)}break;
  case 'dune':c.__az284DashUntil=now+2.0;damage(e,3.2);break;
  case 'rune':e.__az284MarkUntil=now+3.0;slow(e,.82,.9);break;
  case 'raider':{const others=nearby(1,67);if(others.length)others[0].__az284MarkUntil=now+3.3;break;}
  case 'venom':e.pois=Math.max(e.pois||0,2.5);slow(e,.88,1.1);break;
  case 'blast':for(const o of nearby(3,35))damage(o,5.5);break;
  case 'rime':slow(e,.51,1.65);stun(e,.09);break;
  case 'storm':for(const o of nearby(2,75))damage(o,6);break;
  case 'ruin':for(const u of guards())protect(u,2.6);break;
  case 'bloom':for(const u of guards())heal(u,4);if(sc.player.hp<sc.player.maxhp)sc.player.heal(3,false);break;
  case 'tar':slow(e,.40,1.8);break;
  case 'little_fire':damage(e,5);e.pois=Math.max(e.pois||0,.5);break;
 }
 try{FX.ring(e.x,e.y,17+(id==='blast'?13:0),profile.color,.25,1);FX.text(e.x,e.y-18,profile.name,profile.color)}catch(_){ }
 stats.skill[id]=(stats.skill[id]||0)+1;
}
const hurt0=Enemy.prototype.hurt;
Enemy.prototype.hurt=function(d,a,kb,o){const sc=G.sc;
 const c=(!sc?.__az284Reentrant&&o?.src==='comp'&&Number.isInteger(o.compSlot))?sc?.comps?.[o.compSlot]:null;
 const profile=identity(c,sc),before=this.hp;
 const mark=profile&&this.__az284MarkUntil>cap(sc.elapsed,0,1e8)&&this.type!=='queen';
 const value=mark?d*1.075:d;
 const out=hurt0.call(this,value,a,kb,o);
 if(profile&&Number.isFinite(before)&&this.hp<before){const z=remember(c),now=cap(sc.elapsed,0,1e8);
  stats.hits[c.broodLineage]=(stats.hits[c.broodLineage]||0)+1;
  if(now>=z.next&&!this.dead&&!sc.cleared){z.next=now+profile.cooldown/(tier(c)>1?1.1:1);
   effects(c,this,sc,profile);}}
 return out;
};
const enemyUpdate0=Enemy.prototype.update;
Enemy.prototype.update=function(dt,w,p){const sc=G.sc,now=cap(sc?.elapsed,0,1e8),orig=this.spd;
 if(this.__az284BurnUntil>now&&this.__az284BurnTick<=now&&!this.dead&&this.type!=='queen'){
  this.__az284BurnTick=now+.67;this.hurt(2.2,0,0,{src:'species284'});
 }
 if(Number.isFinite(orig)&&this.__az284SlowUntil>now)this.spd=orig*cap(this.__az284SlowMul,.35,1,1);
 try{return enemyUpdate0.apply(this,arguments);}finally{this.spd=orig;if(this.__az284SlowUntil<=now)this.__az284SlowMul=1;}
};
const compHurt0=Companion.prototype.hurt;
Companion.prototype.hurt=function(d){if(this.__az284GuardUntil>cap(G.sc?.elapsed,0,1e8)&&identity(this))d*=.83;return compHurt0.call(this,d);};
const compState0=Companion.prototype.state;
Companion.prototype.state=function(){const s=compState0.apply(this,arguments);const z=this.__az284;if(z){s.az284Next=cap(z.next,0,1e8);s.az284Guard=cap(this.__az284GuardUntil,0,1e8);}
 if(Number.isInteger(this.broodId)&&this.broodLineage&&BASE.validLineage(this.broodLineage))s.az284BroodId=this.broodId;return s;};
const compRestore0=Companion.prototype.restore;
Companion.prototype.restore=function(s){const out=compRestore0.apply(this,arguments);if(s){
 const z=remember(this);z.next=cap(s.az284Next,0,1e8,1.2);this.__az284GuardUntil=cap(s.az284Guard,0,1e8);
 // A v28.3 live checkpoint stored troop roles but not their genetic identity.
 // Rebind ONLY an already-selected, fully-grown authoritative brood member.
 // Never let a forged run checkpoint invent a lineage or bypass queen research.
 const brood=window.__AZ_BROOD_LOOP,active=brood?.selected||[];
 let u=active.find(v=>v.id===s.az284BroodId);
 if(!u&&!s.az284BroodId)u=active[this.slot];
 if(u?.ready&&u.lineage&&BASE.validLineage(u.lineage)&&(window.__AZ_FUSION285?.roleFor?.(u.fusion)||brood.ROLE[u.family])===this.role){
  // BroodCycle.restore already rehydrates an identified broodId and applies
  // its quality, lineage and rare-tier multipliers. Never apply them twice.
  if(this.broodId!==u.id){
   this.broodId=u.id;this.broodFamily=u.family;this.broodRank=u.rank;this.broodQuality=u.quality;
   const old=this.maxHp||1,ratio=cap(this.hp/old,0,1,1);
   const factor=1+.09*u.rank+.06*u.quality;
   this.maxHp=Math.max(1,Math.round(old*factor));this.hp=Math.min(this.maxHp,Math.max(1,Math.round(this.maxHp*ratio)));
   BASE.mutateCompanion(this,u);if(u.rareGene)RARE.mutateCompanion(this,u);if(u.fusion)window.__AZ_FUSION285?.mutateCompanion?.(this,u);
  }
  stats.restores++;
 }
 }return out;};
function art(id){let a=ART[id];if(a)return a;
 const image=new Image();image.decoding='async';image.onload=()=>stats.loaded++;image.onerror=()=>stats.failed++;
 image.src=`assets/species_v284/${id}.png`;return ART[id]=image;
}
function drawNative(ctx,c,lg=0){const profile=identity(c);if(!profile||!ctx)return false;
 const img=art(c.broodLineage);if(!img.complete||!img.naturalWidth)return false;
 ctx.save();try{ctx.translate(Math.round(c.x+Math.cos(c.face)*lg),Math.round(c.y+Math.sin(c.face)*lg));
  ctx.rotate(c.face);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;ctx.drawImage(img,-20,-20);
  stats.draws[c.broodLineage]=(stats.draws[c.broodLineage]||0)+1;
 }finally{ctx.restore();}return true;
}
const draw0=Companion.prototype.draw;
Companion.prototype.draw=function(ctx){const result=draw0.apply(this,arguments),profile=identity(this);if(!profile||!ctx)return result;
 try{ctx.save();const royal=this.broodRareTier==='royal',rare=this.broodRareTier==='rare';
  ctx.fillStyle=royal?'#ffe2a0':rare?'#bbecff':profile.color;
  ctx.fillRect(Math.round(this.x)-3,Math.round(this.y)-(royal?19:17),royal?7:rare?5:3,2);
  if(royal)ctx.fillRect(Math.round(this.x)-1,Math.round(this.y)-22,3,2);
 }finally{ctx.restore();}
 return result;
};
// The native Companion.update explicitly calls this bridge for real AI target,
// spacing and formation. The F05 commander orders win when both apply.
const api={version:VERSION,PROFILES,stats,identity,tier,behavior,drawNative,inspect(c){const p=identity(c);return p?{lineage:c.broodLineage,name:p.name,ability:p.ability,stance:p.stance,priority:p.priority,tier:tier(c),cd:c.__az284?.next||0}:null}};
window.__AZ_SPECIES284=api;
const oldBoot=boot;boot=async function(){const out=await oldBoot.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out;};
if(window.AZ)window.AZ.version=VERSION;
})();
