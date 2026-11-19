# B3 초기 직접 시각검수

## 판정

- 3×3 공간·카메라·미니맵 기술 기반: AUTOTEST_PASS
- 여왕실·출정굴: B2 승인본 유지
- 나머지 7개 굴방 미술: FAIL_REBUILD
- B3 최종 승인: PENDING

## 직접 확인한 화면

- `docs/studio/evidence/qa1/QA1_NATIVE_QUEEN_V361.png`
- `docs/studio/evidence/qa1/QA1_NATIVE_DEPOT_V361.png`
- `docs/studio/evidence/qa1/QA1_NATIVE_RESEARCH_V361.png`
- `docs/studio/evidence/qa1/QA1_NATIVE_ARCHIVE_V361.png`

## 불합격 사유

1. v361은 클로드 원정 렌더러의 픽셀 밀도와 팔레트에는 도달했지만, 7개 방이 동일한 전투방 바탕과 산개한 소품에 의존한다.
2. 저장·연구·보육·기록의 작업 흐름과 중심 조형이 약해 소품 종류를 제외하면 방의 기능을 즉시 읽기 어렵다.
3. 원정 전투방처럼 중앙이 비고 주변에 생태물이 흩어진 구성이 반복되어 본진의 정돈된 생산 공간이라는 성격이 부족하다.
4. 클로드 골든 여왕실과 비교하면 기능별 뿌리 구조·생태 설비·광원 위계가 부족하다.

## 재구축 범위

`waste`, `expedition`, `depot`, `research`, `brood`, `nursery`, `archive`

기존 3×3 충돌·카메라·저장·미니맵·잠금·이동 체계는 보존하고, `genRoom` 원본 지형 픽셀과 `__AZ_PIXEL_ECO340` 스프라이트·클로드 팔레트·마스크만 재사용한다.
