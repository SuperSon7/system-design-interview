// .agent-kit/project.json 읽기 (agent-kit sync가 agent-kit.yaml에서 만든다)
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const kitDir = join(dirname(fileURLToPath(import.meta.url)), "..");
export const projectRoot = join(kitDir, "..");

export function loadProject() {
  const p = join(kitDir, "project.json");
  if (!existsSync(p)) {
    console.error(".agent-kit/project.json이 없습니다. agent-kit 레포에서 `agent-kit sync <이 프로젝트 경로>`를 실행하세요.");
    process.exit(1);
  }
  return JSON.parse(readFileSync(p, "utf8"));
}
