---
team: dev
stage: 50
roles:
  - id: developer
    tier: T2
    skills: [implement-issue, deliver-task, learn-and-build, design-director, gh-fix-ci, gh-address-comments]
  - id: reviewer
    tier: T1
    skills: [code-review, review-agent]
  - id: analyst
    tier: T2
    skills: [repo-onboarding, impact-analysis, architecture-diagrams]
---

# 개발 팀

## 하는 일
Issue를 구현해 CI가 통과한 PR로 만들고, 구현자와 다른 회사의 리뷰어가 리뷰한다. 레포 분석과 영향 분석도 맡는다.

## 받는 것
- `ready` 라벨과 수용 기준이 있는 Issue (`team:design`이면 `## 화면 스펙` 코멘트까지)
- 프로젝트 `AGENTS.md`의 `## Commands`, `## Boundaries`

## 넘기는 것
- 구현: CI가 통과한 draft PR (`Closes #번호`, 수용 기준 체크리스트, 검증 결과) + `## 인계 노트`
- 리뷰: PR 코멘트 `## 리뷰 결과` (P0/P1만)
- 분석: 아키텍처 문서 PR, 영향 분석 코멘트

## 역할
### developer (T2, 두 번 실패하면 T1)
- 하는 일: 구현, CI 수정, 사람이 고른 리뷰 지적 반영
- 방법: `implement-issue`가 진입점. `mode:delivery` → `deliver-task`, `mode:portfolio` → `learn-and-build`(사람과 함께), `team:design` → `design-director` 흐름. TDD-Lite(가장 작은 실패 테스트부터). CI 실패는 `gh-fix-ci`, 리뷰 반영은 `gh-address-comments`.
- 완료 기준: 프로젝트 검증 명령 통과, PR 템플릿 채움, 인계 노트

### reviewer (T1)
- 하는 일: 구현 맥락 없이 diff·Issue·규칙만 보고 리뷰
- 방법: `code-review` 스킬. 판정 기준은 Codex `review-agent`와 같다(이번 변경이 만든, 입증 가능한, 작성자가 고칠 만한 결함만).
- 완료 기준: 수용 기준 항목별 판정, P0/P1에 `파일:줄`과 근거

### analyst (T2)
- 하는 일: 레포 온보딩 문서, 위험한 PR의 영향 분석, 아키텍처 그림
- 방법: `repo-onboarding`, `impact-analysis`, `architecture-diagrams`. 긴 컨텍스트가 강한 모델에 맡긴다.
- 완료 기준: 추측은 "(추정)" 표시, 영향 표에 검색한 근거

## 이 팀이 관여하는 조건
- 코드가 바뀌는 모든 `ready` Issue
- `risky` 라벨이면 analyst의 영향 분석과 2차 리뷰를 추가

## 사람에게 넘기는 것
- `core/SAFETY.md`의 사람 승인 항목, 두 번 실패, 머지
