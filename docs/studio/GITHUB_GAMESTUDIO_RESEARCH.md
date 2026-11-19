# GitHub AI Game Studio 조사 — ANT//ZERO 적용 기록

외부 오픈소스는 **게임 아트를 자동으로 잘 만들어 주는 보증 수단이 아닌**, 기획/아트/엔지니어링/QA의 책임과 승인 절차를 분리하는 참고 체계.

1. https://github.com/bullish0x/GameStudio — 55 agents, 182 skills(README 기준), `.agents/` 중심의 모델 중립 워크플로. art-bible, asset-spec, asset-audit, vertical-slice, gate-check, regression-suite, project-stage-detect, reverse-document 포함.
2. https://github.com/Donchitos/Claude-Code-Game-Studios — Claude 지향 스튜디오 템플릿. Art Bible 승인, 아트 명세, 팀 분리, studio-tests로 스킬 자체 검증. 세부 에셋 미술과 실제 게임 화면은 별도 인간 검증을 요구함.
3. https://github.com/kessriga/game-studio — director-first 체계. 아트 바이블, 시스템 설계, vertical slice 게이트.

ANT//ZERO에 바로 필요한 것은 55개 에이전트 전부가 아니라 **(a) 아트 바이블 (b) 원정과 본진을 잇는 단일 완성 샘플 (c) 단계 게이트 (d) 실제 화면 QA (e) 레거시 코드 영향도/기능 대응표**다.

`GameStudio` 저장소를 이 ZIP에 벤더링하거나 설치한 상태는 아니다. 이 파일들의 설계는 ANT//ZERO v30.61 현실에 맞춘 자체 최소 적응본이며, 제3자 프로젝트가 직접 제공한 기능으로 홍보하면 안 된다.
