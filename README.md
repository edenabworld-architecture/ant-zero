# ANT//ZERO : 제0군체

다크 픽셀 생태 로그라이트 **ANT//ZERO**의 비공개 개발 저장소입니다.

## 현재 기준판

- 소스 기준: v30.61 / B2 QA13 Claude Runtime Art
- B0 조사·결정: 승인 기록 완료
- B1 여왕실 원화: 승인 기록 완료
- B2 여왕실 실게임 적용: 구현 및 자동검사 통과, 사용자 승인 대기
- B3 이후: 선행 승인 전 진행 차단

## 실행

1. `RUN_WINDOWS_STABLE.bat` 실행
2. 브라우저에서 로컬 게임이 열리면 플레이

직접 HTML 파일을 여는 것보다 실행 배치를 사용해야 저장과 리소스 경로가 안정적으로 동작합니다.

## 검증

- 현재 통합 진입점: `VERIFY_ALL_LATEST.bat`
- B2 집중검사: `VERIFY_B2_QA13.bat`
- 제작 규범: `AGENTS.md`
- 승인 기록: `production/gates/approvals.json`
- 통합 실행 목록: `docs/current/MASTER_EXECUTION_TODO.md`
- 직접 미술 검수 규칙: `docs/current/VISUAL_ACCEPTANCE_PROTOCOL.md`
- 시각 증거 검사: `node tools/visual_review_gate.cjs B2`
- B3 본진 시각 증거 검사: `node tools/visual_review_gate.cjs B3`
- B3 실제 브라우저 검사: `node tools/verify_v361_visual.cjs --b3`

자동검사 통과는 미술·수동 플레이 승인과 구분합니다.

## 저장소 운영 원칙

- 실제 기준 소스는 이 저장소 한 곳에서 관리합니다.
- 새 버전 전체 폴더를 반복 복제하지 않습니다.
- 승인 단계는 Git 태그와 승인 기록으로 보존합니다.
- 실행 ZIP은 필요할 때 현재 커밋에서 별도로 생성합니다.
- 기존 클로드 렌더러·스프라이트·마스크·팔레트 기반 코드 원화를 우선합니다.
- 생성형 대체 이미지와 임시 기본도형을 최종 미술로 채택하지 않습니다.

과거 업데이트 문서와 검사 증거는 호환성·감사 목적으로 보존되어 있으며, 이후 정리 차수에서 현재 문서와 보관 문서를 분리합니다.
