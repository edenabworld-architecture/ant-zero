## ANT//ZERO v30.61 D2 실행본 (reversible trial)

### 진행한 목록
- [IMPLEMENTED / AUTOTEST_PASS] 미로드 레거시 JS 8개 복구 가능한 격리. `modules/` 196→188, 현행 HTML 로드 188 유지.
- [AUTOTEST_PASS] 기준 D1.2 행동검사 58/58, 기준 관찰값 23/23.
- [AUTOTEST_PASS] 전체 23개 게이트: 22 PASS, B1 정상 차단 1, 실패 0.
- [AUTOTEST_PASS] 원본 코드·아트·기준문서 9,080개 바이트 동일, 격리 8개 SHA 동일.
- [AUTOTEST_PASS] 복원 스크립트, 변조 차단, SHA 검증.
- [최적화] 활성 모듈 디렉터리 인덱스에서 8개, 124,918 bytes 분리. FPS 개선 수치 아님.

### 남은 목록
- [MANUAL_PENDING] D1 수동 플레이 / 과거 저장 3세대 실물.
- [MANUAL_PENDING] D2 격리 채택 확정과 과거 검사 경로 승인.
- [미착수] D3/D4 64·45·38회 활성 메서드 덮어쓰기 통합.
- [미착수] D5~D8 나머지 구조부채 정리.
- [BLOCKED] B1 미술 승인 / B2 이후 게임 적용.

### 실행
- `RUN_WINDOWS_STABLE.bat`: 기존 QA7 + D1.2 게임 실행.
- `VERIFY_DEBT_D2.bat`: 격리 무결성·회귀·승인 차단 재검증.
- 과거 모듈 복원: `node tools/debt_d2_restore.cjs`.
- 최종 게임 미술·출시 승인 아님.
