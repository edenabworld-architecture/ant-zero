'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
const file='modules/faction_ecology_encounters_v282.js';
assert(html.includes(`<script src="${file}"></script>`),'species attack layer is not loaded');
const names=new Proxy({}, {get:(_t,id)=>({color:'#b5d481',f:String(id)})});
class Enemy{steer(){} }
class Player{attack(){} }
class RunScene{
  enterNode(n){this.node=n;}
  enter(){return true;}
  update(){}
  drawBack(){}
  spawnEnemy(){return null;}
  onKill(){}
}
const RunState={capture:()=>({}),restore:()=>true};
const game={sc:null};
const context={window:{__AZ_TARGET200:{COLONIES:names},__AZ_OPERATIONS215:{profiles:names},__AZ_FACTION_TACTICS281:{ROSTER:names}},
  G:game,Enemy,Player,RunScene,RunState,HUD:{say(){}},Sfx:{play(){}},FX:{text(){},ring(){},burst(){}},UI:{active:false},angDiff:(a,b)=>a-b,Math};
vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
const api=context.window.__AZ_ECOLOGY282;
assert(api,'species attack API missing');
const ids=Object.keys(api.ROSTER);
assert.equal(ids.length,23);
assert.equal(new Set(ids.map(id=>api.ROSTER[id].pattern)).size,23,'attack shapes are duplicated');
const examples={};
for(const id of ids){
  const sc=new RunScene();sc.target=id;sc.layer=1;sc.elapsed=10;sc.world={inside:()=>true,tele:[],enemies:[]};
  sc.player={x:320,y:180,r:8,hp:100,dashT:0,hurt(d){this.hp-=d;return true}};
  game.sc=sc;sc.enterNode({id:1,type:'combat',seed:1});
  assert(api.active(sc),id+' inactive');
  assert(api.trigger(sc),id+' did not cast');
  const marks=sc.world.tele.slice();assert(marks.length>=2,id+' has no distinct warning sequence');
  const hp=sc.player.hp;sc.player.x=marks[0].x;sc.player.y=marks[0].y;marks[0].fn();
  assert(sc.player.hp<hp,id+' warning did not damage');
  const status=api.ROSTER[id].status;
  if(['pin','slow','root'].includes(status))assert(sc.player.tangleT>0,id+' '+status+' did not affect movement');
  if(status==='venom')assert(sc.player.venomT>0,id+' venom was not applied');
  if(status==='burn')assert(sc.player.__burnT>0,id+' burn was only cosmetic');
  for(const node of api.inspect(sc).nodes)assert(api.damageNode(sc,node.id,1000),id+' node cannot be broken');
  assert.equal(sc.world.tele.length,0,id+' warnings remained after suppression');
  assert.equal(api.trigger(sc),false,id+' cast with all nodes destroyed');
  if(['thorn_savanna','fungal_ossuary','storm'].includes(id))examples[id]={pattern:api.ROSTER[id].pattern,status:api.ROSTER[id].status,warningCount:marks.length,counter:api.ROSTER[id].counter};
}
assert.equal(Object.keys(examples).length,3);
console.log('S1-01 species attack OK: 23 unique warnings, status effects, damage, habitat suppression');
