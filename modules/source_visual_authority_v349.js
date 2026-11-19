'use strict';
/* ANT//ZERO 30.49 — final source-render authority certificate.
 * This module adds no artwork. It verifies the final renderer chain and
 * exposes one audit that exercises both creature hit frames and the 24-kind
 * code-pixel ecology atlas.
 */
(()=>{
 if(window.__AZ_SOURCE_AUTHORITY349)return;
 if(!window.__AZ_HURT341||!window.__AZ_ECO_ATELIER347||!window.__AZ_DAMAGE336)
  throw Error('v349 expects source-locked actor and ecology renderers');
 const actor=Enemy?.prototype?.draw?.__azSourceAuthority341==='enemy';
 const queen=typeof Queen==='function'&&Queen.prototype.draw?.__azSourceAuthority341==='queen';
 if(!actor||!queen)throw Error('v349 final actor authority was bypassed');
 const stats={version:'30.49-source-visual-authority',actor,queen,audits:0,cases:0,failed:0,last:null};
 function publish(result){try{const d=document.documentElement.dataset;
  d.azSourceAuthority=stats.version;d.azSourceActor=String(actor);d.azSourceQueen=String(queen);
  if(result)d.azSourceAudit=JSON.stringify(result);
 }catch(_){}}
 async function audit(){
  const ecology=window.__AZ_ECO_ATELIER347.audit(),fail=[];
  const types=Object.keys(ENEMY||{}),sample=types.filter((_,i)=>i%Math.max(1,Math.floor(types.length/32))===0).slice(0,36);
  const states=[];for(const type of sample)states.push({type,ctor:()=>new Enemy(type,96,96,1)});
  states.push({type:'queen',ctor:()=>new Queen(96,96,1)});
  let cases=0;for(const entry of states)for(const face of[0,Math.PI/2]){cases++;
   const cv=document.createElement('canvas');cv.width=cv.height=192;const c=cv.getContext('2d',{willReadFrequently:true});
   try{const e=entry.ctor();Object.assign(e,{x:96,y:96,face,walk:1.2,spawnT:0,dead:false,flash:.12,invul:.1,state:'hurt',__azHurtT:.12,_mbHurtT:.12});
    e.draw(c);const state=window.__AZ_DAMAGE336.health(c.getImageData(0,0,192,192).data,192,192);if(state!=='ok')fail.push({type:entry.type,face,state});
   }catch(error){fail.push({type:entry.type,face,state:'throw',error:String(error?.message||error)})}
   if(cases%16===0)await new Promise(resolve=>setTimeout(resolve,0));
  }
  const creatures={cases,failed:fail.length,sample:fail.slice(0,12)};
  const result={version:stats.version,passed:ecology.failed===0&&creatures.failed===0,
   sourceOnly:true,newArtwork:0,protectedActors:['enemy','queen'],
   ecology:{cases:ecology.cases,unique:ecology.unique,failed:ecology.failed},
   creatures:{cases:creatures.cases,failed:creatures.failed}};
  stats.audits++;stats.cases+=ecology.cases+creatures.cases;stats.failed+=ecology.failed+creatures.failed;stats.last=result;
  publish(result);return result;
 }
 const api=Object.freeze({stats,audit});window.__AZ_SOURCE_AUTHORITY349=api;publish();
 const q=new URLSearchParams(location.search);if(q.get('sourceAudit')==='1')setTimeout(()=>audit().catch(error=>publish({passed:false,error:String(error)})),80);
})();
