---
team: example            # 폴더 이름과 같게. 라벨은 team:<이 값>
stage: 50                # 흐름 안 위치. 작을수록 먼저 (planning 10, design 30, dev 50)
roles:
  - id: example-role     # config/agents.yaml의 roles 키와 같게
    tier: T2             # T1 판단·설계·핵심 리뷰 / T2 일반 작업 / T3 단순 반복
    skills: [skill-a, skill-b]
---

# <팀 이름> 팀

## 하는 일
(한두 문장)

## 받는 것 (이게 없으면 시작하지 않음)
- (예: `ready` 라벨과 수용 기준이 있는 Issue)

## 넘기는 것 (다음 팀이 받는 것)
- (예: CI가 통과한 draft PR + `## 인계 노트`)

## 역할
### example-role (T2)
- 하는 일:
- 쓰는 스킬·도구: 이 분야 전문가가 실제로 쓰는 방법을 적는다.
- 완료 기준:

## 이 팀이 관여하는 조건
(매니저가 이 팀을 흐름에 넣을지 판단하는 기준. 예: Issue에 `team:example` 라벨)

## 사람에게 넘기는 것
(이 팀이 혼자 결정하면 안 되는 것)
