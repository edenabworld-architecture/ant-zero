# ANT//ZERO v30.41 — Source-Locked Pixel Damage & Ecology

## Windows 실행
- ZIP 압축 해제 후 `RUN_WINDOWS_STABLE.bat` 실행. Node.js가 있으면 Node 로컬 서버, 없으면 Python 3 로컬 서버가 실행된다.
- 브라우저에서 표시되는 127.0.0.1:8765 게임을 이용한다. v30.40와 같은 포트라 기존 로컬 저장 데이터 경로가 유지된다.
- 정적 코드·맵 검사는 `VERIFY_ALL_V341.bat` 또는 `node tools/verify_v341_code_native.cjs`.
- 브라우저 실제 화소 검사 보고서는 `tools/VERIFY_V341_VISUAL_BROWSER_REPORT.json`, `tools/VERIFY_V341_LIVE_BATTLE_BROWSER_REPORT.json`, `tools/VERIFY_V341_COMPAT_BROWSER_REPORT.json`.

## 핵심 변경
- `modules/authoritative_hurt_sprite_v341.js`: 기존 코드/원본 이미지의 **정상 외형을 우선으로** 한 피격 이미지 고정, 몸체 안쪽 흰 박스 검사, 1회 캡처 후 재사용. 월드에 흰 오버레이를 그리지 않는다. 추가 VFX·피격 판정과 상호작용하지 않는다.
- `modules/claude_source_ecology_v341.js`: 코드 제작 24종의 재질 음영/손상 마크와 24종 픽셀 조각 파괴 후 연출. 별도 PNG 대체·외부 이미지 생성이 아니다. 기존 v30.40 소스의 개체별 형태를 기반으로 픽셀 코드를 보강했다.
- 변경하지 않은 것: 기존 8,000개 이상 PNG 에셋·전투 수치·저장 데이터 스키마·AI·원정·보상·23종 이상 생태 구조물 정의.

## 실제 검증 및 한계
- 실제 Chromium 브라우저 449종 × 피격 3조건 = 1,347개 렌더; 흰 사각형 0, JavaScript 오류 0.
- 내부 삽입 흰 상자, 완전 투명, 완전 불투명 박스의 별도 인위 테스트 차단 확인.
- 24종 × 3단계 = 72개 소스 아트 검사에서 누락·중복 해시 0.
- 3개 군체 × 26개 혼성 적 × 18프레임 실제 `renderWorld` 호출. 세 군체 각각 최초 26개만 소스 캡처/442프레임 캐시 재사용.
- 같은 세 군체 내 24종 3단계 파손 및 파괴 직후 샤드 재생 확인.
- 기존 31항목 생태 반응/배치/저장 회귀 통과, 1,000시드 맵·연결 굴목 검사 통과.
- **아직 실제 Windows GUI 장시간 전체 원정과 미술적 사람 눈 승인을 받지 않았다.** 자동 검사만으로 사용자 환경 결함 재발 0건이나 최종 미술 품질을 확정하지 않는다.
