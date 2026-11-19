# ANT//ZERO v30.52 — Claude 원본 코드 기반 H1 여왕실·출정굴 재구축

## 실행
`RUN_WINDOWS_STABLE.bat` 더블클릭. 기존 8765 서버는 종료하십시오. Node.js 설치 시 정적 무결성 검사 후 웹 게임 실행. Node.js가 없어도 Python 3을 통해 게임 실행 가능.

## 0순위 진행
- H0 전수조사 완료(7/7). 검토 근거 `docs/hub/H0_survey.md` 보존.
- H1 여왕실과 출정굴만 Claude `hub_nest_v260.js` 기존 렌더 결과에서 코드 픽셀을 가져와 재저작. 약한 여왕 0단계 생물학적 개미 외형, 원본 뿌리 기둥, 균사, 수지 발광, 굴 입구, 바닥 지층과 미세 토양 디더.
- 7개 다른 굴방 및 경제/전투/저장/군체 밸런스는 변경하지 않음. 신규 게임 이미지 0개. 실제 자동검수 그림은 에셋이 아님.
- 켜진 본진 화면에서 재작도 하지 않도록 배경 소스별 WeakMap 캐시, 광원 스프라이트 캐시, 화면 밖 포자 연출 생략.
- H1 실제 Chrome 캡처 (여왕/출정/실제 원정 각 1280×720) 및 비교자료: `docs/hub/H1_compare.png`.

## 통과 근거
- `tools/VERIFY_V352_STATIC.json`: 원본 소스 파싱, 8,291개 게임 에셋 무결성 / PNG 8,157개 SHA 유지.
- `tools/VERIFY_V352_H1_BROWSER.json`: Chrome 9/9, JS 오류 0, 저장 3세대 회귀, 가속 1시간, 4시설 연동.
- `tools/VERIFY_V352_VISUAL.json`: 본진·출정·실제 원정 렌더 3장, 크래시 0.

## 최종완료 유보
- H1 수동 육안 승인 및 실제 Windows 플레이·성능 검증 미완. v30.52는 구현완료/자동검사 통과, **최종완료 아님**.
- H2~H8 미완 항목은 `docs/hub/H1_manual_check.md` 및 H0 조사를 따라 순차 개발.
- 기존 영구 저장 키 변경/삭제 0건. 구세이브 저장 키 `antzero_save_v1`, `antzero_save_v2` 등 보존.
