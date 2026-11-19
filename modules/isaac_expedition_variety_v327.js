/* ANT//ZERO v30.27 — room-scale expedition: one critical spine, optional branches,
 * two clue-gated dead-end vaults, stable cardinal geometry and save-compatible labels.
 * Existing/older checkpoints keep their original graph (this runs only on new genMap).
 */
'use strict';
(()=>{
 if(window.__AZ_EXPEDITION327)return;
 const base=genMap,grid=window.__AZ_GRID326;
 if(!grid?.spatial)throw Error('ANT ZERO v30.27 requires v30.26 grid');
 const DIR=[{dx:0,dy:-1},{dx:1,dy:0},{dx:0,dy:1},{dx:-1,dy:0}];
 const TYPES={
  1:[['combat','균열 측랑'],['relic','잊힌 수액 창고'],['event','낡은 페로몬실']],
  2:[['combat','경계 순찰로'],['event','포자 조사실'],['shop','밀거래 저장고'],['elite','정예 매복굴']],
  4:[['combat','산성 침투로'],['elite','왕실 척후실'],['rest','정화 샘터'],['shop','군체 보급고'],['relic','파편 저장실']],
  5:[['combat','왕실 전초회랑'],['relic','여왕의 유물고'],['elite','최후 방어선']]
 };
 const stats={generated:0,failed:0,seedsChecked:0,roomsTotal:0,sideRooms:0,secretRooms:0,layouts:0};
 const rng=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}};
 const k=(x,y)=>x+','+y,flat=m=>m.layers.flat();
 const pairs=m=>{const by=m.byId,links=[];for(const n of flat(m))for(const id of n.next){const b=by[id];if(b)links.push([n,b])}return links};
 const neighbors=(m,a)=>{const result=[];for(const [p,q] of pairs(m))if(p.id===a.id)result.push(q);else if(q.id===a.id)result.push(p);return result};
 const roleLabels={secret:'비밀 수액고',combat:'균열 통로',elite:'정예 전초',relic:'숨겨진 유물',rest:'안전한 둥지',shop:'전선 상점',event:'생태 사건'};
 function extend(map,seed,hard){
  for(const n of flat(map))n.secret=n.type==='secret'||!!n.secret;
  const R=rng((seed^0x13579bdf)>>>0);let id=1+Math.max(...flat(map).map(n=>n.id)),nAdded=0;
  for(const [stage,slots] of Object.entries(TYPES)){
   const li=+stage,row=map.layers[li],limit=slots.length-(R()<.55?1:0)+(hard&&stage==='4'?0:0);
   for(let j=0;j<limit;j++){
    const [type,azRole]=slots[j];const n={id:id++,layer:li,idx:row.length,type,azRole,seed:Math.floor(R()*1e9),y:0,next:[],visited:false,secret:false};
    row.push(n);map.byId[n.id]=n;nAdded++;
   }
  }
  // Optional vaults never lead to the queen, cannot bypass any guardian, and
  // remain hidden until the existing four-clue discovery rule succeeds.
  const vault={id:id++,layer:5,idx:map.layers[5].length,type:'secret',azRole:'심층 은닉고',seed:Math.floor(R()*1e9),y:0,next:[],visited:false,secret:true};
  map.layers[5].push(vault);map.byId[vault.id]=vault;nAdded++;
  const original=map.layers[4].find(n=>n.type==='secret');if(original)original.azRole='수호자 뒷굴';
  map.__az327={version:1,seed:seed>>>0,extra:nAdded};return map;
 }
 function layoutOnce(map,seed){
  const R=rng((seed^0x9e3779b9)>>>0),nodes=flat(map),used=new Map(),placed=[],degrees=new Map(),max=13;
  for(const n of nodes){n.next=[];delete n.gridX;delete n.gridY;}
  const occupy=(node,x,y)=>{node.gridX=x;node.gridY=y;used.set(k(x,y),node);placed.push(node);degrees.set(node.id,0)};
  const link=(a,b)=>{if(a.next.includes(b.id)||b.next.includes(a.id))return; a.next.push(b.id);degrees.set(a.id,(degrees.get(a.id)||0)+1);degrees.set(b.id,(degrees.get(b.id)||0)+1)};
  const root=map.layers[0][0];occupy(root,0,0);let prev=root,heading=-1;
  // Guarantee a seven-stage route to the final queen before adding branches.
  for(let stage=1;stage<map.layers.length;stage++){
   const target=map.layers[stage].find(n=>!n.secret);if(!target)throw Error('missing critical room at chapter '+stage);
   const available=DIR.map((d,i)=>({...d,i,x:prev.gridX+d.dx,y:prev.gridY+d.dy,score:(i!==heading?1.4:0)+R()*5})).filter(p=>!used.has(k(p.x,p.y)));
   if(!available.length)throw Error('critical spine blocked');
   available.sort((a,b)=>b.score-a.score);
   const d=available[0];occupy(target,d.x,d.y);link(prev,target);prev=target;heading=d.i;
  }
  // Non-secret rooms create genuine side branches and natural dead ends.
  for(let li=1;li<map.layers.length-1;li++){
   const spine=map.layers[li].find(n=>!n.secret);
   for(const n of map.layers[li].filter(n=>n!==spine&&!n.secret)){
    const opts=[];
    for(const p of placed){if(p.secret||p.type==='boss'||!(p.layer===li||p.layer===li-1))continue;
     const degree=degrees.get(p.id)||0;if(degree>=4)continue;
     for(const d of DIR){const x=p.gridX+d.dx,y=p.gridY+d.dy;
      if(used.has(k(x,y))||Math.abs(x)>max||Math.abs(y)>max)continue;
      const adjacent=DIR.filter(v=>used.has(k(x+v.dx,y+v.dy))).length;
      const score=R()*8+(p.layer===li?3:0)+(degree===1?1.5:0)-degree*.8-adjacent*1.1-(Math.abs(x)+Math.abs(y))*.05;
      opts.push({p,x,y,score});
     }
    }
    if(!opts.length)throw Error('could not attach side chamber '+li);
    opts.sort((a,b)=>b.score-a.score);const best=opts[0];occupy(n,best.x,best.y);link(best.p,n);
   }
  }
  // Secret chambers attach only as leaves, to normal rooms of their own
  // chapter (or the preceding guardian). Never add an accidental second exit.
  for(const n of nodes.filter(n=>n.secret)){
   const opts=[];
   for(const p of placed){if(p.secret||p.type==='boss'||!(p.layer===n.layer||p.layer===n.layer-1))continue;
    if((degrees.get(p.id)||0)>2)continue;
    for(const d of DIR){const x=p.gridX+d.dx,y=p.gridY+d.dy;
     if(used.has(k(x,y))||Math.abs(x)>max||Math.abs(y)>max)continue;
     opts.push({p,x,y,score:R()*7+(p.layer===n.layer?3:0)});
    }
   }
   if(!opts.length)throw Error('could not attach hidden chamber');
   opts.sort((a,b)=>b.score-a.score);const best=opts[0];occupy(n,best.x,best.y);link(best.p,n);
  }
  // Short optional loops are rare. Do not connect a secret, skip a guardian,
  // or turn a meaningful dead end into an unavoidable junction.
  let cycles=0;
  for(const n of nodes){if(cycles>=2)break;for(const d of DIR){if(cycles>=2)break;
   const b=used.get(k(n.gridX+d.dx,n.gridY+d.dy));
   if(!b||n.id>=b.id||n.secret||b.secret||Math.abs(n.layer-b.layer)>1||R()>.12)continue;
   if(neighbors(map,n).includes(b)||(degrees.get(n.id)||0)>=3||(degrees.get(b.id)||0)>=3)continue;
   const a=n.layer<=b.layer?n:b,c=a===n?b:n;link(a,c);cycles++;
  }}
  if(!validate(map))throw Error('map topology validation failure');
  stats.layouts++;return map;
 }
 function layout(map,seed){let last=null;
  for(let i=0;i<64;i++)try{const ready=layoutOnce(map,(seed^Math.imul(i,0x4c957f2d))>>>0);
   if(ready.__az327)ready.__az327.complete=true;return ready;}catch(error){last=error;}
  throw Error('64 generation attempts failed: '+(last?.message||'unknown'));
 }
 function validate(map){
  if(!grid.spatial(map))return false;
  const nodes=flat(map),seen=new Set([map.layers[0][0].id]),q=[map.layers[0][0]];
  if(nodes.length<24||nodes.length>32||nodes.filter(n=>n.secret).length!==2)return false;
  while(q.length){const n=q.shift();for(const b of neighbors(map,n))if(!seen.has(b.id)){seen.add(b.id);q.push(b)}}
  if(seen.size!==nodes.length)return false;
  // Reaching the queen must never require a secret and must pass through the
  // unique guardian of chapter 4; player can clear any side branch optionally.
  const route=new Set([map.layers[0][0].id]),todo=[map.layers[0][0]];
  while(todo.length){for(const b of neighbors(map,todo.shift()))if(!b.secret&&!route.has(b.id)){route.add(b.id);todo.push(b)}}
  if(route.size!==nodes.length-2||!route.has(map.layers[6][0].id)||map.layers[3].filter(n=>n.type==='midboss').length!==1)return false;
  for(const n of nodes.filter(n=>n.secret))if(neighbors(map,n).length!==1)return false;
  return nodes.filter(n=>neighbors(map,n).length===1).length>=3;
 }
 genMap=function(hard,seed){const map=base(hard,seed),s=(Number.isFinite(Number(seed))?Number(seed):map.layers[0][0].seed||0)>>>0;
  try{extend(map,s,hard);layout(map,s)}catch(err){stats.failed++;throw err}
  stats.generated++;stats.roomsTotal+=flat(map).length;stats.sideRooms+=map.__az327.extra-1;stats.secretRooms+=2;return map;
 };
 // The map panel remains the real movement graph, not a teleport menu.
 const priorDraw=UI.draw_map;
 UI.draw_map=function(g,m){const result=priorDraw.apply(this,arguments);
  if(!grid.spatial(m.map))return result;
  const nodes=flat(m.map),visited=nodes.filter(n=>n.visited).length;
  box(g,65,111,580,35,{bd:'#668b8c',f1:'#162b36',cut:5});
  T(g,`방 ${visited}/${nodes.length}  ·  은닉고 ${nodes.filter(n=>n.secret&&n.visited).length}/2  ·  왕실 관문 1곳`,80,135,{s:15,c:'#c4e3d8'});
  const selected=m.reach?.()[this.sel];
  if(selected?.azRole){
   T(g,selected.azRole,1117,627,{s:16,a:'right',c:'#e9d29e'});
  }
  return result;
 };
 window.__AZ_EXPEDITION327={version:'30.27-expedition-variety',stats,validate,layout,extend,neighbors};
 if(window.AZ)window.AZ.version='30.27-expedition-variety';
})();
