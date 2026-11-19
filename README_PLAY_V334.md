# ANT//ZERO v30.34 — 실행

Windows에서 **`RUN_WINDOWS_STABLE.bat`** 실행 (Node.js 또는 Python 3 필요). 브라우저 저장 연속성을 위해 주소는 **http://127.0.0.1:8765**로 유지합니다. 이전 버전의 게임 콘솔과 탭을 종료한 뒤 다시 실행하십시오. 기존 저장을 삭제하지 마십시오.

자동검증은 **`VERIFY_ALL_V334.bat`** (Node.js 필요). 실제 Chromium 검사 보고서는 `tools/VERIFY_V334_CHROMIUM_REPORT.json`, 실제 게임 화면은 `tools/VERIFY_V334_REAL_ROOM.png`에 있습니다. Playwright가 설치된 개발 환경에서는 `python tools/verify_v334_browser.py`를 따로 실행할 수 있습니다. 이 브라우저 검사는 개발 환경 보안 정책에 맞춰 게임 JS와 테스트 PNG를 페이지에 인라인으로 주입하므로 원본 Windows 로컬 서버 사용 검증과는 별도입니다.

피격 안전 레이어: `modules/hit_render_guard_v334.js`. 코드 기반 기물 원화 생성 소스: `tools/build_native_ecology_v334.py`. 런타임 로더/전투 연동: `modules/native_ecology_art_v334.js`. 원화: `assets/ecology_v334/`.

**검수 경계:** 개발 환경 Chromium의 자동검사 통과. 전체 Windows 플레이 수동 QA, 미술적 승인, 1시간 장기 플레이 검수는 미완료입니다. v30.33을 제작한 Claude라고 주장하지 않으며, 신규 24종은 코드 기반으로 독립 제작한 원화입니다. 기존 게임의 이전 Claude계열 개미 원화 및 애니메이션 파일은 덮어쓰지 않았습니다.
