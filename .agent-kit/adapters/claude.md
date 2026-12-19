# 어댑터: Claude Code

| 항목 | 값 |
|---|---|
| CLI | `claude` |
| 항상 읽는 지침 | 프로젝트 `CLAUDE.md` (첫 줄 `@AGENTS.md`로 공통 지침을 불러옴) |
| 스킬 설치 위치 | `~/.claude/skills/` (`agent-kit install`) |
| 서브에이전트 | `~/.claude/agents/` — pm, designer, reviewer (모델은 `config/models.yaml`에서 채워짐) |
| 모델 지정 | `claude --model opus|sonnet|haiku` (별칭이라 버전이 바뀌어도 동작) |
| 스킬 부르기 | `/스킬이름` 또는 "○○ 스킬로 …" |

## 역할별 실행 예
```
claude --model opus "pm 서브에이전트로 Issue #12 스펙을 보강해"
claude --model opus "reviewer 서브에이전트로 PR #34 리뷰해"
```
