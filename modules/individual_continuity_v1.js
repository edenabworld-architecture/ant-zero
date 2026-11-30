'use strict';
/* One current ant survives a successful return or retreat. The run checkpoint
 * remains transient; this bounded profile record is the authoritative bridge
 * between hub and expeditions. Death retires the individual. */
const AZIndividual=(()=>{
 const copy=v=>JSON.parse(JSON.stringify(v));
 const uid=()=>globalThis.crypto?.randomUUID?.()||`ant-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
 const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
 function fresh(){return {version:1,id:uid(),variant:Math.floor(Math.random()*3),status:'active',createdAt:Date.now(),state:null}}
 function ensure(){const S=Save.data;if(!S)return null;const a=S.individual;if(!plain(a)||a.version!==1||typeof a.id!=='string'||a.id.length>80||!['active','retired'].includes(a.status)){S.individual=fresh();Save.save()}return S.individual}
 function collect(p){if(!p)return null;const fields=['lvl','xp','xpNext','dna','evo','evo2','evo3','evoStage','geneTrait','geneLevel','geneSamples','equip','relics','picks','weaponMastery','hp','maxhp','compLvl'];const state={};for(const k of fields)if(p[k]!==undefined)state[k]=copy(p[k]);
  if(window.__AZ_ANATOMY335?.serialize)state.anatomy335=window.__AZ_ANATOMY335.serialize(p);return state}
 function apply(p){const a=ensure();if(!p||!a||a.status!=='active')return false;p.individualId=a.id;p.individualVariant=a.variant;const s=a.state;if(!plain(s))return false;
  for(const k of ['lvl','xp','xpNext','dna','evo','evo2','evo3','evoStage','geneTrait','geneLevel','weaponMastery','hp','maxhp','compLvl'])if(s[k]!==undefined)p[k]=s[k];
  for(const k of ['geneSamples','equip','picks'])if(plain(s[k]))p[k]=copy(s[k]);if(Array.isArray(s.relics))p.relics=copy(s.relics);
  p.individualRestored=true;p.recalc(false);if(s.anatomy335&&window.__AZ_ANATOMY335?.deserialize)window.__AZ_ANATOMY335.deserialize(p,s.anatomy335);return true}
 function capture(p,outcome){const a=ensure();if(!a||!p)return null;if(outcome==='death'){Save.data.lastIndividual={id:a.id,variant:a.variant,level:Math.max(1,Math.floor(Number(p.lvl)||1)),retiredAt:Date.now()};Save.data.individual=fresh();return Save.data.individual}a.status='active';a.state=collect(p);return a}
 function newIndividual(){const a=fresh();Save.data.individual=a;Save.save();return a}
 return {fresh,ensure,collect,apply,capture,newIndividual};
})();
window.__AZ_INDIVIDUAL=AZIndividual;
