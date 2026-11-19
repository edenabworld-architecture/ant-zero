# H0 본진 전수 조사 · 검증 증거판 (v30.51)

> 판정: **설계·코드 조사 7개 항목 작성 완료 / 사용자 검토 대기 / H0 최종완료 아님**. Claude 지시서의 H0는 코드 변경 금지, H1은 H0 사람 검토 후에만 진행한다.

## 1. 본진 모듈·소유권 전수 (직접 관계 모듈)

| 모듈 | 줄 | 활성화 | 실제 소유 기능 |
|---|---:|---|---|
| `modules/claude_home_command_v75.js` | 203 | 로드 | 클로드 군체 지휘(계급·의뢰·표본) 호환 |
| `modules/expedition_quick_command_v344.js` | 196 | 로드 | 출정·재개·추천 3군체·설정 기억; 원본 게시판 오버라이드 |
| `modules/hive_3x3_rebuild_v350.js` | 165 | 로드 | 3×3 실제 좌표/충돌/카메라/굴방·NPC와 배경 페인터 |
| `modules/hive_command_v140.js` | 84 | 로드 | 통합 본부 지휘 메뉴와 기존 상점/제작/훈련 호출 |
| `modules/hive_cutaway_v70.js` | 155 | 로드 | 구본진 단면 자산 후보 시각 레이어 |
| `modules/hive_facility_growth_v292.js` | 250 | 로드 | 원본 7개 시설 각 Lv0~3 코드 기반 외형 렌더 |
| `modules/hive_four_facilities_v345.js` | 166 | 미로드 | 과거 4시설 라우터: 파일 존재하나 현재 HTML 미로드 |
| `modules/hive_four_facilities_v346.js` | 226 | 로드 | 현행 4시설 라우터·메뉴 진입/복귀·하위 메뉴 위임 |
| `modules/hive_life_v110.js` | 46 | 로드 | 본진 개미 생활 애니메이션/앰비언트 래퍼 |
| `modules/hive_living_v264.js` | 173 | 로드 | 군체 노동/일개미·보육 운영 상태 |
| `modules/hive_nexus_v224.js` | 83 | 로드 | 여왕 중심 군체 의회·전쟁·관계 메뉴 |
| `modules/hive_progression_v263.js` | 94 | 로드 | 7시설 3단계 강화/재화 소비/원정 전투 보정 |
| `modules/hive_save_route_gate_v351.js` | 102 | 로드 | 좌표 즉시 저장·구세이브 안전·막힌 굴 경로 재검사 |
| `modules/hive_spatial_wayfinding_v348.js` | 191 | 로드 | 원본 5층 굴길 F 경로안내·방문 좌표 및 충돌 |
| `modules/hive_visual_finish_v293.js` | 202 | 로드 | 구본진 원본 레이어 코드 픽셀 이펙트/애니메이션 |
| `modules/hub_native_layers_v71.js` | 85 | 로드 | 기존 상단 탑다운 허브 소재 레이어 후보 |
| `modules/hub_nest_v260.js` | 804 | 로드 | Claude 수직 5층 9실 원본 지형/조명/굴마스크/NPC |
| `modules/hub_stations_v72.js` | 90 | 로드 | 본진 스테이션별 후보 PNG와 프레임 |
| `modules/hub_unify_v250.js` | 182 | 로드 | 원본 본진 HUD/클릭·E 상호작용 통합 |
| `modules/queen_nest_v261.js` | 154 | 로드 | 여왕 봉헌/굴착/친위·보육·진행 보존 |
| `modules/queen_faction_genetics_v262.js` | 153 | 로드 | 여왕·계통 유전/진화·봉헌 상태 |
| `PLAY_ANT_ZERO_DIRECTIONAL.html` 6300~6516 | 217 | 로드 | `__AZ_HIVE_LOGISTICS_V42`: 수액고/보급/생산 인라인 원본 소유자 |

**핵심 충돌:** `hive_3x3_rebuild_v350.js`가 최종 `HubScene.render/hud`를 덮어쓴다. 따라서 Claude `hub_nest_v260.js`의 풍부한 5층 9실 렌더 및 `hive_facility_growth_v292.js`의 Lv0~3 외형은 현재 3×3 화면에 자동 반영되지 않는다. v345는 소스에 있지만 현재 HTML에서 미로드. 한 화면에 원본 시설 레이어가 완성되어 있다고 판단하면 안 된다.

## 2. 원정 진입 경로(입력·위임 전체 진입 목록)

| 입구/트리거 | 위치 | 현행 처리 | 중복/차이 |
|---|---|---|---|
| 지표 출정 굴 `entrance`, 접근 E | `hive_3x3_rebuild_v350.js`, `expedition_quick_command_v344.js` | `SORTIE.openHome()` 추천·재개 메뉴 | 정상 입구 후보 |
| 지표 굴 접근 마우스 클릭 | `PLAY_ANT_ZERO_DIRECTIONAL.html` `HubScene.update` | 같은 `interact(entrance)`로 수렴 | 클릭 위주 금지 조건과 비교 필요 |
| 원정 작전실 `facility_expedition`, 접근 E/클릭 | v350, v346 | 4시설 작전 메뉴 → 원정 카드 | 출정까지 메뉴 층 추가 |
| 본진 `home`, 접근 E | v350, v346 | 4시설 홈 → 원정 작전실 → 원정 카드 | 동작 2~3단계 추가 |
| `H` 단축키 | `hive_four_facilities_v346.js` + 구형 `hub_unify` | 4시설 홈 오픈 | 물리 출정굴을 우회 |
| HUD 상단 클릭 | `hive_four_facilities_v346.js` | 4시설 홈 오픈 | 물리 출정굴을 우회 |
| 기존 `board` 원정 게시판 | `PLAY_ANT_ZERO_DIRECTIONAL.html`, `expedition_quick_command_v344.js` | `openExpeditionBoard=openHome` 및 `interact(board)` → 새 추천 메뉴 | 구형 경로 남음 |
| 구형 원정 게시판 직접 호출/전선 연구 귀환 | 코어 `openExpeditionBoard`(3407~3416), `openFrontResearch` | v344 대체 후 추천 메뉴 | 호출 영향 재검증 필요 |
| 시설 메뉴 속 원정 계속·추천 침공 선택 | v346 `openFacility(expedition)` | `SORTIE.openHome()` | 중복된 진입 경로 |
| 원본 UI의 원정 준비 `openPrep` | 코어 3421+, v344 dispatch | 기존 준비 후 시작 | 구경로 유지·상태 전달 검증 필요 |

확인 사항: v344의 `HubScene.interact` 래퍼가 `entrance/board`를 원정 메뉴로 연결하므로 코어 `openPrep`로 바로 입장하는 과거 분기만을 현재 실제 동작이라고 표기하지 않는다.

## 3. 영속 저장 구조: 로컬 키 + 게임 데이터 전체

### 3A. localStorage 레코드

| 저장 키 | 쓰임 |
|---|---|
| `antzero_save_v1` | 레거시 구세이브 읽기 |
| `antzero_save_v2` | 현행 기본 저장 |
| `antzero_save_v2_backup` | 이전 정상 프로필 자동 백업 |
| `antzero_save_v2_stage` | 2단계 기록 중 임시 스테이징 |
| `antzero_save_v2_slot_1` | 수동 슬롯 1 |
| `antzero_save_v2_slot_2` | 수동 슬롯 2 |
| `antzero_save_v2_slot_3` | 수동 슬롯 3 |

### 3B. 실제 브라우저 `Save.def()` 56개 + 본진 진입 후 런타임 3개

| 구분 | 확인된 키(실제 런타임) |
|---|---|
| 초기 핵심/설정 | `opt`, `resin`, `shards`, `upg`, `forge`, `revive`, `startRelic`, `startDna`, `roles`, `loadout`, `forgeGear`, `nextContract`, `nextCampaign`, `nextTarget`, `frontResearch`, `campaignWins`, `campaignHistory`, `hardUnlocked`, `stats`, `seen`, `tutorial` |
| 본진·보급·여왕/전선 | `hive`, `hiveOps`, `hiveOrders`, `brood`, `dangerAfflictions`, `dangerSamples`, `dangerSampleReceipts`, `camp`, `fallenExpeditioner`, `echoHistory`, `rankTrophies`, `rankDropHistory`, `hiveCommand`, `diplomacy`, `evolutionMemory`, `diplomacyEndgame`, `hiveNexus`, `rebellion249`, `territory250`, `legions251`, `defense252`, `highCommand253`, `economy254`, `balance255`, `tactics256`, `queenGenome262`, `hiveProgress263`, `hiveLiving264`, `queenRare283`, `casteFusion285`, `eco287`, `royalRoster288`, `chronicles290`, `warCouncil291`, `royalF10` |
| 런타임 추가 | `exLoot`, `hive350`, `queenNest261` |

런타임 전체 키 개수: **59**. 조사 방법: Chromium에서 게임 전체 스크립트를 실행하고 `Save.def()`, `Save.data`, `HubScene.enter()` 이후 `Object.keys()`를 추출(`docs/hub/H0_runtime_probe.json`). 이미 저장된 과거 세이브에만 존재하는 모든 확장 키까지 증명한 것은 아니므로, 발견되지 않은 동적 키는 삭제 금지.

### 3C. 주요 본진 키의 소유자·보존 여부

| 키/필드 | 주요 소유자 | 보호·위험 |
|---|---|
| `hive`, `hiveOps`, `hiveOrders`, `hiveCommand` | 코어/HiveHQ/보급 지휘 모듈 | **기존 본부 준비도 유지됨**. H3 단일축 미완 |
| `queenNest261` | `queen_nest_v261.js` | `digs`, `traits`, `offered`, `produced`, `records` 유지 |
| `hiveProgress263` | `hive_progression_v263.js` | 시설별 0~3 레벨 저장. 여왕 0~5와 별개 |
| `hive350` | `hive_3x3_rebuild_v350.js` + `hive_save_route_gate_v351.js` | `{v,x,y,discovered}` 저장, 구버전/잠금 안전 좌표 |
| `exLoot` | 원정 기록 처리 래퍼(런타임에서 신규 생성됨) | 출처·손실 규칙 재검증 필요 |
| `run`, `nextCampaign`, `nextTarget`, `nextContract`, `campaignHistory` | 코어 `Save` + `expedition_quick_command_v344.js` | 원정 계속/최근 설정·기록. `run`은 첫 진입 기본키가 아니므로 런타임 키 수에 없음 |
| `resin`, `shards`, `hiveOps.stock.food/fiber` | 코어/보급/굴착 | 사용 재화가 Claude 확정 3종(수액/DNA/공물)과 아직 다름 |
| `opt`, `stats`, `seen`, `forgeGear`, `loadout`, `frontResearch` | 코어/연구/전투 UI | 기존 유저 기록 보존 필수 |

**미사용 키 후보:** 정적 텍스트 검사만으로 안전한 삭제 후보를 확정할 수 없음. `hiveOrders`,`queenGenome262` 등은 런타임 기본키로 확인되며 삭제 후보로 판정하지 않는다. 구키 **삭제/개명 0건 유지**.

## 4. 원본 시설 슬롯 9개 → 목표 시설(제거 없음/재정의 분리)

| Claude 원본 슬롯 | 현행 역할/개방 | v30.51 물리 방 대응 | 목표 판정 |
|---|---|---|---|
| `board` | 게시판/원정 출정 | `exit`, `expedition` | **미완:** 분기굴 출정 한 흐름 통합 |
| `home` | 여왕 산실/본부 | `queen` | **미완:** 0단계 약한 여왕 + E 즉시 봉헌 |
| `medic` | 의무/회복 | `depot` | 편입 구조 있음, 유저 조작과 회복 자동화 미검증 |
| `merchant` | 상점/보급 | `depot` | 통합은 있음, 고유 화폐·메뉴 없애기 미완 |
| `nursery` | 보육·번식 | `brood`, `nursery` | **미완:** 친위 번식 3단계/다음 원정 완공 |
| `forge` | 갑각 대장간 | `research` | 연구실 메뉴 위임은 있음, 기계적 시각/경제 규칙 점검 필요 |
| `research` | 형질·전선 연구 | `research` | **미완:** 0~5 여왕 단계 연계·상한 6 선택지 |
| `training` | 전투 훈련 | `brood` | 메뉴 위임은 있음, 자산/개방 단일화 미완 |
| `archive` | 군체 도감·표본·저장 | `archive` | **규정 위반:** 본진 군체 도감 메뉴 존재. 삭제/정찰굴 재정의 필요 |

현행 v30.51 물리 9굴방 명칭: `waste`, `exit`, `expedition`, `depot`, `queen`, `research`, `brood`, `nursery`, `archive`. 5실은 신규 시작 시 곧바로 개방, 최종 3×3 규모는 있으나 **시작은 1화면만**이라는 규정과 다름.

## 5. 사망 원인(4종) 추적 유무

| 요구 | 코드 위치/관찰 | 판정 |
|---|---|---|
| 마지막 피격 `sourceType/sourceName/attackName` | 코어 `Player.hurt(d,sx,sy)` 인수에 출처 구조체 부재 | **미구현 확인** |
| 피격 주체(적/투사체/함정/환경) | 현재 각 피해 지점에서 데미지/위치만 전달 가능 | **유형별 공통 추적 API 없음** |
| 사망 처리 | `RunScene.update` HP<=0 → `finish(false)` | 작동 경로 있으나 원인 보존 없음 |
| 결과 UI | `RunScene.finish`는 보상·누적 기록·도달 표시 | **4종 원인 초상·공격명 표시는 없음** |
| 보존 규칙 | `docs/hub/death_rules.md` 없음 | **사용자 승인 전 임의 구현 금지** |

## 6. 원정 렌더 자산/카메라/재사용 후보

| 영역 | 코드 소유자 | H1/H2에서 재사용할 것 |
|---|---|---|
| 원정 카메라/방/종류 | 코어 `RunScene`, `modules/isaac_grid_dungeon_v326.js` | 원정 카메라 보정·방 카테고리 |
| 원정 월드(지형/광원) | 코어 `renderWorld`, `FX`, 생태권 모듈 | 레이어·조명·전경 섀도·입자 합성 |
| Claude 원본 수직 굴 | `modules/hub_nest_v260.js` | 원본 굴 마스크, 지형 디더·실시설 자산 코드 |
| 시설 0~3 시각 변형 | `modules/hive_facility_growth_v292.js` | 생물학적 개미굴·재료 기반 단계 외형 |
| NPC/일개미 | `Spr.ant`, `Spr.draw`, `modules/hive_living_v264.js` | 게임 원본 개미 스프라이트·동적 NPC |
| 동선/지형 충돌 | `modules/hive_spatial_wayfinding_v348.js` vs `modules/hive_3x3_rebuild_v350.js` | 현행 3×3 링크·잠금·F 경로의 검증된 함수 보존 |

## 7. 본진 ↔ 원정/Claude 원본 시각 렌더 비교

| 요소 | Claude v348 원본 본진(비교 자료) | v30.51 실제 3×3 | 판정 |
|---|---|---|---|
| 구역·형태 | 5층 수직 지하 9실, 각 시설 개별 구조물 | 3×3 타원 방·거대 빈 여왕실 | **시각 퇴행 확인** |
| 지층 재질/디더 | `hub_nest_v260.js` 코드 기반 진한 다층 흙·굴 디테일 | v350 타원실/평면 흙 캐시 | 동등하지 않음 |
| 시설 실내 소품 | 상인·보육·갑각·연구·군단 특유 레이어 | 현행 3×3 방에 원본 소품 재투영 부족 | 미완 |
| 여왕 외형 | 원본 본진의 왕실 군체 미술 | 현행 여왕 단계 0 전용 정밀 외형 없음 | 미완 |
| 원정 레이어/입자 | `renderWorld` 다층·전투 광원/FX | v350 별도 `drawAmbient`와 `FX.draw` | 공통 파이프라인 아님 |
| UI/표시 | 4시설 E/ESC/B 검증 | 월드 명판 제거, HUD 유지 | 동작 일부 자동검사 통과 |
| 영상 증거 | `tools/VERIFY_V348_HUB_SOURCE_PIXELS.png` | `tools/VERIFY_V351_BROWSER_HIVE.png` | 둘 다 같은 1280×720 캡처, 지형 동등성 미승인 |

같은 해상도 비교용: `docs/hub/H0_visual_regression_review.png` (기존 실행 스크린샷만 붙인 **검수용 이미지**, 게임 에셋 추가/수정 없음). 원정 화면과 같은 장면 동등성, 실제 사용자 육안 H1 승인은 별도 필요.

## H0 판정·승인 경계

- 전수 조사 표: **7/7 작성**(일부 동적 저장 키, 구버전 실제 사용자 파일은 확인 불가로 명기).
- 자동검증: `tools/VERIFY_V351_HIVE_BROWSER.json` 기존 Chrome 8/8, 가속 3,600초. 실제 Windows 1시간/구저장 파일 영속성 미검증.
- 0순위 **마지막 최종완료 여부: 아니오**. `H0`는 사용자 검토 전, `H1`은 시각 승인 전, `H3/H4/H6/H7/H8`는 미완.
- 다음 변경 시작 조건: **본 문서(H0) 검토·승인 후 H1 여왕실+출정굴 단일 구역부터 수정**. H1 승인 전에 전체 본진 확대나 타 시스템 개발 금지.
- 규정에 따라 **게임 코드 및 에셋 변경 없음**. 현재 배포 ZIP은 v30.51 플레이 기능 그대로 + H0 감사 근거 문서만 보강.
