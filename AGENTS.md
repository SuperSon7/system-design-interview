# system-design

## Project
사용자가 직접 아키텍처를 그리고 AI와 대화하며 설계를 다듬는 도구. 현재 MVP는 개인용 실무 시스템 설계 도구이며 면접 모드는 MVP 이후 후보다.

현재 상태: 문서만 있다. 실행 가능한 앱, 빌드 설정, 테스트, CI 없음. 스택(보드 라이브러리, 웹 프레임워크, AI 제공자·모델, 저장소)은 미정 — `docs/backlog.md`의 M0 검증에서 결정한다.

- `docs/mvp.md` 제품 정의·범위·완료 기준
- `docs/architecture.md` 상태 모델, AI 입력, 호출·저장 정책 (설계 초안)
- `docs/backlog.md` 구현 작업 순서와 인수 조건
- `docs/archive/interview/scenario-url-shortener.md` 보관된 면접 자료. URL 단축 문제는 실무 설계 예제로 재사용
- 원격 `mockup` 브랜치: 빌드 없는 정적 HTML 보드·대화 목업(`mockup/index.html`). main에는 아직 없음

## Commands
아직 없음. 앱 스캐폴딩 Issue에서 설치·실행·테스트·린트·빌드 명령과 로컬 주소를 여기에 추가한다.
- 목업 확인: `git show origin/mockup:mockup/index.html` 계열 파일을 체크아웃해 브라우저에서 `mockup/index.html`을 연다 (빌드 불필요).

## Boundaries
- `.agent-kit/`, `AGENTS.md`의 agent-kit 관리 블록은 `agent-kit sync`로만 갱신한다.
- 스택·의존성 선택은 사람 승인 사항이다. 결정 근거를 `docs/`에 결정 기록으로 남긴다.
- 제품 원칙 변경(예: AI가 보드를 직접 수정하는 범위)은 `docs/mvp.md`를 먼저 고치고 사람 확인을 받는다.
- API 키 등 비밀값은 서버 `.env`에만 둔다. 커밋하지 않는다.

## Design
디자인 기준 문서: `DESIGN.md`

<!-- agent-kit:begin v0.1.1 — 이 블록은 agent-kit sync가 관리한다. 직접 고치지 말고 프로젝트 규칙은 블록 밖에 쓴다. -->
## Agent team (agent-kit)

켜진 팀: planning, design, dev · 오케스트레이터: orca · 기본 모드: delivery
팀 정의 `.agent-kit/teams/`, 역할 배치 `.agent-kit/config/agents.yaml`, 모델 등급 `.agent-kit/config/models.yaml`,
상태·라벨 `.agent-kit/core/STATE.md`, 안전 `.agent-kit/core/SAFETY.md`, 인계 `.agent-kit/core/HANDOFF.md`.
이 블록과 블록 밖 프로젝트 규칙이 충돌하면 블록 밖 규칙을 따른다.

디자인 작업은 `.agent-kit/teams/design/TEAM.md`와 `.agent-kit/skills/`의 `design-spec`, `ui-draft`, `design-review`를 우선한다.
적용 전후 같은 상태의 캡처로 독립 검수하고, 시각 품질과 기능을 따로 판정한다. 최종 시각 승인은 사람이 한다.
### 일의 단위
1. 일은 GitHub Issue 단위로 한다. Issue 하나 = 브랜치 하나 = 작업 공간 하나 = PR 하나.
2. 수용 기준이 없는 Issue는 구현하지 않는다. `needs-spec` 라벨을 요청하고 멈춘다.
3. PR은 작게 유지한다(생성 파일 제외 400줄 안팎). 넘으면 Issue를 쪼개자고 제안한다.
4. 동작 수정과 구조 정리를 한 PR에 섞지 않는다.

### 협업
5. 다른 에이전트와는 Issue·PR 코멘트와 파일로만 소통한다. 대화 기록에 의존하지 않는다.
6. 구현한 회사와 다른 회사의 모델이 리뷰한다. 어쩔 수 없이 같은 회사가 리뷰하면 PR에 `same-vendor-review`라고 적는다.
7. 단계를 끝내거나 멈출 때는 `.agent-kit/core/HANDOFF.md` 형식의 인계 노트를 남긴다.

### 품질
8. 프로젝트 `AGENTS.md`의 `## Commands`에 있는 검증 명령을 통과시킨다. 실패를 테스트 수정으로 덮지 않는다. 검증을 못 돌렸으면 그 사실과 이유를 적는다.
9. 기존 코드의 패턴을 먼저 따른다. 새 의존성, 새 프레임워크, 구조 변경은 사람 승인 사항이다(`.agent-kit/core/SAFETY.md`).
10. 실제로 실행하지 않은 결과·수치를 쓰지 않는다.

### 경계
11. 머지하지 않는다. main(기본 브랜치)에 직접 push하지 않는다. 자기 PR을 승인하지 않는다.
12. `.agent-kit/core/SAFETY.md`의 "사람 승인" 항목에 걸리면 `needs-human` 라벨과 이유를 남기고 멈춘다.

## Review guidelines
- P0: 데이터 손실, 보안(인증 우회, 인젝션, 비밀 노출), 크래시.
- P1: 수용 기준 미충족, 회귀, 에러·경계값 누락, 테스트 없는 동작 변경, 테스트를 약하게 고침, 디자인 토큰 미사용, 범위 밖 변경 혼입.
- 이번 변경이 만든, 코드로 입증 가능한 결함만 지적한다. 스타일·취향은 지적하지 않는다.
<!-- agent-kit:end -->
