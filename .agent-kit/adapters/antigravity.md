# 어댑터: Antigravity CLI (agy)

Gemini 구독으로 쓰는 Google의 터미널 에이전트. 예전 Gemini CLI를 대체한다.

| 항목 | 값 |
|---|---|
| CLI | `agy` |
| 항상 읽는 지침 | 프로젝트 `AGENTS.md` (예전 `GEMINI.md`도 호환) |
| 스킬 설치 위치 | `~/.gemini/antigravity-cli/skills/` (`agent-kit install`). 레포의 `.agents/skills/`도 읽음 |
| 모델 지정 | agy 세션 안 설정 또는 실행 옵션 — 실제 방법과 이름을 확인해 `config/models.yaml`에 적는다 |
| 스킬 부르기 | 스킬 이름이 슬래시 명령이 된다: `/design-review`, `/repo-onboarding` |
| 권한 생략 옵션 | `--dangerously-skip-permissions` |

## 주의
- 슬래시 명령은 agy를 실행한 **뒤** 그 안에서 입력한다.
- Orca 터미널이 cmd면 권한 생략 옵션이 따옴표째 넘어가 종료될 수 있다(`skills/manager/references/orchestrators/orca.md`).
