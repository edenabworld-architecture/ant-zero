'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../modules/individual_continuity_v1.js'),'utf8');
class Player{constructor(){this.hp=100;this.maxhp=100;this.lvl=1}recalc(){this.m={dmg:1,spd:1,maxhp:100,dr:0,poison:0,crit:0,dashCd:1,regenRoom:0};this.maxhp=100;return true}}
const details={assault:{specialism:'assault'},bulwark:{specialism:'bulwark'},toxin:{specialism:'toxin'},dash:{specialism:'dash'},scout:{specialism:'scout'},sustain:{specialism:'sustain'}};
const Q={names:()=>Object.keys(details),state:()=>({learned:Object.fromEntries(Object.keys(details).map(k=>[k,1]))}),detail:id=>details[id]};
const ctx={window:{__AZ_QUEEN_GENOME262:Q},Save:{data:{},save:()=>true},Player,Math,Date,JSON,crypto:{randomUUID:()=> 'a'}};
vm.runInNewContext(source,ctx);const I=ctx.window.__AZ_INDIVIDUAL;
assert.equal(typeof I.expressionEffects,'function');
const p=new Player();p.birthStats={hp:1,dmg:1,spd:1};p.birthBlueprint={version:1,lineages:[{id:'assault',expression:3},{id:'bulwark',expression:2},{id:'dash',expression:1}]};
p.recalc(true);const first={...p.m};assert(first.dmg>1&&first.dr>0&&first.spd>1);assert(first.dr<=.03);p.recalc(false);assert.equal(p.m.dmg,first.dmg);assert.equal(p.m.dr,first.dr);assert.equal(p.m.spd,first.spd);
p.lostParts=['jaw'];p.recalc(false);assert.equal(p.m.dmg,1);assert(p.m.dr>0);
p.lostParts=[];p.birthBlueprint={version:1,lineages:[]};p.recalc(false);assert.equal(p.m.dmg,1);assert.equal(p.m.dr,0);
for(const [id,field] of [['toxin','poison'],['scout','crit'],['sustain','regenRoom']]){p.birthBlueprint={version:1,lineages:[{id,expression:3}]};p.recalc(false);assert(p.m[field]>0,`${id} must affect ${field}`)}
p.birthBlueprint={version:1,lineages:[]};p.birthStats={hp:1.05,dmg:1,spd:1};p.hp=50;p.maxhp=100;p.recalc(false);const hp=p.hp;p.recalc(false);assert.equal(p.hp,hp,'recalc must preserve the HP ratio without compounding the birth modifier');
console.log('DNA expression OK: distinct roles, bounded, repeatable, lost part disables');
