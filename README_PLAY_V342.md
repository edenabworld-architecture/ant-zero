# ANT//ZERO v30.42 — Native Cave Route Integrity

## 실행
Windows에서 압축 해제 후 `RUN_WINDOWS_STABLE.bat` 실행. Node.js 있으면 Node, 없으면 Python3 로컬 서버를 사용한다. 기존 저장 접근을 보호하기 위해 `127.0.0.1:8765`를 유지한다. 앞선 빌드가 켜져 있으면 종료 후 실행한다.

`VERIFY_ALL_V342.bat`은 Node.js 환경의 통합 정적·지도·굴목·화이트박스 회귀 검사다. 개발 QA용 Playwright 스크립트는 `tools/verify_v342_live_browser.py`, `verify_v342_hit_regression.py`, `verify_v342_ecology_regression.py`, `verify_v342_art_regression.py`이며 Chromium/Playwright가 있는 환경에서 사용한다.

## 구현 파일
- `modules/native_cave_route_integrity_v342.js`: 경로 연결 검사, 안전한 굴목 배치, 역방향 굴목 착지, 사용 중인 방 좌표 검증, 저장된 좌표 세척 및 진단 API. 기존 5종 자연 굴목 소스 원화를 직접 사용하고 신규 원화는 추가하지 않는다.
- `modules/isaac_grid_dungeon_v326.js`: 기존 자연 굴목 배치/이동 경로에서 v30.42 경로 서비스 사용. E 이동 전 원정 저장 실패 시 진입 보류, 저장된 통로 위치 복구.
- `PLAY_ANT_ZERO_DIRECTIONAL.html`: `azPassages342` 선택 필드만 현재 원정에 보존. 기존 저장 세대(v2)를 변경하지 않음.
- `tools/ASSET_FIDELITY_V342.json`: 기존 8,291 파일, PNG 8,157개, 원본 불변 sha256 집합 기록.
- `tools/VERIFY_V342_*.json`: Chromium 실제 로직 및 이미지 QA 보고서.

## 품질 판정
- 자동검사 통과: 지도 1,000시드, 276실/530개 통로, 42 Chromium 원정 이동 체크, 1,347 몬스터 피격 시각 테스트, 생태 회귀 31개, 원화 72개.
- Windows 전체 원정/장시간 수동 플레이는 미실시. 24종 기물의 미술적 품질과 몬스터 피격의 Windows 재현 문제는 사용자 수동 검수 전까지 최종 승인되지 않았다.

※ 현재 ZIP은 기존 v30.41 HTML5/Canvas 게임의 **실행 가능한 브라우저 프로젝트**다. Godot 프로젝트로 전환된 것처럼 표시하지 않는다.
