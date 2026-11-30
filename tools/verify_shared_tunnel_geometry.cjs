'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const code=fs.readFileSync(path.resolve(__dirname,'../modules/shared_tunnel_geometry_v362.js'),'utf8'),ctx={window:{},Math};vm.runInNewContext(code,ctx);
const T=ctx.window.__AZ_TUNNEL_GEOMETRY362;assert.equal(typeof T.profile,'function');
for(const orientation of ['horizontal','vertical'])for(const reverse of [false,true]){const p=T.profile({length:204,center:180,widths:[55,47,55],seed:47,origin:130,orientation,reverse});
 const a=p.sample(0),b=p.sample(204),poly=p.polygon(8);assert.equal(a.half,55);assert.equal(b.half,55);assert(poly.length>=50);
 for(let u=0;u<=204;u++){const s=p.sample(u);assert(s.half>=40&&s.half<=60);if(u){const prev=p.sample(u-1);assert(Math.abs(s.center-prev.center)<=2&&Math.abs(s.half-prev.half)<=2)}}
 assert.equal(p.axis(0),reverse?333:130);assert.equal(p.axis(203),reverse?130:333);}
const x=T.profile({length:125,center:320,widths:[31,34,43],seed:9,origin:0,orientation:'vertical'}),y=T.profile({length:125,center:320,widths:[31,34,43],seed:9,origin:0,orientation:'vertical'});for(let u=0;u<125;u++)assert.deepEqual(x.sample(u),y.sample(u));
console.log('shared tunnel geometry OK: 4 directions, smooth aperture, deterministic outline');
