# ANT//ZERO v30.61 — B1 Visual Revision / QA3

실행: Windows에서 `RUN_WINDOWS_STABLE.bat`. 검증: Node.js 18+ 환경에서 `VERIFY_ALL_LATEST.bat`.

이번 패키지는 **기존 v30.61 게임 실행본 + B1 여왕실의 개정 정지 픽셀 원화 후보**입니다. 게임 플레이 화면에는 아직 새 원화를 연결하지 않았습니다. `RUN_WINDOWS_STABLE.bat`로 보이는 기존 본진은 계속 **미술 불승인** 상태입니다. 승인 전 B2 런타임 통합과 B3~B8 구현은 수행하지 않습니다.

- 원본 해상도 키아트: `production/art/b1_queen_room_a/B1_queen_room_native_640x360.png`
- 확대 미술 검토: `docs/studio/evidence/B1_queen_room_keyart.png`
- 원정 vs 후보 비교: `docs/studio/evidence/B1_vs_expedition.png` (왼쪽 원정 원본, 오른쪽 정지 콘셉트)
- 코드 기반 재생성: `python tools/render_b1_queen_keyart_a.py`
- 결정적 재현: `python tools/test_b1_keyart_repro.py`
- 기술검사: `python tools/b1_art_preflight.py verify`
- 게이트 확인: `node tools/studio_gate.cjs gate B1` (B1 BLOCKED 출력이 정상)

### 범위·검증 분리

- ADR-001 A안(상단 가로 단면을 가진 탑다운 생활 평면), 기존 여왕/육아실/공물 위치와 플레이어 동선을 유지했습니다.
- 한 화면 여왕실의 지층, 엘보 관절 6다리 여왕, 둥근 알, 번식실 실크층, 식생 및 유기적 공물 용기 등을 저작한 정지 원화입니다.
- 원화는 편집 가능한 픽셀 캔버스가 아닌 **반복 생성 가능한 Python 소스 + 4개 독립 RGBA 레이어 + 고정 PNG**로 제공됩니다.
- B1 자동규격 통과는 시각 품질·사람 승인과 무관합니다. 미술에 대한 사용자 판정은 여전히 **불승인/PENDING**입니다.
- Windows 30분 이상 수동 플레이, 실제 3세대 과거 저장 데이터 호환, 장시간 실게임 메모리 추이, 실게임 신규 아트 효과/속도는 모두 **미검증**입니다.

내부 자료: `docs/studio/QA3_B1_ART_REVISION_REPORT.md`, `docs/studio/evidence/logs/QA3_B1_ART_REVISON_AUDIT.json`, `docs/studio/evidence/logs/QA3_B1_ART_PREFLIGHT.json`, `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`.
