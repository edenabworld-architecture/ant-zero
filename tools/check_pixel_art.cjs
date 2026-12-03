#!/usr/bin/env node
'use strict';
// ANT//ZERO candidate art gate. It checks measurable pixel rules, not art approval.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'..');
const PROFILES=Object.freeze({
 actor:{width:96,height:96,maxColors:5,minPixels:100,maxCoverage:.8,margin:2},
 player:{width:88,height:88,maxColors:5,minPixels:100,maxCoverage:.8,margin:2},
 queen:{width:80,height:64,maxColors:10,minPixels:120,maxCoverage:.8,margin:1},
 ecology:{width:16,height:16,maxColors:5,minPixels:20,maxCoverage:.4,margin:1},
 gate:{width:80,height:70,minColors:24,maxColors:128,minPixels:100,maxCoverage:.72,margin:1}
});
const POSES=['idle','walk','attack','hurt'];
const signature=Buffer.from('89504e470d0a1a0a','hex');
const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc32(buffer){let c=0xffffffff;for(const v of buffer)c=crcTable[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0}
function decodePNG(file){
 const b=fs.readFileSync(file);if(b.length<45||!b.subarray(0,8).equals(signature))throw Error('PNG 서명 오류');
 let pos=8,ihdr=false,ended=false,w=0,h=0,parts=[];
 while(pos+12<=b.length){
  const len=b.readUInt32BE(pos),end=pos+12+len;
  if(len>256*1024*1024||end>b.length)throw Error('PNG 청크 길이 오류');
  const type=b.toString('ascii',pos+4,pos+8),body=b.subarray(pos+8,pos+8+len);
  if(crc32(b.subarray(pos+4,pos+8+len))!==b.readUInt32BE(pos+8+len))throw Error(type+' CRC 오류');
  if(type==='IHDR'){if(ihdr||len!==13)throw Error('IHDR 오류');ihdr=true;w=body.readUInt32BE(0);h=body.readUInt32BE(4);
   if(!w||!h||w*h>16_000_000)throw Error('PNG 치수 초과');
   if(body[8]!==8||body[9]!==6||body[10]!==0||body[11]!==0||body[12]!==0)throw Error('8비트 비인터레이스 RGBA PNG 필요');}
  else if(type==='IDAT')parts.push(body);
  else if(type==='IEND'){ended=true;pos=end;break}
  pos=end;
 }
 if(!ihdr||!ended||!parts.length||pos!==b.length)throw Error('PNG 청크 누락 또는 뒤쪽 데이터');
 const stride=w*4,raw=zlib.inflateSync(Buffer.concat(parts));
 if(raw.length!==(stride+1)*h)throw Error('PNG 픽셀 데이터 길이 오류');
 const rgba=Buffer.alloc(stride*h);
 for(let y=0;y<h;y++){
  const filter=raw[y*(stride+1)];if(filter>4)throw Error('PNG 필터 오류');
  const dst=y*stride,src=y*(stride+1)+1;
  for(let x=0;x<stride;x++){
   const a=x>=4?rgba[dst+x-4]:0,up=y?rgba[dst-stride+x]:0,leftUp=y&&x>=4?rgba[dst-stride+x-4]:0;
   const p=a+up-leftUp,pa=Math.abs(p-a),pb=Math.abs(p-up),pc=Math.abs(p-leftUp);
   const pred=filter===1?a:filter===2?up:filter===3?(a+up)>>1:filter===4?pa<=pb&&pa<=pc?a:pb<=pc?up:leftUp:0;
   rgba[dst+x]=(raw[src+x]+pred)&255;
  }
 }
 return{width:w,height:h,rgba};
}
function measure(im,box={x:0,y:0,width:im.width,height:im.height}){
 let pixels=0,minX=Infinity,minY=Infinity,maxX=-1,maxY=-1,soft=0,transparentRGB=0;
 const colors=new Set();
 for(let y=box.y;y<box.y+box.height;y++)for(let x=box.x;x<box.x+box.width;x++){
  const i=(y*im.width+x)*4,a=im.rgba[i+3];
  if(a!==0&&a!==255)soft++;
  if(!a){if(im.rgba[i]||im.rgba[i+1]||im.rgba[i+2])transparentRGB++;continue}
  pixels++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
  colors.add((im.rgba[i]<<16)|(im.rgba[i+1]<<8)|im.rgba[i+2]);
 }
 const bbox=pixels?{x:minX-box.x,y:minY-box.y,width:maxX-minX+1,height:maxY-minY+1}:null;
 return{pixels,colors:[...colors].sort((a,b)=>a-b),soft,transparentRGB,bbox,coverage:pixels/(box.width*box.height),
  center:bbox?{x:bbox.x+(bbox.width-1)/2,y:bbox.y+(bbox.height-1)/2}:null};
}
function checkImage(file,profile=PROFILES.actor,box){
 const im=decodePNG(file),area=box||{x:0,y:0,width:im.width,height:im.height},m=measure(im,area),errors=[];
 if(area.width!==profile.width||area.height!==profile.height)errors.push(`프레임 크기 ${area.width}×${area.height} (기준 ${profile.width}×${profile.height})`);
 if(!m.pixels||m.pixels<profile.minPixels)errors.push(`몸체 불투명 픽셀 ${m.pixels} (최소 ${profile.minPixels})`);
 if(m.coverage>=profile.maxCoverage)errors.push(`투명 여백 부족: 점유 ${(m.coverage*100).toFixed(1)}%`);
 if(profile.minColors&&m.colors.length<profile.minColors)errors.push(`불투명 색 ${m.colors.length}개 (최소 ${profile.minColors})`);
 if(m.colors.length>profile.maxColors)errors.push(`불투명 색 ${m.colors.length}개 (최대 ${profile.maxColors})`);
 if(m.soft)errors.push(`반투명 픽셀 ${m.soft}개 (허용 0)`);
 if(m.bbox){const b=m.bbox,q=profile.margin;
  if(b.x<q||b.y<q||b.x+b.width>area.width-q||b.y+b.height>area.height-q)errors.push(`프레임 잘림/여백 부족: 경계 ${JSON.stringify(b)} (최소 여백 ${q}px)`);
 }
 return{file,width:area.width,height:area.height,...m,errors};
}
function checkSet(dir,profile=PROFILES.actor){
 const frames=POSES.map(p=>{const f=path.join(dir,p+'.png');return fs.existsSync(f)?checkImage(f,profile):{file:f,errors:['필수 포즈 누락']}});
 const errors=frames.flatMap(f=>f.errors.map(e=>path.basename(f.file)+': '+e));
 const valid=frames.filter(f=>f.center);
 if(valid.length===4){
  const c=valid[0].center,colors=new Set(valid.flatMap(f=>f.colors));
  if(colors.size>profile.maxColors)errors.push(`4포즈 합집합 색 ${colors.size}개 (최대 ${profile.maxColors})`);
  for(const f of valid.slice(1))if(Math.abs(f.center.x-c.x)>12||Math.abs(f.center.y-c.y)>12)
   errors.push(`${path.basename(f.file)}: 정지형 대비 몸체 중심 편차 ${Math.round(f.center.x-c.x)},${Math.round(f.center.y-c.y)}px (최대 12px)`);
 }
 return{kind:'set',path:dir,frames,errors};
}
function checkAtlas(file,profile=PROFILES.actor,cell={width:profile.width,height:profile.height}){
 const im=decodePNG(file),errors=[],frames=[];
 if(cell.width!==profile.width||cell.height!==profile.height)errors.push(`셀 크기 ${cell.width}×${cell.height} (프로필 ${profile.width}×${profile.height})`);
 if(im.width%cell.width||im.height%cell.height)errors.push(`아틀라스 ${im.width}×${im.height}: 셀 ${cell.width}×${cell.height}로 나누어지지 않음`);
 else for(let y=0;y<im.height;y+=cell.height)for(let x=0;x<im.width;x+=cell.width){
  const m=measure(im,{x,y,...cell}),label=`셀 (${x/cell.width},${y/cell.height})`,e=[];
  if(!m.pixels)e.push('빈 셀');if(m.soft)e.push(`반투명 ${m.soft}px`);
  if(m.colors.length>profile.maxColors)e.push(`색 ${m.colors.length}개`);
  if(m.bbox&&(m.bbox.x<profile.margin||m.bbox.y<profile.margin||m.bbox.x+m.bbox.width>cell.width-profile.margin||m.bbox.y+m.bbox.height>cell.height-profile.margin))e.push('셀 경계 잘림');
  frames.push({label,...m,errors:e});errors.push(...e.map(v=>label+': '+v));
 }
 return{kind:'atlas',path:file,width:im.width,height:im.height,cell,frames,errors};
}
function approved(){
 const m=JSON.parse(fs.readFileSync(path.join(root,'assets/targets_v202/manifest.json'),'utf8'));
 const files=m.sprites.map(s=>checkImage(path.join(root,s.path),PROFILES.actor));
 files.push(checkImage(path.join(root,'assets/player/player/d00_walk_f0.png'),PROFILES.player));
 files.push(checkImage(path.join(root,'assets/hive_shared/queen_frail_priestess_pf80.png'),PROFILES.queen));
 const errors=files.flatMap(f=>f.errors.map(e=>path.relative(root,f.file)+': '+e));
 for(const dir of new Set(m.sprites.map(s=>path.dirname(s.path))))errors.push(...checkSet(path.join(root,dir),PROFILES.actor).errors.map(e=>path.relative(root,dir)+': '+e));
 return{kind:'approved',path:'approved manifest + player + queen',frames:files,errors};
}
function main(args=process.argv.slice(2)){
 const get=k=>args[args.indexOf(k)+1],has=k=>args.includes(k),name=has('--profile')?get('--profile'):'actor',profile=PROFILES[name];
 if(!profile)throw Error('알 수 없는 프로필: '+name);
 const modes=['--approved','--file','--set','--atlas'].filter(has);
 if(modes.length!==1)throw Error('사용: node tools/check_pixel_art.cjs --approved | --file PNG | --set 포즈폴더 | --atlas PNG [--cell 96x96] [--profile actor|player|queen] [--json]');
 let result;if(has('--approved'))result=approved();
 else if(has('--set'))result=checkSet(path.resolve(get('--set')),profile);
 else if(has('--atlas')){const match=(has('--cell')?get('--cell'):`${profile.width}x${profile.height}`).match(/^(\d+)x(\d+)$/i);
  if(!match||!+match[1]||!+match[2])throw Error('--cell 형식은 96x96');
  result=checkAtlas(path.resolve(get('--atlas')),profile,{width:+match[1],height:+match[2]});}
 else{const f=checkImage(path.resolve(get('--file')),profile);result={kind:'file',path:f.file,frames:[f],errors:f.errors}}
 if(has('--json'))console.log(JSON.stringify(result,null,2));
 else{console.log(`[${result.errors.length?'FAIL':'PASS'}] ${result.kind} ${result.path} · ${result.frames.length}프레임`);
  for(const f of result.frames)if(f.file)console.log(`  ${path.basename(f.file)} ${f.width}×${f.height} 색${f.colors.length} 불투명${f.pixels} 경계${f.bbox?`${f.bbox.width}×${f.bbox.height}`:'없음'}`);
  for(const e of result.errors)console.error('  ERROR '+e);
  console.log('수동 판정: 톱다운, 6다리·2더듬이·턱, 640×360 실화면 크기와 공격 동작');}
 if(result.errors.length)process.exitCode=1;
 return result;
}
if(require.main===module)try{main()}catch(e){console.error('픽셀 검사 실패: '+e.message);process.exitCode=2}
module.exports={PROFILES,decodePNG,measure,checkImage,checkSet,checkAtlas,approved,main};
