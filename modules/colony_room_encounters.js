'use strict';
/* ANT//ZERO — Room-locked colony composition (focused progression correction).
   One core ant family per chamber; encounter positions, geometry, boss phases,
   economy and original player render/VFX are unchanged.
   Existing checkpoints without roomFactionCurve retain their historical spawns. */
const AZColonyRooms = (() => {
  const CORE = new Set(['leaf','weave','jaw','fire','army']);
  const REGIONS={fungal:['leaf','weave'],war:['jaw','fire','army'],flood:['weave','army','jaw'],ancient:['leaf','jaw','fire','army']};
  const counters={roomEntries:0,coreNormalized:0,oldCheckpointRooms:0};
  const seededIndex=(seed,salt,count)=>{
    // Keeping it pure makes re-entering a room and checkpoint restore identical.
    const s=(Math.floor(Number(seed)||0)^salt)|0;
    return Math.min(count-1,Math.floor(mulberry32(s)()*count));
  };
  function family(campaign,layer,seed){
    const key=campaignKey(campaign);
    if(key==='origin'){
      if(layer<=1)return 'leaf';
      if(layer===2)return 'weave';
      if(layer===3)return 'jaw';
      return ['fire','army'][seededIndex(seed,0x5A017E,2)];
    }
    const guardians={fungal:'leaf',war:'jaw',flood:'weave',ancient:'fire'};
    if(layer===3)return guardians[key]; // Each scripted guardian stays within its room's declared colony.
    const allowed=REGIONS[key];
    return allowed[seededIndex(seed,0x21D4A7^((layer+1)*131),allowed.length)];
  }
  function current(s){return s.roomFamily||family(s.campaign,s.layer,s.node?.seed)}
  function caste(s,r){
    // Game hierarchy is deliberately gradual; the opening two floors are not
    // populated with early generals, kings, emperors, or extra queens.
    if(s.layer<1)return 'worker';
    if(s.layer<2)return r>.83?'soldier':'worker';
    if(s.layer<3)return r>.60?'soldier':'worker';
    if(s.layer<4)return r>.48?'soldier':'worker';
    return r>.965?'commander':r>.53?'soldier':'worker';
  }
  function unit(s,r){
    if(s.roomFactionCurve!==1)return campaignEncounter(s.campaign,s.layer,r);
    return `${current(s)}_${caste(s,Math.max(0,Math.min(.999999,Number(r)||0)))}`;
  }
  function opening(s,r){
    if(s.roomFactionCurve!==1)return s.campaign==='origin'?'worker':campaignSquad(s.campaign,s.layer,r);
    return unit(s,r);
  }
  function tactical(s,proposed,r){
    if(s.roomFactionCurve!==1)return proposed;
    // Tactical doctrines still dictate entry timing/positions, but don't sneak
    // foreign ants into a room declared to belong to a different colony.
    return unit(s,r);
  }
  function normalize(s,type){
    if(s.roomFactionCurve!==1||!s.node||!['combat','elite','midboss'].includes(s.node.type))return type;
    if(!ENEMY[type])return type;
    const d=ENEMY[type],f=current(s);
    // Wild fauna/unique regional guardian and Queen are deliberate exceptions:
    // they are not soldiers belonging to a different core ant colony.
    if(d.ecology||d.rankGuardian||type==='guardian'||type==='broodmother'||type==='elite'||type==='queen')return type;
    if(d.family&&d.family!==f){
      counters.coreNormalized++;
      if(d.caste==='queen'||d.caste==='lord'||d.caste==='king'||d.caste==='emperor'||d.caste==='general')return `${f}_${d.caste}`;
      return `${f}_${['worker','soldier','commander'].includes(d.caste)?d.caste:'worker'}`;
    }
    if(!d.family&&['worker','soldier','centurion','captain','spitter','bomber','beetle','brooder'].includes(type)){
      counters.coreNormalized++;
      return `${f}_${['soldier','centurion','captain'].includes(type)?'soldier':'worker'}`;
    }
    return type;
  }
  function gate(s,node,prior){
    if(s.roomFactionCurve!==1)return prior;
    const f=family(s.campaign,node.layer,node.seed);
    if(s.campaign==='origin')return node.layer>=5?`${f}_queen`:node.layer===2?'weave_gatekeeper':'elite';
    if(s.campaign==='fungal')return `${f}_queen`;
    if(s.campaign==='war')return `${f}_${node.layer>=5?'lord':'queen'}`;
    if(s.campaign==='flood')return `${f}_${node.layer>=5?'king':'lord'}`;
    return `${f}_${node.layer>=5&&(s.hard||((node.seed>>>0)%4===0))?'emperor':node.layer>=5?'king':'lord'}`;
  }
  function midboss(s,node,prior){
    if(s.roomFactionCurve===1&&s.campaign==='origin')return 'jaw_queen';
    return prior;
  }
  function warband(s,idx,prior){
    if(s.roomFactionCurve!==1||!prior)return prior;
    const f=current(s);
    return {...prior,family:f,leader:`${f}_${s.layer>=5?'general':'commander'}`,
      escort:`${f}_soldier`,name:`${ANT_COLONIES[f].name} · ${s.layer>=5?'장군':'분대장'}`};
  }
  function announce(s){
    if(s.roomFactionCurve!==1||s.node.type==='boss')return;
    counters.roomEntries++;
    const f=current(s),c=ANT_COLONIES[f];
    HUD.say(`${c.name} · 방 단위 군체`,c.color,`이번 방의 개미는 ${c.genus} 계열 · 전술과 지형은 별개`);
  }
  // An early unique gatekeeper keeps the original elite's power tier while the
  // third chamber visibly belongs to Oecophylla rather than a generic DNA mob.
  ENEMY.weave_gatekeeper={...ENEMY.weave_commander,
    name:'베짜기 정예 수호자',hp:245,dmg:15,xp:55,spd:36,r:10,
    res:[6,10],eliteGate:true,spr:'weave_commander',caste:'commander',
    rar:'베짜기개미 · 3층 정예 관문'};
  // The unique gatekeeper is a strengthened weave commander, not a generic
  // elite. It needs an AI dispatch alias because Enemy.update resolves by
  // exact enemy type (ai_weave_gatekeeper), including on restored checkpoints.
  Enemy.prototype.ai_weave_gatekeeper=Enemy.prototype.ai_weave_commander;
  function inspect(s){return{curve:s?.roomFactionCurve||0,campaign:s?.campaign,layer:s?.layer,
    roomFamily:s?.roomFamily,expected:s?.node?family(s.campaign,s.layer,s.node.seed):null,...counters}}
  return {version:1,CORE,REGIONS,family,current,unit,opening,tactical,normalize,gate,midboss,warband,announce,inspect};
})();
window.__AZ_COLONY_ROOMS=AZColonyRooms;
