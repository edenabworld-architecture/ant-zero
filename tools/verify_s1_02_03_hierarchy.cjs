'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
const loot='modules/rank_loot_v110.js',hier='modules/hierarchy_dominion_v180.js';
assert(html.indexOf(loot)>0&&html.indexOf(hier)>html.indexOf(loot));
const families=['leaf','jaw','weave','fire','army'],ENEMY={},SPEC={},ANT_COLONIES={};
for(const f of families){ANT_COLONIES[f]={name:f+' 군체',color:'#bdac78'};for(const caste of ['worker','soldier','commander','princess','super']){
  const id=f+'_'+caste;ENEMY[id]={hp:20,spd:40,r:6,dmg:5,xp:4,spr:id,name:id,res:[1,2],caste,family:f};SPEC[id]={L:24,head:1,abd:1,mand:1,f:[]};}}
class Enemy{hurt(){} draw(){} }
class RunScene{enterNode(n){this.node=n;return true}onKill(){this.roomKills++;return true}spawnEnemy(id,x,y){const e={type:id,D:ENEMY[id],x,y,spawnT:0};this.world.enemies.push(e);return e}}
const Save={data:{rankTrophies:{},rankDropHistory:[]},def:()=>({}),load:()=>true};
const ctx={window:{AZ:{}},ENEMY,SPEC,ANT_COLONIES,Enemy,RunScene,Save,RunState:{restore:()=>true},
  boot:async()=>true,HUD:{say(){}},Sfx:{play(){}},FX:{ring(){},text(){},dir(){},shake:0},
  Pickup:class{constructor(kind,x,y,count){Object.assign(this,{kind,x,y,count})}},EQ:{gen:()=>({id:'equip'})},
  AZColonyRooms:{family:()=>families[0]},Projectile:class{},TAU:Math.PI*2,
  dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),angDiff:(a,b)=>a-b,
  mulberry32:a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
for(const file of [loot,hier])vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});
const H=ctx.window.__AZ_HIERARCHY180,L=ctx.window.__AZ_RANK_LOOT110;
assert.equal(H.ORDER.length,17);assert.equal(H.stats.registered,25);
for(const f of families)for(const caste of H.CREATED){const id=f+'_'+caste;assert(ENEMY[id]&&SPEC[id]&&Enemy.prototype['ai_'+id],id+' missing');
  assert.equal(ENEMY[id].hierarchyTier,H.META[caste].tier);assert(ENEMY[id].hp>0&&ENEMY[id].dmg>0&&ENEMY[id].xp>0);}
for(let layer=0;layer<=6;layer++)for(let seed=0;seed<300;seed++){
  const a=H.rankFor(layer,seed,false);assert.equal(a,H.rankFor(layer,seed,false),'seed instability');
  if(a)assert(H.META[a],`unknown rank ${a}`);
  if(layer===0)assert(a===null||a==='runt');
  if(layer===1)assert(a===null||a==='centurion');
}
let hardEmperors=0;for(let seed=0;seed<2000;seed++){
  assert.notEqual(H.rankFor(5,seed,false),'emperor');
  if(H.rankFor(5,seed,true)==='emperor')hardEmperors++;
}assert(hardEmperors>0&&hardEmperors<40,'hard-mode emperor probability drift');
const world={enemies:[],pickups:[],randomEdge:()=>({x:100,y:100}),tele:[],projs:[]};
const sc=new RunScene();Object.assign(sc,{world,roomFamily:'leaf',layer:2,cap:52,hard:false,training:false,
  roomKills:0,campaign:'test',node:{seed:42},pendingEquip:[]});
const low=H.spawnPatrol(sc,{layer:2,seed:42},'centurion');assert.equal(low.length,2);
const high=H.spawnPatrol(sc,{layer:5,seed:43},'champion');assert.equal(high.length,1);
assert(ENEMY.leaf_champion.hp>ENEMY.leaf_super.hp&&ENEMY.leaf_champion.dmg>ENEMY.leaf_super.dmg);
assert(SPEC.leaf_champion.L>SPEC.leaf_super.L);
const e=high[0],before=world.pickups.length;sc.onKill(e);
assert(world.pickups.length>before&&Save.data.rankTrophies.champion===1&&Save.data.rankDropHistory.length===1);
sc.onKill(e);assert.equal(Save.data.rankTrophies.champion,1,'same defeated enemy granted duplicate rank loot');
Save.data.rankTrophies.champion=3;Save.data.rankDropHistory=[{tier:'champion',name:'검증',time:1},{tier:'bogus',name:'오염'}];Save.load();
assert.equal(Save.data.rankTrophies.champion,3);assert.equal(Save.data.rankDropHistory.length,1,'rank reward history was not sanitized on load');
world.enemies.length=sc.cap-3;assert.equal(H.spawnPatrol(sc,{layer:5,seed:44},'champion').length,0,'spawn ignored cap');
console.log('S1-02/03 hierarchy OK: 17 ranks, 25 registrations, seeded patrols, stats, drops, duplicate guard');
