#!/usr/bin/env node
// 화면 캡처: agent-kit.yaml의 design.pages를 데스크톱(1440x900)·모바일(375x812)로 찍어 .agent-kit/screenshots/에 저장.
// 사용: node .agent-kit/scripts/capture.mjs [--base http://localhost:3000] [--only main,login] [--storage <세션 파일>]
// 브라우저: Windows는 설치된 Edge(--channel msedge)라 추가 다운로드가 없다. 다른 OS는 CAPTURE_CHANNEL=chrome 또는
//           CAPTURE_CHANNEL= (빈 값) + `npx -y playwright@1.65.2 install chromium` 한 번.
// 로그인 세션 만들기(한 번): npx -y playwright@1.65.2 open --channel=msedge --save-storage=.agent-kit/auth-state.json <로그인 주소>
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { loadProject, kitDir, projectRoot } from "./_project.mjs";

const PW = "playwright@1.65.2";
const cfg = loadProject();
const d = cfg.design ?? {};
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const base = (opt("base") || d.app_url || "http://localhost:3000").replace(/\/$/, "");
const only = opt("only")?.split(",").map((s) => s.trim());
const storageArg = opt("storage");
const channel = process.env.CAPTURE_CHANNEL ?? (process.platform === "win32" ? "msedge" : "");
const outDir = join(kitDir, "screenshots");
mkdirSync(outDir, { recursive: true });

const pages = (d.pages ?? []).filter((p) => !only || only.includes(p.name));
if (pages.length === 0) {
  console.error("캡처할 화면이 없습니다. agent-kit.yaml의 design.pages를 채우거나 --only 값을 확인하세요.");
  process.exit(1);
}
const viewports = [
  { tag: "desktop", flags: ["--viewport-size=1440,900"] },
  { tag: "mobile", flags: ["--viewport-size=375,812"] }, // --device는 브라우저를 webkit으로 바꿔서 쓰지 않는다
];
let failed = 0;
for (const page of pages) {
  const storageFile = storageArg || (page.auth ? d.storage_state : undefined);
  const useStorage = storageFile && existsSync(join(projectRoot, storageFile));
  for (const vp of viewports) {
    const file = join(outDir, `${page.name}-${vp.tag}.png`);
    const cli = ["-y", PW, "screenshot", "--browser=chromium", ...vp.flags, "--full-page", "--wait-for-timeout=1500",
      ...(channel ? [`--channel=${channel}`] : []), ...(useStorage ? [`--load-storage=${storageFile}`] : []),
      `${base}${page.path}`, file];
    const r = spawnSync("npx", cli.map((a) => (a.includes(" ") ? `"${a}"` : a)), { cwd: projectRoot, stdio: "inherit", shell: true });
    if (r.status === 0) console.log(`OK  ${file}`); else { failed++; console.error(`FAIL ${page.name} (${vp.tag})`); }
  }
}
process.exit(failed ? 1 : 0);
