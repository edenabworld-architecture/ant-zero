# ANT//ZERO B1 — Reference-Locked Pixel Art Production Gate (2026-11-18)

**STATUS: B0 APPROVED / ADR-001 PROPOSED / B1 ART REJECTED / B1 STAGE BLOCKED**

## 적용 범위
- 본진 B1 아트 제작 **전 기술 준비 및 품질 차단 강화**. 실제 게임 본체, 저장 파일, 원본 에셋, 기존 본진 미술을 **수정하지 않음**.
- 세 절대 기준서(`AGENTS.md`, DOCX, PDF)가 최상위 규범이다. 본 문서는 승인 대체 수단이 아님.
- 실제 게임 아트 제작은 ADR-001(시점 A/B 및 층 이동)이 사용자에 의해 명시 결정되기 전까지 시작하지 않는다. B0 승인만으로 ADR-001이 승인된 것은 아니다.

## 이번에 추가·연결한 검사
1. 원정 런타임 캡처 및 미승인 구형 여왕실 이미지의 SHA-256 고정, 파일 존재·CRC·원본 배율 확인.
2. 정밀 코드 기반 픽셀 원화의 재현 가능한 생성 소스 파일 및 해시 계약.
3. 아트 레이어 4종(후경/구조/전경/조명) 각각 640×360 + 유효 투명도 + SHA-256 확인.
4. 게임 기준 640×360 원본 원화와 1280×720 최근접 확대본의 **픽셀 단위 일치** 검사(일반 이미지 보간 금지).
5. 2560×720 비교 PNG의 좌측 원정/우측 신규 원화 원본 픽셀 무편집 비교.
6. 재탕 PNG 파일 및 비교본의 원본 변조 검사.
7. B1의 기존 `studio_gate.cjs`에 독립 픽셀 검사를 결합. 단순 PNG 헤더·크기 조작만으로 B1 기술 관문을 통과할 수 없도록 교정.
8. B0 승인과 B1 승인을 분리, ART 비교 PASS로 사용자 시각 승인을 대체하지 않음.

## 실제 사용 명령

```bash
# B0는 기록 승인만 확인; 저작권/사용자 인증 보증은 아님
node tools/studio_gate.cjs gate B0

# 기존 원정/미승인 본진 참고 이미지의 SHA-256 고정 상태만 검사(PASS 가능)
python tools/b1_art_preflight.py baseline

# 완성 여왕실 픽셀 아트가 제출되기 전까지 BLOCKED가 정상
python tools/b1_art_preflight.py verify
node tools/studio_gate.cjs gate B1
node tools/studio_gate.cjs gate RELEASE

# 독립 검사 재현
python tools/test_b1_art_preflight.py
node tools/test_studio_b1_gate.cjs
```

Windows에서는 `python` 대신 `py -3`를 사용할 수 있다. Python 스크립트는 **표준 라이브러리만 사용**하여 이미지 분석용 추가 패키지 설치가 불필요하다. PNG 입력은 비인터레이스 8비트 RGB/RGBA/그레이스케일. 나머지 PNG 형식은 조용히 통과시키지 않고 미지원으로 차단한다.

## 다음 실제 미술 차수의 차단 조건
- `production/gates/adr_status.json`의 ADR-001은 `PROPOSED` 유지. 사용자 직접 승인 없이는 변경 금지.
- `production/art/B1_ART_MANIFEST.json`의 원화 경로는 의도적으로 비워 둠. 허위로 시안이 존재한다고 꾸미지 않음.
- B1 제출 시 `640×360` 원본, 코드 원화 소스, 레이어 4종, `1280×720` 최근접 출력, `2560×720` 원정 비교의 실제 파일과 해시가 필요.
- 그 후에도 사람의 실제 미술·조작 검토와 사용자 승인 없이는 `ART APPROVED` 표기 불가.
- `RUN_WINDOWS_STABLE.bat`는 기존 미술 **불승인 개발 미리보기**로 계속 실행 가능하다. `RELEASE`는 차단된다.

## 검증 한계
- Python 검사기는 픽셀 크기·파일 진위·기하학적 배율·미승인 원화 재활용 등 **기계적 계약만** 검사한다.
- 픽셀 실루엣의 아름다움, 군체 조형의 설득력, 원정과 미술적 동등성은 사람이 평가한다. AI는 이를 자동 합격시킬 수 없다.
- JSON·로컬 파일의 존재 확인은 사용자 신원·승인 원문의 독립 암호학적 인증이 아니다. 저장소 권한 보호 및 사용자 원문 승인 기록이 별도로 필요하다.

## 현재 판정
- B0: 사용자 승인 기록 있음.
- ADR-001: 제안 A 권고, **사용자 결정 미확정**.
- B1: 실제 키아트 없음, 기존 H1 미술 불승인.
- B2~B8: 미승인 선행 단계로 차단.
- 게임 런타임 성능: 본 차수 게임 코드 무변경. 평균 FPS 향상 주장 없음. 기존 초기 지형 생성 최악 469ms 문제 잔존.
