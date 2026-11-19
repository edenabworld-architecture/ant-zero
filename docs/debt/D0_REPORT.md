# ANT//ZERO — D0 구조부채 실측 감사 보고서 (QA7 원본)

## 0. 판정 / 원본 식별

- **범위:** D0 읽기 전용 감사; 플레이·저장·게임 코드·원화·승인 기록 변경 없음.
- **기준 ZIP:** `ANT_ZERO_v30_61_B1_QA7_ORGANIC_ENVIRONMENT_PLAYABLE.zip`
- **원본 SHA-256:** `ca19117ac890d17bc61247b980752963a9ab0d8573a8e0bb56c041994ca67564`
- **원본 크기:** 103,342,921 bytes.
- **실행 진입점:** `PLAY_ANT_ZERO_DIRECTIONAL.html`, `RUN_WINDOWS_STABLE.bat`.
- **참조 규범:** ZIP 내 `AGENTS.md`, `ANT_ZERO_CODEX_STUDIO_MASTER_STANDARD_v1.0.docx`, `.pdf`; `production/gates/approvals.json`; 사용자 대화 내 D0~D8 요약.
- **중요 제한:** `ANT_ZERO_DEBT_CODEX_BRIEF.md` 원문은 제공된 QA7 ZIP 및 현재 확인 가능한 첨부 파일에서 **발견되지 않았다**. 이 문서는 원문 전문의 모든 세부 계약에 대한 적합성 증명이 아닌 **검증 가능한 D0 예비 감사**다.
- **B0:** `RECORDED_APPROVALS_ONLY` (증거 존재 확인, 인간 신원 인증 아님). **B1:** `BLOCKED/PENDING` 정상 유지.
- **종합 상태:** `AUTOTEST_PASS` (정적 조사·보고), `MANUAL_PENDING` (D0 결과 검토). D1~D8 미착수. 게임 품질/기능 개선 없음.

## 1. 동일 기준 재측정

| 항목 | D0 실측 | 집계 정의 |
|---|---:|---|
| `modules/*.js` 전체 | 196개 | QA7 ZIP 물리 파일 수 |
| 메인 HTML이 직접 로드 | 188개 | 고유 `<script src="modules/...">` 경로 |
| 메인 HTML 미참조 | 8개 | 게임 메인 페이지에 직접 연결 없음(삭제 승인 아님) |
| `RunScene.prototype.update` | 외부 모듈 **64**, HTML 내 **10**, 합계 **74** | 코드상 프로토타입 대입 횟수 |
| `Enemy.prototype.hurt` | 외부 **45**, HTML 내 **14**, 합계 **59** | 동일 |
| `Enemy.prototype.draw` | 외부 **38**, HTML 내 **10**, 합계 **48** | 동일 |
| `RunScene.prototype.enterNode` | 외부 **55**, HTML 내 **5**, 합계 **60** | 동일 |
| 활성 외부 모듈의 프로토타입 대입 | **640건** | 직접 로드 188개 모듈만 |
| 메인 HTML 인라인 대입 | **190건** | HTML 내 JS 스크립트 블록 |
| 활성 런타임 소스 총 대입 | **830건** | 활성 외부 모듈 + 인라인 JS |
| 전체 모듈(미참조 후보 포함) 대입 | **657건** | 모듈 196개, HTML 제외 |
| 활성 소스에서 대입된 고유 메서드 | **120개** | 예: `RunScene.update` 한 종류로 셈 |
| 2회 이상 대입된 메서드 | **51개** | 후속 재할당 있음 |
| 같은 메서드의 최초 이후 대입 | **710건** | 메서드별 (횟수−1)의 합 |
| `window.X=` / `globalThis.X=` 명시적 속성 대입 | **264회**, 고유 이름 **253개** | 전역 속성 쓰기 구문이며 전역 변수 전체 수와 다름 |

**해석:** 총괄자의 196 / 64 / 45 / 38은 동일한 정적 측정으로 재현됐다. 이전의 **644건, 226개**는 측정 코드·포함 범위가 제시되지 않았으므로 동등한 계량으로 확인되지 않았다. 640/830건의 재할당은 코드의 실제 소유권이 여러 위치에 분산돼 있다는 강한 구조부채 근거다. 반면 **대입 횟수 자체가 실행 호출 스택 깊이를 증명하지는 않는다**. 내부 별칭 캡처, 일부 완전 교체, 조건부 호출 등은 D1의 동작 고정 테스트로 검증해야 한다.

## 2. 주요 메서드의 최종 대입 위치

| 메서드 | 정적 대입 수(HTML 포함) | 최종 대입 파일·행 |
|---|---:|---|
| `RunScene.update` | 74 | `modules/player_anatomy_rehabilitation_v343.js`:152 |
| `RunScene.enterNode` | 60 | `modules/colony_ecology_layout_v339.js`:74 |
| `Enemy.hurt` | 59 | `modules/royal_adapted_motion_v322.js`:45 |
| `Enemy.draw` | 48 | `modules/native_hurt_integrity_v340.js`:82 |
| `HubScene.update` | 26 | `modules/hive_large_h2_v360.js`:44 |
| `RunScene.hud` | 35 | `modules/isaac_grid_dungeon_v326.js`:306 |

마지막 대입은 **최종 바인딩의 정적 후보**이지 기능 정책을 실제로 독점한다는 의미는 아니다. 호출된 이전 함수가 다시 다른 코드를 부르거나, 실행 시점에 간접 패치가 있을 수 있다. `D0_overwrite_occurrences.csv`에는 총 830건의 파일·행·로드 순서가 수록된다.

## 3. 메인 페이지 미참조 8개 — D2 후보만

- `modules/entity_visual_integrity_v329.js` — 다른 기준/테스트 참조 3곳 (메인 페이지 미참조)
- `modules/hive_claude_slice_v352.js` — 다른 기준/테스트 참조 10곳 (메인 페이지 미참조)
- `modules/hive_claude_slice_v354.js` — 다른 기준/테스트 참조 8곳 (메인 페이지 미참조)
- `modules/hive_claude_slice_v355.js` — 다른 기준/테스트 참조 7곳 (메인 페이지 미참조)
- `modules/hive_claude_slice_v356.js` — 다른 기준/테스트 참조 8곳 (메인 페이지 미참조)
- `modules/hive_claude_slice_v357.js` — 다른 기준/테스트 참조 7곳 (메인 페이지 미참조)
- `modules/hive_claude_slice_v358.js` — 다른 기준/테스트 참조 7곳 (메인 페이지 미참조)
- `modules/hive_four_facilities_v345.js` — 다른 기준/테스트 참조 6곳 (메인 페이지 미참조)

8개 모두 직접 로드되지 않지만 과거 검사 도구, 릴리스 기록 또는 기준 로그에서 참조되고 있다. **정리 전에** D1 회귀 스냅샷·보존 의존성·구 저장 파일·구 빌드 비교를 확인할 것. D0에서 어떤 파일도 삭제하지 않았다.

## 4. 위험도와 D1/D2 다음 작업

1. **P0 구조 위험:** `RunScene.update`, `RunScene.enterNode`, `Enemy.hurt`, `Enemy.draw`가 수십 차례 재할당되어 소유권 추적·회귀 추정이 어렵다. D1에서 대표 상태(새 게임·이어하기·피격·사망·출정·귀환) 동작 스냅샷을 먼저 고정한다.
2. **P1 안전 정리 후보:** 메인 페이지 미참조 8개를 D1 기능 대응표와 테스트·문서 의존성에 대조한다. *삭제는 D2 이후 별도 승인된 단계에서만* 수행한다.
3. **P1 글로벌 가변 상태:** `window.*` 명시적 쓰기 264건; 전역 상태 사용 지도를 D1에서 콜 사이트·저장키와 함께 보완한다.
4. **P1 기존 본진 코드:** 새로운 B2 본진 시스템을 덧씌우기 전에 레거시 본진 모듈 소유권·의존성을 도식화해야 한다. **B1 미승인 동안 B2는 그대로 차단**한다.
5. **P2 아트:** QA7 미적용 정지 원화는 B1 `PENDING`. 클로드 골든 에셋·원정 런타임과의 픽셀 밀도·광원·재질 직접 비교, 원본 640×360 수동 판정 전에는 적용하지 않는다.

**실행 순서:** D0 결과 검토 → D1 행동 고정·호환 테스트 → D2 삭제 가능성 판단·회귀 → D3/D4 훅 파이프라인 전환(하나의 메서드 계열씩) → D5~D8 자산·저장·글로벌 상태 정리. 빅뱅 재작성 금지.

## 5. 검사 증거

| 검사 | 결과 | 비고 |
|---|---|---|
| QA7 ZIP SHA-256 | **PASS** | `ca19117ac890d17bc61247b980752963a9ab0d8573a8e0bb56c041994ca67564` |
| `node tools/studio_gate.cjs inventory` | **PASS** | 물리 모듈 196, 로드 태그 188 |
| `node tools/studio_gate.cjs standards` | **PASS** | AGENTS/DOCX/PDF SHA 고정 검사 |
| `node tools/studio_gate.cjs source` | **PASS** | 기록된 기준 소스 7종 무결성 |
| `node tools/studio_gate.cjs gate B0` | **RECORDED_APPROVALS_ONLY** | 기록 존재만 검증 |
| `node tools/studio_gate.cjs gate B1` | **BLOCKED (정상)** | 사용자 미술 승인 불허 유지 |
| `node tools/verify_v361_static.cjs` | **PASS** | 188 모듈 문법·에셋 8,291 검증; 실제 플레이 검증 아님 |
| D0 전체 위치표 생성 | **PASS** | CSV/JSON 산출 |
| Windows 수동 플레이 | **미실행** | 환경·범위 외 |
| 실제 브라우저 상호작용·저장 3세대 | **미검증** | D1 계약에서 확보 필요 |
| 실제 게임 FPS / 메모리 최적화 | **미진행** | D0 읽기 전용; 개선 수치 주장 금지 |

## 6. 재현 방법 / 산출물

`python tools/debt_d0_scan.py <QA7_원본_실행_ZIP> <출력_폴더>`

- `D0_module_inventory.csv`: 모듈 196개별 로드 여부·로드 순서·바이트·행수·SHA-256
- `D0_overwrite_occurrences.csv`: 활성 소스 메서드 재할당 830건·파일·행
- `D0_override_rankings.csv`: 위험 순위
- `D0_method_ownership.csv`: 정적 최초·최종 대입 위치
- `D0_global_writes.csv`: 명시적 전역 쓰기 목록
- `D0_unloaded_module_candidates.csv`: D2 검토 후보 8개·다른 참조
- `D0_load_order.txt`: 정적 게임 로드 순서 188개
- `D0_metrics.json`: 집계기 재실행 검증 자료

### 측정 한계

이 감사는 문자열·주석을 마스킹한 **정적 JS 소스 스캔**이다. `obj['prototype']['method']`, `Object.defineProperty`, 동적 eval, import, 런타임 메서드 재설정, 전역 객체의 간접 별칭 쓰기 등은 별도 조사해야 한다. 따라서 830건은 이 명시적 패턴의 **확인 건수**이며 런타임 총량의 완전한 상한이 아니다. 정적 HTML 미참조는 모듈 미사용의 증거가 아니고, 전역 쓰기 253개 이름은 고유 전역 변수 총수의 공식 계량이 아니다.
