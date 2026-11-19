# ANT ZERO v30.61 B2 QA13 Claude Runtime Art

## 실행

압축 해제 후 `RUN_WINDOWS_STABLE.bat`를 실행한다.

## 이번 차수

B1에서 승인된 QA12 여왕실 640×360 화면을 실제 게임 렌더러에 그대로 유지하면서 여왕 애니메이션과 E 상호작용을 검증했다. 게임 미술은 `genRoom`, `__AZ_PIXEL_ECO340.sprite`, `Spr.ant('broodmother')`, 기존 클로드 팔레트와 캐시만 사용한다. 외부 이미지 생성과 새 대체 PNG는 사용하지 않았다.

여왕은 클로드 원본 `broodmother` 4개 소스 포즈를 보존한다. 12단계 런타임 주기는 원본 포즈와 1픽셀 호흡·체중 이동 조합으로 구성되어 프레임 0이 승인된 QA12와 픽셀 단위로 동일하다.

## 검증

- `VERIFY_B2_QA13.bat`: 실제 런타임 캡처, 12단계 애니메이션, 여왕 E 상호작용, 승인 화면 비교를 검사한다.
- `tools/verify_latest.cjs`: 원정·타격·저장·브라우저·기존 미술 회귀를 포함한 통합검사를 실행한다.
- B2 상태는 `IMPLEMENTED + AUTOTEST_PASS + MANUAL_PENDING`이다. 사용자 B2 승인을 기록하기 전 B3를 시작하지 않는다.

