# QA2 — 저장·안정성 집중 자동검증 계약

- **2026-11-18 / 게임 버전 그대로 v30.61**. QA2는 **자동 검증 범위 강화**이며 게임 업데이트/새 아트/미술 승인/출시 판정이 아니다.
- **단일 개발 축:** 기존 QA1의 부분완료 중 `SAVE` 손상 복구·호환성 기초 검사와 본진 장면 반복 렌더 메모리 표본을 실제 브라우저에서 확보한다.
- **승인 경계:** B0=APPROVED, ADR-001=A 승인, B1=PENDING 및 현행 본진 아트 REJECTED. B2 이후 본진 기능 구현은 진행하지 않는다. 기존 플레이 소스·8,000+에셋·사용자 저장 포맷·런처·AGENTS/DOCX/PDF는 **수정 0건**.
- **방법:** `node tools/verify_qa2_stability.cjs`는 브라우저 임시 프로필과 메모리 대체 `localStorage`를 사용한다. 실사용 Chrome 프로필/사용자 저장에 접근하지 않는다.
- **저장 검사:** v2 기본 저장→슬롯→2차 저장/백업→손상된 기본본으로부터 자동백업 복구→슬롯 복원→**합성된** 레거시 v1 기록→v2 이전·재불러오기→새 프로필 초기화. 각 검사 항목은 JSON 참조.
- **렌더 검사:** 현행 9방 본진을 방문한 뒤 720프레임 단위 5회, 총 3,600프레임을 **가속 합성 렌더**. 매 표본에서 CDP GC 시행 후 Chromium Performance JS Heap Used/Total, DOM Nodes, Documents를 캡처한다.
- **판정 제한:** GC 후 JS 힙 증감은 메모리 누수 증명/반증이 아니다. 직접 30분 이상 Windows 실플레이, 원정 전투·저장 왕복 및 3세대 실제 과거 세이브는 아직 **미검증**이다. 그래픽·장시간 성능·출시 PASS로 승격하지 않는다.
- **성능 기준:** QA2 스크립트의 `renderElapsedMs`는 격리된 Linux/Chromium의 시험 장면 값이며 Windows FPS와 무관. 같은 빌드 이전 기준 수치와 하드웨어 불일치 시 성능 개선률은 주장하지 않는다.
- **이전 소스 보호:** 원본 업로드 ZIP과 현재 작업 사본에서 `AGENTS.md`, DOCX, PDF, HTML, 런처·통합검사 진입점, 게임 모듈 및 에셋 **8,493개 파일의 크기·CRC** 대조. 테스트 전용 파일과 새 증거 문서는 제외.
- **통합 검사:** `VERIFY_ALL_LATEST.bat` → `tools/verify_latest.cjs`의 `stability` 새 그룹에 합성 검사 한 건 연결. `--quick`에서는 장기 시드·QA2 합성 검사를 생략하고 QA1의 빠른 점검만 수행.

## 실제 근거 경로

- `docs/studio/evidence/logs/QA2_STABILITY_REPORT.json`
- `docs/studio/evidence/logs/QA2_SOURCE_PRESERVATION.json`
- `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json` (현행 통합검사, QA2 포함)
- `tools/verify_qa2_stability.cjs`, `tools/verify_latest.cjs`
- 게임 화면 검증의 독립 참고: `docs/studio/evidence/qa1/QA1_NATIVE_*_V361.png` (신규 승인 미술 아님)

## 제한/후속 작업

1. **BLOCKED:** B1 미술 사용자 승인, 현행 아트 불승인 유지. 자동검사로 우회 금지.
2. **미검증:** 실제 구버전 저장 3세대 파일로 마이그레이션 검사. 사용자의 실저장 원본을 손상 없이 백업하고 독립 프로필에서 복원하는 절차 필요.
3. **미검증:** Windows에서 최소 30분 실제 플레이, 허브↔원정/잠금/전투/복귀 시 메모리·프레임 측정.
4. **미검증:** 사용자 수동 B1 아트 승인과 독립 최종 출시 판정.
5. **미구현:** B2~B8 본진·성장·시설·출정·NPC·사망 시스템 대규모 변경. 미술 승인 전 선행 금지.
