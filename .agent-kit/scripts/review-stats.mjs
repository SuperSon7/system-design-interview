#!/usr/bin/env node
// 리뷰어(모델)별 성적. `## 리뷰 결과` 코멘트를 모으고, 사람이 단 👍(맞는 지적 있음)/👎(헛다리)를 센다.
// 사용: node .agent-kit/scripts/review-stats.mjs [--limit 50]
import { execFileSync } from "node:child_process";

const i = process.argv.indexOf("--limit");
const limit = i > 0 ? process.argv[i + 1] : "50";
const gh = (a) => JSON.parse(execFileSync("gh", a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
const repo = gh(["repo", "view", "--json", "nameWithOwner"]).nameWithOwner;
const prs = gh(["pr", "list", "--state", "all", "--limit", limit, "--json", "number"]);

const stats = new Map();
for (const { number } of prs) {
  for (const c of gh(["api", `repos/${repo}/issues/${number}/comments`, "--paginate"])) {
    if (!c.body?.startsWith("## 리뷰 결과")) continue;
    const who = (c.body.match(/^리뷰어:\s*(.+)$/m)?.[1] ?? "unknown").trim();
    const s = stats.get(who) ?? { n: 0, p0: 0, p1: 0, rc: 0, up: 0, down: 0 };
    s.n++; s.p0 += (c.body.match(/\[P0\]/g) ?? []).length; s.p1 += (c.body.match(/\[P1\]/g) ?? []).length;
    if (/REQUEST_CHANGES/.test(c.body.split("\n")[0])) s.rc++;
    s.up += c.reactions?.["+1"] ?? 0; s.down += c.reactions?.["-1"] ?? 0;
    stats.set(who, s);
  }
}
if (!stats.size) { console.log("집계할 리뷰 코멘트가 없습니다."); process.exit(0); }
console.log("| 리뷰어 | 리뷰 | 변경 요청 | P0 | P1 | 👍 | 👎 | 적중률 |\n|---|---|---|---|---|---|---|---|");
for (const [w, s] of [...stats].sort((a, b) => b[1].n - a[1].n)) {
  const j = s.up + s.down;
  console.log(`| ${w} | ${s.n} | ${s.rc} | ${s.p0} | ${s.p1} | ${s.up} | ${s.down} | ${j ? Math.round((s.up / j) * 100) + "%" : "-"} |`);
}
