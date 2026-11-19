'use strict';
/* ANT//ZERO v21.0 — EXPEDITION EX1 INTEGRATION
 * Bridges Claude's twelve EX1 colonies into the current target-board, seven-room
 * expedition, rank, reward and live-checkpoint systems without replacing v20.2. */
(function(){
 const VERSION='21.0-expedition-ex1-integration',EX=window.AZExpedition,T=window.__AZ_TARGET200,D=window.AZ_EX_DATA;
 if(!EX||!T||!D)throw new Error('EX1 integration dependencies missing');
 const ids=D.order.slice(),ranks=['worker','soldier','commander','elite','midboss','queen'];
 const stats={colonies:0,aliases:0,bounties:0,captures:0,restores:0,zonesRestored:0};
 const mul={worker:1,soldier:.92,commander:1.55,elite:.72,midboss:1.58,queen:3.35};
 const source={worker:'grunt',soldier:'warrior',commander:'warrior',elite:'lord',midboss:'lord',queen:'lord'};
 const rankTitle={worker:'척후',soldier:'병정',commander:'전술장',elite:'정예 군주',midboss:'관문 수호군주',queen:'모후'};
 const reward={};
 function tone(hex,k){const n=parseInt(hex.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(x*k)));return '#'+((1<<24)|(f(n>>16)<<16)|(f((n>>8)&255)<<8)|f(n&255)).toString(16).slice(1)}
 function addAlias(f,rank){const C=D.colonies[f],src=C.castes[source[rank]].id,b=ENEMY[src],sp=SPEC[src],id=`${f}_${rank}`;if(!b||!sp)throw new Error('EX1 source missing '+src);
  const hp=Math.max(10,Math.round(b.hp*mul[rank])),dmg=+(b.dmg*(rank==='commander'?1.13:rank==='midboss'?1.18:rank==='queen'?1.28:1)).toFixed(2);
  SPEC[id]={...sp};ENEMY[id]={...b,name:rank==='queen'?C.castes.lord.name:`${C.short} ${rankTitle[rank]}`,family:f,caste:rank,targetColony:f,
   hp,dmg,xp:Math.max(1,Math.round(b.xp*(rank==='commander'?1.4:rank==='elite'?1.65:rank==='midboss'?2.3:rank==='queen'?3.4:1))),
   res:rank==='worker'?[0,2]:rank==='soldier'?[2,4]:rank==='commander'?[4,7]:rank==='elite'?[7,11]:rank==='midboss'?[12,18]:[18,25],
   eliteGate:['elite','midboss','queen'].includes(rank),rankMidboss:rank==='midboss',superElite:rank==='elite',exBoss:['midboss','queen'].includes(rank),
   rar:`${C.name} · ${rankTitle[rank]}`,spr:src};const sourceAI=Enemy.prototype['ai_'+src];Enemy.prototype['ai_'+id]=function(dt,p,w){
    const tele=w.tele.length,projs=w.projs.length,gcd=this.__x?.gcd,state=this.state,prime=this.D.exBoss&&!this.__exBossPrimed,out=sourceAI.call(this,dt,p,w);
    if(prime&&this.__x){this.__exBossPrimed=true;this.__x.gcd=Math.min(this.__x.gcd,.05);for(const k in this.__x.cd)this.__x.cd[k]=Math.min(this.__x.cd[k],.05)}
    const cast=w.tele.length>tele||w.projs.length>projs||(Number.isFinite(gcd)&&this.__x?.gcd>gcd+.1)||this.state!==state&&this.state==='colony_wind';
    if(this.D.exBoss&&cast){T.stats.signatureAttacks++;stats.signatureAttacks=(stats.signatureAttacks||0)+1}return out};stats.aliases++;return id}
 for(const f of ids){const C=D.colonies[f],base=C.castes;
  T.COLONIES[f]={f,name:C.name,sub:C.sub,color:C.color,dark:tone(C.color,.38),light:tone(C.color,1.35),acc:tone(C.color,.82),base:'jaw',reward:C.drops,desc:C.tag,
   ranks:{worker:base.grunt.name,soldier:base.warrior.name,commander:C.short+' 전술장',elite:C.short+' 정예 군주',midboss:C.short+' 관문 수호군주',queen:base.lord.name}};
  if(!T.keys.includes(f))T.keys.push(f);T.boardOptions.push({id:f,name:'표적 군체 · '+C.name,desc:`${C.sub} / ${C.tag}`,color:C.color,reward:`7층 · ${C.drops}`});
  ANT_COLONIES[f]={genus:'가상 원정종',name:C.name,sub:C.sub,color:C.color,desc:C.tag,note:C.real+' · 전투 능력은 가상 설정',biome:C.biome};
  for(const rank of ranks)addAlias(f,rank);
  for(const [rank,baseRank,k] of [['centurion','soldier',1.22],['captain','commander',1.16]]){const id=`${f}_${rank}`,b=ENEMY[`${f}_${baseRank}`];ENEMY[id]={...b,name:b.name+' · '+(rank==='captain'?'백인장':'십인장'),hp:Math.round(b.hp*k),dmg:+(b.dmg*k).toFixed(2),xp:Math.round(b.xp*k),caste:rank,hierarchyRank:rank,eliteGate:false};SPEC[id]={...SPEC[`${f}_${baseRank}`]};Enemy.prototype['ai_'+id]=Enemy.prototype['ai_'+`${f}_${baseRank}`];stats.aliases++}
  reward[f]={resin:30+C.tier*10,shards:Math.max(2,C.tier),name:C.short+' 군체 토벌'};stats.colonies++;
 }
 // Claude EX1 rare individuals are separate registered monsters, not palette
 // duplicates. Only later combat chambers may draw one from their own target
 // colony; the choice uses the room generator's existing random argument.
 const nativeUnit=AZColonyRooms.unit;
 AZColonyRooms.unit=function(sc,r){
  if(sc&&ids.includes(sc.target)&&sc.node?.type==='combat'&&sc.layer>=2&&
     Number.isFinite(r)&&r<.052+Math.min(sc.layer,6)*.005&&
     sc.world?.enemies?.length<Math.max(8,(sc.cap||30)-8)){
   const rare=D.colonies[sc.target]?.castes?.rare?.id;
   if(rare&&ENEMY[rare])return rare;
  }
  return nativeUnit.apply(this,arguments);
 };
 const clear0=RunScene.prototype.clearRoom;RunScene.prototype.clearRoom=function(){const b=reward[this.target];if(b&&this.node?.type==='boss'&&!this.cleared&&!this.azTargetBounty&&this.bossRef?.dead){this.azTargetBounty=true;this.resinRun=(this.resinRun||0)+b.resin;this.shardsRun=(this.shardsRun||0)+b.shards;stats.bounties++;HUD.say('특수 표적 토벌 · '+b.name,T.COLONIES[this.target].color,`수액 +${b.resin} · 갑각 조각 +${b.shards}`);Sfx.play('coin')}return clear0.apply(this,arguments)};
 const capture0=RunState.capture;RunState.capture=function(s){const q=capture0.apply(this,arguments);if(ids.includes(s.target)){const w=s.world;q.globals.expeditionEX1={version:1,ambient:Math.max(0,Math.min(60,Number(w.__exAmb?.t)||0)),dark:w.__exDark?{t:Number(w.__exDark.t)||0,dur:Number(w.__exDark.dur)||0}:null,zones:(w.__exz||[]).slice(0,38).map(z=>({kind:String(z.kind),x:+z.x,y:+z.y,r:+z.r,life:+z.life,t:+z.t,tk:+z.tk,dmg:+z.dmg,fam:String(z.fam||'')}))};stats.captures++}return q};
 const restore0=RunState.restore;RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok||!ids.includes(s.target))return ok;const x=q?.globals?.expeditionEX1,w=s.world;if(x?.version===1){w.__exAmb={t:Math.max(.5,Math.min(60,Number(x.ambient)||2))};w.__exDark=x.dark&&Number.isFinite(x.dark.t)&&Number.isFinite(x.dark.dur)?{t:Math.max(0,x.dark.t),dur:Math.max(.1,Math.min(12,x.dark.dur))}:null;w.__exz=Array.isArray(x.zones)?x.zones.slice(0,38).filter(z=>z&&D.colonies[z.fam]&&Number.isFinite(z.x)&&Number.isFinite(z.y)&&Number.isFinite(z.r)&&Number.isFinite(z.life)).map(z=>({kind:String(z.kind).slice(0,16),x:Math.max(0,Math.min(640,z.x)),y:Math.max(0,Math.min(360,z.y)),r:Math.max(4,Math.min(90,z.r)),life:Math.max(.1,Math.min(16,z.life)),t:Math.max(0,Math.min(z.life,Number(z.t)||0)),tk:Math.max(0,Math.min(9,Number(z.tk)||0)),dmg:Math.max(1,Math.min(80,Number(z.dmg)||6)),fam:z.fam})):[];stats.zonesRestored+=w.__exz.length}stats.restores++;return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_EX1_210={version:VERSION,ids,ranks,reward,stats,verify:()=>({colonies:ids.length,aliases:ids.flatMap(f=>ranks.map(r=>`${f}_${r}`)).filter(id=>ENEMY[id]&&typeof Enemy.prototype['ai_'+id]==='function').length,board:T.boardOptions.filter(x=>ids.includes(x.id)).length})};
})();
