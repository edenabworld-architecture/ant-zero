'use strict';
/* ANT//ZERO ART RECOVERY v6.7
 * Non-destructive hub readability layer. Does NOT replace approved artwork.
 * The legacy low-quality generation remains available for A/B comparison.
 * Changes only per-station cached canvases when an alcove is built, not each frame.
 * In particular, no game, save, collider, navigation or NPC logic is changed.
 */
const AZVisualRecovery67=(()=>{
  const metrics={version:'6.7',hubAlcoves:0,hubPixels:0,maskedSigils:0,baselineFallbacks:0,active:false};
  function isEnabled(){return window.__AZ_V67_VISUAL_ENABLED!==false && !/[?&]art=legacy(?:&|$)/.test(location.search||'')}
  const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const hex=v=>'#'+v.map(q=>clamp(q).toString(16).padStart(2,'0')).join('');
  const scale=(c,k)=>hex(c.map(v=>v*k));
  const oldBuildAlcove=buildAlcove;
  buildAlcove=function(d){
    if(!isEnabled()){metrics.baselineFallbacks++;return oldBuildAlcove.apply(this,arguments)}
    // Avoid random-alternating subpixel floors while preserving station decoration.
    const base=rgb(d.floor[1]||d.floor[0]);
    const floors=[scale(base,1.09),scale(base,1.09),scale(base,1.09)];
    const A=oldBuildAlcove.call(this,Object.assign({},d,{floor:floors}));
    if(!A?.plug)return A;
    try{
      const g=A.plug.getContext('2d',{willReadFrequently:true});
      const w=A.plug.width,h=A.plug.height,im=g.getImageData(0,0,w,h),a=im.data;
      const warms={forge:[8,2,0],merchant:[7,4,0],medic:[1,6,2],nursery:[5,3,4],research:[0,6,7],training:[1,3,8],archive:[2,1,4],board:[6,5,0],home:[6,4,1]};
      const tint=warms[d.id]||[0,0,0];
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4;
        if(a[i+3]<160 || (A.sh&&A.sh(x,y)>0.80))continue;
        // Preserve the genuine station glyph; don't paint on top of it.
        if(x>=27&&x<=53&&y>=19&&y<=38){metrics.maskedSigils++;continue}
        const row=Math.floor((y+1)/8),offset=(row&1)?10:0;
        const edgeX=(x+offset)%20,edgeY=(y+1)%8;
        let c;
        if(edgeX===0 || edgeY===0)c=[18,38,46];
        else if(edgeY===1)c=[59,84,88];
        else if(edgeX===1)c=[32,58,66];
        else c=[40,68,75];
        const stationMod=(d.id==='forge'||d.id==='merchant')?1:0;
        a[i]=clamp(c[0]+tint[0]*(stationMod?1:0.65));
        a[i+1]=clamp(c[1]+tint[1]);
        a[i+2]=clamp(c[2]+tint[2]);
        metrics.hubPixels++;
      }
      g.putImageData(im,0,0);
      metrics.hubAlcoves++;
    }catch(e){metrics.baselineFallbacks++;}
    metrics.active=true;
    return A;
  };
  const api={metrics,isEnabled,version:'6.7-visual-readability',get enabled(){return isEnabled()}};
  window.__AZ_VISUAL_RECOVERY=api;
  return api;
})();
