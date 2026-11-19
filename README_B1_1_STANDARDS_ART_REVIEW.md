# ANT//ZERO v30.61 B1.1 — Standards Integrity + Art Direction Review

- 게임 본체와 원본 에셋은 v30.61 B1 기준 그대로다.
- 세 절대 기준서의 크기·SHA-256을 모든 B0~B8 게이트보다 먼저 검증한다.
- 기준서 한 개라도 변경·누락되면 `studio_gate.cjs standards`와 모든 단계 게이트가 차단된다.
- 현행 본진 미술은 독립 판정에서도 불승인이다.
- ADR-001이 아직 `PROPOSED`이므로 신규 B1 키아트와 B2 이상 게임 재구축은 진행하지 않았다.
- 실행: `RUN_WINDOWS_STABLE.bat`
- 제작 게이트 검사: `CHECK_STUDIO_ART_GATES.bat`
