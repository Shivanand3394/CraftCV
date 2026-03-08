import { scanRepoFiles } from "../repoReader";
import fs from "fs";

export function runRepoAnalystAgent(keywords: string[]) {
  const files = scanRepoFiles(process.cwd());
  const scored: { file: string; score: number }[] = [];

  for (const file of files) {
    const lower = file.toLowerCase();

    if (
      lower.includes("node_modules") ||
      lower.includes("replit_integrations") ||
      lower.includes("dev-console") ||
      lower.includes("dist")
    ) {
      continue;
    }

    if (!lower.endsWith(".ts") && !lower.endsWith(".tsx")) continue;

    let score = 0;

    for (const k of keywords) {
      if (lower.includes(k)) score += 5;
    }

    if (lower.includes("resume")) score += 12;
    if (lower.includes("editor")) score += 10;
    if (lower.includes("use-resumes")) score += 12;
    if (lower.includes("routes")) score += 6;
    if (lower.includes("storage")) score += 6;
    if (lower.includes("schema")) score += 6;

    try {
      const content = fs.readFileSync(file, "utf8").toLowerCase();

      for (const k of keywords) {
        if (content.includes(k)) score += 2;
      }

      if (content.includes("contentjson")) score += 6;
      if (content.includes("resume")) score += 4;
    } catch {}

    if (score > 0) scored.push({ file, score });
  }

  scored.sort((a, b) => b.score - a.score);

  return {
    likelyFiles: scored.slice(0, 5).map((s) => s.file),
  };
}