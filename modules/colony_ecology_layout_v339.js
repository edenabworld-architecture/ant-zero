'use strict';
/* ANT//ZERO v30.39 / colony ecology layout.
 * Three target colonies get deterministic, visually authored populations of the
 * existing 24 Claude-code-native biological structures. No new image pipeline.
 * Each feature is an actual destroyable prop (native HP, combat, loot, saves).
 */
(()=>{
 if(window.__AZ_COLONY_ECO339)return;
 if(!window.__AZ_DESTRUCTIBLE328||!window.__AZ_DYNAMIC_ECO338||typeof RunScene!=='function')throw Error('v30.39 needs code-native v30.38 ecology');
 const V='30.39-colony-ecology-layout';
 const PROFILES=Object.freeze({
  thorn_savanna:{label:'가시초원 · 뿌리 방어진',color:'#d7ba79',
   signature:['thorn_root','thorn_root','sap_pillar','barricade'],
   combat:['thorn_root','thorn_root','barricade','sap_pillar','resin_cache','alarm_node'],
   cache:['resin_cache','sap_pillar','bone_pile','honeycomb'],
   elite:['thorn_root','barricade','alarm_node','sap_pillar'],
   rest:['honeycomb','resin_cache','sap_pillar']},
  tideglass_littoral:{label:'조유리 만조 · 염수 결정지',color:'#8edce3',
   signature:['crystal_vein','crystal_vein','silk_web','sap_pillar'],
   combat:['crystal_vein','silk_web','acid_sac','sap_pillar','honeycomb'],
   cache:['crystal_vein','honeycomb','resin_cache','sap_pillar'],
   elite:['crystal_vein','acid_sac','silk_web','barricade'],
   rest:['honeycomb','resin_cache','crystal_vein']},
  fungal_ossuary:{label:'백골포자 · 균사 매장굴',color:'#c3d39c',
   signature:['fungal_tower','spore_sac','bone_pile','mushroom'],
   combat:['spore_sac','fungal_tower','mushroom','cocoon','bone_pile','carcass'],
   cache:['cocoon','bone_pile','resin_cache','mushroom'],
   elite:['fungal_tower','spore_sac','carcass','bone_pile'],
   rest:['mushroom','honeycomb','cocoon']}
 });
 const DEFAULT=Object.freeze({label:'제0군체 · 유기 생태',color:'#c4b69a',
  signature:['rock','egg','mushroom','aphid'],
  combat:['rock','ore','egg','cocoon','mushroom','aphid'],
  cache:['ore','resin_cache','fossil_plate','honeycomb'],
  elite:['ore','cocoon','barricade','mushroom'],rest:['honeycomb','aphid','mushroom']});
 const stats={rooms:0,targetRooms:0,inserted:0,revisited:0,revisitLootPrevented:0,restored:0,skipped:0,distribution:{},failed:0};
 const random=seed=>{let a=seed>>>0;return()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
 const mix=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
 const roomType=sc=>sc.node?.type||'combat';
 const profile=sc=>PROFILES[sc?.target]||DEFAULT;
 function pool(sc){const t=roomType(sc),p=profile(sc);
  return t==='elite'||t==='midboss'||t==='boss'?p.elite:t==='rest'?p.rest:['relic','secret','shop'].includes(t)?p.cache:p.combat;}
 function validRoom(sc){return sc instanceof RunScene&&!sc.training&&!!sc.node&&!!sc.world&&Array.isArray(sc.world.props)&&!sc.cleared&&!sc.done;}
 function populate(sc){if(!validRoom(sc)){stats.skipped++;return{added:0,skipped:true};}
  const w=sc.world,existing=w.props;if(existing.some(p=>p.az339Native)){return{added:0,restored:true};}
  const p=profile(sc),main=pool(sc),theme=sc.target||'origin',id=sc.node.id|0,layer=sc.node.layer|0;
  const R=random((w.seed^mix(theme)^Math.imul(id+1,0x27d4eb2d)^0x39092026)>>>0);
  const budget=Math.min(Math.max(0,23-existing.length),roomType(sc)==='boss'?2:roomType(sc)==='rest'?2:roomType(sc)==='relic'||roomType(sc)==='secret'?3:4+Math.min(2,(layer/2)|0));
  let added=0,signature=0;
  const possible=window.__AZ_DESTRUCTIBLE328.safe;
  const tryPlace=(kind,i)=>{const d=BREAKABLE_PROP_DATA[kind];if(!d)return false;
   for(let tryIndex=0;tryIndex<145;tryIndex++){
    // A distinct fixed halton-like starting position per target and slot.
    const a=(i*2.399963+tryIndex*2.399963)+R()*.22,r=tryIndex<28?32+Math.sqrt(tryIndex+1)*21:58+R()*186;
    const x=tryIndex<28?Math.round(320+Math.cos(a)*r):Math.round(90+R()*460),
     y=tryIndex<28?Math.round(191+Math.sin(a)*r*.58):Math.round(106+R()*198);
    if(!possible(w.inside,w.obstacles,w.hazards,existing,x,y,d.r,false))continue;
    const prop=makeBreakableProp(kind,x,y,R);prop.az339Native=1;prop.az339Theme=theme;prop.az339Room=id;
    existing.push(prop);w.__az328PropsRef=null;added++;stats.distribution[kind]=(stats.distribution[kind]||0)+1;return true;
   }return false;
  };
  // Put a recognizable landmark in each room first. Rest rooms stay benign.
  for(let i=0;i<budget;i++){
   const choices=(i===0&&roomType(sc)!=='rest')?p.signature:main;
   const offset=((R()*choices.length)|0);let success=false;
   for(let k=0;k<choices.length;k++)if(tryPlace(choices[(offset+k)%choices.length],i)){success=true;if(i===0)signature++;break;}
   if(!success)stats.failed++;
  }
  stats.rooms++;stats.inserted+=added;if(PROFILES[sc.target])stats.targetRooms++;
  sc.az339Ecology={theme,added,signature,room:id};
  return{theme,added,signature,pool:main.slice(),total:existing.length};
 }
 const enter0=RunScene.prototype.enterNode;
 RunScene.prototype.enterNode=function(n,options={}){
  const revisit=!!n?.visited&&!options?.resume;
  const result=enter0.apply(this,arguments);
  if(revisit&&this.world){
   // v30.25 clears completed rooms, but v30.28 spawns fixtures again *after*
   // the clear. The last wrapper prevents infinite loot on revisiting.
   const count=this.world.props?.length||0;
   if(count){this.world.props.length=0;this.world.__az328PropsRef=null;stats.revisitLootPrevented+=count;}
   stats.revisited++;return result;
  }
  const added=populate(this);if(added.added>0&&!options?.resume&&typeof this.snapshot==='function')this.snapshot('live');
  return result;
 };
 const restore0=RunState.restore;
 RunState.restore=function(sc,q){const ok=restore0.apply(this,arguments);if(!ok||!(sc instanceof RunScene))return ok;
  if(sc.cleared&&Array.isArray(q?.props)&&q.props.length===0){sc.world.props=[];sc.world.__az328PropsRef=null;return ok;}
  populate(sc);stats.restored++;return ok;};
 window.__AZ_COLONY_ECO339=Object.freeze({version:V,PROFILES,DEFAULT,stats,profile,pool,populate});
})();
