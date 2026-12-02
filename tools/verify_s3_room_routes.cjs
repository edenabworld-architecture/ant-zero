#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../modules/roaming_world.js'),'utf8');
const a=src.indexOf(' function shapeOf(shape)'),b=src.indexOf(' function create(kind,seed,player,options={})',a);
assert.ok(a>0&&b>a,'shipped roaming layout missing');
const rng=`function mulberry32(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}`;
const layout=vm.runInNewContext(`(function(){const CW=640,CH=360,mix=(seed,salt)=>((seed|0)^Math.imul(salt+1,0x45d9f3b))|0,rand=seed=>mulberry32(seed|0);${rng}${src.slice(a,b)}return layout})()`);
let branches=0,deadEnds=0,cycles=0;
for(const shape of [{cols:2,rows:2},{cols:3,rows:2},{cols:3,rows:3}])for(let seed=0;seed<256;seed++){
 const p=layout(seed,2,shape),seen=new Set([p.start]),todo=[p.start];
 for(let i=0;i<todo.length;i++)for(const n of p.adj[todo[i]])if(!seen.has(n)){seen.add(n);todo.push(n)}
 assert.equal(seen.size,p.count,'unreachable room');
 assert.ok(p.dist[p.goal]===Math.max(...p.dist),'goal not in furthest room');
 assert.ok(p.links.every(([u,v])=>Math.abs(u-v)===p.cols||Math.floor(u/p.cols)===Math.floor(v/p.cols)&&Math.abs(u-v)===1),'non-cardinal link');
 branches+=p.adj.some(x=>x.length>=3);deadEnds+=p.adj.some(x=>x.length===1);cycles+=p.links.length>=p.count;
}
assert.ok(branches>0&&deadEnds>0&&cycles>0,'branch, dead end or shortcut missing');
console.log(`S3-09 room routes OK: 768 layouts, ${branches} with branches, ${deadEnds} with dead ends, ${cycles} with shortcuts`);
