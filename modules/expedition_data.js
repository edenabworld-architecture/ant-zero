/* ANT//ZERO — EXPEDITION COLONIES (원정 상대 군체) · DESIGN DATA
 * Single source of truth: read by the game module (expedition_species.js) AND by the bestiary page.
 * Real-ant motifs are marked `real`; every game mechanic built on top is fantasy (`fantasy`).
 * Move keys `k` map to primitives in expedition_species.js (ring/lunge/volley/nova/lob/rain/rings/pull/
 * burrow/blink/beams/brand/guard/summon/horn/mirage/detonate/dark/ping/lobring).
 */
(function(){var TAU_=Math.PI*2;
window.AZ_EX_DATA={
version:'EX1.0',
order:['gehenna','mycel','tide','geode','abyss','echo','dune','rune','raider','venom','blast','rime'],
colonies:{

gehenna:{name:'게헨나 사슬 군체',short:'게헨나',sub:'지옥 · 화산 균열',tag:'불타는 사슬로 끌어당겨 불태우는 지옥의 간수들',
 color:'#ff6a1e',biome:'지옥',tier:5,rec:'권장 Lv 14+',
 real:'일부 대형 포네라아과 개미의 굵은 몸통과 낫형 큰턱, 화산 지대 개미의 내열 행동',
 fantasy:'균열에서 솟는 용암과 몸에 감긴 사슬, 낙인 폭발은 가상 설정',
 lore:'화산 아래 균열 도시에서 태어난 개미들. 몸의 균열 속 용암이 식으면 죽는다고 믿어 늘 불길을 품고 움직이며, 사로잡은 적은 사슬로 끌어와 간수의 앞에 세운다.',
 env:{name:'분출 균열',desc:'전투 중 바닥에서 용암 분출이 예고 후 솟아오른다. 분출 자리는 잠시 용암 웅덩이로 남는다.',zone:'lava',every:[5.5,8],r:20,life:4},
 drops:'용암 핵(자원), 게헨나 DNA',
 castes:{
  grunt:{id:'gehenna_grunt',name:'잿불 병사',role:'돌진 · 용암 흔적',hp:34,spd:50,dmg:6,r:5.5,xp:7,res:[0,2],
   look:'검붉은 갑각의 균열 틈에 주황 용암빛. 낫처럼 휜 큰턱.',
   moves:[{k:'lunge',name:'불씨 돌진',desc:'직선 예고 후 달려들며 지나간 자리에 불씨 웅덩이를 남긴다.',cd:[3.4,5],min:24,max:100,delay:.5,len:84,speed:230,dur:.3,dmg:1.2,trail:'lava',trailLife:2.2}],
   death:{k:'zone',zone:'lava',r:16,life:3,note:'죽으면 작은 용암 웅덩이'}},
  warrior:{id:'gehenna_warrior',name:'사슬 집행자',role:'끌어당김 · 용암 투척',hp:120,spd:42,dmg:12,r:7.5,xp:16,res:[2,4],
   look:'가시 돋은 복부, 뿔과 쇠사슬. 큰턱이 불꽃처럼 번뜩인다.',
   moves:[
    {k:'pull',name:'사슬 끌어당김',desc:'주황 원이 커지며 플레이어를 끌어온다. 끝에 근접하면 큰 피해 — 대시로 끊는다.',cd:[6,8],min:50,max:150,r:150,strength:70,dur:1.0,hitr:22,dmg:1.4,col:'#ff8a3a'},
    {k:'lob',name:'용암 투척',desc:'세 곳에 폭발 예고가 뜨고 착탄 지점이 용암 웅덩이가 된다.',cd:[5,7],min:40,max:170,delay:.95,count:3,r:16,spread:42,dmg:1.1,zone:'lava',life:3.2,col:'#ff6a1e'}]},
  lord:{id:'gehenna_lord',name:'게헨나의 간수',role:'균열 파동 · 낙인 · 지옥불',hp:540,spd:30,dmg:18,r:12.5,xp:90,res:[7,10],
   look:'거대한 후광 속 사슬과 뿔 달린 큰턱. 복부 전체가 용암 균열.',
   moves:[
    {k:'rings',name:'균열 파동',desc:'자신을 중심으로 세 줄기 불의 고리가 연이어 퍼진다. 고리 사이로 파고든다.',cd:[6,8],min:0,max:130,n:3,gap:.55,r0:34,step:30,wd:13,dmg:1.3,col:'#ff6a1e'},
    {k:'brand',name:'지옥의 낙인',desc:'플레이어를 따라다니는 표식. 마지막 순간에 고정되어 폭발한다 — 움직여서 떼어낸 뒤 벗어나라.',cd:[9,12],min:0,max:220,dur:2.3,lock:.55,r:36,dmg:2.0,col:'#ff3a1e'},
    {k:'lunge',name:'사슬 채찍 돌진',desc:'긴 돌진. 용암 흔적을 남긴다.',cd:[5,7],min:40,max:160,delay:.6,len:150,speed:300,dur:.5,dmg:1.6,trail:'lava',trailLife:3},
    {k:'nova',name:'지옥불 난사',desc:'(2페이즈) 불덩이 열네 발이 방사형으로 퍼진다.',cd:[8,10],min:0,max:200,hp:.5,delay:.8,n:14,spd:92,dmg:.6,col:'#ff7a2a',r:30},
    {k:'summon',name:'불씨 소환',desc:'(2페이즈) 잿불 병사 셋을 불러낸다.',cd:[14,18],min:0,max:250,hp:.5,type:'gehenna_grunt',n:3}]}
 }},

mycel:{name:'동충하초 균사 군체',short:'균사',sub:'숲 · 썩은 이끼 층',tag:'숙주를 조종하는 균사의 숲, 포자로 천천히 잠식',
 color:'#f2a23a',biome:'숲(균사)',tier:3,rec:'권장 Lv 8+',
 real:'동충하초(Ophiocordyceps)에 감염된 개미가 몸에서 자실체를 키우는 실제 생태',
 fantasy:'감염 개미 군단·포자 폭풍·균사 조종 능력은 가상 설정',
 lore:'숲 깊은 곳에서 포자에 감염된 개미들이 스스로의 의지를 잃고 군체의 일부가 되었다. 머리에서 솟은 버섯 자루가 포자를 흩뿌리며 숙주를 하나 더 늘린다.',
 env:{name:'포자 부유',desc:'전투 중 허공에서 포자 구름이 떠내려와 독과 감속 구름을 남긴다.',zone:'spore',every:[6,9],r:24,life:5},
 drops:'균사 포자(자원), 균사 DNA',
 castes:{
  grunt:{id:'mycel_grunt',name:'포자 숙주',role:'느린 접근 · 포자 구름',hp:30,spd:36,dmg:5,r:5.5,xp:6,res:[0,2],
   look:'올리브 몸통에 머리에서 솟은 주황 버섯 자루. 눈이 없다.',
   moves:[{k:'ring',name:'포자 터뜨리기',desc:'가까이 오면 작은 원이 예고되고 독과 둔화를 건다.',cd:[3,4.5],min:0,max:30,delay:.55,r:26,dmg:.8,status:'spore',col:'#f2c46a'}],
   death:{k:'zone',zone:'spore',r:22,life:4,note:'죽으면 포자 구름'}},
  warrior:{id:'mycel_warrior',name:'균사 조종자',role:'포자 사격 · 발아',hp:105,spd:34,dmg:11,r:7,xp:15,res:[2,4],
   look:'배에 큰 포자낭, 등에 세 개의 버섯 자루와 사슴뿔 같은 균사 가지.',
   moves:[
    {k:'volley',name:'포자 연발',desc:'조준선이 예고되고 독 포자 다섯 발이 부채꼴로 날아간다.',cd:[3.5,5],min:50,max:160,delay:.6,n:5,spread:.9,spd:104,dmg:.5,col:'#f2c46a',status:'venom',life:2.6,r:2.8},
    {k:'summon',name:'균사 발아',desc:'땅에서 포자 숙주 둘이 돋아난다.',cd:[10,13],min:0,max:220,type:'mycel_grunt',n:2}]},
  lord:{id:'mycel_lord',name:'동충하초의 군주',role:'자실체 개화 · 포자 폭풍 · 정신 부식',hp:500,spd:28,dmg:16,r:12,xp:85,res:[7,10],
   look:'머리와 복부에서 분홍 갓 버섯이 솟은 거대 개미. 몸이 반쯤 균사로 덮였다.',
   moves:[
    {k:'lob',name:'자실체 개화',desc:'다섯 곳에서 버섯이 솟아 폭발하며 포자 구름을 남긴다.',cd:[6,8],min:0,max:210,delay:1.05,count:5,r:18,spread:70,dmg:1.0,zone:'spore',life:5,col:'#e8a0d0'},
    {k:'nova',name:'포자 폭풍',desc:'열여섯 방향으로 독 포자가 퍼진다.',cd:[8,10],min:0,max:200,delay:.8,n:16,spd:80,dmg:.5,col:'#f2c46a',status:'venom',r:28,rot:.2},
    {k:'ring',name:'정신 부식',desc:'넓은 원 안에 있으면 둔화와 독에 걸린다.',cd:[9,12],min:0,max:90,delay:1.0,r:74,dmg:.9,status:'spore',col:'#e8a0d0'},
    {k:'summon',name:'숙주 군단',desc:'(2페이즈) 포자 숙주 셋과 균사 조종자 하나를 부른다.',cd:[14,18],min:0,max:250,hp:.5,type:'mycel_grunt',n:3}]}
 }},

tide:{name:'조수 갑각 군체',short:'조수',sub:'바닷가 · 갯벌과 파도',tag:'밀물과 함께 몰려오는 헤엄치는 개미들',
 color:'#7af0ff',biome:'바닷가',tier:3,rec:'권장 Lv 9+',
 real:'맹그로브 갯벌에서 헤엄치는 개미(Polyrhachis sokolova), 홍수 때 몸을 엮어 뗏목을 만드는 개미 행동',
 fantasy:'파도·소용돌이·조개 방패는 가상 설정',
 lore:'밀물이 들면 몸을 엮어 뗏목이 되고, 썰물이 지면 갯벌 속에서 창을 든다. 조개 껍질을 방패로 삼은 병사들이 파도를 타고 밀려온다.',
 env:{name:'밀물',desc:'주기적으로 물가 웅덩이가 번져 이동 속도를 늦춘다.',zone:'water',every:[6,9],r:30,life:6},
 drops:'진주 조각(자원), 조수 DNA',
 castes:{
  grunt:{id:'tide_grunt',name:'조개 운반꾼',role:'조개 방패 · 물 튀김',hp:36,spd:46,dmg:5.5,r:5.5,xp:7,res:[0,2],
   look:'청록 몸 위에 분홍 소라껍질을 얹었고 다리는 지느러미 모양.',passives:['frontBlock'],blockAmt:.45,
   moves:[{k:'lob',name:'물 튀기기',desc:'플레이어 위치에 물이 떨어져 웅덩이를 만든다.',cd:[4,6],min:30,max:130,delay:.65,count:1,r:15,spread:0,dmg:.9,zone:'water',life:4,col:'#7af0ff'}]},
  warrior:{id:'tide_warrior',name:'갯벌 창병',role:'창 돌진 · 물방울 포박',hp:115,spd:44,dmg:12,r:7.2,xp:16,res:[2,4],
   look:'지느러미 달린 갑옷, 등에 큰 소라껍질. 큰턱이 집게발처럼 벌어짐.',passives:['frontBlock'],blockAmt:.55,
   moves:[
    {k:'lunge',name:'조수 찌르기',desc:'긴 직선 돌진. 껍질로 정면 방어 중에는 측면을 노려라.',cd:[4,6],min:40,max:130,delay:.55,len:112,speed:280,dur:.4,dmg:1.35},
    {k:'volley',name:'물방울 포박',desc:'맞으면 이동이 느려지는 물방울 세 발.',cd:[5,7],min:50,max:150,delay:.55,n:3,spread:.6,spd:100,dmg:.5,col:'#bff8ff',status:'tangle',life:2.8,r:3}]},
  lord:{id:'tide_lord',name:'만조의 여왕',role:'해일 · 소용돌이 · 뗏목 군단',hp:520,spd:30,dmg:17,r:12.5,xp:88,res:[7,10],
   look:'산호 왕관과 산호색 가시, 분홍 소라 껍질이 복부를 덮은 거대한 개체.',passives:['frontBlock'],blockAmt:.35,
   moves:[
    {k:'beams',name:'해일',desc:'폭 넓은 물의 띠 세 줄이 쓸고 지나간다. 틈으로 빠져나가라.',cd:[7,9],min:0,max:240,n:3,fan:.55,len:360,w:40,delay:1.05,dmg:1.5,col:'#7af0ff'},
    {k:'pull',name:'소용돌이',desc:'넓은 반경의 물이 플레이어를 중심으로 끌어당긴다.',cd:[10,13],min:0,max:220,r:110,strength:80,dur:1.7,hitr:26,dmg:1.6,col:'#4fd0c8'},
    {k:'summon',name:'뗏목 군단',desc:'조개 운반꾼 셋이 올라탄다.',cd:[13,17],min:0,max:250,type:'tide_grunt',n:3},
    {k:'beams',name:'삼중 해일',desc:'(2페이즈) 해일이 다섯 줄로 늘어난다.',cd:[9,11],min:0,max:240,hp:.5,n:5,fan:.8,len:360,w:36,delay:1.0,dmg:1.4,col:'#7af0ff'}]}
 }},

geode:{name:'정동 수정 군체',short:'정동',sub:'심층 · 결정 동공',tag:'빛을 꺾어 쏘는 수정 갑옷의 심층 거주자들',
 color:'#58e0f0',biome:'심층',tier:4,rec:'권장 Lv 12+',
 real:'광물질을 몸에 두르는 개미 행동과 지하 깊은 곳의 굴 생활',
 fantasy:'수정 갑옷·빛 굴절 광선은 가상 설정',
 lore:'지하 깊은 정동(晶洞) 안에서 광물을 먹고 자란 개미. 갑각에 수정이 자라나 빛을 굴절시키며, 왕은 수정 파편으로 폭풍을 일으킨다.',
 env:{name:'결정 낙하',desc:'천장에서 수정이 떨어지며 착탄 지점에 결정 파편 구역이 남는다.',zone:'crystal',every:[5,8],r:16,life:3},
 drops:'정동 파편(자원), 수정 DNA',
 castes:{
  grunt:{id:'geode_grunt',name:'수정 일개미',role:'단단함 · 파편 폭발',hp:44,spd:38,dmg:5,r:5.5,xp:8,res:[0,2],
   look:'남보라 갑각에 수정 가시가 솟음. 더듬이 끝이 청록으로 빛난다.',passives:['armor'],armorAmt:.2,
   moves:[{k:'ring',name:'수정 박치기',desc:'바로 앞 작은 원 공격.',cd:[3,4.5],min:0,max:28,delay:.5,r:24,dmg:1.0,col:'#7ae8ff'}],
   death:{k:'nova',n:6,spd:70,dmg:.45,col:'#c7a8ff',note:'죽으면 파편 여섯 방'}},
  warrior:{id:'geode_warrior',name:'프리즘 병정',role:'프리즘 광선',hp:130,spd:32,dmg:12,r:7,xp:17,res:[2,4],passives:['armor'],armorAmt:.25,
   look:'몸마디마다 수정 띠와 분홍·청록 결정 가시.',
   moves:[{k:'beams',name:'프리즘 광선',desc:'세 줄기 광선이 예고 후 발사된다. 사이 빈틈으로 들어가라.',cd:[5,7],min:50,max:190,n:3,fan:.5,len:200,w:8,delay:.95,dmg:1.3,col:'#58e0f0',at:'player'},
         {k:'ring',name:'결정 파열',desc:'근접하면 수정이 터진다.',cd:[4,6],min:0,max:36,delay:.55,r:34,dmg:1.2,col:'#c7a8ff'}]},
  lord:{id:'geode_lord',name:'정동의 왕',role:'결정 폭풍 · 굴절 광선 · 면 방어',hp:560,spd:26,dmg:18,r:12.5,xp:95,res:[7,10],
   look:'몸 전체가 보라·분홍 거대 결정 가시로 덮인 왕. 왕관은 수정 다발.',passives:['armor'],armorAmt:.2,
   moves:[
    {k:'lob',name:'결정 폭풍',desc:'일곱 곳에 파편이 낙하하고 결정 구역을 남긴다.',cd:[6,8],min:0,max:210,delay:1.0,count:7,r:15,spread:90,dmg:1.0,zone:'crystal',life:3,col:'#c7a8ff'},
    {k:'beams',name:'회전 굴절광',desc:'다섯 줄 광선이 방사형으로 발사되고, 곧이어 반 칸 어긋난 두 번째 사격이 온다.',cd:[9,11],min:0,max:240,n:5,fan:TAU_,len:220,w:9,delay:1.1,dmg:1.3,col:'#58e0f0',rot:.63,twice:true,at:'self'},
    {k:'guard',name:'면 방어',desc:'수정 피부가 빛나는 동안 받는 피해가 크게 줄어든다. 방어가 풀릴 때를 노려라.',cd:[13,16],min:0,max:260,dr:.7,dur:3.5,col:'#58e0f0'}]}
 }},

abyss:{name:'심연 유인등 군체',short:'심연',sub:'어비스 · 빛 없는 바닥',tag:'빛으로 꾀어 어둠에서 물어뜯는 심연의 사냥꾼',
 color:'#5af0e0',biome:'어비스',tier:5,rec:'권장 Lv 16+',
 real:'심해 아귀의 유인등을 모티프로 삼은 상상 개미 — 실제 개미의 어두운 지하 생활에서 착안',
 fantasy:'발광 유인체·중력 우물·암전은 전부 가상 설정',
 lore:'빛이 닿지 않는 바닥에서 머리에 발광 유인등을 단 개미 무리. 먹이가 빛을 따라오면 어둠 속에서 순식간에 뒤를 잡는다. 군주는 빛마저 삼킨다.',
 env:{name:'수압 맥동',desc:'주기적으로 끌어당기는 어두운 구역이 생긴다.',zone:'void',every:[6,9],r:30,life:3.5},
 drops:'심연 진주(자원), 심연 DNA',
 castes:{
  grunt:{id:'abyss_grunt',name:'유인등 일개미',role:'빛으로 유인',hp:34,spd:40,dmg:5.5,r:5.5,xp:8,res:[0,2],
   look:'짙은 청흑 몸에 머리 앞의 발광 유인등, 몸에 청록 반점.',
   moves:[{k:'pull',name:'유인등 점멸',desc:'빛이 커지며 약하게 끌려온다. 끝에 근접하면 물린다.',cd:[5,7],min:30,max:110,r:90,strength:40,dur:1.1,hitr:20,dmg:1.1,col:'#5af0e0'}]},
  warrior:{id:'abyss_warrior',name:'심연 사냥꾼',role:'뒤잡기 순간이동',hp:115,spd:52,dmg:13,r:7,xp:17,res:[2,4],
   look:'지느러미 가시가 돋은 청흑 갑각, 열린 턱과 많은 눈.',
   moves:[{k:'blink',name:'뒤잡기',desc:'사라진 뒤 플레이어 등 뒤에 원이 뜨고 물어뜯는다. 원이 뜨면 즉시 벗어나라.',cd:[6,8],min:30,max:200,delay:.75,r:24,dmg:1.6,col:'#5af0e0'}]},
  lord:{id:'abyss_lord',name:'공허의 아귀',role:'중력 우물 · 촉수 · 암전',hp:600,spd:24,dmg:19,r:13,xp:100,res:[8,11],
   look:'촉수와 세 갈래 유인등, 지느러미 왕관의 거대한 심연 개체.',
   moves:[
    {k:'pull',name:'중력 우물',desc:'넓은 어둠이 플레이어를 끌어당긴다. 중심은 치명적.',cd:[9,12],min:0,max:240,r:130,strength:100,dur:2.2,hitr:30,dmg:2.0,col:'#1e6a86'},
    {k:'beams',name:'촉수 내리침',desc:'플레이어 방향으로 네 줄기 촉수가 예고 후 내리친다.',cd:[6,8],min:0,max:200,n:4,fan:.9,len:170,w:12,delay:.9,dmg:1.5,col:'#5af0e0',at:'player'},
    {k:'dark',name:'암전',desc:'시야가 어두워지고 유인등만 보인다.',cd:[16,20],min:0,max:260,dur:5},
    {k:'blink',name:'심연 급습',desc:'뒤잡기를 추가로 사용한다.',cd:[7,9],min:30,max:260,hp:.5,delay:.7,r:30,dmg:1.9,col:'#5af0e0'}]}
 }},

echo:{name:'소리없는 굴 군체',short:'굴',sub:'동굴 · 눈먼 개미 굴',tag:'움직임만 듣는 눈먼 사냥꾼, 멈춰서 숨을 곳',
 color:'#cfe6ff',biome:'동굴',tier:3,rec:'권장 Lv 10+',
 real:'동굴·지하에 사는 색소 없는 맹목 개미들의 흰 몸과 긴 더듬이',
 fantasy:'진동·음파로 사냥하는 능력은 가상 설정',
 lore:'눈이 퇴화한 흰 개미들. 더듬이로 진동을 읽어, 움직이는 모든 것을 정확히 찾아낸다. 가만히 서 있는 자만 그들의 소리를 피할 수 있다.',
 env:{name:'낙반',desc:'천장에서 돌이 떨어져 착탄 지점에 잠시 파편이 남는다.',zone:'sand',every:[6,9],r:16,life:2.5},
 drops:'동굴 이끼(자원), 굴 DNA',
 castes:{
  grunt:{id:'echo_grunt',name:'소리잡이',role:'음파 — 움직이면 맞는다',hp:28,spd:44,dmg:5.5,r:5.5,xp:7,res:[0,2],
   look:'창백한 은백색 몸, 눈 없이 긴 더듬이와 음파 무늬.',
   moves:[{k:'ping',name:'음파 탐지',desc:'원이 퍼지는 동안 움직이고 있으면 피해. 멈춰 서 있으면 피한다.',cd:[4,6],min:0,max:120,r:80,delay:1.0,dmg:1.3,col:'#cfe6ff'}]},
  warrior:{id:'echo_warrior',name:'굴 사냥꾼',role:'비명 · 낙하 기습',hp:110,spd:54,dmg:12,r:7,xp:16,res:[2,4],
   look:'가시털이 돋은 긴 다리, 은빛 갑각, 더듬이 끝 발광.',
   moves:[
    {k:'ring',name:'절규',desc:'가까운 범위의 충격파. 맞으면 둔화.',cd:[4,6],min:0,max:60,delay:.55,r:56,dmg:1.1,status:'tangle',col:'#e8e2f2'},
    {k:'burrow',name:'천장 낙하',desc:'모습을 감추고 플레이어 머리 위에 원이 떠오른 뒤 떨어진다.',cd:[8,11],min:60,max:240,dur:1.1,delay:.75,r:28,dmg:1.6,col:'#cfe6ff'}]},
  lord:{id:'echo_lord',name:'침묵의 여왕',role:'공명 · 거미줄 · 낙반',hp:500,spd:38,dmg:16,r:12,xp:84,res:[7,10],
   look:'가시털 갑각과 달무리 같은 음파 고리를 두른 거대한 흰 개체.',
   moves:[
    {k:'ping',name:'공명',desc:'큰 음파가 두 번 연달아 퍼진다 — 두 번 모두 멈춰 있어야 한다.',cd:[7,9],min:0,max:200,r:120,delay:1.1,dmg:1.6,n:2,gap:1.0,col:'#cfe6ff'},
    {k:'lob',name:'굴 거미줄',desc:'네 곳에 거미줄이 떨어져 이동을 막는다.',cd:[8,10],min:0,max:210,delay:.9,count:4,r:20,spread:70,dmg:.6,zone:'web',life:5,col:'#e8e2f2'},
    {k:'rain',name:'낙반',desc:'천장에서 돌이 연달아 떨어진다.',cd:[10,13],min:0,max:260,count:12,over:3,r:13,delay:.8,dmg:1.1,zone:'sand',life:2,col:'#c8c2d2',around:'player'}]}
 }},

dune:{name:'은빛 모래 군체',short:'사막',sub:'작열사막 · 신기루 평원',tag:'열기 속을 질주하는 은빛 개미와 꿀단지 대공',
 color:'#ffb040',biome:'작열사막',tier:4,rec:'권장 Lv 12+',
 real:'사하라 은개미(Cataglyphis)의 은빛 털과 초고속 질주, 꿀단지개미(Myrmecocystus)의 부푼 배',
 fantasy:'신기루 분신·모래 잠복·꿀 지대는 가상 설정',
 lore:'낮 사막의 가장 뜨거운 시각에만 사냥하는 은빛 개미들. 신기루 속에 분신을 흘리고 모래에 숨는다. 군주는 꿀을 가득 채운 배를 짊어진 대공이다.',
 env:{name:'열풍',desc:'뜨거운 모래바람이 불어 모래 파편 구역이 흩뿌려진다.',zone:'sand',every:[5,8],r:22,life:3},
 drops:'사막 호박(자원), 사막 DNA',
 castes:{
  grunt:{id:'dune_grunt',name:'은빛 질주자',role:'초고속 돌진',hp:22,spd:78,dmg:5,r:5.2,xp:6,res:[0,2],
   look:'은백색 털로 반짝이는 가늘고 긴 몸과 긴 다리.',
   moves:[{k:'lunge',name:'열기 질주',desc:'매우 빠른 직선 돌진. 예고가 짧다.',cd:[3,4],min:30,max:150,delay:.35,len:130,speed:380,dur:.35,dmg:1.1}]},
  warrior:{id:'dune_warrior',name:'신기루 병정',role:'분신 · 모래 잠복',hp:100,spd:55,dmg:11,r:6.8,xp:15,res:[2,4],
   look:'은빛 몸통에 꼬리처럼 뻗은 뾰족한 복부.',
   moves:[
    {k:'mirage',name:'신기루 분신',desc:'피해를 주지 않는 분신 둘을 흘린다. 진짜를 구별하라.',cd:[9,12],min:0,max:260,n:2,life:5},
    {k:'burrow',name:'모래 잠복',desc:'모래 속으로 사라진 뒤 플레이어 발밑에서 솟는다.',cd:[6,8],min:50,max:220,dur:1.3,delay:.7,r:26,dmg:1.5,col:'#ffd890'}]},
  lord:{id:'dune_lord',name:'꿀단지 대공',role:'꿀 지대 · 모래폭풍 · 열파',hp:560,spd:28,dmg:17,r:13,xp:92,res:[8,11],
   look:'금빛 꿀로 부푼 투명 복부와 황금 왕관을 단 거대 개체.',
   moves:[
    {k:'lob',name:'꿀 투척',desc:'끈적한 꿀 웅덩이 넷. 밟으면 크게 느려진다.',cd:[6,8],min:0,max:210,delay:1.0,count:4,r:20,spread:64,dmg:.7,zone:'honey',life:6,col:'#f2a83a'},
    {k:'rain',name:'모래폭풍',desc:'모래 폭발이 연달아 터진다.',cd:[10,13],min:0,max:260,count:14,over:4,r:12,delay:.8,dmg:1.0,zone:'sand',life:2,col:'#ffd890',around:'player'},
    {k:'rings',name:'열파',desc:'두 줄기 열의 고리.',cd:[8,10],min:0,max:140,n:2,gap:.6,r0:38,step:34,wd:13,dmg:1.3,col:'#ffb040'},
    {k:'summon',name:'은빛 군단',desc:'(2페이즈) 은빛 질주자 셋.',cd:[13,17],min:0,max:250,hp:.5,type:'dune_grunt',n:3}]}
 }},

rune:{name:'마나 룬 군체',short:'마나',sub:'마나의 숲 · 룬 나무 군락',tag:'마나가 맺힌 룬을 새기는 마법 개미',
 color:'#c07af0',biome:'마나의 숲',tier:4,rec:'권장 Lv 13+',
 real:'꽃가루와 꿀을 모으는 숲 개미의 생활과 날개 달린 번식개체',
 fantasy:'마나 룬·마법진·유성우는 전부 가상 설정',
 lore:'마나가 응결한 숲에서 개미들은 꽃잎과 마나 결정을 몸에 새긴다. 병정은 마법진을 엮고, 군주는 하늘에서 별을 떨어뜨린다.',
 env:{name:'마나 변이',desc:'바닥에서 룬 마법진이 번쩍이며 폭발한다.',zone:'rune',every:[5,7.5],r:20,life:2},
 drops:'마나 가루(자원), 룬 DNA',
 castes:{
  grunt:{id:'rune_grunt',name:'룬 견습',role:'마나 탄',hp:28,spd:40,dmg:5,r:5.2,xp:7,res:[0,2],
   look:'보랏빛 갑각, 등에 꽃잎처럼 핀 마나 결정과 룬 한 점.',
   moves:[{k:'volley',name:'마나 탄',desc:'느린 보라색 구체.',cd:[3,4.5],min:50,max:150,delay:.5,n:1,spread:0,spd:70,dmg:.8,col:'#c07af0',life:3,r:3.4}]},
  warrior:{id:'rune_warrior',name:'룬 직조사',role:'마법진 · 마나 연탄',hp:100,spd:36,dmg:11,r:7,xp:16,res:[2,4],
   look:'작은 날개와 세 점의 룬, 마디진 복부.',
   moves:[
    {k:'lob',name:'마법진',desc:'세 곳에 룬 진이 그려지고 잠시 뒤 폭발한다.',cd:[5,7],min:40,max:180,delay:1.3,count:3,r:22,spread:60,dmg:1.3,col:'#a07ae8',zone:'rune',life:1},
    {k:'volley',name:'마나 연탄',desc:'세 발의 마나 구체.',cd:[4,6],min:60,max:170,delay:.55,n:3,spread:.5,spd:80,dmg:.7,col:'#c07af0',life:3,r:3.4}]},
  lord:{id:'rune_lord',name:'마나의 대마도사',role:'유성우 · 마나 폭발 · 마법진 포위',hp:540,spd:28,dmg:17,r:12.5,xp:95,res:[8,11],
   look:'커다란 날개와 금빛 마법 왕관, 다섯 개의 룬이 몸을 감싸는 군주.',
   moves:[
    {k:'rain',name:'유성우',desc:'하늘에서 마법 폭발이 연달아 떨어진다.',cd:[9,12],min:0,max:260,count:10,over:3.5,r:22,delay:.9,dmg:1.5,zone:'rune',life:1,col:'#c07af0',around:'player'},
    {k:'nova',name:'마나 폭발',desc:'열여덟 방향의 마나 탄이 회전하며 퍼진다.',cd:[8,10],min:0,max:220,delay:.8,n:18,spd:84,dmg:.55,col:'#c07af0',r:30,rot:.17},
    {k:'lobring',name:'마법진 포위',desc:'플레이어를 둘러싼 원형 마법진이 닫힌다. 가운데 빈틈으로.',cd:[10,13],min:0,max:240,n:8,ringr:54,delay:1.2,r:20,dmg:1.4,col:'#ffe08a',center:true}]}
 }},

raider:{name:'약탈 사슬 군체',short:'약탈',sub:'전쟁개미 인근 · 습격 야영지',tag:'다른 군체를 습격해 포로를 부리는 약탈자',
 color:'#ff4a2a',biome:'전쟁 전선',tier:4,rec:'권장 Lv 12+',
 real:'다른 개미 군체를 습격해 번데기를 훔쳐 노예로 부리는 노예사냥개미(Polyergus)와 호전적 불독개미',
 fantasy:'포획 그물·전쟁 나팔·군기 지대는 가상 설정',
 lore:'전쟁개미 군체 인근에 야영지를 세운 약탈 부족. 전리품 뼈와 군기를 몸에 두르고, 습격으로 얻은 포로를 앞세워 돌진한다.',
 env:{name:'화살 세례',desc:'먼 곳에서 날아오는 화살 구역이 예고와 함께 내리꽂힌다.',zone:'fire',every:[6,9],r:20,life:2},
 drops:'전리품(자원), 약탈 DNA',
 castes:{
  grunt:{id:'raider_grunt',name:'약탈병',role:'빠른 달려들기',hp:38,spd:56,dmg:7,r:5.5,xp:8,res:[0,2],
   look:'갈색 몸통에 갈고리 큰턱, 목걸이처럼 건 전리품 뼈.',
   moves:[{k:'lunge',name:'약탈 돌진',desc:'짧고 빠른 직선 돌진.',cd:[3.5,5],min:30,max:120,delay:.45,len:96,speed:300,dur:.32,dmg:1.3}]},
  warrior:{id:'raider_warrior',name:'노예 사냥꾼',role:'그물 · 전쟁 나팔',hp:130,spd:44,dmg:13,r:7.2,xp:17,res:[2,4],
   look:'어깨 장갑판, 전리품 뼈 목걸이, 등에 꽂은 붉은 군기.',
   moves:[
    {k:'volley',name:'포획 그물',desc:'빠른 그물 하나. 맞으면 오래 느려진다.',cd:[6,8],min:60,max:170,delay:.6,n:1,spread:0,spd:150,dmg:.6,col:'#e8dcb0',status:'tangle',tangleT:2.4,life:2,r:4},
    {k:'horn',name:'약탈 나팔',desc:'주변 아군이 잠시 빨라지고 약탈병 둘이 합류.',cd:[11,14],min:0,max:240,dur:4,type:'raider_grunt',n:2}]},
  lord:{id:'raider_lord',name:'약탈 대장',role:'연속 돌진 · 군기 · 호령',hp:580,spd:36,dmg:19,r:12.5,xp:95,res:[8,11],
   look:'갑옷판, 큼직한 붉은 군기와 뼈 왕관을 쓴 대장 개체.',
   moves:[
    {k:'lunge',name:'연속 돌진',desc:'예고 후 두 번 연속 돌진한다.',cd:[6,8],min:50,max:200,delay:.6,len:180,speed:320,dur:.55,dmg:1.7,chain:2},
    {k:'ring',name:'군기 내리치기',desc:'넓은 원 폭발. 바닥에 군기 지대가 남아 아군을 강화한다.',cd:[8,10],min:0,max:90,delay:.85,r:62,dmg:1.6,col:'#ff4a2a',zone:'banner',life:6},
    {k:'horn',name:'호령',desc:'아군이 빨라지고 노예 사냥꾼이 합류(2페이즈에서 강화).',cd:[13,16],min:0,max:260,dur:5,type:'raider_warrior',n:1}]}
 }},

venom:{name:'개미산 군체',short:'개미산',sub:'산성 늪 · 부식 소굴',tag:'독액과 개미산을 뿜는 푸른 갑각 사수들',
 color:'#b8ff2a',biome:'산성 늪',tier:4,rec:'권장 Lv 11+',
 real:'개미산(포름산)을 뿜어 방어하는 포르미카아과 개미',
 fantasy:'산성 웅덩이·부식 파동은 가상 설정',
 lore:'산성 늪 속에 군체를 튼 푸른 개미들. 복부에 개미산을 가득 채워 멀리서 뿜어 적을 녹인다.',
 env:{name:'산성 비',desc:'주기적으로 산성 웅덩이가 떨어져 바닥을 부식시킨다.',zone:'acid',every:[5,8],r:20,life:4.5},
 drops:'개미산 주머니(자원), 산 DNA',
 castes:{
  grunt:{id:'venom_grunt',name:'산 분사병',role:'산 웅덩이',hp:30,spd:42,dmg:5,r:5.2,xp:7,res:[0,2],
   look:'남색 몸통, 라임색 독낭 복부와 독액 방울.',
   moves:[{k:'lob',name:'산 분사',desc:'발치에 산 웅덩이를 만든다.',cd:[3.5,5],min:30,max:140,delay:.6,count:1,r:15,spread:0,dmg:.9,zone:'acid',life:4,col:'#b8ff2a'}]},
  warrior:{id:'venom_warrior',name:'개미산 사수',role:'산탄 · 웅덩이',hp:100,spd:38,dmg:11,r:7,xp:16,res:[2,4],
   look:'가시 달린 푸른 갑각에 큰 독낭과 독액 방울이 흐름.',
   moves:[
    {k:'volley',name:'산탄',desc:'독액 일곱 발이 넓게 퍼진다.',cd:[4,6],min:50,max:150,delay:.55,n:7,spread:1.25,spd:96,dmg:.4,col:'#b8ff2a',status:'venom',life:2.4,r:2.6},
    {k:'lob',name:'산 웅덩이',desc:'두 곳에 웅덩이 폭발.',cd:[6,8],min:40,max:170,delay:.85,count:2,r:17,spread:38,dmg:.9,zone:'acid',life:4.5,col:'#b8ff2a'}]},
  lord:{id:'venom_lord',name:'산의 여왕',role:'산성 비 · 부식 파동 · 연속 투척',hp:520,spd:28,dmg:17,r:12.5,xp:88,res:[7,10],
   look:'검푸른 갑각에 형광 라임색 독낭이 크게 빛나는 여왕.',
   moves:[
    {k:'rain',name:'산성 비',desc:'산 방울이 연달아 떨어져 웅덩이로 남는다.',cd:[9,12],min:0,max:260,count:16,over:4,r:16,delay:.8,dmg:.8,zone:'acid',life:4,col:'#b8ff2a',around:'arena'},
    {k:'rings',name:'부식 파동',desc:'독이 묻은 고리 두 줄이 퍼진다.',cd:[8,10],min:0,max:140,n:2,gap:.6,r0:36,step:32,wd:13,dmg:1.1,col:'#b8ff2a',status:'venom'},
    {k:'lob',name:'연속 투척',desc:'다섯 곳에 산 폭발.',cd:[6,8],min:0,max:220,delay:.9,count:5,r:16,spread:70,dmg:.9,zone:'acid',life:4,col:'#b8ff2a'}]}
 }},

blast:{name:'폭발개미 군체',short:'폭발',sub:'화약 균열 · 폭파 구역',tag:'죽을 때 몸을 터뜨리는 폭발개미 군단',
 color:'#ffb020',biome:'화약 균열',tier:3,rec:'권장 Lv 10+',
 real:'위협받으면 몸을 터뜨려 적에게 끈끈한 독액을 뿌리는 폭발개미(Camponotus saundersi)의 자폭 행동',
 fantasy:'연쇄 폭발·융단폭격·사후 폭탄은 가상 설정',
 lore:'몸 속에 선물한 독액 주머니를 터뜨려 군체를 지키는 개미들. 폭발은 최후의 영예다. 군체가 클수록 터지는 소리도 크다.',
 env:{name:'자연 발화',desc:'화약 균열에서 폭발이 예고와 함께 터진다.',zone:'fire',every:[4.5,7],r:22,life:2.5},
 drops:'화약 가루(자원), 폭발 DNA',
 castes:{
  grunt:{id:'blast_grunt',name:'자폭 일개미',role:'접근 후 자폭',hp:20,spd:70,dmg:0,r:5.2,xp:6,res:[0,2],
   look:'노랑 위험 줄무늬 복부, 오렌지 몸통.',
   moves:[{k:'detonate',name:'자폭',desc:'달려오며 몸이 빨갛게 깜빡이다 폭발한다. 거리를 벌려 피한다.',cd:[2,3],min:0,max:60,delay:.85,r:40,dmg:2.4,col:'#ff7a2a'}]},
  warrior:{id:'blast_warrior',name:'화약 병정',role:'폭탄 투척 · 사후 폭발',hp:120,spd:36,dmg:12,r:8,xp:16,res:[2,4],
   look:'크게 부푼 복부에 균열과 김, 노랑 경고 줄무늬.',
   moves:[{k:'lob',name:'폭탄 투척',desc:'두 곳에 폭발. 직격하면 큰 피해.',cd:[5,7],min:50,max:180,delay:1.1,count:2,r:26,spread:50,dmg:1.8,col:'#ffb020'}],
   death:{k:'blast',r:34,dmg:1.5,delay:.6,col:'#ffb020',note:'죽은 자리에서 잠시 뒤 폭발'}},
  lord:{id:'blast_lord',name:'폭탄 대모',role:'융단폭격 · 폭탄 새끼 · 최후 폭발',hp:540,spd:26,dmg:17,r:13.5,xp:90,res:[8,11],
   look:'크게 부푼 금빛 복부, 균열과 김, 왕관 모양 경고 줄무늬.',
   moves:[
    {k:'rain',name:'융단폭격',desc:'연달아 열두 번의 폭발.',cd:[9,12],min:0,max:260,count:12,over:3,r:24,delay:.85,dmg:1.5,zone:'fire',life:1.5,col:'#ffb020',around:'arena'},
    {k:'summon',name:'폭탄 새끼',desc:'자폭 일개미 셋을 내보낸다.',cd:[10,13],min:0,max:260,type:'blast_grunt',n:3},
    {k:'lob',name:'폭탄 투척',desc:'세 곳에 폭발.',cd:[6,8],min:0,max:220,delay:1.0,count:3,r:26,spread:60,dmg:1.7,col:'#ffb020'}],
   death:{k:'blast',r:72,dmg:2.4,delay:1.3,col:'#ff7a2a',note:'쓰러진 뒤 큰 폭발 — 거리를 벌려라'}}
 }},

rime:{name:'서리 방패 군체',short:'서리',sub:'빙하 · 동결 협곡',tag:'방패머리로 문을 막는 얼음의 수호병',
 color:'#9ae8ff',biome:'빙하',tier:3,rec:'권장 Lv 10+',
 real:'납작한 방패 모양 머리로 굴 입구를 틀어막는 방패머리개미(Cephalotes)',
 fantasy:'서리 갑각·얼음벽·눈보라는 가상 설정',
 lore:'얼어붙은 협곡에서 서리 결정이 자란 방패머리 개미들. 정면에서 오는 공격을 막아내고, 군주는 눈보라 속에서 빙하를 끌어온다.',
 env:{name:'서리 확산',desc:'바닥에 서리 구역이 번져 이동을 방해한다.',zone:'frost',every:[5,8],r:26,life:5},
 drops:'서리 결정(자원), 서리 DNA',
 castes:{
  grunt:{id:'rime_grunt',name:'얼음 방패병',role:'정면 방어 · 방패 돌진',hp:46,spd:38,dmg:6,r:5.8,xp:8,res:[0,2],
   look:'얼음 푸른 몸통, 둥근 방패 머리와 서리 가시.',passives:['frontBlock'],blockAmt:.3,
   moves:[{k:'lunge',name:'방패 돌진',desc:'짧은 돌진. 맞으면 둔화.',cd:[3.5,5],min:20,max:90,delay:.5,len:66,speed:240,dur:.3,dmg:1.1,status:'tangle'}]},
  warrior:{id:'rime_warrior',name:'빙벽 수호병',role:'동결 파동 · 얼음 파편',hp:140,spd:30,dmg:12,r:7.5,xp:17,res:[2,4],
   look:'큼직한 방패 머리와 얼음 가시 띠를 두른 병정.',passives:['frontBlock'],blockAmt:.25,
   moves:[
    {k:'ring',name:'동결 파동',desc:'원 안에 있으면 얼어붙는다.',cd:[5,7],min:0,max:60,delay:.7,r:52,dmg:1.1,status:'tangle',col:'#9ae8ff',zone:'frost',life:3},
    {k:'volley',name:'얼음 파편',desc:'세 발. 맞으면 느려진다.',cd:[4,6],min:50,max:150,delay:.55,n:3,spread:.5,spd:100,dmg:.55,col:'#d0f0ff',status:'tangle',life:2.6,r:3}]},
  lord:{id:'rime_lord',name:'서리 왕',role:'눈보라 · 빙하 돌진 · 동결 폭발',hp:560,spd:26,dmg:18,r:13,xp:96,res:[8,11],
   look:'가시처럼 솟은 서리 결정, 하얀 갑각의 거대한 방패 머리.',passives:['frontBlock'],blockAmt:.2,
   moves:[
    {k:'rain',name:'눈보라',desc:'얼음 파편이 연달아 떨어지고 서리 구역이 남는다.',cd:[9,12],min:0,max:260,count:12,over:3.5,r:20,delay:.85,dmg:1.0,zone:'frost',life:5,col:'#d0f0ff',around:'player'},
    {k:'lunge',name:'빙하 돌진',desc:'긴 돌진, 서리 흔적.',cd:[6,8],min:60,max:240,delay:.7,len:220,speed:300,dur:.7,dmg:1.7,trail:'frost',trailLife:4},
    {k:'rings',name:'동결 폭발',desc:'얼음의 고리 둘.',cd:[8,10],min:0,max:140,n:2,gap:.6,r0:36,step:32,wd:13,dmg:1.2,col:'#9ae8ff',status:'tangle'},
    {k:'summon',name:'수호병 소집',desc:'(2페이즈) 빙벽 수호병 둘.',cd:[14,18],min:0,max:260,hp:.5,type:'rime_warrior',n:2}]}
 }}
}};
})();

/* ---- RARE INDIVIDUALS: one per colony, ~4~6% spawn in spawnSet(layer>=2), announced on arrival ---- */
(function(){
var C=window.AZ_EX_DATA.colonies;
function R(f,o){o.rare=true;o.xp=o.xp||60;o.res=[5,8];C[f].castes.rare=o}
R('gehenna',{id:'gehenna_rare',name:'백열의 형리',role:'3연속 돌진 · 낙인',hp:330,spd:44,dmg:15,r:9.5,rarity:'희귀 · 처형인',
 look:'용암이 식지 않아 백열로 빛나는 개체. 사슬이 열 가닥이나 감겨 있다.',
 moves:[{k:'lunge',name:'삼연 돌진',desc:'예고 후 세 번 연달아 돌진하며 용암 흔적을 남긴다.',cd:[6,8],min:50,max:200,delay:.5,len:140,speed:330,dur:.4,dmg:1.4,chain:3,trail:'lava',trailLife:3},
        {k:'brand',name:'백열 낙인',desc:'낙인이 더 빨리 확정된다.',cd:[10,13],min:0,max:220,dur:1.9,lock:.5,r:32,dmg:1.8,col:'#ffd070'}]});
R('mycel',{id:'mycel_rare',name:'개화한 숙주',role:'포자 개화 · 군단',hp:300,spd:30,dmg:13,r:10,rarity:'희귀 · 만개',
 look:'온몸이 분홍 갓 버섯으로 덮여 만개한 숙주. 눈에 띄게 느리다.',
 moves:[{k:'nova',name:'만개',desc:'스무 방향으로 포자를 퍼뜨린다.',cd:[7,9],min:0,max:200,delay:.9,n:20,spd:70,dmg:.45,col:'#ff9ac8',status:'venom',r:30,rot:.15},
        {k:'summon',name:'숙주 행렬',desc:'숙주 넷을 일으킨다.',cd:[11,14],min:0,max:240,type:'mycel_grunt',n:4}]});
R('tide',{id:'tide_rare',name:'진주 파수',role:'진주 방어 · 해일',hp:340,spd:34,dmg:14,r:10,rarity:'희귀 · 진주',passives:['frontBlock'],blockAmt:.6,
 look:'진주빛 소라 갑옷을 두른 파수. 정면은 거의 뚫리지 않는다.',
 moves:[{k:'guard',name:'진주 장벽',desc:'잠시 받는 피해가 크게 줄어든다.',cd:[10,13],min:0,max:260,dr:.65,dur:3,col:'#ffe8f4'},
        {k:'beams',name:'진주 해일',desc:'세 줄기 해일.',cd:[6,8],min:0,max:240,n:3,fan:.6,len:340,w:34,delay:.95,dmg:1.4,col:'#ffe8f4'}]});
R('geode',{id:'geode_rare',name:'자수정 거신',role:'굴절광 연사 · 낙하',hp:360,spd:26,dmg:16,r:10.5,rarity:'희귀 · 거신',passives:['armor'],armorAmt:.3,
 look:'자수정과 금빛 결정이 뒤엉킨 거신. 갑각이 단단하다.',
 moves:[{k:'beams',name:'자수정 굴절광',desc:'여섯 줄기가 방사형으로 두 번 발사된다.',cd:[8,10],min:0,max:240,n:6,fan:6.3,len:210,w:9,delay:1.0,dmg:1.3,col:'#ffd45a',rot:.52,twice:true,at:'self'},
        {k:'lob',name:'결정 낙하',desc:'여섯 곳 낙하.',cd:[6,8],min:0,max:210,delay:.95,count:6,r:15,spread:85,dmg:1.0,zone:'crystal',life:3,col:'#d08af0'}]});
R('abyss',{id:'abyss_rare',name:'심연의 눈',role:'연속 뒤잡기 · 암전',hp:300,spd:50,dmg:16,r:10,rarity:'희귀 · 눈',
 look:'자홍빛 유인등이 네 개 달린 개체. 빛 속에서 모습을 감춘다.',
 moves:[{k:'blink',name:'심연 급습',desc:'뒤잡기. 짧은 간격으로 반복한다.',cd:[4,6],min:30,max:260,delay:.6,r:26,dmg:1.7,col:'#ff5af0'},
        {k:'dark',name:'암전',desc:'시야를 어둡게 한다.',cd:[14,18],min:0,max:260,dur:4}]});
R('echo',{id:'echo_rare',name:'백화 침묵자',role:'삼중 공명',hp:290,spd:46,dmg:14,r:10,rarity:'희귀 · 백화',
 look:'색소가 완전히 빠진 순백 개체. 달무리 같은 음파 고리를 두른다.',
 moves:[{k:'ping',name:'삼중 공명',desc:'음파가 세 번 연달아 퍼진다. 끝까지 멈춰 있어야 한다.',cd:[8,10],min:0,max:220,r:110,delay:.9,dmg:1.6,n:3,gap:.8,col:'#ffffff'},
        {k:'ring',name:'절규',desc:'근접 충격파.',cd:[4,6],min:0,max:60,delay:.5,r:58,dmg:1.2,status:'tangle',col:'#ffffff'}]});
R('dune',{id:'dune_rare',name:'순금 질주자',role:'세 번 질주 · 분신 넷',hp:280,spd:72,dmg:14,r:9,rarity:'희귀 · 순금',
 look:'온몸이 금빛으로 변한 은개미. 꿀단지 복부와 왕관을 가졌다.',
 moves:[{k:'lunge',name:'황금 질주',desc:'극히 빠른 3연속 돌진.',cd:[5,7],min:40,max:200,delay:.35,len:150,speed:400,dur:.35,dmg:1.3,chain:3},
        {k:'mirage',name:'황금 신기루',desc:'분신 넷.',cd:[9,12],min:0,max:260,n:4,life:5}]});
R('rune',{id:'rune_rare',name:'별을 읽는 자',role:'마법진 포위 · 유성우',hp:320,spd:30,dmg:16,r:10,rarity:'희귀 · 점성',
 look:'여덟 개의 룬과 큰 날개를 가진 심청색 개체.',
 moves:[{k:'lobring',name:'별자리 진',desc:'열두 개의 진이 플레이어를 둘러싼다.',cd:[10,12],min:0,max:240,n:12,ringr:62,delay:1.3,r:19,dmg:1.4,col:'#ffe08a',center:true},
        {k:'rain',name:'유성우',desc:'하늘에서 마법 폭발.',cd:[9,12],min:0,max:260,count:12,over:3.5,r:21,delay:.85,dmg:1.4,zone:'rune',life:1,col:'#6a4ae0',around:'player'}]});
R('raider',{id:'raider_rare',name:'무쇠 노예왕',role:'호령 · 연속 돌진',hp:380,spd:40,dmg:18,r:10.5,rarity:'희귀 · 노예왕',
 look:'검은 갑옷과 핏빛 군기를 든 약탈 군체의 왕. 거대한 뼈 왕관.',
 moves:[{k:'horn',name:'노예왕의 호령',desc:'아군을 가속하고 노예 사냥꾼을 부른다.',cd:[11,14],min:0,max:260,dur:5,type:'raider_warrior',n:1},
        {k:'lunge',name:'쇠사슬 연속 돌진',desc:'두 번 연속 돌진.',cd:[6,8],min:50,max:220,delay:.55,len:190,speed:330,dur:.55,dmg:1.8,chain:2}]});
R('venom',{id:'venom_rare',name:'녹청의 과부',role:'산성 비 · 부식 파동',hp:310,spd:34,dmg:14,r:10,rarity:'희귀 · 녹청',
 look:'암녹색 갑각과 형광 독낭, 가시가 열 개. 독액이 흘러내린다.',
 moves:[{k:'rain',name:'녹청 비',desc:'산성 비가 길게 이어진다.',cd:[9,11],min:0,max:260,count:18,over:4.5,r:16,delay:.8,dmg:.8,zone:'acid',life:4.5,col:'#a8ff3a',around:'arena'},
        {k:'rings',name:'부식 파동',desc:'독이 묻은 세 겹 고리.',cd:[8,10],min:0,max:140,n:3,gap:.5,r0:34,step:28,wd:12,dmg:1.1,col:'#a8ff3a',status:'venom'}]});
R('blast',{id:'blast_rare',name:'불발탄',role:'느린 대형 폭발',hp:420,spd:22,dmg:18,r:12,rarity:'희귀 · 불발',
 look:'식지 않는 거대한 복부를 끌고 다니는 개체. 죽어도 한참 뒤 터진다.',
 moves:[{k:'detonate',name:'대폭발 준비',desc:'걸어오며 긴 예고 뒤 넓게 폭발한다. 폭발 후에도 불 지대가 남는다 — 멀리 벗어나라.',cd:[8,10],min:0,max:90,delay:1.6,r:80,dmg:2.8,col:'#ff3a1a'}],
 death:{k:'blast',r:90,dmg:2.8,delay:1.8,col:'#ff3a1a',note:'쓰러진 뒤 넓은 폭발'}});
R('rime',{id:'rime_rare',name:'영구동토의 파수',role:'빙하 돌진 · 동결 폭발',hp:370,spd:28,dmg:15,r:10.5,rarity:'희귀 · 동토',passives:['frontBlock'],blockAmt:.4,
 look:'푸른 얼음이 자란 거대한 방패 머리. 정면 공격이 거의 통하지 않는다.',
 moves:[{k:'lunge',name:'동토 돌진',desc:'긴 돌진, 서리 흔적.',cd:[6,8],min:60,max:240,delay:.65,len:230,speed:320,dur:.7,dmg:1.7,trail:'frost',trailLife:4},
        {k:'rings',name:'동결 폭발',desc:'얼음 고리 셋.',cd:[8,10],min:0,max:140,n:3,gap:.5,r0:34,step:28,wd:12,dmg:1.2,col:'#e8f8ff',status:'tangle'}]});
})();

/* ---- EXPANSION: 4 more colonies (storm / ruin / bloom / tar) ---- */
(function(){
var D=window.AZ_EX_DATA,C=D.colonies;
['storm','ruin','bloom','tar'].forEach(function(k){D.order.push(k)});
C.storm={name:'뇌운 방전 군체',short:'뇌운',sub:'폭풍 정상 · 뇌운 능선',tag:'번개를 몸에 두르고 능선을 달리는 방전 개미',
 color:'#ffe85a',biome:'폭풍 능선',tier:4,rec:'권장 Lv 13+',
 real:'높은 고지의 척박한 능선에서 사는 개미와 정전기에 반응하는 곤충의 행동에서 착안',
 fantasy:'몸에 전하를 모아 쏘는 방전·낙뢰·뇌운 포위는 가상 설정',
 lore:'뇌운이 걸린 능선에서 번개를 맞고도 살아남은 개미들. 갑각에 전하를 저장해 달리고, 군주는 구름 전체를 불러 떨어뜨린다.',
 env:{name:'낙뢰',desc:'예고 후 번개가 떨어져 잠시 방전 구역을 남긴다.',zone:'shock',every:[4.5,7],r:18,life:1.8},
 drops:'뇌석(자원), 뇌운 DNA',
 castes:{
  grunt:{id:'storm_grunt',name:'정전기 달리미',role:'방전 질주',hp:26,spd:62,dmg:5.5,r:5.2,xp:7,res:[0,2],look:'남청색 몸에 노란 전극 가시, 더듬이 끝이 번쩍인다.',
   moves:[{k:'lunge',name:'번개 질주',desc:'짧은 예고 후 빠르게 돌진한다.',cd:[3,4.5],min:30,max:130,delay:.4,len:110,speed:340,dur:.33,dmg:1.15}]},
  warrior:{id:'storm_warrior',name:'피뢰 병정',role:'뇌격선 · 낙뢰',hp:105,spd:40,dmg:12,r:7,xp:16,res:[2,4],look:'등에 날개 같은 방열판과 전극 가시가 줄지어 섰다.',
   moves:[{k:'beams',name:'뇌격선',desc:'가는 번개 두 줄이 예고 후 꽂힌다.',cd:[4.5,6.5],min:50,max:200,n:2,fan:.3,len:210,w:7,delay:.7,dmg:1.3,col:'#ffe85a',at:'player'},
          {k:'lob',name:'낙뢰',desc:'세 곳에 번개가 떨어지고 방전 구역이 남는다.',cd:[5.5,7.5],min:40,max:190,delay:.85,count:3,r:15,spread:55,dmg:1.2,zone:'shock',life:1.6,col:'#ffe85a'}]},
  lord:{id:'storm_lord',name:'뇌운의 군주',role:'번개 폭풍 · 뇌운 포위 · 방전',hp:520,spd:30,dmg:17,r:12.5,xp:92,res:[7,10],look:'거대한 방열 날개와 번개 후광, 노란 왕관을 쓴 군주.',
   moves:[{k:'rain',name:'번개 폭풍',desc:'번개가 연달아 떨어진다.',cd:[9,12],min:0,max:260,count:16,over:4,r:16,delay:.75,dmg:1.2,zone:'shock',life:1.5,col:'#ffe85a',around:'player'},
          {k:'lobring',name:'뇌운 포위',desc:'플레이어를 둘러싸고 번개가 닫힌다.',cd:[10,13],min:0,max:240,n:8,ringr:56,delay:1.2,r:18,dmg:1.4,col:'#ffe85a',center:true},
          {k:'nova',name:'방전',desc:'스무 갈래 전하가 퍼진다.',cd:[8,10],min:0,max:200,hp:.55,delay:.8,n:20,spd:100,dmg:.5,col:'#fff8a0',r:30,rot:.15}]},
  rare:{id:'storm_rare',name:'피뢰침의 군주',role:'3연속 질주 · 전방위 뇌격',hp:310,spd:60,dmg:15,r:9.5,rarity:'희귀 · 피뢰침',rare:true,xp:60,res:[5,8],
   look:'온몸이 하얗게 달궈진 개체. 날개가 번개처럼 갈라졌다.',
   moves:[{k:'lunge',name:'삼연 번개 질주',desc:'세 번 연달아 돌진.',cd:[5,7],min:40,max:200,delay:.35,len:150,speed:380,dur:.35,dmg:1.3,chain:3},
          {k:'beams',name:'전방위 뇌격',desc:'여섯 줄기가 방사형으로 꽂힌다.',cd:[8,10],min:0,max:240,n:6,fan:6.3,len:200,w:8,delay:.9,dmg:1.3,col:'#ffffff',at:'self'}]}}};
C.ruin={name:'석상 수호 군체',short:'유적',sub:'고대 유적 · 무너진 회랑',tag:'돌 갑옷이 굳은 채 문을 지키는 유적의 수호병',
 color:'#5ae0b0',biome:'고대 유적',tier:4,rec:'권장 Lv 12+',
 real:'바위 틈과 돌 아래에 둥지를 트는 개미, 방패 같은 머리로 문을 막는 문지기 개체의 행동',
 fantasy:'돌로 굳는 갑각·석안 광선·붕괴·석상 소생은 가상 설정',
 lore:'잊힌 유적의 회랑에서 돌로 굳어가며 살아남은 개미들. 몸에 새겨진 청록 문양이 빛나면 돌이 움직인다.',
 env:{name:'붕괴',desc:'천장에서 돌이 떨어지고 파편이 남는다.',zone:'sand',every:[5,7.5],r:20,life:2.5},
 drops:'유적 석판(자원), 석상 DNA',
 castes:{
  grunt:{id:'ruin_grunt',name:'돌껍질 일꾼',role:'단단한 박치기',hp:48,spd:34,dmg:5.5,r:5.8,xp:8,res:[0,2],look:'돌조각처럼 덮인 판 갑각, 청록 문양 한 점.',passives:['armor'],armorAmt:.25,
   moves:[{k:'ring',name:'돌 박치기',desc:'짧은 예고 후 주변 원 공격.',cd:[3,4.5],min:0,max:30,delay:.55,r:25,dmg:1.0,col:'#c8bc98'}]},
  warrior:{id:'ruin_warrior',name:'석안 수호병',role:'석안 광선 · 낙석',hp:150,spd:28,dmg:12,r:7.5,xp:17,res:[2,4],look:'방패 같은 머리와 세 개의 청록 문양.',passives:['armor','frontBlock'],armorAmt:.2,blockAmt:.4,
   moves:[{k:'beams',name:'석안 광선',desc:'긴 광선 한 줄이 예고 후 쏘아진다.',cd:[5,7],min:50,max:220,n:1,fan:0,len:230,w:10,delay:.95,dmg:1.5,col:'#5ae0b0',at:'player'},
          {k:'lob',name:'낙석',desc:'두 곳에 돌이 떨어진다.',cd:[5,7],min:40,max:190,delay:.95,count:2,r:20,spread:48,dmg:1.3,zone:'sand',life:2.2,col:'#c8bc98'}]},
  lord:{id:'ruin_lord',name:'회랑의 문지기',role:'붕괴 · 석상 소생 · 석화 방어',hp:600,spd:24,dmg:18,r:13,xp:98,res:[8,11],look:'여섯 개의 룬이 도는 거대한 돌 군주. 돌 왕관.',passives:['armor'],armorAmt:.2,
   moves:[{k:'rain',name:'회랑 붕괴',desc:'돌이 연달아 떨어진다.',cd:[9,12],min:0,max:260,count:14,over:4,r:20,delay:.85,dmg:1.3,zone:'sand',life:2,col:'#c8bc98',around:'arena'},
          {k:'summon',name:'석상 소생',desc:'돌껍질 일꾼 셋을 일으킨다.',cd:[13,17],min:0,max:260,type:'ruin_grunt',n:3},
          {k:'guard',name:'석화 방어',desc:'돌로 굳어 받는 피해가 크게 줄어든다.',cd:[13,16],min:0,max:260,dr:.75,dur:3.5,col:'#5ae0b0'},
          {k:'beams',name:'룬 광선',desc:'여섯 줄 룬 광선이 방사형으로 쏘아진다.',cd:[9,11],min:0,max:240,hp:.55,n:6,fan:6.3,len:220,w:9,delay:1.1,dmg:1.3,col:'#5ae0b0',at:'self'}]},
  rare:{id:'ruin_rare',name:'무너지지 않는 문지기',role:'정면 방어 · 석안 연사',hp:400,spd:24,dmg:16,r:10.5,rarity:'희귀 · 문지기',rare:true,xp:60,res:[5,8],passives:['armor','frontBlock'],armorAmt:.3,blockAmt:.7,
   look:'옥빛으로 굳은 거대한 방패 머리. 정면 공격이 거의 통하지 않는다.',
   moves:[{k:'beams',name:'옥안 연사',desc:'세 줄기 광선.',cd:[5,7],min:50,max:230,n:3,fan:.55,len:230,w:9,delay:.9,dmg:1.4,col:'#d8fff0',at:'player'},
          {k:'ring',name:'문지기 충격',desc:'넓은 원 충격.',cd:[7,9],min:0,max:70,delay:.8,r:62,dmg:1.6,col:'#5ae0b0'}]}}};
C.bloom={name:'꽃무리 위장 군체',short:'꽃무리',sub:'꽃밭 · 만개한 초원',tag:'꽃으로 위장해 꽃가루로 홀리는 화려한 개미들',
 color:'#ffa8d0',biome:'꽃밭',tier:2,rec:'권장 Lv 6+',
 real:'꽃꿀을 먹는 개미와 꽃가루를 옮기는 곤충 군집, 몸에 식물을 얹어 위장하는 곤충의 행동',
 fantasy:'꽃잎 위장·꽃가루 구름·분신은 가상 설정',
 lore:'만개한 초원에서 몸에 꽃잎을 피운 개미 무리. 꽃인 척 숨어 있다 다가오는 자에게 꽃가루를 뿌린다. 초반 원정 대상으로 적합한 온화한 군체.',
 env:{name:'꽃가루 바람',desc:'꽃가루 구름이 떠다니며 둔화와 독을 건다.',zone:'spore',every:[6,9],r:24,life:5},
 drops:'꽃꿀 방울(자원), 꽃무리 DNA',
 castes:{
  grunt:{id:'bloom_grunt',name:'꽃잎 일꾼',role:'꽃가루 사격',hp:28,spd:40,dmg:5,r:5.2,xp:6,res:[0,2],look:'초록 몸에 분홍 꽃잎이 핀 일꾼.',
   moves:[{k:'volley',name:'꽃가루 탄',desc:'느린 꽃가루 한 발.',cd:[3,4.5],min:50,max:150,delay:.5,n:1,spread:0,spd:78,dmg:.7,col:'#ffe05a',status:'spore',life:3,r:3.2}]},
  warrior:{id:'bloom_warrior',name:'위장 병정',role:'꽃가루 구름 · 꽃 분신',hp:100,spd:34,dmg:10,r:6.8,xp:15,res:[2,4],look:'노란 꽃가루 주머니와 흰 꽃잎, 작은 날개.',
   moves:[{k:'lob',name:'꽃가루 구름',desc:'세 곳에서 꽃가루가 폭발하고 구름이 남는다.',cd:[5,7],min:40,max:180,delay:1.0,count:3,r:18,spread:55,dmg:.9,zone:'spore',life:4,col:'#ffe05a'},
          {k:'mirage',name:'꽃 위장',desc:'꽃으로 위장한 분신 둘.',cd:[9,12],min:0,max:260,n:2,life:5}]},
  lord:{id:'bloom_lord',name:'만개의 여왕',role:'개화 · 꽃비 · 군단',hp:480,spd:28,dmg:15,r:12,xp:80,res:[6,9],look:'열두 겹 꽃잎과 분홍 왕관, 큰 날개를 가진 여왕.',
   moves:[{k:'nova',name:'개화',desc:'열여섯 방향으로 꽃가루가 퍼진다.',cd:[8,10],min:0,max:200,delay:.85,n:16,spd:76,dmg:.5,col:'#ffe05a',status:'spore',r:28,rot:.2},
          {k:'rain',name:'꽃비',desc:'꽃가루 방울이 이어서 떨어진다.',cd:[9,12],min:0,max:260,count:12,over:3.5,r:18,delay:.85,dmg:.9,zone:'spore',life:4,col:'#ffa8d0',around:'player'},
          {k:'summon',name:'꽃잎 군단',desc:'꽃잎 일꾼 셋.',cd:[13,17],min:0,max:260,type:'bloom_grunt',n:3}]},
  rare:{id:'bloom_rare',name:'보랏빛 요화',role:'꽃비 · 분신 넷',hp:290,spd:34,dmg:13,r:10,rarity:'희귀 · 요화',rare:true,xp:60,res:[5,8],
   look:'보라색으로 피어난 희귀 변이. 열여섯 겹 꽃잎.',
   moves:[{k:'rain',name:'요화의 비',desc:'긴 꽃비.',cd:[8,10],min:0,max:260,count:16,over:4,r:18,delay:.8,dmg:.9,zone:'spore',life:4.5,col:'#d08aff',around:'player'},
          {k:'mirage',name:'보랏빛 분신',desc:'분신 넷.',cd:[9,12],min:0,max:260,n:4,life:5}]}}};
C.tar={name:'타르 점액 군체',short:'타르',sub:'타르 늪 · 검은 습지',tag:'끈적한 타르로 발을 묶고 불을 붙이는 늪의 개미',
 color:'#ffb020',biome:'타르 늪',tier:4,rec:'권장 Lv 12+',
 real:'수액·진액을 분비하거나 끈끈한 분비물로 방어하는 개미(예: 끈끈이를 쏘는 종)의 행동',
 fantasy:'타르 웅덩이·점화·늪 끌어당김은 가상 설정',
 lore:'검은 늪 속에서 점액질 갑각을 두른 개미들. 타르로 적의 발을 묶고, 군주는 늪 전체에 불을 붙인다.',
 env:{name:'타르 방울',desc:'타르 방울이 떨어져 이동을 크게 늦추는 웅덩이를 남긴다.',zone:'tar',every:[5,7.5],r:24,life:6},
 drops:'타르 덩이(자원), 타르 DNA',
 castes:{
  grunt:{id:'tar_grunt',name:'타르 일꾼',role:'타르 웅덩이',hp:34,spd:38,dmg:5.5,r:5.5,xp:7,res:[0,2],look:'검은 점액 갑각과 호박빛 점액방울.',
   moves:[{k:'lob',name:'타르 투척',desc:'발치에 타르 웅덩이를 만든다.',cd:[3.5,5],min:30,max:140,delay:.6,count:1,r:15,spread:0,dmg:.8,zone:'tar',life:5,col:'#b89a58'}]},
  warrior:{id:'tar_warrior',name:'점화 병정',role:'타르 끌기 · 점화',hp:125,spd:34,dmg:12,r:7.5,xp:16,res:[2,4],look:'호박빛 점액낭과 가시가 솟은 검은 병정.',
   moves:[{k:'pull',name:'타르 늪 끌기',desc:'넓은 반경에서 서서히 끌려온다.',cd:[7,9],min:50,max:150,r:120,strength:55,dur:1.2,hitr:22,dmg:1.4,col:'#b89a58'},
          {k:'lob',name:'점화탄',desc:'두 곳에 불이 붙는다.',cd:[5,7],min:40,max:180,delay:.9,count:2,r:18,spread:42,dmg:1.2,zone:'fire',life:2.5,col:'#ff8a1a'}]},
  lord:{id:'tar_lord',name:'늪의 점화군주',role:'타르 비 · 점화 · 타르 파도',hp:560,spd:26,dmg:18,r:12.5,xp:92,res:[7,10],look:'호박빛 점액낭이 빛나는 거대한 검은 군주. 흙빛 금 왕관.',
   moves:[{k:'rain',name:'타르 비',desc:'타르가 연달아 떨어져 늪이 된다.',cd:[9,12],min:0,max:260,count:14,over:4,r:18,delay:.85,dmg:.7,zone:'tar',life:5.5,col:'#b89a58',around:'arena'},
          {k:'rings',name:'타르 파도',desc:'점액 고리 두 줄.',cd:[8,10],min:0,max:140,n:2,gap:.6,r0:36,step:32,wd:13,dmg:1.2,col:'#b89a58',status:'tangle'},
          {k:'lob',name:'점화',desc:'(2페이즈) 다섯 곳에 불이 붙는다.',cd:[7,9],min:0,max:220,hp:.55,delay:.9,count:5,r:18,spread:75,dmg:1.3,zone:'fire',life:3,col:'#ff8a1a'}]},
  rare:{id:'tar_rare',name:'흑요 점액왕',role:'타르 비 · 점화 파도',hp:340,spd:30,dmg:15,r:10.5,rarity:'희귀 · 흑요',rare:true,xp:60,res:[5,8],
   look:'칠흑 갑각에 금빛 호박이 번지는 희귀 변이.',
   moves:[{k:'rain',name:'흑요 비',desc:'긴 타르 비.',cd:[8,10],min:0,max:260,count:16,over:4,r:18,delay:.8,dmg:.8,zone:'tar',life:6,col:'#ffd070',around:'player'},
          {k:'rings',name:'점화 파도',desc:'불 붙은 고리 셋.',cd:[8,10],min:0,max:140,n:3,gap:.5,r0:34,step:28,wd:12,dmg:1.3,col:'#ff8a1a',status:'burn'}]}}};
})();
