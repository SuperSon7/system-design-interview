# 어댑터: Orca (오케스트레이터)

Orca는 작업 공간(worktree)을 만들고 에이전트를 띄우는 일만 한다. 작업 상태는 GitHub에 있다(`core/STATE.md`). 다른 도구로 바꾸려면 이 폴더와 `skills/manager/references/orchestrators/orca.md`에 해당하는 것을 새로 만들고, 프로젝트 `agent-kit.yaml`의 `orchestrator`를 바꾼다.

## 프로젝트에 필요한 것
- `orca.yaml` (아래 템플릿, `agent-kit init`이 만든다): 새 작업 공간마다 `.agent-kit/scripts/worktree-setup.mjs` 실행
- Orca 설정: GitHub 연동, Agent Permissions(처음엔 Manual), 터미널(Yolo를 쓰려면 PowerShell)
- Orca 스킬: `orca skills install --skill orca-cli --skill orchestration` (매니저가 씀)

## 매니저 실행
오르카에서 프로젝트의 기본 브랜치 작업 공간을 열고:
```
codex "$manager ready 이슈 진행해"
```
