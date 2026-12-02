# ANT//ZERO 픽셀 미술 검사 사용법

2026-12-02. 이 검사는 **신규 자산의 기계적 규격 관문**이다. 골든 가시초원 프레임, 기본 플레이어, 가녀린 여왕의 승인된 수치를 프로필로 고정했다. 자동 통과는 미술 승인 또는 게임 화면 가독성을 뜻하지 않는다.

## 명령

저장소 폴더에서 실행한다.

```powershell
node tools/check_pixel_art.cjs --approved
node tools/check_pixel_art.cjs --file 경로/idle.png --profile actor
node tools/check_pixel_art.cjs --set 경로/계급폴더 --profile actor
node tools/check_pixel_art.cjs --atlas 경로/sheet.png --cell 96x96 --profile actor
node tools/check_pixel_art.cjs --file 경로/player.png --profile player
node tools/check_pixel_art.cjs --file 경로/queen.png --profile queen
node tools/check_pixel_art.cjs --set 경로/계급폴더 --json
```

`--set` 폴더에는 `idle.png`, `walk.png`, `attack.png`, `hurt.png` 네 장이 필요하다. `--atlas`는 **모든 셀이 사용 중인 꽉 찬 시트**를 검사하며 빈 셀을 오류로 본다. 크기가 다른 빈 슬롯을 포함한 편집용 시트는 필요한 셀만 내보낸 뒤 검사한다. `--approved`는 현행 `targets_v202` 매니페스트의 28장과 플레이어·여왕 각 1장을 검사한다. 일반 실행은 오류 시 종료 코드 1, 읽기/인수 오류 시 2를 낸다. `node tools/preflight.cjs`에도 승인본 검사가 포함된다.

## 자동 판정

| 프로필 | 프레임 | 불투명 색 | 알파 | 가장자리 여백 |
| --- | --- | --- | --- | --- |
| `actor` | 96×96 | 최대 5 | 0 또는 255 | 최소 2px |
| `player` | 88×88 | 최대 5 | 0 또는 255 | 최소 2px |
| `queen` | 80×64 | 최대 10 | 0 또는 255 | 최소 1px |

PNG 전체 청크 CRC와 실제 RGBA 픽셀을 검사한다. 8비트 비인터레이스 RGBA만 허용한다. 비어 있거나 몸체가 지나치게 작거나, 프레임 경계가 잘리거나, 투명 여백이 거의 없거나, 반투명·색 수 초과가 있으면 거부한다. 4포즈에서는 합집합 팔레트와 정지형 대비 중심 편차 12px도 검사한다. 아틀라스는 셀 크기·분할·각 셀의 빈 영역과 경계를 검사한다.

## 수동 판정

자동 검사 뒤 반드시 확인한다.

1. 플레이어와 같은 **수직 톱다운**이며 등판의 약한 2.5D 음영만 있는가. 옆모습·비스듬한 3/4 시점은 반려한다.
2. 머리·가슴·허리·배, 다리 3쌍, 더듬이 1쌍, 턱이 게임 크기에서 구별되는가. 종족·계급별 형태 차이도 읽히는가.
3. 640×360 원정 바닥에서 플레이어보다 지나치게 작거나 흐리지 않은가. 공격 예고·피격·이동 포즈의 움직임과 피벗이 유지되는가.
4. PixelForge 변환본은 **원본과 별도**로 검사한다. 반려된 96×96·10색·2px 일괄 변환이나 투명 여백을 잘라 다시 축소하는 방법을 통과 기준으로 삼지 않는다.

프로필 수치가 맞더라도 색 조화, 실루엣, 픽셀 군집의 미술 품질은 사용자 화면 판정으로 확정한다. 새 군체가 승인되면 해당 매니페스트와 `--approved` 대상에 추가한다.
