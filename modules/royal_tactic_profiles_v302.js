'use strict';
/* ANT//ZERO v30.2 — F10, 73 separately identifiable tactical signatures.
 * Original biological source labels are unchanged. F09's 38 are the existing
 * live bosses carrying reference-inspired combat styles, not 38 newly modeled
 * zoological species. F10's 35 retain their unique slot DNA and derived art.
 * Each distinct profile has a three-stage repertoire, battle rhythm, target
 * doctrine, and bounded counterplay timings. No content is unlocked by a
 * simulated kill or by opening the catalog.
 */
(()=>{
 if(window.__AZ_ROYAL_PROFILES302)return;
 const old=window.__AZ_ROSTER288,added=window.__AZ_F10_300;
 if(!old||!added||old.live.length!==38||added.bosses.length!==35)throw Error('F10/302 requires 38 existing and 35 new royal encounters');
 const SKILLS=Object.freeze([
  'crosscut','encircle','venom_bloom','burrow_dash','royal_brood',
  'bulwark_pulse','arrow_fan','pheromone_net','fault_lines','predator_mark',
  'spore_rain','double_pincer','blood_drain','battle_cry','crescent',
  'shadow_hunt','mine_walk','tide_front','royal_spiral'
 ]);
 const LABELS=Object.freeze({
  crosscut:'교차 낫날',encircle:'환상 포위',venom_bloom:'산성 개화',burrow_dash:'굴진 돌격',royal_brood:'산란호위',
  bulwark_pulse:'갑각 지진',arrow_fan:'창병 사격',pheromone_net:'페로몬 포박',fault_lines:'대지 균열',predator_mark:'사냥 표식',
  spore_rain:'포자 낙하',double_pincer:'양익 협공',blood_drain:'혈맥 흡수',battle_cry:'왕령 동원',crescent:'월광 참격',
  shadow_hunt:'암습 전이',mine_walk:'지뢰 회랑',tide_front:'수위 범람',royal_spiral:'왕실 나선'
 });
 const roleKey={assault:0,bulwark:5,toxin:2,dash:3,scout:9,sustain:4,spiral:18,tide:17,burrow:3,mirror:15,frenzy:12,brood:4};
 const group=Object.freeze(['쇄도','교란','진형','추격','계승','특화']);
 const used=new Set(),all=[];
 const source=[...old.live.map((b,i)=>({id:b.id,name:b.name,color:b.col||'#e3ba93',family:b.family,
   role:b.role,source:'F09 전투 원형 · '+b.refName,kind:b.kind,slot:b.slot,order:i})),
  ...added.bosses.map((b,i)=>({id:b.id,name:b.name,color:b.color,family:b.family,
   role:b.role,source:b.source,kind:'independent',slot:b.id,order:i+38}))];
 source.forEach((b,i)=>{
  const main=(roleKey[b.role]===undefined?i%19:roleKey[b.role]);
  let two=(i*7+3+Math.floor(i/13))%19;
  let three=(i*11+5+Math.floor(i/17))%19;
  if(two===main)two=(two+5)%19;
  if(three===main||three===two)three=(three+7)%19;
  if(three===main||three===two)three=(three+3)%19;
  let key=[main,two,three].join(':');
  while(used.has(key)){three=(three+1)%19;key=[main,two,three].join(':');}
  used.add(key);
  const s=Math.imul((i+1),0x5bd1e995)>>>0;
  const tempo=+(4.15+((i*17+Math.floor(i/9))%38)*.226).toFixed(3);
  const personality=['duelist','territorial','hunter','artillery','warcaller','trickster','guardian'][((i*3)+Math.floor(i/7))%7];
  const phaseSkills=Object.freeze([SKILLS[main],SKILLS[two],SKILLS[three]]);
  all.push(Object.freeze({...b,signature:key,phaseSkills,tempo,
   windup:+(.77+(i%6)*.08).toFixed(2),strength:1+(i%4)*.06,
   behavior:personality,moveAngle:(i%7-3)*.11,group:group[i%group.length],seed:s}));
 });
 const byId=new Map(all.map(x=>[x.id,x]));
 if(byId.size!==73||used.size!==73||all.some(p=>new Set(p.phaseSkills).size!==3)||!all.some(p=>p.tempo<5)||!all.some(p=>p.tempo>12))
  throw Error('F10/302 unique tactical profiles invariants failed');
 const examples=all.map(p=>({id:p.id,name:p.name,identity:p.signature,cooldown:p.tempo,
  stages:p.phaseSkills.map(k=>LABELS[k]),personality:p.behavior}));
 window.__AZ_ROYAL_PROFILES302=Object.freeze({version:'30.2',SKILLS,LABELS,all,byId,examples,
  inspect:()=>({total:all.length,old:old.live.length,added:added.bosses.length,
   distinctRepertoires:used.size,minCooldown:Math.min(...all.map(p=>p.tempo)),
   maxCooldown:Math.max(...all.map(p=>p.tempo)),totalPhaseMoves:all.length*3})});
})();
