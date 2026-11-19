# ANT//ZERO v30.61 — QA2 진행·잔여 목록

## 이번 집중 축: 저장·안정성 자동검증 강화 (기존 게임 불변)

- [자동검사 PASS] 격리 브라우저 저장·슬롯·백업·손상 복원·합성 레거시 v1→v2 재불러오기·새 게임 초기화 검증.
- [자동검사 PASS] 본진 9방 가속 렌더 3,600프레임 + GC 후 JS 힙 추이 6회 측정. 장시간 실제 플레이 **아님**.
- [자동검사 PASS] 통합 진입점에 QA2 안정성 검증 추가. 오리지널 QA1 통합 검사는 그대로 유지.
- [무결성 PASS] 업로드 원본과 게임 본체·에셋·런처·3대 표준 문서 총 8,493개 원본 파일 대조, 불일치 0.
- [승인 유지] ADR-001 A안 유지, B0 승인 기록 유지, B1 `PENDING`/현재 본진 미술 REJECTED 유지.
- [최적화 범위] QA 검증 커버리지/격리·일원화 개선. **게임 런타임 성능 개선 코드는 수정하지 않았음.**

## 남은 목록

- [BLOCKED] B1 여왕층 본진 미술 사용자 승인; B2 이후 본진 확장·대형 기능/시스템 개발.
- [부분완료] 저장 호환성: 합성 v1/v2 데이터는 PASS, 실제 과거 저장 3세대는 미검증.
- [부분완료] 성능: 가속 렌더와 JS 힙 표본 확보, Windows 실제 장시간 플레이·메모리 추이 미검증.
- [미검증] 실게임 원정→복귀·장시간 전투·브라우저 재시작까지 포함한 사람의 Windows 30분+ 테스트.
- [미검증] 미술·게임·저장·성능·릴리스 독립 최종 승인.

## 증거

`docs/studio/QA2_STABILITY_CONTRACT.md`, `docs/studio/evidence/logs/QA2_STABILITY_REPORT.json`, `docs/studio/evidence/logs/QA2_SOURCE_PRESERVATION.json`, `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`.
