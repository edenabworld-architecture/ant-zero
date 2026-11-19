'use strict';
/* ANT//ZERO v21.7 — BOSS ARENA PHASE / ENVIRONMENT SYSTEM
 * One focused axis: 22 target-specific arenas that change at actual queen
 * phase gates, with finite environmental telegraphs, safe movement lanes,
 * native impact rules and checkpoint-safe pacing.
 * This module does not replace any Claude art, original boss behavior or
 * v21.6 escort/theatre. All atmosphere is under the native combat markers.
 */
(function(){
 const theatre=window.__AZ_BOSS216,ops=window.__AZ_OPERATIONS215;
 if(!theatre||!ops)throw Error('Arena 21.7 requires the v21.6 theatre and v21.5 operations');
 // Six environmental *rules*, with 22 art-direction identities. Each colony
 // retains its own inherited palette and attack doctrine from the registry.
 const ROOMS=Object.freeze({
  thorn_savanna:['thorn','가시 능선','가시밭이 자라나 통로가 좁아진다'],
  tideglass_littoral:['tide','염수 조간대','만조가 양쪽 해안을 덮친다'],
  fungal_ossuary:['spore','백골 균상','포자낭이 폭발하고 균사가 번진다'],
  ashen_hellforge:['fissure','용광 균열','발밑 용암맥이 갈라져 붉게 타오른다'],
  abyssal_gravecurrent:['tide','심연 압력장','수압 역류가 가장자리에서 밀려든다'],
  mana_bloom_canopy:['rune','비전 수림','마나꽃의 비전 결계가 발동한다'],
  gehenna:['fissure','연옥 사슬지대','지옥의 사슬과 균열이 서로 교차한다'],
  mycel:['spore','균핵 포자장','균핵이 터져 포자 장벽이 열린다'],
  tide:['tide','검은 수맥','차오르는 조류가 전장을 가른다'],
  geode:['rune','정동 공명장','수정 공명판이 차례로 발광한다'],
  abyss:['shade','심연 그늘','어둠 속에 잠복 흔적이 나타난다'],
  echo:['rune','동굴 공명진','지진파가 공동을 울린다'],
  dune:['fissure','사막 열곡','불타는 모래 균열이 열린다'],
  rune:['rune','고문자 봉인진','새겨진 룬의 파동이 번진다'],
  raider:['thorn','노획 파편지대','전리품 파편이 창처럼 솟구친다'],
  venom:['spore','부식 산지','개미산 방울이 지면에 번진다'],
  blast:['fissure','폭렬 도화선','도화선 아래의 균열이 터진다'],
  rime:['tide','서리 빙판','눈보라가 얼어붙은 가장자리를 덮친다'],
  storm:['rune','낙뢰 표식진','전장 표면의 낙뢰 표식이 밝아진다'],
  ruin:['thorn','폐허 붕괴층','균열진이 돌갑 성벽에 박힌다'],
  bloom:['spore','만개 화단','꽃가루 덩어리가 지면을 덮는다'],
  tar:['shade','검은 점착굴','검은 타르가 발밑으로 스며든다']
 });
 const rules=Object.freeze({
  thorn:{name:'파열 가시',counter:'빛나는 가시 창진 사이의 빈 통로로 이동',debuff:'tangle'},
  tide:{name:'가장자리 범람',counter:'중앙 수로의 안전 구역을 확보',debuff:'tangle'},
  spore:{name:'포자 뿌리',counter:'유독 포자낭의 부푼 원 밖으로 이탈',debuff:'venom'},
  fissure:{name:'지반 균열',counter:'바닥의 갈라진 직선에서 좌우로 회피',debuff:'none'},
  rune:{name:'연쇄 공명',counter:'순차 점등되는 룬 원 밖으로 이동',debuff:'none'},
  shade:{name:'심연 그림자',counter:'고정된 어둠 표식 밖에 머물기',debuff:'tangle'}
 });
 const cfg=Object.fromEntries(Object.entries(ROOMS).map(([id,[rule,name,description]])=>[id,Object.freeze({id,rule,name,description,color:ops.profiles[id]?.color||'#a6cddd'})]));
 if(Object.keys(cfg).length!==22||Object.keys(ops.profiles).some(id=>!cfg[id]))throw Error('v21.7 arena mapping must cover all 22 queens');
 const stateOf=s=>({version:1,target:s.target,seed:(Number(s.node?.seed)||0),phase:1,noticed:1,clock:0,delay:8.0,serial:0,pulses:0,resolved:0,lockout:0});
 const valid=s=>!!(s&&theatre.active(s)&&cfg[s.target]&&s.bossRef&&!s.bossRef.dead&&!s.cleared&&!s.done&&s.node?.type==='boss');
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+v)?+v:lo));
 const get=s=>{
  if(!s.__azArena217||s.__azArena217.target!==s.target||s.__azArena217.seed!==(Number(s.node?.seed)||0)){s.__azArena217=stateOf(s);stats.rooms++;}
  return s.__azArena217;
 };
 const stats={rooms:0,transitions:0,pulses:0,impacts:0,hits:0,overloadDeferrals:0,restores:0,legacy:0,cancelled:0,drawCalls:0};
 const pattern=(s,z)=>{
  const arena=cfg[s.target],ph=z.phase,w=s.world,player=s.player;
  const duration=ph===3?1.18:1.29,rad=ph===3?29:24;
  const v=(z.seed^Math.imul(z.pulses+1,0x45d9f3b))>>>0;
  const across=(v&1)?1:-1;
  const centerX=clamp(player.x,100,540),centerY=clamp(player.y,78,292);
  const list=[];
  const addLine=(x,y,a,len,width)=>list.push({kind:'line',x,y,a,len,w:width,t:0,dur:duration,col:arena.color});
  const addCircle=(x,y,r)=>list.push({kind:'circle',x,y,r,t:0,dur:duration,col:arena.color});
  switch(arena.rule){
   case 'thorn':{
    // A 74px gap is reserved between two long windup lines.
    const gapY=(v%2)?140:212;
    addLine(48,gapY-40,0,540,13);
    addLine(48,gapY+40,0,540,13);
    break;
   }
   case 'tide':{
    // The centre remains a guaranteed 90px-wide lateral escape route.
    addLine(36,68,Math.PI/2,235,ph===3?33:27);
    addLine(604,68,Math.PI/2,235,ph===3?33:27);
    break;
   }
   case 'spore':{
    addCircle(centerX+across*28,centerY,rad+7);
    if(ph===3)addCircle(clamp(centerX-across*86,80,560),clamp(centerY-24,70,289),rad-3);
    break;
   }
   case 'fissure':{
    const y=clamp(centerY,76,285),a=(v&1)?0:Math.PI;
    addLine(a===0?36:604,y,a,ph===3?570:450,ph===3?23:18);
    break;
   }
   case 'rune':{
    // Locked placements never track the player after the anticipation starts.
    addCircle(centerX,centerY,rad);
    if(ph===3)addCircle(clamp(centerX+across*96,72,568),clamp(centerY+26,75,280),rad-2);
    break;
   }
   default: // shade
    addCircle(centerX,centerY,rad+8);
    if(ph===3)addCircle(clamp(centerX+across*87,76,565),clamp(centerY-28,76,280),rad);
  }
  return list;
 };
 const pointInCircle=(p,t)=>Math.pow((p.x-t.x)/(t.r+p.r),2)+Math.pow((p.y-t.y)/((t.r+p.r)*.72),2)<=1;
 const pointInLine=(p,t)=>{const dx=p.x-t.x,dy=p.y-t.y,u=dx*Math.cos(t.a)+dy*Math.sin(t.a),v=-dx*Math.sin(t.a)+dy*Math.cos(t.a);
  return u>=-p.r&&u<=t.len+p.r&&Math.abs(v)<=t.w/2+p.r;
 };
 function ignite(s,z){
  const w=s.world,q=s.bossRef,arena=cfg[s.target],rule=rules[arena.rule];
  const tokens=pattern(s,z);if(!tokens.length||w.tele.length+tokens.length>6)return false;
  const id=++z.serial,world=w,target=s.target,phase=z.phase;
  for(const t of tokens){
   // Native game telegraphs are always visible for more than 1 second and
   // callbacks do not follow moving targets or survive checkpoint changes.
   t.fn=()=>{
    if(G.sc!==s||s.world!==world||s.target!==target||s.cleared||s.done||q.dead||get(s)!==z||z.serial!==id||z.phase!==phase){stats.cancelled++;return}
    stats.impacts++;z.resolved++;
    const p=s.player;if(!p||p.hp<=0||p.dashT>0||p.inv>0||!((t.kind==='circle')?pointInCircle(p,t):pointInLine(p,t)))return;
    const damage=clamp(q.dmg*(phase===3?.32:.25),2,12);
    const landed=p.hurt(damage,t.x,t.y);
    if(landed){stats.hits++;
     if(rule.debuff==='tangle')p.tangleT=Math.max(p.tangleT||0,.65);
     if(rule.debuff==='venom')p.venomT=Math.max(p.venomT||0,1.6);
    }
   };
   t.azBossCue219={source:'arena',kind:arena.rule,phase};
   if(window.__AZ_FEEDBACK219)window.__AZ_FEEDBACK219.register(s,t);
   w.tele.push(t);
  }
  z.pulses++;stats.pulses++;
  // The HUD message and native warning sound are part of the same tick as
  // the visible geometry. Avoid simultaneous loud sounds on every token.
  if(z.pulses<=2||z.pulses%4===0){HUD.say(`${arena.name} · ${rule.name}`,arena.color,rule.counter);Sfx.play('warn')}
  return true;
 }
 function setPhase(s,z,phase){
  if(phase<=z.phase)return;
  z.phase=phase;z.noticed=phase;z.delay=phase===2?4.5:3.2;z.lockout=1.3;
  z.serial++;stats.transitions++;
  const a=cfg[s.target];HUD.say(`${a.name} · 지형 변화`,a.color,`${a.description} · ${rules[a.rule].counter}`);
  FX.ring(s.bossRef.x,s.bossRef.y,58+phase*13,a.color,.52,2);
  Sfx.play('slam');
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,opts){const out=enter0.apply(this,arguments);
  this.__azArena217=(valid(this)?stateOf(this):null);
  if(this.__azArena217)stats.rooms++;
  return out;
 };
 const update0=RunScene.prototype.update;
 RunScene.prototype.update=function(dt){const out=update0.apply(this,arguments);
  if(!valid(this)||!Number.isFinite(dt)||dt<=0||!this.world)return out;
  const z=get(this),ph=clamp(Math.floor(this.bossRef.azPhase||this.bossRef.phase||1),1,3);
  setPhase(this,z,ph);
  if(z.phase<2||UI.active||FX.hitstop>0||this.timeScale===0)return out;
  const step=Math.min(.05,dt*(this.timeScale||1));z.clock+=step;z.lockout=Math.max(0,z.lockout-step);z.delay-=step;
  if(z.delay>0||z.lockout>0)return out;
  const w=this.world,q=this.bossRef;
  // Arena pulses are deliberately scarce; queen moves and v21.6 theatre
  // have priority. The independent system never queues surprise attacks.
  if(q.spawnT>0||q.invul>0||q.breakT>0||w.tele.length>2||w.projs.length>=54||w.enemies.length>=23){
   z.delay=.55;stats.overloadDeferrals++;return out;
  }
  if(!ignite(this,z))z.delay=.55;
  else z.delay=clamp(z.phase===3?12.2:17.5,11,20);
  return out;
 };
 // Lightweight native pixel treatment *behind* combat warnings, never a
 // blurry replacement of approved EX1 textures. Reduced-motion respected.
 const back0=RunScene.prototype.drawBack;
 RunScene.prototype.drawBack=function(c){if(back0)back0.apply(this,arguments);
  if(!valid(this))return;
  const z=get(this),a=cfg[this.target],q=this.bossRef;
  const contrast=Save.data?.opt?.reducedMotion?1:Math.sin(z.clock*1.8)*.1+1;
  c.save();c.globalCompositeOperation='source-over';c.globalAlpha=(z.phase===1?.10:z.phase===2?.21:.29)*contrast;
  c.strokeStyle=a.color;c.fillStyle=a.color;c.lineWidth=1;
  // Asymmetric fixed cracks/pillars mark the biome without obscuring units,
  // the player or the telegraph shape. No animated canvas allocation.
  const seed=(z.seed^this.target.length*1357)>>>0;
  for(let i=0;i<5;i++){
   const side=i%2?1:-1,x=side<0?42+(seed+i*19)%30:548+(seed+i*23)%33;
   const y=70+i*44;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+side*11,y-10);c.lineTo(x+side*17,y-21);c.stroke();
   c.fillRect(Math.round(x-1),Math.round(y-1),3,3);
  }
  if(z.phase>=2){
   // Edge-only segment accents; high-salience threat icons remain native.
   c.globalAlpha=.10+(z.phase-1)*.05;
   for(let i=0;i<16;i++){
    const x=60+i*33;
    c.fillRect(x,49,16,1);c.fillRect(x,322,16,1);
   }
  }
  c.restore();stats.drawCalls++;
 };
 const capture0=RunState.capture;
 RunState.capture=function(s){const snap=capture0.apply(this,arguments);
  if(valid(s)&&snap?.globals){const z=get(s);snap.globals.azArena217={version:1,target:s.target,seed:z.seed,phase:z.phase,noticed:z.noticed,clock:z.clock,delay:z.delay,serial:z.serial,pulses:z.pulses,resolved:z.resolved,lockout:z.lockout};}
  return snap;
 };
 const restore0=RunState.restore;
 RunState.restore=function(s,snap){const ok=restore0.apply(this,arguments);if(!ok||!valid(s))return ok;
  const z=get(s),v=snap?.globals?.azArena217;
  if(v?.version===1&&v.target===s.target&&v.seed===z.seed){
   z.phase=clamp(Math.max(v.phase,s.bossRef.azPhase||s.bossRef.phase||1),1,3)|0;
   z.noticed=clamp(v.noticed,1,z.phase)|0;
   z.clock=clamp(v.clock,0,100000);z.delay=Math.max(2.4,clamp(v.delay,0,25));
   z.serial=(clamp(v.serial,0,1000000)|0)+1;z.pulses=clamp(v.pulses,0,10000)|0;
   z.resolved=clamp(v.resolved,0,10000)|0;z.lockout=Math.max(1.2,clamp(v.lockout,0,8));stats.restores++;
  }else{
   z.phase=clamp(s.bossRef.azPhase||s.bossRef.phase||1,1,3)|0;z.noticed=z.phase;
   z.delay=5;z.serial++;z.lockout=1.4;stats.legacy++;
  }
  return ok;
 };
 window.__AZ_ARENA217={version:'21.7',rooms:cfg,rules,stats,active:valid,ensure:get,pattern,
  current:()=>{const s=G.sc;if(!valid(s))return null;const z=get(s);return{target:z.target,phase:z.phase,pulses:z.pulses,resolved:z.resolved,delay:z.delay,rule:cfg[s.target].rule}}};
})();
