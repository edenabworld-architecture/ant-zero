# ANT//ZERO B0 전수 재감사 — 기준 v30.61 / 2026-11-18

**범위:** 사용자 제공 세 기준서 우선, 기존 게임 구현/에셋 불변, 조사·재검사만 수행. B0 사용자 승인 없음. 기존 본진 미술은 명시적으로 불승인.

## 0. 현재 확인한 사실과 근거
- 현재 런처 `RUN_WINDOWS_STABLE.bat`, HTML `PLAY_ANT_ZERO_DIRECTIONAL.html`. HTML 외부 게임 스크립트 **188개**.
- 모듈 디스크 196개, 본진 관련 27개(증거: `B0_CURRENT_SOURCE_GRAPH.json`).
- 핵심 런타임 최후 로드 순서: `hive_3x3_rebuild_v350` → `hive_save_route_gate_v351` → `hive_claude_slice_v359` → `hive_large_h2_v360` → `hive_native_parity_v361`.
- 실제 본진 미술 불승인 기록: `B0_USER_ART_REJECTION.md`. **H1/B1 시각 합격 아님.**
- 이번 작업에 루트 `AGENTS.md`, DOCX, PDF **실파일 세 개**를 설치했다. 이전 통합 ZIP에는 `AGENTS.md`가 루트에 없어 문서 우선순위의 실행 기반 자체가 누락됐다.

## 1. H0 본진 모듈 전수와 책임 충돌
- 기본 본진 5층/9실 회화·조명: `modules/hub_nest_v260.js` (코드 원본 보존).
- 기존 3×3 방 배열·카메라·잠금·충돌·시설 배치: `hive_3x3_rebuild_v350.js`.
- 현재 여왕실/출정굴 별도 화가: `hive_claude_slice_v359.js`.
- 현재 3×3 UX·카메라·미니맵 계측: `hive_large_h2_v360.js`.
- 원정 `genRoom('combat')`를 본진 9실 지형 바탕에 재사용: `hive_native_parity_v361.js`.
- 4시설/귀환 라우팅: `hive_four_facilities_v346.js`; 출정 추천·재개: `expedition_quick_command_v344.js`.
- 저장·좌표·경로 보호: `hive_save_route_gate_v351.js`. 여왕 기반 굴착·저장: `queen_nest_v261.js`.
- **위험:** 최종 렌더 소유자가 시기별 래퍼에 나뉘어 있고, 그간 시각 변경이 기존 스타일을 덮었다. 변경 전에는 호출 책임·후방 호환표와 차단 게이트가 필요.

## 2. 출정 입구 목록·중복
- 실제 본진 출정굴 `entrance` E/클릭 → `expedition_quick_command_v344` 추천 메뉴.
- 시설 `facility_expedition` → `hive_four_facilities_v346` → 원정 추천.
- `home`/H 키/HUD 클릭/구형 `board` 인터페이스 → 기존 메뉴 또는 원정 위임 경로.
- 코어 준비 `openPrep`와 진행 원정 계속도 남아 있음. 출정로 통일 **미완**, 루트 삭제 전 저장과 기능 동등성 검사 필요. 기존 9경로 상세는 `docs/hub/H0_survey.md`의 제2장 참조.

## 3. 저장·구세이브 목록
- 기존 로컬 저장 키: `antzero_save_v1`, `antzero_save_v2`, `antzero_save_v2_backup`, `antzero_save_v2_stage`, `antzero_save_v2_slot_1`, `_2`, `_3`.
- 이전 Chromium 조사에서 기본 56 + 동적 3 = **59개 `Save.data` 필드** 확인(원본 `docs/hub/H0_runtime_probe.json`).
- 핵심 키: `queenNest261`, `hive350`, `hiveProgress263`, `hiveOps`, `run`/`nextCampaign`/`nextTarget`/`nextContract`, `resin`, `shards`.
- 3자원(수액·DNA·공물), 여왕 단일 0~5 단계, `hub/run/collection/meta` 네 묶음은 **기존 저장과 아직 통합되지 않음**. 그 전까지 구키 삭제 금지.
- 이번 재검사에서는 **실사용 Windows 사용자 저장을 제공받아 테스트하지 못함**; 보존됨을 단정할 수 없음.

## 4. 시설 9슬롯 대응과 실제 3×3 상태
- 원본 9실: `board, home, medic, merchant, nursery, forge, research, training, archive`.
- 현재 3×3 9실: `waste, exit, expedition, depot, queen, research, brood, nursery, archive`.
- `merchant+medic` → `depot`, `nursery+training` → `brood/nursery`, `forge+research` → `research`, `board+expedition` → `exit/expedition`. `archive` 도감 제거/정찰굴 전환 미완.
- 클로드 v2의 5층 단면/10시설/각 3단계는 **미승인 설계 후보**. B0에서 ADR-001이 먼저 닫혀야 함.

## 5. 마지막 피해 원인 추적
- 기존 `Player.hurt(d,sx,sy)`에는 `sourceType/sourceName/attackName` 공통 구조가 없고 `RunScene.finish(false)`에 4종 킬러 추적이 통합돼 있지 않음(기존 H0 5장 조사).
- 사용자 사망 재화 보존율은 미승인. B8 전 구현·화폐 손실 규칙 변경 금지.

## 6. 원정 재사용 후보
- 지형/생태 페인터: `genRoom('combat')`, `__AZ_PIXEL_ECO340.sprite` (v361 연결 사실은 자동검사 대상).
- 본진 원본 코드 레이어: `hub_nest_v260`, 시설 단계 묘사 `hive_facility_growth_v292`, 개미 생활 `hive_living_v264`.
- 카메라/길찾기/잠금: `hive_spatial_wayfinding_v348`, `hive_3x3_rebuild_v350`, `hive_save_route_gate_v351`.
- **같은 지형 페인터 사용은 여왕실 미술 승인 근거가 아님.**

## 7. 본진·원정 시각 불일치 및 최우선 작업
- v361 실제 여왕실: `docs/hub/H1_NATIVE_QUEEN_V361.png`; 원정 참고: `docs/hub/H1_expedition.png`. 둘 다 1280×720 크기지만 원정 캡처가 **이번 재검사 실행에서 동일 상태로 새로 생성된 것은 아님**.
- 현행 본진 배경은 원정 일반 지형으로 통일되었지만 여왕의 중심 공간·군체 생리·알 돌봄·시설 3단계 실루엣을 구도 차원에서 설계했다는 독립 증거가 없음.
- **판정: ART REJECTED(현재), B0 PENDING, B1 PENDING.** 그래픽 개선했다고 선언 금지.
- 다음 허용 순서: B0 사용자 검토 → 공간 시점 ADR 결정 → Art Bible 승인 → B1 여왕실 코드 기반 정밀 픽셀 원화 → 원본 해상도 비교 → 사용자 승인.

## 독립 재검사(2026-11-18)
- `node tools/studio_gate.cjs inventory` : 실행 완료, 196 모듈/188 로드/27 본진.
- `node tools/studio_gate.cjs source` : PASS(표본 7 파일만; 전체 자산 전수 SHA는 별도 `B0_RUNTIME_SOURCE_LOCK.json`).
- `node tools/studio_gate.cjs gate B0` : BLOCKED (올바른 동작: 사용자 승인 없음).
- `node tools/verify_v361_static.cjs` : PASS(188 모듈, 원본 assets 8,291개).
- `node tools/verify_v361_visual.cjs` : PASS(격리 Chromium 상태 12/12; JS 오류 0), **시각 품질 승인 아님**.
- 실측: **108 프레임, 평균 1.224 ms, p95 6.300 ms, 최악 31.200 ms**, 캐시 사전 채움 27.5 ms, 내부 build 누적 820.4 ms/최악 469.0 ms. 격리 실행의 단일 샘플이며 타 환경 수치와 직접 비교 불가.
- Windows 실제 플레이·재시작·1시간 연속 입력·사용자 미술 승인: **미검증/불승인**.
- **런타임 최적화 코드 변경: 0건(사유: B0 미승인으로 변경 금지).** 최적화 개선 후보는 `B0_OPTIMIZATION_BACKLOG.md` 참조.
