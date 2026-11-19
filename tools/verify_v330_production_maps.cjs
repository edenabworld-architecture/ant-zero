#!/usr/bin/env node
'use strict';
/* Audits the real shipped v30.30 production map pipeline (core genMap +
 * v323 spatializer + v326 grid + v327 branching generator), not fixture maps.
 * Does not constitute an in-browser/Windows manual full campaign.
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('PLAY_ANT_ZERO_DIRECTIONAL.html'),start=html.indexOf('function genMap(hard,seed){'),end=html.indexOf('/* Region policy',start);
assert.ok(start>0&&end>start,'authoritative genMap not found');
const code=html.slice(start,end);
class RunScene{snapshot(){}enterNode(){}enterResume(){}update(){}drawBack(){}drawFront(){}openMap(){}hud(){}}
const UI={draw_map(){},update(){},open(){},close(){},active:false};
const ctx={window:{__AZ_TARGET200:{keys:[],COLONIES:{}},__AZ_OPERATIONS215:{profiles:{}},__AZ_EXPEDITION_BOARD306:{GROUPS:[],openBoard(){}}},
 RunScene,UI,AZ:{},Save:{data:{campaignHistory:[]},save(){return true}},Input:{hit(){return false},move(){return{x:0,y:0}}},
 HUD:{say(){}},FX:{ring(){}},Sfx:{play(){}},T(){},box(){},COL:{gold:'#fff',cream:'#fff',dim:'#aaa'},ROOMS:{},
 Image:class{set src(v){this.complete=true;this.naturalWidth=80;this.onload?.()}},
 RunState:{obj(type,v){return{type,v}}},BREAKABLE_PROP_DATA:{},makeBreakableProp(){},Pickup:class{},
 mulberry32(s){let t=s>>>0;return()=>{t=(t+0x6d2b79f5)>>>0;let v=t;v=Math.imul(v^(v>>>15),v|1);v^=v+Math.imul(v^(v>>>7),v|61);return((v^(v>>>14))>>>0)/4294967296}}};
vm.createContext(ctx);vm.runInContext(code,ctx,{filename:'core-genMap-inline'});
for(const f of ['isaac_map_and_colony_picker_v323.js','native_cave_connections_v330.js','isaac_grid_dungeon_v326.js','isaac_expedition_variety_v327.js'])vm.runInContext(read('modules/'+f),ctx,{filename:f});
const grid=ctx.window.__AZ_GRID326,exp=ctx.window.__AZ_EXPEDITION327;
assert.ok(grid&&exp);
let rooms=0,edges=0,graphs=0;
const t0=Date.now();
for(let seed=1;seed<=1000;seed++){
 const map=ctx.genMap(false,seed),nodes=map.layers.flat();
 assert.ok(grid.verify(map),'grid invalid in production seed '+seed);
 assert.ok(exp.validate(map),'production run unreachable for seed '+seed);
 assert.ok(nodes.length>=24&&nodes.length<=32);
 assert.equal(nodes.filter(n=>n.secret).length,2);
 assert.equal(nodes.filter(n=>n.type==='boss').length,1);
 assert.equal(nodes.filter(n=>n.type==='midboss').length,1);
 const edgeCount=nodes.reduce((s,n)=>s+n.next.length,0);
 assert.ok(edgeCount>=nodes.length-1);
 rooms+=nodes.length;edges+=edgeCount;graphs++;
 const again=ctx.genMap(false,seed),signature=m=>m.layers.flat().map(n=>`${n.id}:${n.gridX},${n.gridY}:${n.next.join('.')}`).join(';');
 assert.equal(signature(map),signature(again),'nonrepeatable production map '+seed);
}
console.log(`ANT//ZERO v30.30 PRODUCTION MAPS PASS: ${graphs} real game genMap seeds, ${rooms} rooms, ${edges} directional edges, one royal guardian+queen and two clue-gated vaults, deterministic repeat (${Date.now()-t0} ms).`);
