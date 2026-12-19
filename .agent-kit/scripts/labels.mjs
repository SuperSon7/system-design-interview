#!/usr/bin/env node
// core/STATE.md의 라벨과 켜진 팀 라벨을 GitHub 레포에 만든다(있으면 색·설명만 갱신). 사람이 한 번 실행.
// 사용: node .agent-kit/scripts/labels.mjs
import { execFileSync } from "node:child_process";
import { loadProject } from "./_project.mjs";

const cfg = loadProject();
const labels = [
  ["status:inbox", "cbd5e1", "아이디어만 있음"],
  ["needs-spec", "fbbf24", "수용 기준 부족: 기획 팀"],
  ["ready", "16a34a", "스펙 완료, 착수 가능"],
  ["status:in-progress", "0ea5e9", "작업 중 (인계 노트로 담당 확인)"],
  ["status:review", "6366f1", "PR 리뷰 단계"],
  ["needs-human", "dc2626", "사람 결정 필요"],
  ["status:blocked", "6b7280", "외부 요인으로 멈춤"],
  ["mode:delivery", "38bdf8", "빠르게 구현 (deliver-task)"],
  ["mode:portfolio", "7c3aed", "사람이 설계 판단에 참여 (learn-and-build)"],
  ["risky", "ea580c", "2차 리뷰 + 영향 분석"],
  ["same-vendor-review", "f59e0b", "대체 때문에 구현과 같은 회사가 리뷰함"],
  ...(cfg.teams ?? []).map((t) => [`team:${t}`, "a855f7", `${t} 팀 관여`]),
];
for (const [name, color, desc] of labels) {
  execFileSync("gh", ["label", "create", name, "--color", color, "--description", desc, "--force"], { stdio: "inherit" });
}
console.log(`labels ready: ${labels.length}`);
