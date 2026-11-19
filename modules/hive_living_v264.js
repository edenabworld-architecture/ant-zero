/* ANT//ZERO v26.4 — Living Nest / Colony Labor & Brood Care
 * Functional workers in the native vertical NEST v260. No replacement art.
 * Uses the authoritative v4.2 work roster and v6 brood ledger; routes never
 * mint free materials. Optional nursing costs the same food as manual feeding.
 * Every persisted nursing action goes through AZBroodCycle.feed atomic save.
 */
(()=>{
'use strict';
if(window.__AZ_HIVE_LIVING264)return;
const VERSION='26.4',MAX_ACTORS=18,CARE_DELAY=27,STOCK_ICONS={resin:'#db9f53',fiber:'#83d99a',food:'#d8ba77',egg:'#f6e8cf',larva:'#eec6c9'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
const ROOMS=window.__AZ_HUB_NEST260?.rooms||[];
const roomMap=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const TIER_Y=window.__AZ_HUB_NEST260?.layout?.TIER_Y||[84,142,200,258,316];
const shaft=(tier)=>[317,322,318,322,320][tier]||320;
const home='home';
const fresh=()=>({schema:1,autoCare:false,careSuccess:0});
function normalize(raw){const s=fresh();if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
 s.autoCare=raw.autoCare===true;s.careSuccess=Math.floor(clamp(raw.careSuccess,0,1000000));
 }return s}
function state(){if(!Save.data)return fresh();if(!Save.data.hiveLiving264)Save.data.hiveLiving264=fresh();return Save.data.hiveLiving264}
function open(id){return id==='entrance'||id==='board'||id==='home'||!!window.__AZ_QUEEN_NEST261?.roomOpen?.(id)}
function point(id){if(id==='entrance')return{x:320,y:53};const r=roomMap[id]||roomMap[home];return{x:r.cx,y:r.cy+4}}
function route(src,dest){
 const a=point(src),b=point(dest),steps=[a];
 if(src!==dest){
  const tA=src==='entrance'?-1:roomMap[src].t,tB=dest==='entrance'?-1:roomMap[dest].t;
  if(tA>=0)steps.push({x:shaft(tA),y:TIER_Y[tA]+4});
  if(tA<0)steps.push({x:320,y:53});
  if(tA!==tB){const dir=tA<tB?1:-1;for(let t=tA+dir;t!==tB+dir;t+=dir){
   if(t>=0){steps.push({x:shaft(t),y:TIER_Y[t]+4})}
   else steps.push({x:320,y:53});
  }}
  if(tB>=0)steps.push({x:shaft(tB),y:TIER_Y[tB]+4});
  steps.push(b);
 }
 return steps.filter((p,i,a)=>i===0||Math.hypot(p.x-a[i-1].x,p.y-a[i-1].y)>1.5);
}
function workCrew(){const c=window.__AZ_HIVE_LOGISTICS_V42?.state?.()?.crew||{gather:2,weave:2,nurture:2};
 const types=['gather','weave','nurture'];const all=[];
 for(const type of types)for(let i=0;i<Math.floor(clamp(c[type],0,30));i++)all.push({type,id:`${type}:${i}`});
 // The default six native workers stay one-to-one with real crew assignments.
 if(all.length>MAX_ACTORS-2){const counts={gather:0,weave:0,nurture:0},fair=[];for(let idx=0;fair.length<MAX_ACTORS-2;idx++){
  const type=types[idx%3],next=counts[type];if(next<c[type]){fair.push({type,id:`${type}:${next}`});counts[type]++}
 }return fair;}
 return all;
}
function tasks(type){if(type==='gather')return['entrance',open('merchant')?'merchant':'home'];
 if(type==='weave')return['board',open('forge')?'forge':'home'];
 if(type==='nurture')return['home',open('nursery')?'nursery':'board'];
 if(type==='guard')return['entrance','home'];return['board','home'];}
function cargo(type){const st=Save.data?.hiveOps?.stock||{},brood=Save.data?.brood||{};
 if(type==='gather')return st.food>0?'food':st.resin>0?'resin':null;
 if(type==='weave')return st.fiber>0?'fiber':null;
 if(type==='nurture')return (brood.stock?.length||0)>0?'egg':brood.units?.some(u=>!u.ready)?'larva':null;
 return null;
}
function actor(role,i){const [from,to]=tasks(role.type),p=point(from);
 return{...role,from,to,x:p.x,y:p.y,px:p.x,py:p.y,travel:[],leg:0,phase:'pickup',pause:(i%4)*.36,
 speed:17+(i%3)*2,angle:0,frame:i*.74,lag:i%3-1,carrying:null,delivered:0,trail:[]};}
function rebuild(hub){const n=hub?._nest;if(!n)return;
 const current=hub.__azLiving264||{},saved=new Map((current.actors||[]).map(a=>[a.id,a]));
 const roster=workCrew();const actors=roster.map((r,i)=>{
  const [from,to]=tasks(r.type),old=saved.get(r.id);
  if(old&&old.from===from&&old.to===to)return old;
  return actor(r,i);
 });
 actors.push(...[0,1].map(i=>saved.get(`guard:${i}`)||actor({type:'guard',id:`guard:${i}`},i+100)));
 hub.__azLiving264={actors,signature:signature(),t:current.t||0,careClock:current.careClock||0,delivered:current.delivered||0};
 // Legacy abstract traffic is hidden, but no built-in art / NPC / collision is removed.
 n.ants=[];
}
function signature(){const roster=workCrew().map(z=>z.id).join('|');return roster+'|'+ROOMS.map(r=>open(r.id)?r.id:'').filter(Boolean).join('/')}
function startLeg(a,to,phase){a.travel=route(phase==='toDrop'?a.from:a.to,to);a.leg=1;a.phase=phase;
 if(a.travel.length<2){a.phase=phase==='toDrop'?'deliver':'pickup';a.pause=.5}
}
function move(a,dt){let budget=dt*a.speed;let guard=0;
 while(budget>0&&a.phase.startsWith('to')&&guard++<18){
  const p=a.travel[a.leg];if(!p){a.phase=a.phase==='toDrop'?'deliver':'pickup';a.pause=.55;break}
  const dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy);
  if(d<.01){a.x=p.x;a.y=p.y;a.leg++;continue}
  a.angle=Math.atan2(dy,dx);
  const s=Math.min(d,budget);a.x+=dx/d*s;a.y+=dy/d*s;budget-=s;
  if(d-s<.015){a.x=p.x;a.y=p.y;a.leg++}
 }
}
function tick(a,dt,ec){a.frame+=dt*7;if(a.phase==='toDrop'||a.phase==='toPickup'){move(a,dt);return}
 a.pause-=dt;if(a.pause>0)return;
 if(a.phase==='pickup'){
  a.carrying=cargo(a.type);
  // An empty storage room never displays phantom eggs, larvae or harvest goods.
  startLeg(a,a.to,'toDrop');return;
 }
 if(a.phase==='deliver'){
  a.delivered++;ec.delivered++;
  a.carrying=null;startLeg(a,a.from,'toPickup');return;
 }
 a.phase='pickup';a.pause=.4;
}
function autoCare(ec,dt){const s=state(),nursery=open('nursery'),c=window.__AZ_HIVE_LOGISTICS_V42?.state?.()?.crew||{};
 if(!s.autoCare||!nursery||!(c.nurture>0)){ec.careClock=0;return}
 ec.careClock+=dt;
 if(ec.careClock<CARE_DELAY)return;
 ec.careClock-=CARE_DELAY;
 const B=window.__AZ_BROOD_LOOP;if(!B)return;
 const brood=B.state(),u=brood.units.find(u=>!u.ready);
 if(!u)return;
 if((Save.data?.hiveOps?.stock?.food||0)<4){ec.careClock=0;return}
 const old=s.careSuccess;s.careSuccess++;
 const result=B.feed(u.id);if(!result?.ok){s.careSuccess=old;return}
 if(result.unit?.ready)try{HUD.say('보육개미 · 새 개체 탄생','#b9f6cd','부화 완료 · 친위대에 편성할 수 있습니다')}catch(e){}
}
function update(hub,dt){const ec=hub.__azLiving264;if(!ec||!hub._nest)return;
 if(ec.signature!==signature())rebuild(hub);
 const life=hub.__azLiving264;if(hub._nest.ants?.length)hub._nest.ants=[];
 if(UI.active)return;
 const step=clamp(dt,0,.12);life.t+=step;
 for(const a of life.actors)tick(a,step,life);
 autoCare(life,step);
}
function drawCargo(ctx,a){const kind=a.carrying;if(!kind)return;
 const dx=Math.cos(a.angle)*6,dy=Math.sin(a.angle)*6,x=Math.round(a.x+dx),y=Math.round(a.y+dy-2);
 ctx.fillStyle=STOCK_ICONS[kind]||'#f1d7a2';ctx.strokeStyle='#553d33';ctx.lineWidth=.55;
 if(kind==='egg'||kind==='larva'){ctx.beginPath();ctx.ellipse(x,y,3,2.25,a.angle,0,Math.PI*2);ctx.fill();ctx.stroke();if(kind==='larva'){ctx.fillStyle='#b8839d';ctx.fillRect(x-1,y,1,1)}}
 else if(kind==='fiber'){ctx.beginPath();ctx.ellipse(x,y,3.8,1.9,a.angle-.3,0,Math.PI*2);ctx.fill();ctx.stroke();}
 else{ctx.fillRect(x-2,y-2,4,3);ctx.strokeRect(x-2,y-2,4,3)}
}
function paint(hub,ctx){const ec=hub.__azLiving264;if(!ec||!hub._nest)return;
 const reduced=!!Save.data?.opt?.reducedMotion;
 ctx.save();ctx.imageSmoothingEnabled=false;
 // The worker renderer uses the native pixel ant atlas. Queen/nursery art remains owned by Claude.
 for(const a of ec.actors){
  const x=a.x,y=a.y;const variant=a.type==='nurture'?'npc_nurse':a.type==='guard'?'c_guard':'worker';
  const sprite=Spr.ant(variant,a.angle,Math.floor(a.frame*(reduced?.35:1)),false,true);
  if(sprite){Spr.shadow(ctx,x,y+3,4.1,1.55,.23);ctx.globalAlpha=.95;
   Spr.draw(ctx,sprite,x,y);}
  drawCargo(ctx,a);
 }
 ctx.restore();
}
function toggleCare(){const S=Save.data;if(!S)return{ok:false,why:'저장 데이터 없음'};
 const prior=JSON.stringify(state());state().autoCare=!state().autoCare;
 if(!Save.save()){S.hiveLiving264=JSON.parse(prior);return{ok:false,why:Save.lastError||'저장 실패'}}
 return{ok:true,enabled:state().autoCare};
}
function openNursery(hub){const rows=()=>{
 const b=window.__AZ_BROOD_LOOP?.state?.()||{stock:[],units:[],selected:[]},s=state(),crews=window.__AZ_HIVE_LOGISTICS_V42?.state?.()?.crew||{},ready=b.units.filter(u=>u.ready).length;
 return[
 {n:'알·유충·고치 관리',d:`노획 ${b.stock.length}개 · 보육 중 ${b.units.length-ready}개 · 부화 ${ready}개`,right:'보육',rc:'#e8bed1'},
 {n:`보육개미 자동 급이 ${s.autoCare?'[ON]':'[OFF]'}`,d:'본진에서 27초마다 보육 1회 · 식량 4 소비 · 즉시 저장 · 방치 수익 없음',right:s.autoCare?'끄기':'켜기',rc:s.autoCare?'#9deaba':'#b9abb4'},
 {n:'일개미 작업반 배치',d:`보육 ${crews.nurture||0}명 · 채집 ${crews.gather||0}명 · 공방 ${crews.weave||0}명`,right:'편성',rc:'#9adac9'},
 {n:'보육 생산 상태',d:`일꾼 운반 ${hub.__azLiving264?.delivered||0}회(표시 전용) · 자동 급이 ${s.careSuccess}회(식량 소비)`,right:'현황',rc:'#cfbede'},
 {n:'본진으로 돌아가기',d:'개미굴 이동 및 여왕 산실',right:'닫기'}];};
 UI.open({type:'list',title:'보육실 · 살아 있는 개미굴',line:'운반은 현재 재고를 반영한 이동 연출, 실제 보육은 식량을 지불하고 저장합니다.',npc:'npc_nurse',
 currency:()=>`식량 ${Save.data?.hiveOps?.stock?.food||0} · 부화 대기 ${window.__AZ_BROOD_LOOP?.state?.()?.units?.filter(u=>!u.ready).length||0}`,
 rows,count:()=>rows().length,onPick:i=>{
  if(i===0)return window.__AZ_BROOD_LOOP?.open?.(hub);
  if(i===1){const r=toggleCare();try{HUD.say(r.ok?'보육 작업 설정':'설정 실패',r.ok?'#a9ebc5':'#f29a9a',r.ok?(r.enabled?'자동 급이 ON':'자동 급이 OFF'):r.why)}catch(e){}return openNursery(hub)}
  if(i===2)return window.__AZ_HIVE_LOGISTICS_V42?.openJobs?.(hub);
  if(i===3)return openNursery(hub);
  UI.close();
 },esc:()=>UI.close()});
}
const def0=Save.def;Save.def=function(){const r=def0.apply(this,arguments);r.hiveLiving264=fresh();return r};
const load0=Save.load;Save.load=function(){const r=load0.apply(this,arguments);if(this.data)this.data.hiveLiving264=normalize(this.data.hiveLiving264);return r};
const enter0=HubScene.prototype.enter;HubScene.prototype.enter=function(){const r=enter0.apply(this,arguments);if(this._nest)rebuild(this);return r};
const update0=HubScene.prototype.update;HubScene.prototype.update=function(dt){const r=update0.apply(this,arguments);update(this,dt);return r};
const front0=HubScene.prototype.drawFront;HubScene.prototype.drawFront=function(ctx){const n=this._nest;
 if(n)n.ants=[];const r=front0.apply(this,arguments);paint(this,ctx);return r;
};
const interact0=HubScene.prototype.interact;HubScene.prototype.interact=function(id){if(id==='nursery'&&open('nursery'))return openNursery(this);return interact0.apply(this,arguments)};
window.__AZ_HIVE_LIVING264={version:VERSION,MAX_ACTORS,CARE_DELAY,fresh,normalize,state,open,tasks,point,route,signature,workCrew,rebuild,update,autoCare,toggleCare,openNursery};
})();
