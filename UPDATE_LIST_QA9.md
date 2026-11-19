# ANT//ZERO v30.61 — B1 QA9 재질·암부 후보

## 진행한 목록

- [ART_CONCEPT / 미승인] 기존 QA8의 여왕·보육실·지층 재질을 단일 제작 축으로 재저작했습니다.
- [구현·미적용] 갑각 18·실크 14·암석 21개 지형/신체를 따른 수작업 재질 스트로크와 분절면 명암을 정지 원화로 구웠습니다.
- [AUTOTEST_PASS] QA9 후보 640×360 / 1280×720 픽셀 재현성, 해시 기반 캐시, 알파·형태 보존, 골든 비교·원본 잠금 검증 27/27.
- [보존] QA8·QA7 원화, 실제 게임 HTML·188개 활성 모듈, 저장 시스템, 기준 문서 및 승인 기록 불변.
- [최적화] 정지 이미지 재생성 비용 절감(실측은 docs/studio/evidence/qa9/QA9_TECHNICAL_QA.json 참고); 게임 프레임 개선 없음.
- [BLOCKED] B1 사용자 미술 승인 없음. 게임 미적용. 품질 승인 아님.

## 남은 목록

1. [부분완료] B1 주광원·균류 보조광: QA8 제작·기술검증 완료, 미술 품질 반려.
2. [부분완료] B1 굴벽·갑각·실크 재질: QA9 개정 후보·기술검사 완료, 원정과 스타일·시점 일치 여부 사람 판정 필요.
3. [미완료] 상단 인공형 출정굴을 자연적인 개미굴 연결부로 재제작.
4. [MANUAL_PENDING] B1 원본 640×360 키아트 사용자 검토·승인(현행 불승인).
5. [MANUAL_PENDING] D2 레거시 모듈 8개 영구 정리 승인, 실제 저장 3세대 복원·Windows 장시간 플레이 미검증.
6. [BLOCKED] B2 이후 본진 실제 적용 및 D3 이후 구조부채 개발.

## 검증 범위

- `python tools/test_b1_qa9_material_candidate.py` — QA9 단독 기술검사.
- `node tools/verify_latest.cjs` — 기존 게임+미술 승인 차단 통합검사 (최신 실제 기록은 `docs/studio/evidence/qa9/QA9_FULL_VERIFICATION.json`).
- `RUN_WINDOWS_STABLE.bat` — 기존 v30.61 게임 실행(신규 QA9 원화 적용되지 않음).
- ZIP CRC는 패키지 손상 여부만 검증하며 게임·미술 품질 인증이 아닙니다.

## 사용자에게 보여줄 이미지 (게임 실행 화면 아님)

- `production/art/b1_qa9_material_candidate/B1_QA9_MATERIAL_CANDIDATE_640x360.png` (최신 정지 후보)
- `docs/studio/evidence/qa9/QA8_VS_QA9_640x360.png` (QA8 왼쪽, QA9 오른쪽)
- `docs/studio/evidence/qa9/QA9_VS_CLAUDE_EXPEDITION_640x360.png` (클로드 원정 골든 왼쪽, QA9 미적용 원화 오른쪽)

최종 판정: 재질 후보 제작/기술검사와 게임 보존을 완료하더라도 **B1 승인은 PENDING, B2 실행 적용은 BLOCKED**입니다.
