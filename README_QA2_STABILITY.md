# ANT//ZERO v30.61 — QA2 저장·안정성 검증 패키지

원본 v30.61 플레이 버전이 변경되지 않았습니다. Windows에서는 `RUN_WINDOWS_STABLE.bat`로 실행합니다. Node.js 18 이상이 있으면 `VERIFY_ALL_LATEST.bat`로 현행 통합 자동검사를 실행합니다.

QA2는 독립 Chrome/Chromium/Edge 프로필을 사용하는 추가 검증을 포함합니다. `node tools/verify_qa2_stability.cjs`에서 확인할 수 있습니다. 관련 수치는 `docs/studio/evidence/logs/QA2_STABILITY_REPORT.json`에 기록되며 **실제 30분 플레이 기록이나 구버전 3세대 실저장 판정이 아닙니다.**

본진 미술은 사용자 승인되지 않았고, B1이 계속 차단 상태입니다. B2 이후 시스템 업데이트는 수행하지 않았습니다. 차수별 범위와 미완료 내용은 `UPDATE_LIST_QA2.md`를 참고하십시오.
