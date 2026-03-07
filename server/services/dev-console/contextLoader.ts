import fs from "fs";
import path from "path";
import type { DevConsoleContext } from "../../../shared/dev-console";

function readFileSafe(filePath: string): string {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return "";
  }
}

export function loadDevConsoleContext(): DevConsoleContext {
  const root = process.cwd();

  return {
    operatingRules: readFileSafe(path.join(root, "PROJECT_OPERATING_RULES.md")),
    masterContext: readFileSafe(path.join(root, "project-control", "MASTER_CONTEXT.md")),
    activeTask: readFileSafe(path.join(root, "project-control", "ACTIVE_TASK.md")),
    architecture: readFileSafe(path.join(root, "project-control", "ARCHITECTURE.md")),
    repoMap: readFileSafe(path.join(root, "project-control", "REPO_MAP.md")),
  };
}