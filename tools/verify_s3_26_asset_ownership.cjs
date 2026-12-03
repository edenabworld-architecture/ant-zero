#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),file=path.join(root,'S3_ASSET_OWNERSHIP.json');
if(!fs.existsSync(file))require('./build_s3_26_asset_ownership.cjs');
const r=JSON.parse(fs.readFileSync(file,'utf8'));
if(r.schema!=='ant-zero-s3-asset-ownership-v1')throw Error('S3-26 ownership schema mismatch');
if(!r.moduleCount||!r.modules?.length)throw Error('S3-26 runtime module list is empty');
if(r.missingStatic.length)throw Error('S3-26 missing static assets: '+r.missingStatic.join(', '));
const refs=JSON.stringify(r.staticReferences)+' '+JSON.stringify(r.dynamicRoots);
if(/assets\/player_candidates|art_sources\/|previews\//.test(refs))throw Error('S3-26 candidate/source path entered runtime ownership');
if(!Array.isArray(r.orphanCandidates)||!Array.isArray(r.exactDuplicateGroups))throw Error('S3-26 orphan/duplicate report missing');
if((r.missingOptional||[]).some(p=>!/\.(ttf|woff2?|otf)$/i.test(p)))throw Error('S3-26 non-font optional reference reported');
console.log(`S3-26 asset ownership OK: ${r.moduleCount} runtime modules, ${r.assetFiles} assets, ${r.ownedAssetFiles} owned, ${r.missingOptional?.length||0} optional font refs, ${r.orphanCandidates.length} non-runtime candidates reported`);
