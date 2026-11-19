# B3.1 — 기능별 생태 인테리어 정돈 / 사용자 검수 대기

## 실제 기준
- 출발 소스: `work/b3-organic-chambers` / `81133f478b7ab9458b660d8065eedc11e68ae9d1`
- 변경 대상: **실제 사용 중인** `modules/hive_native_parity_v361.js`
- 원본 보호: B1/B2 승인이 끝난 여왕실과 출정굴의 원래 장식·광원 코드를 그대로 보존
- B3 사용자 승인: **PENDING**. B4 절대 착수 금지

## 실제 반영된 한 축
- 저장고: 세 개의 수액 저장 구역 중심으로 배치
- 연구실: 좌우 형질 표본 구역과 상단 중심 시료로 기능 구분
- 친위실: 네 개의 고치·병정 보육 포켓, 중앙 집결로 확보
- 산실: 좌우 유충 보육 초승달, 중앙 알 카펫 제거
- 기록실: 좌우 기억 고치 기둥과 기록 표본, 긴 선반 제거
- 폐기실: 후면 잔해와 좌우 균류 분해 구역으로 묶음
- 원정 준비실: 측면 병참 포켓, 중앙 이동로 비움
- 공용 무작위 돌/버섯 분산 배치는 **7개 방에서 제거**; queen/exit는 유지
- 신규 게임 PNG **0개**; 기존 `genRoom(combat)`·`__AZ_PIXEL_ECO340.sprite`·`glow` 사용
- 신규 버전 덮어쓰기 모듈 **0개**

## 검증 상태 (허위 PASS 금지)
- [SOURCE_CHECK_PASS] 실제 GitHub 대상 파일의 원본 함수 교체 및 문법 검증
- [SOURCE_CHECK_PASS] 7개 방·79개 기존 생태 스프라이트 지정 위치 확인
- [SOURCE_CHECK_PASS] 32개 짧은 뿌리 지지대, 모든 구간 길이 약 26.2px 이하
- [SOURCE_CHECK_PASS] 중앙 이동/가독성 구역 x=250..390, y=130..233 내 시설 스프라이트 배치 0건
- [SOURCE_CHECK_PASS] B1/B2 소유 장식 원본 보존, B3=PENDING
- [구현] `tools/verify_b3_1_layout.cjs` — 독립 정적 회귀 검사
- [구현] `tools/verify_latest.cjs` 통합검사 게이트 추가
- [미실행] 전체 게임 `node tools/verify_latest.cjs`
- [미실행] Chromium 9방 실제 캡처 및 수정 전·후 픽셀 비교
- [미실행] 실제 Windows 게임 플레이·저장 3세대·FPS·메모리 측정
- [미승인] B3.1 방별 미술 품질 및 B3 최종 사용자 승인

## 검수 명령
```bat
node tools/studio_gate.cjs source
node tools/verify_b3_1_layout.cjs
node tools/verify_v361_static.cjs
node tools/verify_v361_visual.cjs --b3
node tools/verify_latest.cjs
```

## 승인 검토 시 반드시 보여줄 비교물
- 기존 `docs/studio/evidence/b3/B3_ORGANIC_*_V361.png` 와 새 실제 런타임 캡처 7장
- 좌: 2026-11-19 B3 기준, 우: 이번 B3.1, 동일 640×360·카메라·시드
- 여왕실/출정굴 변경없음 확인
- 시설 상호작용, 바닥 가독성, 미니맵, 잠금, 저장을 직접 검사
- 사용자 B3 최종 승인 없이는 B4 진행 금지
