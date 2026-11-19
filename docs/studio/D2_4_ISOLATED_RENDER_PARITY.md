# ANT//ZERO D2.4 — 구조부채 격리 전후 실제 렌더 동등성 검사

## 상태

- **D2.4: AUTOTEST_PASS** (22/22 신규 검증, 통합 25 PASS / B1 정상 차단 1 / FAIL 0)
- **D2: MANUAL_PENDING** — 격리 8개 모듈 영구 삭제에 대한 인간 승인 없음
- **B1: PENDING / 사용자 미술 불승인 유지** — B2 이후 본진 기능 차단
- **GAMEPLAY: 기존 v30.61 그대로**, 신규 게임 기능과 기존 미술 변경 없음

## 이번 한 축

기존 D2.3 HTTP 전송 비교는 요청 본문을 검증했지만, 실제 그림의 동등성을 검증하지 않았다. D2.4는 188개 활성 모듈을 현재 HTML과 **동일한 순서**로 읽어 격리 Chromium `about:blank` 테스트 페이지에 인라인 적재한 다음, 별도 임시 메모리 저장소에서 정해진 시드로 본진(777) 및 원정(43210) 장면을 그린다. 640×360 Canvas PNG SHA-256과 픽셀 버퍼 FNV32를 양 모드에서 비교한다.

**주의:** 브라우저가 실제 로컬 HTTP 주소를 탐색하는 방식은 실행환경의 `ERR_BLOCKED_BY_ADMINISTRATOR` 때문에 불가능했다. 이번 테스트는 실제 Chromium 그래픽 컨텍스트를 이용한 격리 `scene.render()` 비교이며, 정식 Windows 런처 사용자 플레이의 증거가 아니다. 외부 리소스 일부가 `about:blank`에서 불러와지지 않을 수 있으므로 이 캡처로 미술 품질이나 1:1 전체 게임 화면을 판정하지 않는다.

## 증거

| 항목 | 격리 상태 | 일시 복원 상태 | 결과 |
|---|---|---|---|
| 188 스크립트 | 로드 순서 고정 | 동일 | PASS |
| 보관된 8개 | 미복원 | 테스트에서만 자동 복원·재격리 | PASS |
| 본진 640×360 PNG SHA-256 | `c730356da46a7b5eb28a86743dad7c4c947b32676a37f7d3a427f5365c6b11e2` | 동일 | PASS |
| 원정 640×360 PNG SHA-256 | `f392aee25f17f7f9b8d764dc6a6826de7f2fb0d8a1e811cdc6c7b94461b9a1ab` | 동일 | PASS |
| 본진 픽셀 버퍼 FNV32 | `5aec7050` | 동일 | PASS |
| 원정 픽셀 버퍼 FNV32 | `349a4a3b` | 동일 | PASS |
| 개별 D2.4 검사 | 14/14 | 14/14 | PASS |
| 종합 시각 동일성 | 22/22 | n/a | PASS |
| 전체 26개 게이트 | 25 PASS | B1 1 EXPECTED_BLOCK | FAIL 0 |

## 재현 명령

```cmd
node tools\debt_d2_visual_parity.cjs
VERIFY_DEBT_D2.bat
VERIFY_ALL_LATEST.bat
```

## 성능 기록의 의미

격리 Chromium 부팅 시간: 약 563ms 및 565ms(이번 실행, OS Linux, headless Chromium, 640×360 Canvas). 동적 페이지·GPU 상태가 동일한 실제 출시 플레이 환경이 아니므로 FPS, Windows 메모리 또는 게임 최적화 결과로 주장하지 않는다. 두 새 검사의 모듈 해시 검증은 범위를 188개로 고정하고, 비교는 동일한 2개 장면만 재현하여 불필요한 시각 샘플 추가를 방지한다. 실행 게임의 성능 개선은 **미실시**.

## 보존 및 승인

- 게임 HTML, JavaScript 188개, 원본 골든 에셋, 원화, 8개 격리 원본, 저장 스키마 및 `production/gates/approvals.json`: 변경 없음
- D2.4 변경: 새 검사 2개, 통합검사/배치검사 진입점 2개, 출력 증거만
- 자동 회귀 및 아트 사전검사에서 갱신된 기존 원화/스크린샷은 원본 바이트로 복구함
- 실제 과거 저장 3세대 및 Windows 장시간 실플레이 미검증
- D2 인간 승인 전 영구 삭제 금지; D3 이후 구조 통합 차단

## 검증 원본

- `docs/debt/D2_4_VISUAL_PARITY.json`
- `docs/debt/D2_4_VISUAL_QUARANTINED.json`
- `docs/debt/D2_4_VISUAL_TEMPORARILY_RESTORED.json`
- `docs/debt/evidence/D2_4_*.png` (QA용 오프라인 캡처, 미술 시안/승인 아님)
- `docs/studio/evidence/logs/QA1_UNIFIED_VERIFICATION.json`
