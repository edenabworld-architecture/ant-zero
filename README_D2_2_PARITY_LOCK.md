# ANT//ZERO v30.61 QA7 — D2.2 격리 동작 동등성 검증

**상태:** `AUTOTEST_PASS / MANUAL_PENDING`. D2 영구 삭제 승인·B1 미술 승인·출시 승인이 아니다.

## 실제 변경 범위

- 기존 런타임 게임 모듈 188개, HTML, 저장 코드, 에셋, 골든 참조, 3개 마스터 기준, 승인 이력 **바이트 단위 보존**.
- D2 격리 레거시 8개는 `legacy/d2_quarantine_modules/`에 SHA-256 원본 보관. 새 모듈 또는 신규 버전 오버레이 생성 없음.
- `tools/debt_d2_runtime_parity.cjs` 신설: Chrome 격리 실행에서 모듈 격리 상태와 8개 **일시 복원 상태**를 비교. 58가지 게임 행동 검사·기준 관찰값 23개와 정확 HP, 브라우저 예외, 188개 실행 스크립트, 종료 후 격리 무결성까지 21개 조건 검사.
- `tools/verify_latest.cjs`에 D2.2 새 게이트 포함. 기존 QA2 안정성 검사를 자원 집중 시드 검사보다 먼저 배치하여 동일 검사를 더 안정적으로 수행. `VERIFY_DEBT_D2.bat`에도 D2.2 포함.

## 검증 근거

- D2.2 비교: `docs/debt/D2_2_RUNTIME_PARITY.json`, **21/21 PASS**. 두 상태 모두 기존 D1 58/58 행동 검사와 23개 기준 관찰값 일치.
- 신규 통합 검증: `docs/debt/D2_2_FULL_VERIFICATION.log`, 기존 23개 + D2.2 게이트로 **23 PASS / B1 예상 차단 1 / FAIL 0**.
- QA2: 합성 저장 테스트 16/16, 가속 렌더 3,600프레임. 실시간 장시간 Windows 플레이를 대신하지 않음.
- 원본 ZIP 대비 변경 범위: `docs/debt/D2_2_SOURCE_DIFF.json`. 자동 재생성 아트/스크린샷은 기존 D2.1 ZIP의 원본 바이트로 복구.

## 재현

- Windows 실행: `RUN_WINDOWS_STABLE.bat`.
- D2 검증: `VERIFY_DEBT_D2.bat`.
- D2.2 단독 검증: `node tools/debt_d2_runtime_parity.cjs`.
- 전체 검증: `node tools/verify_latest.cjs` (Node.js, Python/Pillow, Chrome/Chromium 필요).

## 근본 제한·남은 절차

- Chrome 검사는 HTML의 실제 188개 모듈 소스를 **인라인 번들링하여 격리** 실행한다. 따라서 브라우저가 HTTP로 격리 파일을 요청하는지를 직접 추적한 검사는 아니다.
- 3세대 **실제** 구버전 저장파일이 없으므로 해당 호환 최종 검증 불가. Windows 30분 이상 실제 수동 플레이 불가.
- D2 원본 모듈 8개의 **영구 삭제는 사용자/총괄 검토 대기**. D3/D4 덮어쓰기 합병은 승인 선행 조건 미충족으로 미착수.
- **B1 여왕실 미술 미승인**. 신규 시안 채택·게임 적용 없음. B2 이후 본진 단계 차단 유지.
- 이 차수의 성능 개선은 **검증 실행 순서 및 회귀 확인 자동화**이며, 게임 FPS·로딩 속도 개선은 주장하지 않는다.
