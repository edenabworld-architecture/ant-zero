'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
let fail=false;const save={data:{resin:30,hiveOps:{stock:{food:20}}},def(){return{}},load(){return true},save(){return !fail}};
class Companion{constructor(role,slot){this.role=role;this.slot=slot;this.maxHp=100;this.hp=100;this.down=false;this.downT=0;this.inv=0}hurt(n){if(this.down||this.inv>0)return false;this.hp=Math.max(0,this.hp-n);this.down=this.hp===0;this.downT=this.down?16:0;return true}state(){return {role:this.role,hp:this.hp,down:this.down,downT:this.downT}}restore(s){this.hp=s.hp;this.down=s.down;this.downT=s.downT}}
class RunScene{constructor(){this.o={};this.comps=[]}enter(){return true}finish(){return save.save()}snapshot(){return true}}
const ctx={window:{},Save:save,Companion,RunScene,G:{sc:null,time:0},FX:{},Math,JSON,Number};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../modules/companion_combat_rule_v306.js'),'utf8'),ctx);
const A=ctx.window.__AZ_COMPANION_RULE306;assert.equal(typeof A.replenish,'function');
const c=new Companion('guard',0);assert.equal(c.hurt(40),true);assert.equal(c.hp,60);assert.equal(c.state().hp,60);
const d=new Companion('guard',0);d.restore({role:'guard',hp:0,down:true,downT:10});assert.equal(d.down,true);assert.equal(d.hp,0);
const r=new RunScene();r.comps=[c];r.enter();assert.equal(c.hp,60);r.finish();assert.equal(Object.keys(A.roster()).length,1);
const prior=JSON.stringify(A.roster());c.hp=0;c.down=true;fail=true;assert.equal(r.finish(),false);assert.equal(JSON.stringify(A.roster()),prior,'failed return must not commit injury');fail=false;
const next=new RunScene();const fresh=new Companion('guard',0);next.comps=[fresh];next.enter();assert.equal(fresh.hp,60);
fail=true;const before=JSON.stringify(save.data);assert.equal(A.replenish().ok,false);assert.equal(JSON.stringify(save.data),before);
fail=false;assert.equal(A.replenish().ok,true);assert.equal(Object.keys(A.roster()).length,0);
console.log('companion attrition OK: finite HP, checkpoint, return, paid replenishment, rollback');
