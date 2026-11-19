'use strict';
/* ANT//ZERO v30.30 — native ant-nest passages (visual asset contract only).
 * No HTML/UI primitives, no random state, no save mutation. Each passage is an
 * actual transparent RGBA asset with an organic tunnel aperture. The gate
 * decision is symmetric across both ends of an undirected map edge.
 */
(()=>{
 if(window.__AZ_CAVE330)return;
 const TYPES=Object.freeze(['earth_tunnel','root_corridor','resin_seal','mycelium_membrane','guard_head_gate']);
 const DESCRIPTIONS=Object.freeze({earth_tunnel:'흙 굴목',root_corridor:'뿌리 통로',resin_seal:'수액 봉인',
  mycelium_membrane:'균사막',guard_head_gate:'병정 머리관문'});
 const images=Object.create(null),stats={loads:0,failed:0,draws:0,interactions:0,cleared:0};
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
 const choose=(sc,n)=>{
  const a=String(sc?.node?.id||''),b=String(n?.id||''),edge=[a,b].sort().join('~'),
   h=hash(edge+'|'+(sc?.target||'origin'));
  if(n?.type==='boss'||n?.type==='midboss'||sc?.node?.type==='boss'||sc?.node?.type==='midboss')return 'guard_head_gate';
  if(sc?.target==='fungal_ossuary')return h%5===0?'root_corridor':'mycelium_membrane';
  if(sc?.target==='thorn_savanna')return h%4===0?'earth_tunnel':'root_corridor';
  if(sc?.target==='tideglass_littoral')return h%5===0?'earth_tunnel':'resin_seal';
  if(n?.type==='shop'||n?.type==='relic'||sc?.node?.type==='shop'||sc?.node?.type==='relic')return 'resin_seal';
  return TYPES[h%TYPES.length];
 };
 function preload(){for(const key of TYPES){if(images[key])continue;
  const img=new Image();images[key]=img;
  img.onload=()=>{stats.loads++};img.onerror=()=>{stats.failed++};
  img.src='assets/caves/gates/'+key+'.png';
 }}
 // Asset preload begins after browser JS is available; no per-frame allocations.
 preload();
 function drawSprite(c,sc,d,near,n){
  const kind=d.kind||choose(sc,n),img=images[kind],t=(sc.clock||0);
  c.save();
  try{
   c.translate(Math.round(d.x),Math.round(d.y));
   // Sprite artwork is an overhead opening. Keep directional soil strata in
   // the room's natural orientation; do not rotate the wormhole shape.
   c.imageSmoothingEnabled=false;
   if(img?.complete&&img.naturalWidth>0){
    c.globalAlpha=1;
    c.drawImage(img,-40,-35,80,70);
    stats.draws++;
   }
   // Tiny amber/spore beacons appear on approach only. They never obscure the
   // cave lip, player silhouette, telegraphs or the exit mouth.
   if(near){
    const a=.16+.10*(.5+.5*Math.sin(t*3.1));
    c.globalAlpha=a;c.fillStyle=kind==='mycelium_membrane'?'#c0d8a0':'#e2bc81';
    c.fillRect(-11,-14,3,2);c.fillRect(9,-13,2,2);c.fillRect(0,19,2,2);
    c.globalAlpha=1;
   }
  }finally{c.restore()}
 }
 function drawLabel(c,sc,d,near,n){
  const kind=d.kind||choose(sc,n);
  const label=near?`E · ${DESCRIPTIONS[kind]} 진입`:n?.visited?`${DESCRIPTIONS[kind]} · 되돌아가기`:
   `${DESCRIPTIONS[kind]} · ${n?.secret?'비밀 굴':d.word+'쪽'}`;
  const yy=Math.max(17,Math.min(336,d.y-34));
  if(typeof T==='function')T(c,label,d.x,yy,{s:11,a:'center',c:near?'#ffdda7':'#c5bba2'});
 }
 window.__AZ_CAVE330=Object.freeze({version:'30.30-natural-cave-passages',TYPES,DESCRIPTIONS,stats,choose,drawSprite,drawLabel,images});
})();
