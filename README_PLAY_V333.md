# ANT//ZERO v30.33 — 실행 및 확인

Windows 11에서 `RUN_WINDOWS_STABLE.bat`를 실행하세요. Node.js 또는 Python 3가 필요합니다. 로컬 저장 데이터를 유지하기 위해 이전 빌드와 동일한 주소 `http://127.0.0.1:8765`를 사용합니다. **기존 게임 창과 콘솔을 모두 종료**하고 v30.33 실행 파일로 새로 실행하세요. 이전 빌드의 남은 탭은 닫고 새 탭을 열어야 수정된 파일이 반영됩니다. 저장 데이터 삭제는 불필요합니다.

Node.js 환경에서 `VERIFY_ALL_V333.bat`로 시작·원화·지도·이동 검사를 수행할 수 있습니다. `tools/verify_v333_headless.py`는 Chromium/Playwright를 설치한 개발 환경의 추가 점검용으로, 일반 실행에는 필요 없습니다. `tools/VERIFY_V333_CHROMIUM_REPORT.json`은 로컬 headless 검사 결과입니다.

피격 안전화는 `modules/hit_isolation_native_v333.js`, 기물 렌더링은 `modules/native_breakable_art_v333.js`, 제작 소스는 `tools/build_organic_ecology_v333.py`입니다. 신규 완성 원화는 `assets/ecology_v333/`에 있습니다. 이전 `ecology_v332` PNG는 오직 생성 소스 의존성으로 보관하며 **게임 런타임에 로드하지 않습니다**. 기존 게임 원화·전투 규칙·저장 데이터·동작 시퀀스는 보존했습니다.

**검수 수준:** Chromium에서 1,800개 적 피격 프레임과 72개 기물 원화 정상 렌더, 게임 전환 후 실제 `RunScene` 생성 확인. 전체 Windows 원정 장시간 수동 플레이, 실제 시스템에서의 저장 검증, 최종 미술 승인 검수는 미완료입니다.
