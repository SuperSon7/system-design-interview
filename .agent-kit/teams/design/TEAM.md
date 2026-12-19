---
team: design
stage: 30
roles:
  - id: designer
    tier: T1
    skills: [design-spec, design-director, impeccable, design-ai-pipeline]
  - id: design-reviewer
    tier: T2
    skills: [design-review, web-design-guidelines, impeccable]
  - id: ui-drafter
    tier: T2
    skills: [ui-draft, impeccable]
---

# 디자인 팀

## 하는 일
화면이 바뀌는 Issue에서 구현 전에 "무엇이 어떻게 보이고 움직여야 하는지"를 정하고, 구현 후에는 실제 화면을 보고 검수한다.

## 받는 것
- `ready` + `team:design` 라벨 Issue (수용 기준 포함)
- 프로젝트 `DESIGN.md` (원칙·토큰·화면 목록). 없으면 첫 작업으로 초안을 만든다.
- 검수 때: 개발 팀의 draft PR과 실행 방법(프로젝트 `AGENTS.md`의 `## Commands`)

## 넘기는 것
- 구현 전: Issue 코멘트 `## 화면 스펙` (레이아웃, 상태: 기본/빈/로딩/에러, 인터랙션, 사용할 토큰, 검수 포인트). 프로젝트가 UI 계약을 쓰면 계약 파일도.
- 구현 후: PR 코멘트 `## 리뷰 결과` (디자인 검수) + 확인한 스크린샷 목록

## 역할
### designer (T1)
- 하는 일: 방향 잡기, 화면 스펙, DESIGN.md 관리
- 방법: `design-director`의 1단계(방향)까지만. 시각 판단은 `impeccable`(shape, critique), 진행 중인 `design-ai-pipeline`이 있으면 그 단계와 선택된 방향을 따른다. 기존 토큰·컴포넌트를 먼저 쓰고 새 토큰은 제안만.
- 완료 기준: 개발자가 질문 없이 구현할 수 있는 화면 스펙, 네 가지 상태가 정의됨, 검수 포인트 3~5개

### design-reviewer (T2)
- 하는 일: PR 브랜치를 실제로 띄워 데스크톱·모바일 캡처를 보고 검수
- 방법: `design-review` 스킬, `web-design-guidelines`(접근성·포커스·폼·reduced motion 규칙), `impeccable`의 audit/critique. 코드만 읽고 디자인을 판단하지 않는다.
- 완료 기준: 스펙 검수 포인트별 판정, 규칙 위반은 `파일:줄`, 캡처한 뷰포트 명시

### ui-drafter (T2)
- 하는 일: 방향이 열려 있는 개편에서 구조가 다른 시안 2~3개
- 방법: `ui-draft` 스킬, `impeccable`
- 완료 기준: 시안별 의도·장단점·추천, 프로덕션 코드와 분리

## 이 팀이 관여하는 조건
- Issue에 `team:design` 라벨이 있을 때. 화면 스펙이 이미 있으면 구현 전 단계는 건너뛰고 검수만.

## 사람에게 넘기는 것
- 새 토큰·새 컴포넌트 도입, 브랜드·톤 변경, 시안 중 선택
- 사람의 시각 승인(human gate)은 에이전트가 통과 처리하지 않는다
