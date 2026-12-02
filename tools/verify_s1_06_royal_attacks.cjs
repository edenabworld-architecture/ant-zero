#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
function load(name,context){vm.runInNewContext(fs.readFileSync(path.join(root,'modules',name),'utf8'),context,{filename:name});}
function base(){
 function Enemy(){}function Queen(){}function RunScene(){}function HubScene(){};
 RunScene.prototype.enter=function(){};RunScene.prototype.enterNode=function(){};
 RunScene.prototype.update=function(dt){this.clock=(this.clock||0)+dt};
 RunScene.prototype.drawBack=function(){};RunScene.prototype.drawFront=function(){};
 RunScene.prototype.hud=function(){};RunScene.prototype.objective=function(){return''};
 RunScene.prototype.spawnEnemy=function(){return null};RunScene.prototype.onKill=function(){};
 RunScene.prototype.snapshot=function(){return{}};
 Enemy.prototype.draw=function(){};Enemy.prototype.update=function(){};
 Queen.prototype.hurt=function(){};
 HubScene.prototype.interact=function(){};
 const c={Enemy,Queen,RunScene,HubScene,RunState:{capture:()=>({}),restore:()=>true},
  G:{sc:null},UI:{active:false},HUD:{say(){}},Sfx:{play(){}},FX:{ring(){},dir(){},shake:0},
  Projectile:function(){},TAU:Math.PI*2,W:640,H:360,FONT:'Arial',
  cap:(n,a,b)=>Math.max(a,Math.min(b,n)),dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),
  angDiff:(a,b)=>b-a,colonySpawn:()=>0,boot:async()=>{},Save:{data:{},def:()=>({}),load(){},save:()=>true}};
 c.window=c;return c;
}
function legacy(){
 const c=base(),e={x:300,y:180,r:15,dmg:20,D:{family:'army',name:'guardian'},type:'mid_army_princess',
  state:'chase',mbRoyalPhase:1,mbRoyalCd:0,hp:100,maxhp:100,spawnT:0,dead:false};
 let nativeCalls=0;c.Enemy.prototype.ai_mid_army_princess=function(){nativeCalls++};
 c.FRONT_GUARDIANS={origin:{id:'guardian_origin',source:'army_queen',color:'#fff'}};
 c.ANT_COLONIES={army:{color:'#fff'}};c.ENEMY={};c.SPEC={};c.__AZ_MIDBOSS={ids:['mid_army_princess']};
 const sc=new c.RunScene();sc.node={type:'midboss'};sc.world={tele:[],projs:[],enemies:[]};sc.bossRef=e;
 sc.player={x:310,y:180,r:8,hp:100,dashT:0,hurt:()=>true};c.G.sc=sc;
 load('royal_arsenal_v150.js',c);
 c.__AZ_ROYAL150.forceMidboss(e,sc.player,sc.world,0);
 assert.ok(sc.world.tele.length>0,'legacy midboss must telegraph');
 assert.ok(sc.world.tele.every(t=>t.owner===e&&t.dur>=.65),'legacy warning must be owned and dodgeable');
 const old=sc.world.tele.slice(),projectiles=sc.world.projs.length;
 e.mbRoyalPhase=2;old.forEach(t=>t.fn());
 assert.equal(sc.world.projs.length,projectiles,'old midboss phase warnings must not fire');
 const casts=c.__AZ_ROYAL150.stats.midbossCasts;
 sc.world.tele=[];c.__AZ_ROYAL_TACTICS302={activeBoss:()=>({id:'m:test'})};
 c.Enemy.prototype.ai_mid_army_princess.call(e,.1,sc.player,sc.world);
 assert.equal(nativeCalls,1,'native midboss AI must stay active');
 assert.equal(c.__AZ_ROYAL150.stats.midbossCasts,casts,'selected royal must not gain duplicate legacy cast');
 const q={type:'queen',x:300,y:180,phase:1,hp:100,dead:false,breakT:0,invul:0,state:'chase'};
 sc.node={type:'boss'};sc.bossRef=q;sc.queenRoyal150=c.__AZ_ROYAL150.queenState();sc.queenRoyal150.cd=0;
 const queenCasts=c.__AZ_ROYAL150.stats.queenCasts;sc.update(.1);
 assert.equal(c.__AZ_ROYAL150.stats.queenCasts,queenCasts,'selected queen must not gain duplicate legacy cast');
 return{legacyWarningsOwned:true,selectedRoyalDuplicateCasts:0};
}
function independent(){
 const c=base(),refs=Array.from({length:35},(_,i)=>({id:'q'+i,name:'Queen '+i,source:'source',family:'army',status:'planned'}));
 c.__AZ_ROSTER288={reference:refs,state:()=>({}),byId:new Map()};c.__AZ_RARE_DNA283={state:()=>({})};c.__AZ_TARGET200={keys:['target']};
 c.RunScene.prototype.spawnEnemy=function(){const e={type:'queen',D:{caste:'queen'},x:300,y:180,r:15,hp:100,maxhp:100,dmg:20,phase:1,invul:0,spawnT:0,breakT:0,dead:false};this.bossRef=e;return e};
 load('royal_independent_bosses_v300.js',c);
 const sc=new c.RunScene();sc.node={type:'boss'};sc.campaign='origin';sc.target='target';sc.azRoyalF10='q2';
 sc.world={tele:[],projs:[],enemies:[],inside:()=>true,los:()=>true};
 let hurtCalls=0;sc.player={x:310,y:180,r:8,hp:100,dashT:0,hurt:()=>{hurtCalls++;return false}};
 c.G.sc=sc;const e=sc.spawnEnemy('queen',300,180);assert.equal(e.azRoyalSlotId,'q2');
 e.__f10.cd=0;sc.update(.1);assert.ok(sc.world.tele.length>0,'independent toxin must warn');
 const old=sc.world.tele.slice();e.phase=2;old.forEach(t=>t.fn());
 assert.equal(hurtCalls,0,'old phase warning must not strike');
 e.phase=1;e.__f10.cd=0;sc.world.tele=[];sc.update(.1);sc.world.tele.forEach(t=>t.fn());
 assert.ok(hurtCalls>0,'current phase warning must resolve');
 assert.equal(sc.player.venomT||0,0,'failed hurt must not apply venom');
 assert.equal(c.__AZ_F10_300.stats.hits,0,'failed hurt must not count as hit');
 return{independentPhaseCancellation:true,failedHurtNoStatus:true};
}
function tactical(){
 const c=base(),skills=['crosscut','encircle','venom_bloom','burrow_dash','royal_brood','bulwark_pulse',
  'arrow_fan','pheromone_net','fault_lines','predator_mark','spore_rain','double_pincer','blood_drain',
  'battle_cry','crescent','shadow_hunt','mine_walk','tide_front','royal_spiral'];
 const p={id:'q',name:'test',kind:'independent',order:1,windup:.9,strength:1,color:'#d9bc93',family:'army',
  behavior:'hunter',moveAngle:0,tempo:5,phaseSkills:['crosscut','encircle','venom_bloom']};
 c.__AZ_ROYAL_PROFILES302={byId:new Map([['q',p]]),SKILLS:skills,LABELS:Object.fromEntries(skills.map(k=>[k,k])),inspect:()=>({})};
 c.__AZ_F10_300={eligible:()=>true,byId:new Map([['q',p]])};c.__AZ_ROSTER288={byId:new Map(),validateRun:()=>false};
 c.ENEMY={army_soldier:{}};load('royal_tactics_runtime_v302.js',c);
 const sc=new c.RunScene();sc.azRoyalF10='q';sc.node={type:'boss',id:1};sc.clock=0;
 sc.world={tele:[],projs:[],enemies:[],inside:()=>true,los:()=>true};
 sc.player={x:320,y:180,vx:0,vy:0,r:8,hp:100,dashT:0,hurt:()=>true};
 sc.spawnEnemy=()=>({});c.G.sc=sc;
 const e={azRoyalSlotId:'q',x:300,y:180,r:15,dmg:20,phase:1,hp:100,maxhp:100,
  invul:0,spawnT:0,breakT:0,stun:0,dead:false};sc.bossRef=e;
 const z=c.__AZ_ROYAL_TACTICS302.attach(sc,e,p);
 for(const skill of skills){sc.world.tele=[];z.phase=1;
  assert.equal(c.__AZ_ROYAL_TACTICS302.cast(sc,e,p,z,skill),true,skill+' must cast');
  assert.ok(sc.world.tele.length>0,skill+' must warn before damage');
  assert.ok(sc.world.tele.every(t=>t.owner===e&&t.dur>=.78&&typeof t.fn==='function'),skill+' warning contract');
  const before=c.__AZ_ROYAL_TACTICS302.stats.hits,projectiles=sc.world.projs.length;
  e.phase=2;sc.world.tele.forEach(t=>t.fn());
  assert.equal(c.__AZ_ROYAL_TACTICS302.stats.hits,before,skill+' old phase hit');
  assert.equal(sc.world.projs.length,projectiles,skill+' old phase projectile');e.phase=1;
 }
 return{skills:skills.length,allWarned:true,oldPhaseCallbacksCanceled:true};
}
function targetQueens(){
 const c=base();c.pal=()=>({});c.mulberry32=()=>()=>.5;
 c.Enemy.prototype.hurt=function(){};c.Enemy.prototype.steer=function(){};c.Enemy.prototype.melee=function(){};
 c.RunScene.prototype.enterResume=function(){};c.RunScene.prototype.clearRoom=function(){};
 c.AZColonyRooms={unit(){},opening(){},tactical(){},gate(){},midboss(){},normalize(){},announce(){}};
 c.ANT_COLONIES={};c.ENEMY={};c.SPEC={};
 for(const family of ['jaw','weave','leaf','fire']){
  c.ANT_COLONIES[family]={color:'#aabbcc'};
  for(const rank of ['worker','soldier','commander','queen']){
   c.ENEMY[family+'_'+rank]={hp:100,dmg:10,r:8};
   c.SPEC[family+'_'+rank]={L:24,head:1,abd:1,mand:1,f:[]};
  }
 }
 load('expedition_targets_v201.js',c);
 load('target_colony_doctrines_v203.js',c);
 const ids=c.__AZ_TARGET200.keys,counts={};
 for(const id of ids){const spec=c.__AZ_TARGET200.COLONIES[id],sc=new c.RunScene();
  sc.target=id;sc.node={type:'boss'};sc.world={tele:[],projs:[],enemies:[],los:()=>true,inside:()=>true,constrain(){}};
  let hurt=0;sc.player={x:310,y:180,r:8,hp:100,dashT:0,hurt:()=>{hurt++;return true}};
  c.G.sc=sc;const e={D:c.ENEMY[spec.f+'_queen'],x:300,y:180,r:15,dmg:20,hp:60,maxhp:100,
   azPhase:2,phase:2,cd:0,cd2:100,dead:false,spawnT:0,state:'chase',stun:0,
   steer(){},melee(){}};sc.bossRef=e;
  c.Enemy.prototype['ai_'+spec.f+'_queen'].call(e,.016,sc.player,sc.world);
  assert.ok(sc.world.tele.length>=1,id+' phase-2 signature missing');
  assert.ok(sc.world.tele.every(t=>t.owner===e&&t.dur>=.9),id+' signature ownership/windup');
  const marks=sc.world.tele.slice(),projs=sc.world.projs.length;e.azPhase=e.phase=3;
  marks.forEach(t=>t.fn());assert.equal(hurt,0,id+' old-phase signature hit');
  assert.equal(sc.world.projs.length,projs,id+' old-phase signature projectile');
  counts[id]=marks.length;
 }
 return{queens:ids.length,phase2Warnings:counts,oldPhaseCallbacksCanceled:true};
}
function profileCoverage(){
 const c=base(),roles=['assault','bulwark','toxin','dash','scout','sustain','spiral','tide','burrow','mirror','frenzy','brood'];
 c.__AZ_ROSTER288={live:Array.from({length:38},(_,i)=>({id:'old'+i,name:'Old '+i,col:'#cbb998',family:'army',role:roles[i%12],kind:i<23?'queen':'midboss',slot:'old'+i}))};
 c.__AZ_F10_300={bosses:Array.from({length:35},(_,i)=>({id:'new'+i,name:'New '+i,color:'#cbb998',family:'army',role:roles[i%12],source:'test'}))};
 load('royal_tactic_profiles_v302.js',c);const p=c.__AZ_ROYAL_PROFILES302;
 assert.equal(p.all.length,73);assert.equal(p.byId.size,73);
 assert.equal(new Set(p.all.map(x=>x.signature)).size,73);
 assert.ok(p.all.every(x=>x.phaseSkills.length===3&&x.phaseSkills.every(k=>p.SKILLS.includes(k))));
 return{profiles:p.all.length,skills:p.SKILLS.length,uniqueRepertoires:73};
}
const result={legacy:legacy(),independent:independent(),tactical:tactical(),targets:targetQueens(),profiles:profileCoverage()};
console.log('S1-6 royal attack regression OK',JSON.stringify(result));
