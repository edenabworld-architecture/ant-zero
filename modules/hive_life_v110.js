'use strict';
/* ANT//ZERO v11.0 — living headquarters pass.
 * Reuses the established native ant renderer and authored hub architecture.
 * Bounded courier routes, brood trains and pheromone traffic add readable life
 * without replacing any station art or duplicating station interactions.
 */
(function(){
 const ROUTES=[
  [[320,198],[300,268],[416,266],[526,262],[480,152],[435,96],[320,92]],
  [[112,252],[170,150],[320,198],[480,152],[526,262]],
  [[215,271],[320,198],[435,96],[320,92],[170,150]],
  [[320,92],[320,198],[112,252],[300,268],[416,266]]
 ];
 const SPRITES=['worker','worker','c_guard','c_ranged','npc_nurse','soldier'];
 const stats={enters:0,agents:0,updates:0,draws:0,signals:0};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:a));
 const point=(route,u)=>{const seg=Math.floor(u)%route.length,n=(seg+1)%route.length,t=u-Math.floor(u),a=route[seg],b=route[n];return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,a:Math.atan2(b[1]-a[1],b[0]-a[0])}};
 function build(s){const progress=Math.min(8,(Save.data?.stats?.wins||0)+(Save.data?.upg?.slot||0)),quality=window.__AZ_JUICE_PERF?.quality??2;
  const count=(quality===0?7:quality===1?11:15)+Math.min(3,progress);s.__azHiveLife=[];
  for(let i=0;i<count;i++)s.__azHiveLife.push({route:i%ROUTES.length,u:(i*.73)%ROUTES[i%ROUTES.length].length,
   speed:.07+(i%5)*.012,spr:SPRITES[i%SPRITES.length],scale:i%7===0?1.12:.82+(i%3)*.07,phase:i*.91,brood:i%8===0});
  stats.enters++;stats.agents=count;
 }
 const enter0=HubScene.prototype.enter;
 HubScene.prototype.enter=function(){const r=enter0.apply(this,arguments);build(this);return r};
 const update0=HubScene.prototype.update;
 HubScene.prototype.update=function(dt){const r=update0.apply(this,arguments),rm=!!Save.data?.opt?.reducedMotion;
  for(const a of this.__azHiveLife||[])a.u=(a.u+a.speed*dt*(rm?.35:1))%ROUTES[a.route].length;
  stats.updates++;return r;
 };
 const back0=HubScene.prototype.drawBack;
 HubScene.prototype.drawBack=function(c){if(back0)back0.apply(this,arguments);const t=this.t||0;c.save();
  for(let ri=0;ri<ROUTES.length;ri++){const route=ROUTES[ri];c.globalAlpha=.055+(ri%2)*.018;c.strokeStyle=ri%2?'#d1b56f':'#7ac9b4';c.lineWidth=2;c.setLineDash([2,5]);c.lineDashOffset=-(Save.data?.opt?.reducedMotion?0:t*(4+ri));c.beginPath();c.moveTo(route[0][0],route[0][1]);for(let i=1;i<route.length;i++)c.lineTo(route[i][0],route[i][1]);c.stroke();}
  c.setLineDash([]);for(const [x,y,col] of [[112,252,'#ffd781'],[300,268,'#85e6ce'],[416,266,'#ff9b6b'],[526,262,'#d3b2ff']]){const pulse=.5+.5*Math.sin(t*2+x*.03);c.globalAlpha=.08+.08*pulse;c.fillStyle=col;c.beginPath();c.ellipse(x,y,20+5*pulse,13+3*pulse,0,0,TAU);c.fill();}
  c.restore();
 };
 const front0=HubScene.prototype.drawFront;
 HubScene.prototype.drawFront=function(c){if(front0)front0.apply(this,arguments);const agents=this.__azHiveLife||[],t=this.t||0;c.save();
  for(const a of agents){const p=point(ROUTES[a.route],a.u);Spr.shadow(c,p.x,p.y+4,4.5*a.scale,1.8*a.scale,.22);const frame=Math.floor(t*7+a.phase)%2,s=Spr.ant(a.spr,p.a,t*9+a.phase,false,true);
   c.globalAlpha=.72;Spr.draw(c,s,p.x,p.y);if(a.brood){c.globalAlpha=.82;c.fillStyle='#f1d79b';c.beginPath();c.ellipse(p.x-Math.cos(p.a)*7,p.y-Math.sin(p.a)*7,3.2,2.2,p.a,0,TAU);c.fill();}
  }
  c.globalAlpha=.7;for(let i=0;i<6;i++){const x=320+Math.cos(t*.22+i*TAU/6)*56,y=198+Math.sin(t*.22+i*TAU/6)*34;c.fillStyle=i%2?'#ffe7a4':'#94edd5';c.fillRect(Math.round(x),Math.round(y),1,1);}
  c.restore();stats.draws++;
 };
 window.__AZ_HIVE_LIFE110={version:'11.0',stats,ROUTES,build};
})();
