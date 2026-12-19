# 어댑터: Codex

| 항목 | 값 |
|---|---|
| CLI | `codex` |
| 항상 읽는 지침 | 프로젝트 `AGENTS.md` (GitHub 자동 리뷰와 클라우드 작업도 이 파일을 읽음) |
| 스킬 설치 위치 | `~/.codex/skills/` (`agent-kit install`). 개인 스킬 원본도 여기 있음 |
| 내장·플러그인 | `review-agent`, `gh-fix-ci`, `gh-address-comments`, `yeet`, `token-usage-log`(개인) |
| 모델 지정 | `codex -m <모델> -c model_reasoning_effort=<low|medium|high>` — 실제 모델 이름은 `/model`로 확인해 `config/models.yaml`에 적는다 |
| 스킬 부르기 | `$스킬이름` |

## 역할별 실행 예
```
codex "$manager ready 이슈 진행해"
codex "$implement-issue #12"
codex "$gh-fix-ci 이 브랜치 PR의 실패한 체크를 고쳐"
```
cmd 터미널에서는 큰따옴표, PowerShell에서는 `$`가 변수로 해석되지 않게 작은따옴표를 쓴다.
