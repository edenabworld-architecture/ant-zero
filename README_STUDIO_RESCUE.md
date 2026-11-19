# ANT//ZERO — STUDIO REFORM / PROCESS GATE BASELINE

**게임 화면·기능 무변경.** v30.61 실행본에 생산 공정 문서와 검증 도구만 추가했습니다. 이 패키지는 새로운 미술을 완성했다고 주장하지 않습니다.

- 실행: 기존 `RUN_WINDOWS_STABLE.bat` 그대로.
- 코드 보존 검사: `node tools/studio_gate.cjs source`
- 실제 저장된 개발 상태 진단: `node tools/studio_gate.cjs inventory`
- 다음 단계 승인 여부 확인: `node tools/studio_gate.cjs gate B0` (현재 의도적으로 BLOCKED)
- B1 시각 아트 검증: `node tools/studio_gate.cjs gate B1` (현재 BLOCKED)
- 모든 단계 릴리스 검증: `node tools/studio_gate.cjs gate RELEASE` (현재 BLOCKED)

**중요**: 코드 정적검사 통과/이전 13·12개 테스트 통과는 작품의 미술 품질을 보증하지 않습니다. 승인 상태는 게임 코드를 바꿨거나 AI가 문서를 만들었다는 이유로 자동 변경하지 않습니다.

- 조사: `docs/studio/ROOT_CAUSE_AUDIT.md`
- 초기 미술 기준 초안: `docs/studio/ART_BIBLE_DRAFT.md`
- B0/B1 운영 기준: `docs/studio/PRODUCTION_GATES.md`
- 여왕실 단일 완성 구역: `docs/studio/QUEEN_ROOM_SLICE_SPEC.md`
- 역할·판정 원칙: `docs/studio/ROLE_PROTOCOL.md`
- GitHub 비교: `docs/studio/GITHUB_GAMESTUDIO_RESEARCH.md`

원본 본진 마스터 지시서와 v2 PDF는 `docs/studio/references/`에 증거로 동봉했습니다.

원본 게임과 아트 에셋은 변경하지 않았습니다. H0/B0 검토와 사용자 시각 승인이 충족되기 전에는 재설계 v2의 B1/B2로 넘어갈 수 없습니다.
