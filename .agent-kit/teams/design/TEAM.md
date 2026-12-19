---
team: design
stage: 30
roles:
  - id: designer
    tier: T1
    skills: [design-spec, design-reference-library, design-director, impeccable, design-ai-pipeline]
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
- 방법: `design-spec`. 스펙마다 경량/개편 트랙을 고르고, 개편이면 실제 화면 레퍼런스 2~3개의 채택·제외 근거를 적용할 화면 요소에 연결한다. 기존 토큰·컴포넌트를 먼저 쓰고 새 토큰은 제안만.
- 완료 기준: 개발자가 질문 없이 구현할 수 있는 화면 스펙, 네 가지 상태가 정의됨, 검수 포인트 3~5개, 기존 화면이면 적용 전 캡처

### design-reviewer (T2)
- 하는 일: PR을 실제로 띄워 데스크톱·모바일 캡처를 보고 검수
- 방법: `design-review`. 스펙·시안·구현 담당과 다른 에이전트가 새 세션에서 맡는다. 시각 판정을 먼저 기록하고 기능·규칙을 따로 판정한다. 코드만 읽고 디자인을 판단하지 않는다.
- 완료 기준: 같은 상태의 전후 캡처 쌍, 시각·기능 각각의 판정, 규칙 위반은 `파일:줄`

### ui-drafter (T2)
- 하는 일: 방향이 열려 있는 개편에서 구조가 다른 시안 2~3개
- 방법: `ui-draft` (항상 개편 트랙)
- 완료 기준: 시안별 의도·장단점·반영한 레퍼런스 근거·추천, 프로덕션 코드와 분리

## 공통 규칙
- 프로젝트 `.agent-kit/skills/`의 `design-spec`, `ui-draft`, `design-review`를 우선한다. 외부 스킬(`design-director`, `design-ai-pipeline`, `design-reference-library`, `impeccable`)은 보조 자료다.
- 은유는 화면에서 무엇이 바뀌는지로 풀어 적을 수 있을 때만 쓴다.
- 색·서체·톤·밀도는 사람이 `DESIGN.md`에서 정한다. 키트 문서는 절차와 최저 기준만 정한다.
- 개발자는 PR에 적용 후 캡처를 남긴다. 개편 트랙이면 근거 ID별로 반영한 화면 요소와 미반영 이유도 적는다.

### Impeccable 단계 (개편 트랙에서 필요한 것만)
이름은 upstream(`pbakaus/impeccable`) 명령 그대로다. Claude는 `/impeccable <단계> <대상>`, Codex는 `$impeccable <단계> <대상>`. `detect`만 별도 CLI(`impeccable detect <경로 또는 URL>`)이며 없으면 설치하지 않고 건너뛴다.

| 단계 | 담당 | 쓸 때 | 남길 것 |
|---|---|---|---|
| `init` | designer | `DESIGN.md`가 없고 사람이 생성을 승인함 | 생성한 문서 |
| `shape` (기획 부분만) | designer | 방향 미정 | 레퍼런스에서 나온 화면 변화 가설 |
| `bolder` | ui-drafter | 핵심 행동이 눈에 안 띔 | 바뀐 요소와 전후 캡처 |
| `polish` | ui-drafter | 고른 시안에 정렬·간격 문제가 남음 | 수정 목록과 전후 캡처 |
| `critique` | design-reviewer | 비교할 화면이 있음 | 캡처명과 위계 문제 |
| `audit` | design-reviewer | 접근성·반응형에 영향 | 뷰포트별 위치와 재현법 |
| `detect` | design-reviewer | 웹 화면이고 CLI가 있음 | 탐지 항목과 수용 여부 |

탐지·평가 결과는 시각 판정을 대신하지 않고 취향을 강제하지 않는다.

## 이 팀이 관여하는 조건
- Issue에 `team:design` 라벨이 있을 때. 화면 스펙이 이미 있으면 구현 전 단계는 건너뛰고 검수만.

## 사람에게 넘기는 것
- 새 토큰·새 컴포넌트 도입, 브랜드·톤 변경, 시안 중 선택
- 사람의 시각 승인(human gate)은 에이전트가 통과 처리하지 않는다
