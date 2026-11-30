'use strict';
/* One aperture rule for expedition and hive. Coordinates and wall material stay
 * with the caller; floor, mouth and R04 edge all sample this same profile. */
(()=>{
 if(window.__AZ_TUNNEL_GEOMETRY362)return;
 function profile({length,center,widths,seed=0,origin=0,orientation='horizontal',reverse=false}){
  if(!Number.isFinite(length)||length<2||!Number.isFinite(center)||!Array.isArray(widths)||widths.length!==3||widths.some(w=>!Number.isFinite(w)||w<8))throw Error('Invalid cave aperture');
  const span=length-1,phase=((seed%97)+97)%97/15;
  function sample(u){const t=Math.max(0,Math.min(1,u/span)),q=1-t;
   const half=q*q*widths[0]+2*q*t*widths[1]+t*t*widths[2]+2*Math.sin(t*19+phase)*Math.sin(Math.PI*t);
   const bend=3*Math.sin(Math.PI*t)*Math.sin(2*Math.PI*t+phase);
   return {center:Math.round(center+bend),half:Math.max(8,Math.round(half))};}
  const axis=u=>origin+(reverse?span-u:u);
  function polygon(step=8){const us=[];for(let u=0;u<span;u+=step)us.push(u);us.push(span);
   const point=(u,sign)=>{const s=sample(u),a=axis(u);return orientation==='horizontal'?[a,s.center+sign*s.half]:[s.center+sign*s.half,a]};
   return [...us.map(u=>point(u,-1)),...us.slice().reverse().map(u=>point(u,1))];}
  return {length,center,widths,axis,sample,polygon};
 }
 window.__AZ_TUNNEL_GEOMETRY362=Object.freeze({version:'36.2-shared-cave-aperture',profile});
})();
