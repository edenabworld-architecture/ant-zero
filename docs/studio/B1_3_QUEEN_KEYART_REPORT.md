# B1.3 여왕층 키아트 A안 제작 보고

## 상태

- B0: `APPROVED`
- ADR-001: `APPROVED / A`
- B1 기술 산출물: `ART_IMPLEMENTED / AUTOTEST_PASS`
- B1 사용자 미술 승인: `MANUAL_PENDING`
- B2 게임 적용: `BLOCKED`

## 제작 범위

- 원본 640×360 한 화면, 상부 지층 단면 + 기존 탑다운 이동 평면.
- 여왕은 화면에서 가장 큰 생명체이며 복부-허리-흉부-머리-6다리-더듬이를 분리 조형했다.
- 좌상단 알·유충 보호 산실, 중앙 공물 잎접시, 우측 여왕 돌봄 구역, 하단 접근·이동 여백을 분리했다.
- 기계·홀로그램·포털·상시 라벨을 사용하지 않았다.
- 따뜻한 여왕 초점광과 제한된 냉색 균류 보조광을 분리했다.
- 기존 플레이어 원본 스프라이트를 리샘플 없이 넣어 실제 게임 크기 기준을 고정했다.

## 산출물

- 코드 원화: `tools/render_b1_queen_keyart_a.py`
- 4개 레이어: `production/art/b1_queen_room_a/*_640x360.png`
- 원본 합성: `production/art/b1_queen_room_a/B1_queen_room_native_640x360.png`
- 최근접 2배 키아트: `docs/studio/evidence/B1_queen_room_keyart.png`
- 원정 비교: `docs/studio/evidence/B1_vs_expedition.png`
- A1 매스 연구: `docs/studio/evidence/B1_A1_mass_640x360.png`

## 최적화

- 게임 실행 중 그림을 생성하지 않고 오프라인에서 고정 PNG로 빌드한다.
- 배경·구조·전경·조명을 캐시 가능한 4개 고정 레이어로 분리했다.
- 생성기는 고정 좌표·고정 색·결정적 재질 규칙만 사용하며 무작위 호출이 없다.
- 빌드 시간은 오프라인 원화 생성 시간이며 게임 FPS 개선값으로 사용하지 않는다.

## 판정 한계

기술 검사는 해시·해상도·투명도·최근접 확대·원정 원본 보존·재현성을 확인한다. 미술적 완성도와 사용자 취향을 자동 합격시키지 않는다. 총괄자가 원본 키아트를 직접 승인하기 전 B1은 완료가 아니며 B2로 진행하지 않는다.
