'use strict';
/* ANT//ZERO v30.30 — native ant-nest passages (visual asset contract only).
 * No HTML/UI primitives, no random state, no save mutation. Each passage is an
 * actual transparent RGBA asset with an organic tunnel aperture. The gate
 * decision is symmetric across both ends of an undirected map edge.
 */
(()=>{
 if(window.__AZ_CAVE330)return;
 const TYPES=Object.freeze(['earth_tunnel','root_corridor','resin_seal','mycelium_membrane','guard_head_gate']);
 // All map transitions share one neutral opening. The other five names stay
 // in the API for old saves/tests, but are legacy art and never render.
 const COMMON='earth_tunnel';
 const DESCRIPTIONS=Object.freeze({earth_tunnel:'공통 굴목',root_corridor:'공통 굴목',resin_seal:'공통 굴목',
  mycelium_membrane:'공통 굴목',guard_head_gate:'공통 굴목'});
 const images=Object.create(null),stats={loads:0,failed:0,draws:0,interactions:0,cleared:0};
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
 const choose=()=>COMMON;
 function preload(){for(const key of [COMMON]){if(images[key])continue;
  const img=new Image();images[key]=img;
  img.onload=()=>{stats.loads++};img.onerror=()=>{stats.failed++};
  img.src='assets/caves/gates/'+key+'.png';
 }}
 // Asset preload begins after browser JS is available; no per-frame allocations.
 preload();
 function drawSprite(c,sc,d,near,n){
  const kind=COMMON,img=images[COMMON],t=(sc.clock||0);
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
    c.globalAlpha=a;c.fillStyle='#e2bc81';
    c.fillRect(-11,-14,3,2);c.fillRect(9,-13,2,2);c.fillRect(0,19,2,2);
    c.globalAlpha=1;
   }
  }finally{c.restore()}
 }
 function drawLabel(c,sc,d,near,n){
  const kind=COMMON;
  const label=near?`E · ${DESCRIPTIONS[kind]} 진입`:n?.visited?`${DESCRIPTIONS[kind]} · 되돌아가기`:
   `${DESCRIPTIONS[kind]} · ${n?.secret?'비밀 굴':d.word+'쪽'}`;
  const yy=Math.max(17,Math.min(336,d.y-34));
  if(typeof T==='function')T(c,label,d.x,yy,{s:11,a:'center',c:near?'#ffdda7':'#c5bba2'});
 }
 window.__AZ_CAVE330=Object.freeze({version:'30.30-common-cave-opening',COMMON,TYPES,DESCRIPTIONS,stats,choose,drawSprite,drawLabel,images});
})();
