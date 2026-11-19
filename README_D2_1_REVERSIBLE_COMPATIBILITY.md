# ANT//ZERO v30.61 QA7 — D2.1 검증 및 구버전 경로 호환

**상태:** `AUTOTEST_PASS / MANUAL_PENDING`. D2 영구 삭제 승인, B1 미술 승인, 릴리스 승인이 아니다.

## 이번 차수에서 실제 변경한 것
- D2 격리 파일 8개(`legacy/d2_quarantine_modules/*.js`)를 **한 번의 Node 검사 실행 중에만** 임시 복원하고, 종료 시 원경로에서 지우는 안전 실행 도구 `tools/debt_d2_with_legacy.cjs` 추가.
- 중간에 끊긴 검사로 남은 파일은 원본 해시가 일치할 때에만 회수하는 **명시적 수동 복구 도구** `tools/debt_d2_recover.cjs` 추가.
- 실행 성공·자식 프로세스 오류·원래 경로 충돌·비정상 종료 후 복구를 포함하는 **17개 자동 계약검사** `tools/debt_d2_compat_contract.cjs` 추가.
- 기존 `VERIFY_DEBT_D2.bat`에 위 계약 검사 연결. `AGENTS.md`·DOCX·PDF·저장·게임 코드·HTML·아트·골든 참조·승인 JSON **변경하지 않음**.
- 이는 *개발·QA 워크플로 개선*이다. 이미 비활성인 모듈 8개를 복원해 검사하는 과정만 자동화했으며 게임의 로딩/FPS/프레임시간 개선을 주장하지 않는다.

## 실행 방법

`RUN_WINDOWS_STABLE.bat` — 기존 게임 그대로 실행.

`VERIFY_DEBT_D2.bat` — D2 격리, 새 17개 계약검사, D1 및 승인 차단 검사.

과거 모듈 경로가 필요한 **호환 검사 실행 예시**:

```
node tools/debt_d2_with_legacy.cjs -- node tools/verify_v352_static.cjs
```

**주의:** 위 과거 버전 검사기는 v30.52의 HTML/버전 문자열을 강제하여 현행 v30.61에서는 자체적으로 실패할 수 있다. 경로 복원은 과거 코드 버전 자체를 재현하지 않는다. 역대 소스·검사 환경을 복원하려면 해당 버전의 원본 저장소를 별도로 사용해야 한다.

중단 후 `.d2_compat_lock`이 남았다면 **검사 프로세스가 완전히 종료된 것을 확인한 뒤** 아래 명령을 사용한다. 사용자 수정 파일이 있으면 손대지 않고 차단한다.

```
node tools/debt_d2_recover.cjs
```

완전 복원을 의도적으로 수행할 경우 기존 `node tools/debt_d2_restore.cjs`를 사용한다. 복원 이후에는 격리 무결성 검사가 중단되는 것이 정상이며, 구 파일을 본래 격리 위치로 다시 되돌리는 절차는 별도로 검토해야 한다.

## 이번 환경의 재현 증거

- D2.1 계약검사 **17/17**; 3회 반복 실행 성공 (`docs/debt/D2_1_VERIFICATION_SUMMARY.json`).
- 전체 통합검사 **22 PASS / B1 EXPECTED_BLOCK 1 / FAIL 0** (`docs/debt/D2_1_FULL_VERIFICATION.log`).
- Node 로컬 서버 HTTP 200 (게임 HTML·활성 모듈·빌드 정보), Windows 원격 실사용 검증 아님 (`docs/debt/D2_1_HTTP_SMOKE.json`).
- 원본 D2 ZIP 파일 9,100개 중 **기존 변경 1개**(`VERIFY_DEBT_D2.bat`). 검사 과정에 자동 생성된 22개 다른 파일은 ZIP 원본 바이트로 복구 (`docs/debt/D2_1_SOURCE_DIFF.json`).
- 활성 JavaScript 188개, 복구 가능한 격리 8개(124,918 bytes). 미사용 모듈은 여전히 원본 ZIP과 신규 ZIP에 보존된다.

## 남은 선결 조건

- D1: Windows 30분 이상 실제 수동 플레이 및 실제 구버전 저장 파일 3세대 복원 (자료 없음).
- D2: 사용자 또는 총괄자의 수동 채택 검토. 영구 삭제를 하지 않는다.
- D3/D4: 상위 게이트 D1·D2가 풀리기 전 **활성 메서드 덮어쓰기 통합을 하지 않는다**.
- B1: 본진 미술 사용자 불승인 유지, 신규 원화 채택 없음. B2 이후 개발 차단.
