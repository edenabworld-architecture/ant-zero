'use strict';
/* ANT//ZERO v6.3: ECOLOGICAL DANGER CHAMBERS.
   One independently routed encounter spanning dungeon telegraphs, combat, persistent
   expedition injuries, medicinal crafting and legacy save restoration. No global
   rerolls: only newly generated maps contain 'danger' nodes. */
const AZDangerEcology=(()=>{
 const RATE_EARLY=.32,RATE_LATE=.25;
 const STATUS={
  spores:{name:'동충하초 포자 감염',short:'포자',color:'#b5e87f',effect:'최대 체력 -8% / 단계',tag:'포자낭',cost:{food:6,resin:35,shards:0}},
  phorid:{name:'벼룩파리 유충 기생',short:'기생',color:'#ecaa73',effect:'공격 피해 -7% / 단계',tag:'기생파리',cost:{food:8,resin:25,shards:1}},
  antlion:{name:'개미귀신 함정 후유증',short:'외상',color:'#d8ba8b',effect:'이동 속도 -7% / 단계',tag:'모래 함정',cost:{food:4,resin:25,shards:0}}
 };
 const TYPES=Object.keys(STATUS);
 const count={maps:0,nodes:0,entries:0,exposures:0,savesFailed:0,cures:0,clears:0,triggers:0,seals:0,bonuses:0,samplesRecovered:0};
 const safeLevel=n=>Number.isFinite(n)?Math.max(0,Math.min(2,Math.floor(n))):0;
 const normalize=v=>{const obj={};if(v&&typeof v==='object'&&!Array.isArray(v))for(const k of TYPES)if(safeLevel(v[k])>0)obj[k]=safeLevel(v[k]);return obj};
 const current=()=>normalize(Save.data?.dangerAfflictions);
 const state=()=>({afflictions:current(),count:{...count}});
 const affected=k=>safeLevel(current()[k]);
 const food=()=>Number.isFinite(Save.data?.hiveOps?.stock?.food)?Math.max(0,Math.floor(Save.data.hiveOps.stock.food)):0;
 // A recovered source sample subsidizes a single *complete* cure. Basic pricing
 // stays backward-compatible with previous v6.3/v6.4 saves and tests.
 const price=(k,useSample=false)=>{const d=STATUS[k];if(!d)return null;const s=affected(k);
  const reduction=!!useSample&&sampleStock()>0&&s>0;
  return {food:Math.max(0,d.cost.food*s-(reduction?3:0)),resin:Math.max(0,d.cost.resin*s-(reduction?18:0)),
   shards:Math.max(0,d.cost.shards*s-(reduction?1:0)),samples:reduction?1:0};
 };
 const capSamples=v=>Number.isFinite(v)?Math.min(100,Math.max(0,Math.floor(v))):0;
 const sampleStock=()=>capSamples(Save.data?.dangerSamples);
 const oldDef=Save.def;
 Save.def=function(){const d=oldDef.apply(this,arguments);d.dangerAfflictions={};d.dangerSamples=0;d.dangerSampleReceipts=[];return d};
 const oldLoad=Save.load;
 Save.load=function(){const ret=oldLoad.apply(this,arguments);if(this.data){
  this.data.dangerAfflictions=normalize(this.data.dangerAfflictions);
  this.data.dangerSamples=capSamples(this.data.dangerSamples);
  this.data.dangerSampleReceipts=Array.isArray(this.data.dangerSampleReceipts)?this.data.dangerSampleReceipts.filter(x=>typeof x==='string'&&x.length<90).slice(-128):[];
 }return ret};
 const oldRecalc=Player.prototype.recalc;
 Player.prototype.recalc=function(init){
  const before=this.maxhp>0?Math.min(1,Math.max(0,(this.hp||0)/this.maxhp)):1;
  const ret=oldRecalc.apply(this,arguments);const s=current();
  const hp=safeLevel(s.spores),fly=safeLevel(s.phorid),slow=safeLevel(s.antlion);
  if(hp){this.maxhp=Math.max(25,Math.round(this.maxhp*(1-.08*hp)));this.m.maxhp=this.maxhp}
  if(fly)this.m.dmg*=1-.07*fly;
  if(slow)this.m.spd*=1-.07*slow;
  // This patch is idempotent: base recalc recreates M0 each call.
  this.hp=Math.min(this.maxhp,Math.max(1,Math.round((init?1:before)*this.maxhp)));
  return ret;
 };
 function exposure(run,k){
  if(!STATUS[k]||!Save.data||run?.training)return false;
  const old=normalize(Save.data.dangerAfflictions),v=safeLevel(old[k]);
  if(v>=2)return false;
  Save.data.dangerAfflictions={...old,[k]:v+1};
  if(!Save.save()){
   Save.data.dangerAfflictions=old;count.savesFailed++;
   HUD.say('상태이상 저장 실패','#ff8b9b',Save.lastError||'저장 관리에서 확인하세요');return false;
  }
  count.exposures++;
  if(run?.player)run.player.recalc();
  HUD.say(STATUS[k].name,STATUS[k].color,`${STATUS[k].effect} · 귀환 후 의무 개미 메디에게 해독`);
  FX.ring(run?.player?.x||320,run?.player?.y||292,32,STATUS[k].color,.38,2);
  Sfx.play('hurt');return true;
 }
 function cure(k,useSample=false){
  if(!STATUS[k]||!affected(k))return {ok:false,why:'치료 대상이 없습니다'};
  if(useSample&&sampleStock()<1)return{ok:false,why:'정화 표본이 부족합니다'};
  const c=price(k,useSample),S=Save.data;
  if(food()<c.food||(S.resin||0)<c.resin||(S.shards||0)<c.shards)return{ok:false,why:`식량 ${c.food} · 수액 ${c.resin} · 갑각 ${c.shards} 필요`};
  if(!S.hiveOps?.stock)return{ok:false,why:'본진 식량 저장고가 준비되지 않았습니다'};
  const old={a:normalize(S.dangerAfflictions),f:S.hiveOps.stock.food,resin:S.resin,shards:S.shards,samples:sampleStock()};
  S.hiveOps.stock.food-=c.food;S.resin-=c.resin;S.shards-=c.shards;S.dangerSamples=old.samples-c.samples;
  const next=normalize(S.dangerAfflictions);delete next[k];S.dangerAfflictions=next;
  if(!Save.save()){
   S.dangerAfflictions=old.a;S.hiveOps.stock.food=old.f;S.resin=old.resin;S.shards=old.shards;S.dangerSamples=old.samples;
   return{ok:false,why:Save.lastError||'저장 실패 · 비용 자동 복구'};
  }
  count.cures++;return{ok:true,kind:k,cost:c};
 }
 function openMedic(hub){
  const keys=()=>TYPES.filter(k=>affected(k));
  const options=()=>[{kind:'base',n:'기존 의무 개미 상점',d:'체력 강화 · 회복 연구 · 부활 젤리',right:'상점'},
   ...keys().flatMap(k=>{const d=STATUS[k],c=price(k),discount=sampleStock()>0?price(k,true):null;
    const rows=[{kind:k,n:`${d.name} · ${affected(k)}단계`,d:`${d.effect} · 기본 해독약`,right:`식량 ${c.food} · 수액 ${c.resin} · 갑각 ${c.shards}`,off:food()<c.food||Save.data.resin<c.resin||Save.data.shards<c.shards}];
    if(discount)rows.push({kind:k,useSample:true,n:`${d.short} · 표본 정밀 해독`,d:`중화 표본 1개 소비 · 식량·수액·갑각 비용 절감`,right:`표본 1 · 식량 ${discount.food} · 수액 ${discount.resin} · 갑각 ${discount.shards}`,off:food()<discount.food||Save.data.resin<discount.resin||Save.data.shards<discount.shards});
    return rows;
   }),
   {kind:'exit',n:'치료실을 나간다',d:'다음 원정 준비로 돌아갑니다',right:'나가기'}];
  UI.open({type:'list',title:'의무 개미 메디 · 격리 치료실',npc:'npc_medic',line:'감염은 귀환 후에도 남습니다 · 봉인한 감염원 표본으로 해독 비용 절감',currency:()=>`표본 ${sampleStock()} · 식량 ${food()} · 수액 ${Save.data.resin} · 갑각 ${Save.data.shards}`,
   rows:options,count:()=>options().length,
   onPick:i=>{const o=options()[i];if(!o||o.kind==='exit'){UI.close();return}
    if(o.kind==='base'){UI.close();openShop('medic',hub);return}
    const r=cure(o.kind,!!o.useSample);if(!r.ok){Sfx.play('deny');HUD.say('해독 불가','#ff8d9d',r.why)}
    else{hub.player.recalc();HUD.say('해독 성공','#8fffd2',`${STATUS[o.kind].name} 치료 완료`);Sfx.play('heal')}
    openMedic(hub);
   },esc:()=>UI.close()});
 }
 const interact0=HubScene.prototype.interact;
 HubScene.prototype.interact=function(id){if(id==='medic')return openMedic(this);return interact0.apply(this,arguments)};
 ROOMS.danger={n:'형벌 균상',d:'세 종류의 생태 함정 · 귀환 후 잔류 감염 · 위험 보상',c:'#e9a66e'};
 const gen0=genMap;
 genMap=function(){const m=gen0.apply(this,arguments);const a=m.layers[2]?.[2],b=m.layers[4]?.[2];
  if(a?.type==='event'&&mulberry32(((a.seed|0)^0x4281eb19)|0)()<RATE_EARLY){a.type='danger';count.nodes++}
  if(b&&['relic','event','combat'].includes(b.type)&&mulberry32(((b.seed|0)^0x741ce13d)|0)()<RATE_LATE){b.type='danger';count.nodes++}
  count.maps++;return m};
 const biome0=biomeForNode;
 biomeForNode=function(n,c){return n?.type==='danger'?'combat':biome0.apply(this,arguments)};
 function zones(w,seed){const rng=mulberry32(((seed|0)^0x7312ff9d)|0),result=[];
  const kinds=['spores','phorid','antlion','spores','phorid'];
  for(let i=0;i<kinds.length;i++)for(let tries=0;tries<90;tries++){
   const r=16+(rng()*7|0),x=91+rng()*458,y=98+rng()*214;
   if(!w.inside(x,y,r+8)||Math.hypot(x-320,y-292)<r+49||Math.hypot(x-320,y-110)<r+35)continue;
   if(w.obstacles.some(o=>Math.hypot(x-o.x,y-o.y)<o.r+r+7)||result.some(h=>Math.hypot(x-h.x,y-h.y)<h.r+r+25))continue;
   if(w.hazards.some(h=>Math.hypot(x-h.x,y-h.y)<h.r+r+9)||w.props?.some(p=>!p.dead&&Math.hypot(x-p.x,y-p.y)<p.r+r+9))continue;
   result.push({id:i,kind:kinds[i],x,y,r,period:3.1+(rng()*.9),phase:rng()*1.8});break;
  }
  return result;
 }
 const SEAL_HITS=4;
 function sealBody(run,z){
  const w=run.world,kind=z.kind==='spores'?'mushroom':z.kind==='phorid'?'cocoon':'rock';
  const prop=makeBreakableProp(kind,z.x,z.y,()=>.5);
  // Four to six real player attacks depending on weapon/upgrades. Sources do
  // NOT block navigation. Cleansing under fire is optional, not a soft-lock.
  prop.r=9.7;prop.hp=prop.maxhp=Math.round(104+run.layer*12);
  prop.sealZoneId=z.id;prop.lootSeed=(run.node.seed^z.id^0x71a3c4)|0;
  w.props.push(prop);
  return prop;
 }
 function begin(run,opts={}){const w=run.world;run.dangerZones=zones(w,run.node.seed||0);run.dangerTouchCd=1.6;run.dangerRewarded=false;
  for(const z of run.dangerZones)z.sealed=false;
  run.dangerBonusRewarded=false;run.dangerSealedCount=0;
  if(!opts.resume)for(const z of run.dangerZones)sealBody(run,z);
  run.quota=19+run.layer*5;run.cap=Math.min(24,15+run.layer*2);run.spawned=0;run.spawnT=.85;
  run.rush=[false,false];run.eventT=0;run.ambient=.41;w.roomTheme='hazard_nursery';
  const rng=mulberry32(((run.node.seed|0)^0x6f22db11)|0);
  const pre=Math.min(6,run.quota);for(let i=0;i<pre;i++)if(spawnAmbient(run,AZColonyRooms.unit(run,rng()),200+i))run.spawned++;
  w.lights.push({x:320,y:165,r:86,col:'rgba(177,221,105,1)',a:.4,fl:0});
  count.entries++;Music.set('dungeon');
  HUD.say('격리 위험 구역','#e9ae7c','포자·기생파리·개미귀신 함정 · 타격 시 후유증 주의');
  if(!run.training&&!opts.resume)run.snapshot('entry');
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts={}){const r=enter0.apply(this,arguments);if(n?.type==='danger')begin(this,opts);return r};
 const obj0=RunScene.prototype.objective;
 RunScene.prototype.objective=function(){if(this.node?.type!=='danger'||this.cleared)return obj0.apply(this,arguments);
  return `형벌방 ${Math.min(this.roomKills||0,this.quota)}/${this.quota} · 감염원 봉인 ${this.dangerSealedCount||0}/${this.dangerZones?.length||0} · 잔류 오염 ${Object.values(current()).reduce((a,b)=>a+b,0)}단계`};
 const update0=RunScene.prototype.update;
 function activeZone(w,z){const t=((w.t+z.phase)%z.period+z.period)%z.period;return {t,warn:t<.86,active:t>=.86&&t<1.42}}
 function hazardTick(run,dt){const w=run.world,p=run.player;
  run.dangerTouchCd=Math.max(0,(run.dangerTouchCd||0)-dt);
  if(run.dangerTouchCd>0||p.dashT>0||run.noHurt)return;
  for(const z of run.dangerZones||[]){if(z.sealed)continue;const a=activeZone(w,z);
   if(!a.active||Math.hypot(p.x-z.x,(p.y-z.y)*1.18)>=z.r+p.r)continue;
   if(p.hurt(5+run.layer*2,z.x,z.y)){
    run.dangerTouchCd=1.35;count.triggers++;const poison=z.kind==='spores'?'#b5e87f':z.kind==='phorid'?'#f2a766':'#d8ba8b';
    FX.ring(z.x,z.y,z.r+8,poison,.4,2);
    window.__AZ_DANGER_NATIVE?.impact(run,z);
    if(z.kind==='antlion')p.tangleT=Math.max(p.tangleT||0,2.0);
    if(Math.random()<.48)exposure(run,z.kind);
    break;
   }
  }
 }
 function waves(run,dt){if(run.cleared)return;const w=run.world;
  run.spawnT-=dt;
  if(run.spawned<run.quota&&w.enemies.length<run.cap&&run.spawnT<=0){
   const rng=mulberry32(((run.node.seed|0)^Math.floor(run.clock*3)^run.spawned*31)|0),batch=Math.min(3,run.quota-run.spawned,run.cap-w.enemies.length);
   for(let i=0;i<batch;i++)if(spawnAmbient(run,AZColonyRooms.unit(run,rng()),300+run.spawned+i))run.spawned++;
   run.spawnT=.65;
  }
  if(run.spawned>=run.quota&&w.enemies.length===0){
   if(!run.dangerRewarded){run.dangerRewarded=true;run.resinRun+=48+run.layer*14;run.shardsRun+=2;
    HUD.say('격리 구역 제압','#ffda9e','전리 수액 · 갑각 조각 +2 · 감염은 메디에게 치료하세요');count.clears++}
   run.clearRoom();
   // A completed risk-room reward is durable before the route-map modal opens.
   if(!run.training&&!run.snapshot('live'))HUD.say('격리실 저장 실패','#ff8d9d',Save.lastError||'저장 관리에서 확인하세요');
  }
 }
 RunScene.prototype.update=function(dt){const oldClock=this.clock||0,oldWorldT=this.world?.t||0;
  const r=update0.apply(this,arguments);
  if(this.node?.type!=='danger'||this.cleared||this.done||UI.active||FX.hitstop>0||this.clock===oldClock)return r;
  const elapsed=Math.max(0,Math.min(.05,(this.world?.t||0)-oldWorldT));
  hazardTick(this,elapsed);waves(this,elapsed);return r};
 const draw0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){if(draw0)draw0.apply(this,arguments);if(this.node?.type!=='danger')return;
  const w=this.world;if(!w)return;
  for(const z of this.dangerZones||[]){
   if(z.sealed)continue;
   // Native pixels and the mechanical telegraph use the *same activeZone timer*.
   // Preserve the original hazard as a visual fallback if an atlas cannot load.
   if(window.__AZ_DANGER_NATIVE?.draw(c,z,w))continue;
   const a=activeZone(w,z),col=STATUS[z.kind].color;
   c.save();c.globalAlpha=a.active?.74:a.warn?.25:.1;
   c.strokeStyle=col;c.lineWidth=a.active?3:1;
   c.beginPath();c.ellipse(z.x,z.y,z.r,z.r*.84,0,0,TAU);c.stroke();
   if(a.active){c.fillStyle=col;c.globalAlpha=.12;c.fill();c.globalAlpha=.7}
   if(z.kind==='spores'){
    for(let k=0;k<7;k++){const th=k*TAU/7+w.t*.3,rr=z.r*(.2+.4*Math.abs(Math.sin(th*2)));
     P(c,z.x+Math.cos(th)*rr,z.y+Math.sin(th)*rr*.75,col,2,2)}
   }else if(z.kind==='phorid'){
    for(let k=0;k<3;k++){const th=k*TAU/3+w.t*2,rr=z.r*.58;
     const px=z.x+Math.cos(th)*rr,py=z.y+Math.sin(th)*rr*.7;
     P(c,px,py,'#ffdfb4',3,2);P(c,px-2,py-2,'#d8d0c2',2,1);P(c,px+3,py-2,'#d8d0c2',2,1)}
   }else{
    for(let k=0;k<8;k++){const th=k*TAU/8;const x=z.x+Math.cos(th)*z.r*.8,y=z.y+Math.sin(th)*z.r*.69;
     P(c,x,y,k%2?'#7d5d37':'#c7a26a',3,2)}
   }
   c.restore()}
 };
 const hud0=RunScene.prototype.hud;
 RunScene.prototype.hud=function(x){hud0.apply(this,arguments);
  const s=current(),keys=TYPES.filter(k=>s[k]);if(!keys.length)return;
  T(x,'잔류 상태이상 · '+keys.map(k=>`${STATUS[k].short} ${s[k]}`).join('  /  ')+' · 본진 메디 치료',26,326,{s:13,c:'#ffbe93',b:false});
 };
 const capture0=RunState.capture;
 RunState.capture=function(s){const q=capture0.apply(this,arguments);if(s.node?.type==='danger'){
  q.globals.dangerRewarded=!!s.dangerRewarded;
  q.globals.dangerBonusRewarded=!!s.dangerBonusRewarded;
  q.globals.dangerSealMask=(s.dangerZones||[]).reduce((b,z)=>z.sealed?b|(1<<z.id):b,0);
  q.globals.dangerTouchCd=Math.max(0,s.dangerTouchCd||0);
  }return q};
 const restore0=RunState.restore;
 RunState.restore=function(s,q){const ok=restore0.apply(this,arguments);if(!ok)return ok;
  if(s.node?.type==='danger'){
   s.dangerRewarded=!!q.globals?.dangerRewarded;
   s.dangerBonusRewarded=!!q.globals?.dangerBonusRewarded;
   s.dangerTouchCd=Number.isFinite(q.globals?.dangerTouchCd)?Math.max(0,Math.min(5,q.globals.dangerTouchCd)):1.2;
   // Preserve the original seeded geometry calculated before live props were restored.
   // Recomputing after loading destroyed/new props moves hazard circles.
   if(!Array.isArray(s.dangerZones)||!s.dangerZones.length)s.dangerZones=zones(s.world,s.node.seed||0);
   const mask=Number.isInteger(q.globals?.dangerSealMask)?q.globals.dangerSealMask:0;
   for(const z of s.dangerZones)z.sealed=!!(mask&(1<<z.id));
   s.dangerSealedCount=s.dangerZones.filter(z=>z.sealed).length;
  }
  return ok;
 };

 // Every source must be physically destroyed via the existing real weapon hit
 // path (melee or swept projectile). Dead props never generate a second sample.
 function onBreak(w,prop){
  if(!Number.isInteger(prop?.sealZoneId)||prop.sealZoneId<0||prop.sealZoneId>15)return false;
  const run=G.sc;if(!(run instanceof RunScene)||run.world!==w||run.node?.type!=='danger')return false;
  const z=run.dangerZones?.find(q=>q.id===prop.sealZoneId);
  if(!z||z.sealed)return false;
  z.sealed=true;run.dangerSealedCount=(run.dangerSealedCount||0)+1;
  run.dangerSamplesRun=Math.min(30,(run.dangerSamplesRun||0)+1);
  count.seals++;
  FX.ring(z.x,z.y,z.r+12,'#a4f0d0',.42,3);Sfx.play('pick');
  HUD.say('위험원 봉인 성공','#a4f0d0',`${STATUS[z.kind].tag} 무력화 · 정화 표본 +1 · ${run.dangerSealedCount}/${run.dangerZones.length}`);
  // A live checkpoint is also durable through the normal autosave and map
  // clear. No save from a hit callback: it may execute mid-projectile update.
  return true;
 }
 // Safe visual overlay: source HP and a small lock glyph; the native warning
 // timeline remains the authority for unsealed zones.
 const oldFront=RunScene.prototype.drawFront;
 RunScene.prototype.drawFront=function(c){if(oldFront)oldFront.apply(this,arguments);
  if(this.node?.type!=='danger')return;
  for(const p of this.world?.props||[]){if(!Number.isInteger(p.sealZoneId)||p.dead)continue;
   const z=this.dangerZones?.find(q=>q.id===p.sealZoneId);if(!z||z.sealed)continue;
   c.save();c.globalAlpha=.86;c.strokeStyle='#a4f0d0';c.lineWidth=1;
   c.strokeRect(Math.round(p.x-7),Math.round(p.y-8),14,14);
   c.fillStyle='#132419';c.fillRect(Math.round(p.x-10),Math.round(p.y-19),20,4);
   c.fillStyle='#a4f0d0';c.fillRect(Math.round(p.x-9),Math.round(p.y-18),Math.round(18*Math.max(0,p.hp)/p.maxhp),2);
   c.restore();
  }
 };
 const clear0=RunScene.prototype.clearRoom;
 RunScene.prototype.clearRoom=function(){
  if(this.node?.type==='danger'&&!this.training&&!this.cleared&&!this.dangerBonusRewarded){
   this.dangerBonusRewarded=true;
   const n=this.dangerSealedCount||0;
   // Optional high-commitment mastery bonus; base v6.3 payout unchanged.
   if(n>=3){this.resinRun+=18;this.shardsRun+=1;count.bonuses++}
   if(n>=5){this.resinRun+=32;this.shardsRun+=1}
   if(n>=3)HUD.say('정화 전술 달성','#a4f0d0',`감염원 ${n}개 봉인 · 추가 수액 ${n>=5?50:18} · 갑각 ${n>=5?2:1}`);
  }
  return clear0.apply(this,arguments);
 };
 // Expedition inventory is snapshotted in the same atomic save as the run.
 const snap0=RunScene.prototype.snapshot;
 RunScene.prototype.snapshot=function(){const original=Save.save,run=this;
  Save.save=function(){if(Save.data?.run)Save.data.run.dangerSamplesRun=Math.min(30,Math.max(0,Math.floor(run.dangerSamplesRun||0)));
   return original.apply(this,arguments)};
  try{return snap0.apply(this,arguments)}finally{Save.save=original}
 };
 const enterRun0=RunScene.prototype.enter;
 RunScene.prototype.enter=function(){
  this.dangerSamplesRun=Math.min(30,Math.max(0,Math.floor(this.o?.resume?.dangerSamplesRun||0)));
  return enterRun0.apply(this,arguments);
 };
 const finish0=RunScene.prototype.finish;
 RunScene.prototype.finish=function(win,quit){
  if(this.done||this.training)return finish0.apply(this,arguments);
  const run=this,original=Save.save;let delivered=0,attempted=false;
  Save.save=function(){
   if(attempted)return original.apply(this,arguments);
   attempted=true;const S=Save.data,old=capSamples(S.dangerSamples),receipts=Array.isArray(S.dangerSampleReceipts)?S.dangerSampleReceipts:[];
   const mark=String(run.hiveRunId||`legacy:${run.campaign||'origin'}:${run.map?.layers?.[0]?.[0]?.seed||0}`).slice(0,70)+':danger-sample';
   const amount=win?Math.floor(run.dangerSamplesRun||0):quit?Math.ceil((run.dangerSamplesRun||0)*.5):0;
   const prior=receipts.slice();
   if(amount>0&&!receipts.includes(mark)){
    S.dangerSamples=Math.min(100,old+amount);delivered=S.dangerSamples-old;
    S.dangerSampleReceipts=[...receipts,mark].slice(-128);
   }
   if(!original.apply(this,arguments)){
    S.dangerSamples=old;S.dangerSampleReceipts=prior;delivered=0;
    return false;
   }
   count.samplesRecovered+=delivered;return true;
  };
  try{const result=finish0.apply(this,arguments);
   if(delivered&&UI.modal?.type==='result')UI.modal.rows.splice(8,0,['정화 표본',`+${delivered}개 · 본진 치료용`,'#a4f0d0']);
   return result;
  }finally{Save.save=original}
 };
 const api={version:'6.5-containment',STATUS,TYPES,RATE_EARLY,RATE_LATE,normalize,state,current,exposure,cure,price,food,sampleStock,onBreak,openMedic,zones,activeZone,tick:hazardTick,counters:count};
 window.__AZ_DANGER_ECOLOGY=api;return api;
})();
