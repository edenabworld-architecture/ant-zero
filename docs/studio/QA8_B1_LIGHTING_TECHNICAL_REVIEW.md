# ANT//ZERO — B1 QA8 조명 후보 · 기술/미술 비교

## 상태
- `ART_CONCEPT_MANUAL_PENDING`. 사용자 B1 승인은 **불허/미승인**이며 `production/gates/approvals.json`에서 `B1: PENDING`을 유지함.
- QA8은 **신규 비적용 정지 원화 후보**다. 기존 QA7 아트, 게임 HTML/JS, 저장·경제, D2 격리 원본 변경 없음.
- D2 최종 정리 `MANUAL_PENDING`. **D3 구조 코드 개편 및 B2 게임 적용 진행 금지**.

## 이번 한 축: 여왕 주광원 + 균류 보조광
- 기존 원본: `production/art/b1_queen_room_a/B1_queen_room_native_640x360.png`
- 기준: `production/art/B1_A0_REFERENCE_LOCK.json`에 등록된 원정 실화면 `docs/hub/H1_expedition.png` (참조용, 본진 미술 승인 아님).
- 원본 SHA-256: `c182a6a0a6520e151cacabe7efa45be4d5fd12e911276f905fa1cd5e14c46f6f`
- 골든 원정 SHA-256: `a89bea8ea158696154f5868802574c4deb24dd517cd9acfbd4a11c0883c05931`
- 640×360 네이티브 셰이딩을 2×2 픽셀 그리드·15단계 감쇠로 베이킹. 따뜻한 주광원 **1개**(463,184)와 진균 서식지의 차가운 보조광 **2개**(67,218 / 576,166). 실게임에 매 프레임 적용하지 않으며 정적 이미지로 굳힘.
- 전체 알파 픽셀 230,400개 유지, 기하·실루엣·배치·원본 캐릭터 픽셀 좌표는 변경하지 않음. 밝기·색조만 새 후보 이미지에서 변화.

## 비교용 실물 파일
1. `docs/studio/evidence/qa8/QA7_VS_QA8_LIGHT_640x360.png` — 좌: QA7 / 우: QA8 후보
2. `docs/studio/evidence/qa8/QA8_VS_CLAUDE_EXPEDITION_640x360.png` — 좌: 기존 원정 런타임 스크린샷(640축소) / 우: QA8 후보
3. `docs/studio/evidence/qa8/QA8_LIGHT_FIELD_640x360.png` — 저작 광원 분포
4. `production/art/b1_qa8_light_candidate/B1_QA8_LIT_CANDIDATE_640x360.png` — 게임 미적용 원화 후보

## 실측 밝기 및 미술 평가
- 여왕 복부 ROI 평균 Y: QA7 **91.59** → QA8 **114.93**
- 좌측 균류 ROI 평균 Y: QA7 **60.53** → QA8 **74.52**
- 중앙 이동 여백 ROI 평균 Y: QA7 **32.42** → QA8 **28.77**
- 화소 밝기 수치는 픽셀 차이의 근거일 뿐 **미술 승인 점수나 게임 FPS가 아님**.
- 원정 참조의 복합 환경 재질·빛의 산란·암부 층위와 비교하면 이번 후보도 여왕 갑각·동굴 표면의 지나치게 넓은 평탄 면과 굵은 외곽선, 시점 불일치 및 인공형 출입구 문제가 남아 있음. **아트 합격 선언 금지.**

## 테스트 및 최적화
- `python tools/test_b1_qa8_light_candidate.py` — **18개 기술 판정 PASS**, 강제 재생성 두 번 동일, 해시 캐시 적중, 원본/알파/레퍼런스 불변, 기능 구역 조도 차이 검증.
- 강제 재생성: **2353.203ms, 2135.673ms**. 유효 캐시: **802.941ms** (Linux 컨테이너 / Python3 + Pillow + NumPy / 640×360). 캐시 효과는 **아트 빌드에만** 해당.
- `python tools/test_b1_environment_morphology.py` PASS; `python tools/test_b1_queen_anatomy.py` PASS; `node tools/debt_d1_contract_guard.cjs` 58/58 PASS; `node tools/debt_d2_archive_guard.cjs` PASS; `node tools/debt_d2_visual_parity.cjs` 22/22 PASS; `node tools/debt_d2_http_parity.cjs` 17/17 PASS; `node tools/verify_v361_static.cjs` PASS.
- `node tools/studio_gate.cjs gate B1` — 예상 **차단(종료 코드 2)**, 정상.
- `node tools/verify_latest.cjs` — **전체 미완료: 시간 제한 종료**. 당시 로그에서 11개 PASS + B1 EXPECTED_BLOCK 확인. 전체 25 PASS라고 주장하지 않는다.
- Windows 실행기·진짜 구저장 3세대·30분 이상 수동플레이 **미검증**. 이번 차수의 런타임/프레임/메모리 개선 **0건 주장**.

## 남은 의사결정 및 후속
- 이 후보와 기준 원정을 원본 640×360에서 사람 눈으로 대조. 미흡하면 채택하지 않음.
- 다음 미술 축 후보: 굴벽/갑각/실크 재질과 암부 조형; 그 다음 자연형 출정굴. 승인 전 게임 아트 적용 금지.
- D2 격리 모듈 8개의 영구 삭제/후속 D3 진입은 별도 사람 검토가 필요.
