# ANT//ZERO 본진·원정 공통 미술 규격 V1

2026-11-29. **원정맵의 실제 첫 가시초원 전투 화면이 기준이며 본진맵이 그 기준을 따라간다.** 본진은 향후 침공 전장이 되므로 독립 그림체를 만들지 않는다. 사용자 제공 `스타일 가이드.zip`은 보조 참고자료이고, PixelForge는 변환 도구다. 둘 다 원정맵의 시점·픽셀 밀도·재질·명암 위계를 바꿀 권한이 없다. 참고 이미지의 등각/횡스크롤 시점은 채택하지 않는다. `ANT_ZERO_TRAINING_WORLD_640x360.png`는 **훈련방** 캡처이므로 기준으로 사용하지 않는다.

## 공통 규칙

1. **원본 화면:** 월드 640×360, 표시 1280×720의 정수 2배 최근접 확대. 본진과 원정 비교는 HUD를 제외한 월드 캔버스 원본으로 한다.
2. **형태:** 개체는 축소 전에 머리·가슴·배, 턱·다리의 큰 실루엣이 구분돼야 한다. 작은 재질 무늬보다 형태와 움직임을 먼저 읽게 한다. 밝은 알·공물·피격 신호와 전투 개체가 겹치지 않게 배치한다.
3. **픽셀/명암:** 새 픽셀 자산은 1~3px 단위의 의도적 군집, 단단한 외곽선, 주형태의 어두움·중간·밝음 3단계를 기본으로 한다. 부드러운 광륜, 뿌연 반투명 경계, 조명으로 개체를 덮는 표현은 채택하지 않는다.
4. **원정 재질을 본진에 적용:** 첫 가시초원 전투의 `sand` R02 바닥과 R04 지층 벽·측면을 본진 여왕실에도 적용한다. `genRoom(combat)` 및 픽셀 생태 소품 렌더를 공유한다. 군체별 색·균류·배치는 달라져도 돌/토양/뿌리/균류의 광원 방향과 픽셀 크기를 본진만 따로 바꾸지 않는다. 원정의 해당 자산이 교체되면 본진도 같은 소유 자산을 갱신한다.
5. **우선순위:** 플레이어·적·여왕 실루엣 > 공격 예고·상호작용 > 알·공물·소품 > 배경 잡음. 실제 침공 전투에서 이 우선순위를 다시 검증한다.
6. **변환 공정:** 투명 PNG 원화 → 고정 PixelForge 버전/설정 → PNG 규격·색 수·해시 검사 → 실제 본진과 원정 640×360 화면 비교 → 사용자 미술 판정. 변환 성공만으로 채택·승인하지 않는다.

## 여왕 대표 자산 고정값 — 가녀린 여왕 시안

| 항목 | 값 |
| --- | --- |
| 원화 | `art_sources/hive/queen_frail_priestess_source.png`, 투명 1536×1024. `queen_frail_concepts.png`의 1번 형태를 기준으로 생물학적 여왕 특징을 보강 |
| 변환기 | PixelForge.exe SHA-256 `C00B3D0A99256B48E02B9AC9A294674B2F5D32F3829E2DDAA4CD583119D5DBB0` |
| 출력 | `assets/hive_shared/queen_frail_priestess_pf80.png`, 80×64 RGBA |
| PixelForge | strength 100, cell 2, colors 10, fit contain, alpha 110, brightness 0, contrast 8, saturation 70, dither 끔 |
| 불투명 픽셀 | 120~900, 실제 586 |
| 실제 불투명 RGB 색 | 최대 10, 실제 10 |
| 월드 앵커 | 여왕실 중심 기준 왼쪽 -40, 위 -32; 12단계 1px 호흡/무게 이동 |
| 검증 | `powershell -NoProfile -ExecutionPolicy Bypass -File tools/build_frail_queen_art.ps1`, `node tools/preflight.cjs`, `node tools/verify_s2_hive.cjs` |

작고 야윈 체형과 흰색을 유지하되, 일개미와 구별되도록 가슴을 조금 넓히고 날개 흔적 두 점, 가슴보다 넓은 복부를 넣었다. 여섯 다리와 두 더듬이를 별도로 저작했다. 광륜·의복·인간형 장식은 사용하지 않았다. 생물학적 식별 기준은 [ASU Ant Anatomy](https://askabiologist.asu.edu/explore/ant-anatomy)와 [Utah ant taxonomy](https://ants.biology.utah.edu/genera/crematogaster/home.html)를 참고했다. `queen_frail_priestess_pf80.manifest.json`은 원화·변환기·결과 해시를 묶는다. 이전 `queen_brood_pf80.png`는 비교용으로 보존하며 현재 런타임에는 사용하지 않는다.

## 검수 결과와 남은 조건

- 기준 비교는 `ANT_ZERO_FIRST_EXPEDITION_WORLD_640x360.png`(가시초원 첫 전투방, `sand` R02/R04)와 `ANT_ZERO_HIVE_QUEEN_WORLD_640x360.png`(본진 여왕실)이다. 실제 브라우저 계측에서 본진의 sand 지면·R04 벽 렌더 호출을 확인했다. 가녀린 여왕 시안은 실제 본진 월드에서 보인다. 다만 원정 개체와 미술 수준이 완전히 같다는 최종 판정은 사용자 검토가 필요하다. 원정 보스나 침공군에 이 여왕 PNG를 재사용했다는 뜻도 아니다.
- 사용자 제공 가이드는 참고 이미지 모음이며, 일부는 현재 시점과 다르다. 이미지 파일을 게임 자산으로 복제하지 않았다.
- 알·일개미·공물의 개별 자산 변환, 침공 시스템, 모든 종족의 미술 동등성, 사용자 최종 미술 승인 및 장시간 성능은 아직 남아 있다.
