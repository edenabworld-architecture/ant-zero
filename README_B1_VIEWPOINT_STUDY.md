# ANT//ZERO v30.61 — B0 사용자 승인 반영 / B1 공간 시점 비교본

- 이 ZIP에는 정상 실행되던 기존 v30.61 게임과 모든 원본 에셋을 포함한다. **게임 본체(JS/HTML/에셋)와 화면은 일절 변경하지 않았다.**
- 사용자가 B0를 명시적으로 승인한 사실만 `approvals.json`에 기록. 기존 v30.61 본진 미술은 **불승인**. B1~B8은 PENDING/BLOCKED.
- `docs/studio/adr/ADR-001_VIEWPOINT_AND_TOPOLOGY_PROPOSAL.md`를 먼저 읽는다. 여왕층 최종 키아트 제작 전 결정해야 할 탑다운·5층 단면 시점 충돌에 대해 두 안을 비교한다.
- `docs/studio/evidence/ADR001_SIDE_BY_SIDE.png` 등 4개 흑백 도식은 코드로 제작한 구조 검토용 기술 자료이며, 미술품/게임 화면으로 속이지 않는다.
- `docs/studio/evidence/ADR001_LAYOUT_VALIDATION.json`은 대안 A의 12px 캐릭터 충돌 여유 경로 검증을 설명하며 실제 게임의 충돌 테스트가 아니다.
- `docs/studio/evidence/B1_PALETTE_BASELINE_V361.json`: 실제 기존 원정 화면·본진 화면 RGB 구간 통계와 SHA 기록. 미술 합격을 판단하는 지표가 아니다.
- `tools/render_adr001_spatial_study.py`: 구조도 재생성용(옵션 의존성 Python3, Pillow, NumPy, SciPy). 게임 구동에는 사용하지 않는다.
- `tools/verify_b1_preproduction.cjs`: 증거 4종 이미지의 PNG 규격/해시, B0/B1/ADR 상태 정적 검사.
- `tools/studio_gate.cjs`: B1 이상에서 ADR-001의 명시 승인 증거도 확인하도록 강화. 임의 아트 승인 불가.

## 실행
1. Windows: `RUN_WINDOWS_STABLE.bat` (기존 게임 v30.61과 동일)
2. 검사: `node tools/verify_v361_static.cjs`
3. B0 근거 검토: `node tools/studio_gate.cjs gate B0`
4. B1 차단 확인: `node tools/studio_gate.cjs gate B1` (현재 exit 2 = 정상 차단)
5. 구조 스케치 검증: `node tools/verify_b1_preproduction.cjs`

## 다음 진행 범위
- 사용자 ADR-001 시점·이동 평면 승인 후, B1 여왕실 단일 키아트 완성 집중.
- B1 아트 승인 전에는 B2 게임 씬 재구축이나 H2~H8 확장 금지.
