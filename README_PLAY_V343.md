# ANT//ZERO v30.43 — Anatomical Combat Rehabilitation

## 실행
`RUN_WINDOWS_STABLE.bat`를 실행하면 먼저 정적 검사를 거친 후 Windows 기본 브라우저에서 게임이 열린다. Node.js 18+ 또는 Python 3 설치가 필요하다. 사용 중인 브라우저 저장을 보존하려면 127.0.0.1:8765를 유지해야 한다. 예전 ANT ZERO 로컬 서버 창을 모두 종료한 후 시작한다.

## 집중 구현
- `modules/player_anatomy_rehabilitation_v343.js` (새 모듈): 플레이어 7부위 전투 손상 상태에 따른 급성 쇼크·골절 보행 패널티, 원본 UI에 연결된 실제 값, 몸 상태 치료 아이템·휴식·DNA 진화·부활 일관성, 복구 시 미적용 상태 초기화.
- 기존 `modules/player_anatomy_damage_v335.js`와 소스 아트 모두 수정하지 않고 확장. `PLAYER`의 기존 피격 플래시/PNG/내장 VFX를 변경하지 않음.
- `RUN_WINDOWS_V343.bat`, `VERIFY_ALL_V343.bat`, `tools/verify_v343_*` 실제 게임·정적 QA 자료, 적용·미완료 목록.

## 검증 범위
- v343 Chromium 82항목 + JS 예외0; 1,347개체 피격·72개 기물 원화·31개 생태 반응 회귀 통과; 1,000시드 지도·2,048실 크기·276실/530개 굴목 검증 통과.
- 이전 사용자 환경에서 보고된 흰 박스는 **현재 자동검사에서는 재현되지 않았지만 Windows 장기 플레이에서 미해결로 간주**한다.
- 파괴 기물은 기존 코드 기반 원화 그대로이며 최종 미술 승인 전까지 완성 판정하지 않는다.
- 현재 프로젝트는 **브라우저 HTML5/Canvas 기반**이며 Godot 엔진 프로젝트라고 주장하지 않는다.
- Windows 직접 플레이/1시간 메모리, 미술 최종 승인과 종합 원정 수동검수는 미실시.
