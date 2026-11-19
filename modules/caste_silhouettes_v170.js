'use strict';
/* v17.0 — independent raster identity for all fifteen expedition castes. */
(function(){
 const VERSION='17.0-caste-silhouettes',lineages=['trap','bombard','needle','glide','shield'],roles=['worker','specialist','champion'];
 const manifest=[];for(const lineage of lineages)for(const role of roles)manifest.push({id:`x_${lineage}_${role}`,lineage,role,src:`assets/lineages_v170/${lineage}_${role}.webp`});
 const metrics={expected:15,loaded:0,failed:0,drawChecks:0,uniqueSources:0};
 function audit(){const api=window.__AZ_LINEAGES110,seen=new Set();metrics.loaded=0;metrics.failed=0;for(const a of manifest){const img=api?.artFor?.(a.lineage,a.role);if(img?.complete&&img.naturalWidth>0&&img.naturalHeight>0){metrics.loaded++;seen.add(new URL(img.src,location.href).pathname)}else metrics.failed++}metrics.uniqueSources=seen.size;return{...metrics,lazy:true,maxResident:api?.maxResident||3,ready:metrics.failed===0&&!(api?.pendingArt?.length)}}
 const draw0=Enemy.prototype.draw;Enemy.prototype.draw=function(c){const before=window.__AZ_LINEAGES110?.stats?.artDraws||0,out=draw0.apply(this,arguments);if(this.D?.lineage&&(window.__AZ_LINEAGES110?.stats?.artDraws||0)>before)metrics.drawChecks++;return out};
 const boot0=boot;boot=async function(){const out=await boot0.apply(this,arguments);if(window.AZ)window.AZ.version=VERSION;return out};
 window.__AZ_CASTE170={version:VERSION,lineages,roles,manifest,metrics,audit};
})();
