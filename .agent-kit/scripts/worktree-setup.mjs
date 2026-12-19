#!/usr/bin/env node
// 새 작업 공간(worktree)을 만들 때 실행. 오케스트레이터와 무관하게 동작한다.
//   1) 기본 체크아웃의 .env* 파일 복사 (setup.env_dirs)
//   2) setup.install 명령 실행
// 기본 체크아웃 경로: --from <경로> > ORCA_ROOT_PATH > AGENT_KIT_MAIN_PATH > `git worktree list` 첫 줄
import { existsSync, copyFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { loadProject, projectRoot } from "./_project.mjs";

const cfg = loadProject();
const here = resolve(projectRoot);
const argFrom = (() => { const i = process.argv.indexOf("--from"); return i > 0 ? process.argv[i + 1] : undefined; })();

function mainCheckout() {
  const c = argFrom || process.env.ORCA_ROOT_PATH || process.env.AGENT_KIT_MAIN_PATH;
  if (c) return resolve(c);
  try {
    const out = execFileSync("git", ["worktree", "list", "--porcelain"], { cwd: here, encoding: "utf8" });
    const first = out.split("\n").find((l) => l.startsWith("worktree "));
    return first ? resolve(first.slice(9).trim()) : null;
  } catch { return null; }
}

const main = mainCheckout();
if (main && main !== here) {
  for (const dir of cfg.setup?.env_dirs ?? ["."]) {
    const from = join(main, dir);
    if (!existsSync(from)) continue;
    for (const f of readdirSync(from)) {
      if (!/^\.env(\..+)?$/.test(f) || f.endsWith(".example")) continue;
      const to = join(here, dir, f);
      if (!existsSync(to)) { copyFileSync(join(from, f), to); console.log(`copied ${join(dir, f)}`); }
    }
  }
} else {
  console.log("기본 체크아웃이거나 위치를 몰라서 .env 복사는 건너뜀");
}

for (const cmd of cfg.setup?.install ?? []) {
  console.log(`> ${cmd}`);
  const r = spawnSync(cmd, { cwd: here, stdio: "inherit", shell: true });
  if (r.status !== 0) console.warn(`  (실패했지만 계속: ${cmd})`);
}
console.log("worktree setup done");
