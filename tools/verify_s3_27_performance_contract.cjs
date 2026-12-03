#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'PLAY_ANT_ZERO_DIRECTIONAL.html'),'utf8');
const required=['modules/longrun_observer_v299.js','modules/frame_pacer.js'];
for(const rel of required)if(!html.includes(`<script src="${rel}"`)&&!html.includes(`<script src='${rel}'`))throw Error('S3-27 profiler is not loaded: '+rel);
const long=fs.readFileSync(path.join(root,'modules/longrun_observer_v299.js'),'utf8');
const pace=fs.readFileSync(path.join(root,'modules/frame_pacer.js'),'utf8');
for(const token of ['window.__AZ_LONGRUN299','performance?.memory?.usedJSHeapSize','UI.active','document.hidden','updateMs','worldMs','hudMs'])if(!long.includes(token))throw Error('S3-27 longrun contract missing: '+token);
for(const token of ['window.__AZ_FRAME_PACER','version:\'5.1-p95-raf\'','dtP95','cpuP95','jankRate','perf.mode'])if(!pace.includes(token))throw Error('S3-27 frame contract missing: '+token);
for(const forbidden of ['RunScene.prototype.update=','RunScene.prototype.enterNode=','Save.data=','Enemy.prototype.ai_'])if(long.includes(forbidden)||pace.includes(forbidden))throw Error('S3-27 profiler mutates gameplay path: '+forbidden);
console.log('S3-27 performance contract OK: longrun p95/heap and rAF pacing are loaded, inactive frames excluded, gameplay mutation absent');
