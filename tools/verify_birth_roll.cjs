'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const ctx={Save:{data:{resin:0},save(){return true}},window:{},crypto:{randomUUID:(()=>{let n=0;return()=>`birth-${++n}`})()},Math,Date,JSON,
 playerXpRequirement:level=>20+level*10};
class Player{constructor(){this.lvl=1;this.hp=100;this.maxhp=100;this.m={dmg:1,spd:1,maxhp:100}}recalc(){this.m={dmg:1,spd:1,maxhp:100};this.maxhp=100;this.hp=100}update(){}}
ctx.Player=Player;vm.runInNewContext(fs.readFileSync(path.join(root,'modules/individual_continuity_v1.js'),'utf8'),ctx);
const I=ctx.window.__AZ_INDIVIDUAL,a=I.ensure(),birth=a.birth;
assert(birth&&['common','uncommon','rare'].includes(birth.grade));assert(Number.isInteger(birth.level)&&birth.level>=1&&birth.level<=3);
assert([0,1,2].includes(a.variant));for(const k of ['hp','dmg','spd'])assert(birth.stats[k]>=.94&&birth.stats[k]<=1.09);
const p=new Player();I.apply(p);p.recalc(true);assert.equal(p.lvl,birth.level);assert.equal(p.xpNext,20+birth.level*10);assert.equal(p.birthGrade,birth.grade);assert.equal(p.maxhp,Math.round(100*birth.stats.hp));
const same=JSON.stringify(I.ensure().birth);const q=new Player();I.apply(q);assert.equal(JSON.stringify(I.ensure().birth),same);assert.equal(q.individualId,p.individualId);
const old=I.ensure().id;I.newIndividual();assert.notEqual(I.ensure().id,old);assert(I.ensure().birth);
ctx.Save.data.individual={version:1,id:'legacy',variant:1,status:'active',createdAt:1,state:null};assert(I.ensure().birth);assert.equal(I.ensure().id,'legacy');
console.log('birth roll OK: bounded, applied, stable, new and legacy IDs');
