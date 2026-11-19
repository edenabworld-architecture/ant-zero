# ANT//ZERO — B1 QA8 조명 후보 (게임 미적용)

## 진행한 목록
- [IMPLEMENTED/UNAPPROVED] QA7 원화 보존, 따뜻한 여왕 주광원+차가운 균류 보조광 640×360 독립 콘셉트 제작
- [AUTOTEST_PASS] 정밀 픽셀 기반 렌더·강제 재생성 2회·캐시·원본 비교 18개 테스트
- [AUTOTEST_PASS] 클로드 원정 기준과 나란히 비교 이미지 제작·참조 해시 확인
- [AUTOTEST_PASS] D1 행동/저장 58/58, D2 화면 22/22, D2 HTTP 17/17 개별 검사
- [최적화] 별도 스태틱 라이트맵 베이크 및 입력 해시 캐시. 빌드 2353.203/2135.673ms, 캐시 802.941ms, 실게임 FPS 변화 없음
- [보존] 실행 게임 코드·188 활성 모듈·골든 에셋·승인 기록·QA7 제작 원본 불변
- [정상 차단] B1 PENDING / B2 이후 차단

## 남은 목록
- [미승인] QA8 640×360 원화 사람 미술 검수 및 채택 결정(현재 불승인 유지)
- [미완료] B1 굴벽·갑각·실크 재질/암부 깊이, 자연형 출정굴
- [MANUAL_PENDING] D2 8개 레거시 모듈 정리 승인; [BLOCKED] D3~D4
- [부분완료] D1 실물 구버전 저장 3세대 복원; Windows 장시간 실플레이
- [미완료] 전체 최신 통합검사 시간 제한 종료(부분검증은 통과)
- [BLOCKED] B2 이후 본진 실게임 구현

## 실행
- 기존 게임: `RUN_WINDOWS_STABLE.bat`
- QA8 후보 강제 재생성: `AZ_B1_QA8_FORCE_REBUILD=1 python tools/build_b1_qa8_light_candidate.py` (Windows에서는 `set AZ_B1_QA8_FORCE_REBUILD=1` 선행)
- QA8 후보 자동검사: `python tools/test_b1_qa8_light_candidate.py`
