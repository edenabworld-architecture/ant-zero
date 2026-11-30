'use strict';
/* ANT//ZERO v11.0 — unified caste loot doctrine.
 * One table owns bonus drops for commanders, royal castes, rare specialists,
 * guardians and sovereign ranks. Base resin/DNA/equipment rewards stay intact.
 */
(function(){
 const TABLE={
  centurion:{name:'십인장 인장',resin:2,shards:0,equip:0},
  captain:{name:'백인장 지휘패',resin:4,shards:1,equip:.16},
  commander:{name:'전술 지휘핵',resin:5,shards:1,equip:.18},
  maid:{name:'왕실 시녀의 인장',resin:6,shards:1,equip:.2},
  royal:{name:'왕실 비행편',resin:5,shards:1,equip:.2},
  super:{name:'초대형 갑각핵',resin:7,shards:1,equip:.28},
  champion:{name:'챔피언 승전핵',resin:9,shards:2,equip:.4},
  general:{name:'장군 명령핵',resin:8,shards:2,equip:.35},
  guardian:{name:'수호자 심갑',resin:10,shards:2,equip:.42},
  midboss:{name:'전선 군주의 핵',resin:12,shards:3,equip:.55},
  lord:{name:'군체 로드 왕인',resin:12,shards:3,equip:.58},
  king:{name:'군체 킹 왕관편',resin:16,shards:4,equip:.72},
  emperor:{name:'군체 엠페러 제관',resin:22,shards:6,equip:1}
 };
 const stats={drops:0,equipment:0,trophies:0,byTier:{}};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 function tier(e){const d=e?.D;if(!d||e.type==='queen'||d.rankEcho)return null;
  if(d.rankNoble&&TABLE[d.rankNoble])return d.rankNoble;
  if(d.rankMidboss)return'midboss';if(d.rankGuardian||e.type==='guardian'||e.type==='broodmother')return'guardian';
  if(d.rankGeneral)return'general';if(d.rankChampion)return'champion';if(d.superElite||d.rareLineage)return'super';
  if(d.caste==='maid')return'maid';
  if(['princess','consort','drone'].includes(d.caste))return'royal';
  if(e.type==='captain'||d.caste==='captain')return'captain';if(e.type==='centurion'||d.caste==='centurion')return'centurion';
  if(d.caste==='commander')return'commander';return null;
 }
 const oldDef=Save.def;
 Save.def=function(){const d=oldDef.apply(this,arguments);d.rankTrophies={};d.rankDropHistory=[];return d};
 const oldLoad=Save.load;
 Save.load=function(){const r=oldLoad.apply(this,arguments),d=this.data;if(!d)return r;
  const src=d.rankTrophies&&typeof d.rankTrophies==='object'&&!Array.isArray(d.rankTrophies)?d.rankTrophies:{};d.rankTrophies={};
  for(const k of Object.keys(TABLE))d.rankTrophies[k]=clamp(Math.floor(Number(src[k])||0),0,99999);
  d.rankDropHistory=Array.isArray(d.rankDropHistory)?d.rankDropHistory.filter(x=>x&&TABLE[x.tier]&&typeof x.name==='string').slice(-12):[];return r;
 };
 function award(s,e,key){const row=TABLE[key];if(!row||!s?.world||s.training||e.__rankLoot110Awarded)return false;
  e.__rankLoot110Awarded=true;
  const room=Math.max(0,s.layer||0),resin=row.resin+Math.floor(room*.6),shards=row.shards+(s.hard&&key==='emperor'?1:0);
  if(s.world.pickups.length<450)s.world.pickups.push(new Pickup('resin',e.x,e.y,resin));
  for(let i=0;i<shards&&s.world.pickups.length<455;i++)s.world.pickups.push(new Pickup('shard',e.x+(i-1)*4,e.y,1));
  const roll=((Math.imul((s.node?.seed||1)^(s.roomKills||0)+31,2654435761)>>>0)%1000)/1000;
  if(roll<row.equip&&s.pendingEquip.length<16){s.pendingEquip.push(EQ.gen(room,.22+.08*room+(key==='emperor'?.35:0)));stats.equipment++;}
  const save=Save.data;save.rankTrophies=save.rankTrophies||{};save.rankTrophies[key]=(save.rankTrophies[key]||0)+1;
  save.rankDropHistory=Array.isArray(save.rankDropHistory)?save.rankDropHistory:[];
  save.rankDropHistory.push({tier:key,name:e.D.name||row.name,campaign:s.campaign,layer:room,time:Date.now()});save.rankDropHistory=save.rankDropHistory.slice(-12);
  stats.drops++;stats.trophies++;stats.byTier[key]=(stats.byTier[key]||0)+1;
  try{FX.ring(e.x,e.y,34+(shards*2),'#ffe29a',.46,2);FX.text(e.x,e.y-e.r-18,row.name,'#ffe6a8',true);Sfx.play('pick')}catch(_){}
  return true;
 }
 const kill0=RunScene.prototype.onKill;
 RunScene.prototype.onKill=function(e){const r=kill0.apply(this,arguments),key=tier(e);if(key)award(this,e,key);return r};
 window.__AZ_RANK_LOOT110={version:'11.0',TABLE,stats,tier,award};
})();
