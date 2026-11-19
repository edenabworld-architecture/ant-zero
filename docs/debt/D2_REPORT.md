# ANT//ZERO — D2 레거시 모듈 복구 가능 격리 (QA7 · D1.2 기반)

## 상태
- **D2 8개 격리 실험: IMPLEMENTED / AUTOTEST_PASS / MANUAL_PENDING**. 실제 릴리스 확정 아님.
- **D1 회귀 검사:** 58/58 자동검사 통과, 23개 잠금 관찰값 일치. 실제 과거 저장 3세대 실물 미확보·Windows 사람 플레이 미실시.
- **본진 미술:** B1 `PENDING`; 사용자 불승인 유지. B2+ `BLOCKED`.
- **소스 근거:** 사용자 제공 최신 D1.2 `ANT_ZERO_v30_61_QA7_D1_2_EXACT_HP_PLAYABLE.zip` (SHA-256 `3dad189779bba32f932ce7cb57643c8032659021bf2d0c142d651b610a65deef`).
- **계약 원문 한계:** 명시된 `ANT_ZERO_DEBT_CODEX_BRIEF.md` 전문은 제공된 실행 ZIP 안에서 확인되지 않아, D0~D8은 현재 대화 요약 및 AGENTS/master-standard 계약에 의거한 D2 제한 실험이다.

## 수정 내용과 영향 범위
- 메인 HTML에서 직접 로드하지 않는 **8개의 레거시 JS**를 `modules/` 밖의 `legacy/d2_quarantine_modules/`로 이동. 원본 바이트 SHA-256 및 파일 크기를 `docs/debt/D2_QUARANTINE_MANIFEST.json`에 기록.
- 실제 로드 태그 **188→188**. 물리 `modules/*.js` **196→188**. 격리된 물리 바이트 **124,918**. 파일은 동일 ZIP 내부에 **모두 보존**, 게임 소스·원화·기준 문서·승인 JSON은 변경하지 않음.
- `node tools/debt_d2_restore.cjs`는 8개를 원래 `modules/` 경로에 안전하게 복사하여 과거 버전 검사기의 기대 경로를 복구. 파일이 이미 있거나 SHA가 달라졌으면 중단.
- 과거 검증기(`verify_v330`, `verify_v352`~`verify_v358` 등)는 격리 상태에서 과거 모듈의 물리 경로를 찾지 못하므로 **필요 시 먼저 복원**해야 함. 이 때문에 영구 삭제나 D2 최종 승인이라고 주장하지 않음.
- 새 런타임 JS 패치 / 신규 게임 기능 / B1 아트 채택: **0건**.

## 성능·최적화 판정
- 코드베이스의 현행 `modules/` 디렉터리 내 레거시 탐색 대상 8개 및 124,918 bytes 감소. 기존 코드 인덱싱·정리 복잡도만 축소.
- 8개는 원래 HTML에서 로드되지 않아 **게임 초기 네트워크 요청 수·실행 FPS/메모리 개선은 주장할 근거가 없음**. 188개 로드와 전체 기능/저장은 동일한 것으로 자동검사함.
- 수십 겹 프로토타입 재할당은 **이번 D2에서 감소하지 않음**. D3~D4에서 한 책임 메서드씩 훅 파이프라인을 전환해야 함.

## 검사 결과
- `node tools/debt_d2_archive_guard.cjs` — **PASS** (활성 모듈 188, 격리 8, SHA, 미승인 B1 유지).
- 의도적 격리 파일 1바이트 변경 테스트 — **PASS** (검사가 실패하도록 차단하고 원본 복구 후 재통과).
- `node tools/debt_d2_restore.cjs` — **PASS** (8개 전부 원래 경로 복구, SHA 확인, 재격리 후 188개 보존).
- `node tools/debt_d1_contract_guard.cjs` — **PASS** (58/58, 23개 기준 필드).
- `node tools/verify_v361_static.cjs` — **PASS** (188개 JS 구문·8,291개 에셋 무결성).
- `node tools/verify_v361_visual.cjs` — **PASS** (Chromium 12개 항목).
- `node tools/verify_latest.cjs` — **22 PASS / 1 EXPECTED_BLOCK (B1) / 0 FAIL**, `docs/debt/D2_FULL_VERIFICATION.log`, `D2_FULL_VERIFICATION.json`.
- 기준 ZIP의 기존 9,088개 파일 중 8개는 격리 경로에 이동했고, 나머지 **9,080개 원본 파일은 최종 바이트 일치**. 검사 과정에서 재생성된 22개 파일은 기준 ZIP 바이트로 복구됨.
- Windows 실사용 30분 플레이 **미검증**, 실제 3세대 구 저장 실물 **미검증**, 사람의 D1·D2 승인 **대기**.

## 재현 순서
1. 압축 해제 후 `RUN_WINDOWS_STABLE.bat`로 현재 QA7 게임 실행. (Windows Node.js 필요)
2. `VERIFY_DEBT_D2.bat` 또는 순차적으로 `node tools/debt_d2_archive_guard.cjs`, `node tools/debt_d1_contract_guard.cjs`, `node tools/verify_latest.cjs` 실행.
3. 과거 비활성 모듈을 호출하는 오래된 버전 테스트가 필요할 때 **명시적 복원:** `node tools/debt_d2_restore.cjs`. 게임은 원래부터 그 8개를 로드하지 않음.

## 대기 중인 큰 축
1. **D1 MANUAL_PENDING:** 과거 실제 저장 3세대·Windows 수동 검증. 자동/모의 검증으로 대체 불가.
2. **D2 MANUAL_PENDING:** 격리 8개 및 역사적 테스트 경로 복원 방식 승인. 원문 구조부채 지시서의 세부 계약 추가 확인.
3. **D3/D4:** `RunScene.update` 64회, `Enemy.hurt` 45회, `Enemy.draw` 38회 등 실제 활성 재할당 구조 리팩터링. 선행 D1/D2 승인 시에만 진행.
4. **B1:** 미술 불승인, 클로드 골든/원정 화면 대조 및 사용자 원본 640×360 판정 필수; B2+ 차단.
