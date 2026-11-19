# ANT//ZERO v30.61 QA7 — D2.4

## 진행한 목록
- [AUTOTEST_PASS] 격리 모듈 8개 복원 전후 실제 Chromium Canvas 픽셀 동일성 22/22
- [AUTOTEST_PASS] 본진·원정 각 640×360 PNG SHA-256 및 픽셀 해시 일치
- [AUTOTEST_PASS] 전체 25 PASS / B1 정상 차단 1 / FAIL 0
- [보존] 기존 게임 코드, 골든 에셋, 승인 기록 및 보관 중인 8개 모듈 불변
- [최적화] 신규 QA 픽셀 비교를 본진 1·원정 1장면으로 제한해 무의미한 광범위 렌더 재검사를 회피; 게임 FPS 개선 미실시

## 남은 목록
- [MANUAL_PENDING] D2 격리 8개 모듈 영구 정리 사람 승인
- [BLOCKED] D3~D4 핵심 메서드 덮어쓰기 통합
- [부분완료] D1 실제 구버전 저장 3세대 검증(실물 미확보)
- [미검증] Windows 수동 플레이·실제 HTTP Chromium 탐색
- [미완료] B1 여왕실 주광원·재질·출정굴 재작업 및 사람 미술 승인
- [BLOCKED] B2 이후 본진 기능 개발

## 실행
`RUN_WINDOWS_STABLE.bat`

## 검증
`VERIFY_DEBT_D2.bat` 및 `VERIFY_ALL_LATEST.bat`

본 실행 ZIP은 B1 미술 미승인 상태이며, D2.4는 실사용 게임의 새 기능/미술이 아닙니다.
