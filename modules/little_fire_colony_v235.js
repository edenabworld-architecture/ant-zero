'use strict';
/* ANT//ZERO v23.5 — a complete seven-room little-fire target, using authored EX1 blast art. */
(function(){
 const VERSION='23.5-little-fire-colony',ID='little_fire',F='littlefire',COLOR='#f28450';
 const T=window.__AZ_TARGET200,EX=window.AZ_EX_DATA?.colonies?.blast,M=window.__AZ_MICRO232;
 if(!T||!EX||!M)throw Error('little-fire colony requires the EX1 blast lineage and micro swarm');
 const stats={registered:0,flankWaves:0,gateWaves:0,bounties:0,restores:0};
 const source={worker:'blast_micro',soldier:'blast_warrior',commander:'blast_warrior',centurion:'blast_warrior',captain:'blast_warrior',elite:'blast_rare',midboss:'blast_rare',queen:'blast_lord'};
 const ranks={worker:'작은불개미 점화 척후',soldier:'화염산 병정',commander:'점화 십장',centurion:'전열 백인장',captain:'화약 지휘관',elite:'폭열 근위대',midboss:'연쇄 폭발 수문장',queen:'작은불개미 모후'};
 T.COLONIES[ID]={f:F,name:'작은불개미 점화 군체',sub:'열화 지층 · 연쇄 점화 굴',color:COLOR,dark:'#52231e',light:'#ffd59a',acc:'#ffb465',base:'fire',reward:'점화 갑각',desc:'작은 척후의 포위·연쇄 자폭과 화약 병정의 지원 사격을 돌파합니다.',ranks};
 T.keys.push(ID);
 T.boardOptions.push({id:ID,name:'표적 군체 · 작은불개미 점화 군체',desc:'열화 지층 / 포위·연쇄 점화·지휘 개체 차단',color:COLOR,reward:'7층 · 점화 갑각'});
 ANT_COLONIES[F]={genus:'Solenopsis',name:'작은불개미 점화 군체',sub:'열화 지층 · 연쇄 점화 굴',color:COLOR,desc:T.COLONIES[ID].desc,note:'폭발개미 EX1 미술을 기반으로 한 게임 내 분파',biome:'war'};
 const ops=window.__AZ_OPERATIONS215,theatre=window.__AZ_BOSS216,arena=window.__AZ_ARENA217,queenArt=window.__AZ_QUEEN220;
 if(!ops||!theatre||!arena||!queenArt)throw Error('little-fire colony requires campaign and boss systems');
 ops.profiles[ID]=Object.freeze({id:ID,style:'rush',threat:'포위·연쇄 점화·지휘 개체',counter:'점화 신호를 끊고 경고 원 바깥으로 대시',
  chapters:Object.freeze(['그을린 입구','작은 척후의 포위','화염산 병정 진지','연쇄 폭발 수문장','깊은 점화굴','모후의 신호선','마지막 도화선']),name:T.COLONIES[ID].name,color:COLOR});
 T.boardOptions.find(o=>o.id===ID).desc+=` / 위협: ${ops.profiles[ID].threat} / 대응: ${ops.profiles[ID].counter}`;
 theatre.scripts[ID]=['작은 척후의 포위 신호','화약 전열의 연쇄 점화','모후의 마지막 점화 명령'];
 arena.rooms[ID]=Object.freeze({id:ID,rule:'fissure',name:'점화 지층',description:'경고된 도화선이 차례로 번진다',color:COLOR});
 queenArt.looks[ID]={mark:'blast',form:'rush',title:'연쇄 점화'};
 const scales={worker:[.95,1,.82],soldier:[.8,.92,.96],commander:[1.22,1.1,1.08],centurion:[1.05,1.02,1],captain:[1.36,1.18,1.12],elite:[.62,.82,.85],midboss:[1.18,1.02,1.04],queen:[2.7,1.13,1.18]};
 for(const [rank,src] of Object.entries(source)){
  const b=ENEMY[src],sp=SPEC[b?.spr||src],id=F+'_'+rank;if(!b||!sp)throw Error('missing EX1 little-fire source '+src);
  const [hp,dmg,size]=scales[rank];
  SPEC[id]={...sp,L:Math.max(13,Math.round((sp.L||20)*size)),head:(sp.head||1)*(rank==='worker'?.82:1),abd:(sp.abd||1)*(rank==='worker'?.82:1.07)};
  ENEMY[id]={...b,name:ranks[rank],hp:Math.max(12,Math.round(b.hp*hp)),dmg:+(b.dmg*dmg).toFixed(2),r:Math.max(3.5,+(b.r*size).toFixed(1)),
   xp:Math.max(5,Math.round(b.xp*(rank==='queen'?3:rank==='midboss'?2:1))),res:rank==='worker'?[0,1]:rank==='queen'?[18,25]:rank==='midboss'?[12,17]:rank==='elite'?[7,11]:[2,6],
   spr:src==='blast_micro'?'blast_grunt':src,family:F,targetColony:ID,caste:rank,exFamily:'blast',exBoss:rank==='midboss'||rank==='queen',
   eliteGate:['elite','midboss','queen'].includes(rank),rankMidboss:rank==='midboss',rar:`작은불개미 점화 군체 · ${ranks[rank]}`};
  Enemy.prototype['ai_'+id]=Enemy.prototype['ai_'+src];stats.registered++;
 }
 const unit0=AZColonyRooms.unit;
 AZColonyRooms.unit=function(sc,r){if(sc?.target===ID){const d=Math.max(0,Math.min(.999999,Number(r)||0)),layer=sc.layer||0;
   return F+'_'+(layer>=3&&d>.94?'commander':d>(layer>=3?.6:.82)?'soldier':'worker')}
  return unit0.apply(this,arguments)};
 const normalize0=AZColonyRooms.normalize;
 AZColonyRooms.normalize=function(sc,type){if(sc?.target===ID&&type==='blast_micro')return type;return normalize0.apply(this,arguments)};
 const active=s=>s instanceof RunScene&&s.target===ID&&!s.training&&!s.done&&s.world&&s.node;
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,o){const out=enter0.apply(this,arguments);if(active(this)){
  this.__azLittle235={gate:false,flank:10,phase:0,reward:false};
  if(n?.type==='boss')HUD.say('작은불개미 모후',COLOR,'지휘 개체를 끊고 포위망 바깥으로 대시하세요');
 }return out};
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);if(!active(this)||this.cleared||UI.active||FX.hitstop>0)return out;
  const v=this.__azLittle235;if(!v)return out;
  if(nType(this)==='midboss'&&!v.gate){const gate=this.world.enemies.find(e=>e.type===F+'_midboss'&&!e.dead);if(gate&&gate.hp<gate.maxhp*.55){v.gate=true;stats.gateWaves++;M.pack(this,4,gate.x,gate.y,1)}}
  if(nType(this)==='boss'&&this.bossRef&&!this.bossRef.dead){const phase=Math.max(1,Math.min(3,this.bossRef.azPhase||this.bossRef.phase||1));
   if(phase>v.phase){v.phase=phase;v.flank=phase===1?9:phase===2?7:5}
   else{v.flank-=Math.min(.05,Math.max(0,dt*(this.timeScale||1)));if(v.flank<=0){v.flank=phase===3?10:13;stats.flankWaves++;M.pack(this,phase+2,this.player.x,this.player.y,phase)}}}
  return out};
 const nType=s=>s.node?.type;
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(){const v=this.__azLittle235;if(active(this)&&nType(this)==='boss'&&this.bossRef?.dead&&!v?.reward){
  if(v)v.reward=true;this.resinRun=(this.resinRun||0)+65;this.shardsRun=(this.shardsRun||0)+4;stats.bounties++;
  HUD.say('점화 군체 토벌',COLOR,'수액 +65 · 갑각 조각 +4');Sfx.play('coin')}
  return clear0.apply(this,arguments)};
 const capture0=RunState.capture;
 RunState.capture=function(s){const q=capture0.apply(this,arguments);if(active(s)&&s.__azLittle235)q.globals.azLittle235={version:1,gate:!!s.__azLittle235.gate,flank:Math.max(1,Math.min(40,s.__azLittle235.flank)),phase:s.__azLittle235.phase,reward:!!s.__azLittle235.reward};return q};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(ok&&active(s)){const v=q?.globals?.azLittle235;s.__azLittle235={gate:!!v?.gate,flank:Math.max(2,Math.min(40,Number(v?.flank)||9)),phase:Math.max(0,Math.min(3,Number(v?.phase)||0)),reward:!!v?.reward};stats.restores++}return ok};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_LITTLE235={version:VERSION,id:ID,family:F,source,ranks,stats,active};
})();
