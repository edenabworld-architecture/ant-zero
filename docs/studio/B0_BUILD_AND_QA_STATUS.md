# B0 빌드·검증 등급 표

| 검사 | 이번 차수 결과 | 유효성 범위 |
|---|---|---|
| standards install | PASS | 세 파일 원문 복사(게임 루트에 AGENTS + DOCX + PDF) |
| studio inventory | PASS | 존재·로드 기준 모듈 목록(동작 검증 아님) |
| source fingerprints | PASS | 원본 검사 7 파일; 별도 전수 파일 SHA 목록 작성 |
| studio gate B0 | BLOCKED | 정상: 사용자 B0 승인 없음 |
| v361 JS/static | PASS | 188 게임 모듈 파싱, asset SHA/FIDELITY |
| v361 isolated browser | PASS 12/12 | 현재 소스 실제 인라인 실행(Windows 플레이 아님) |
| local HTTP server | PASS | 127.0.0.1:8765의 빌드 정보/게임 HTML/최신 모듈 200 응답, 게임 루프 Windows 검증 아님 |
| visual art | REJECTED | 사용자 직접 본진 미술 불승인 |
| old save real restart | NOT VERIFIED | 실제 사용자 저장 없음 |
| Windows end-to-end | NOT VERIFIED | 이 환경에서 Windows 직접 실행하지 않음 |
| performance improvement | NOT CLAIMED | B0에서는 게임 런타임 코드 변경 금지, 재측정만 진행 |
| game code/assets modifications | ZERO | 소스 잠금 지문 포함 |

**실행 패키지 판정:** 기존 v30.61 게임 그대로 실행 가능하도록 원본 런처·게임·에셋 보존. 새로운 미술/기능 구현본 아님. B0 심사용 실행 패키지.
