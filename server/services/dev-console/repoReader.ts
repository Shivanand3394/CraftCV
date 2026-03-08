import fs from "fs";
import path from "path";

export function scanRepoFiles(rootDir: string): string[] {
  const results: string[] = [];

  function walk(dir: string) {
    const entries = fs.readdirSync(dir);

    for (const entry of entries) {
      const full = path.join(dir, entry);
      const stat = fs.statSync(full);

      if (stat.isDirectory()) {
        if (
          entry === "node_modules" ||
          entry === ".git" ||
          entry === "replit_integrations" ||
          entry === "dist"
        ) {
          continue;
        }
        walk(full);
      } else {
        results.push(full);
      }
    }
  }

  walk(rootDir);
  return results;
}

export function getRelevantSnippets(filePath: string, keywords: string[], maxSnippets = 3) {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    const lines = content.split("\n");
    const snippets: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const lower = lines[i].toLowerCase();

      if (keywords.some((k) => lower.includes(k.toLowerCase()))) {
        const start = Math.max(0, i - 4);
        const end = Math.min(lines.length, i + 5);
        const block = lines
          .slice(start, end)
          .map((line, idx) => `${start + idx + 1}: ${line}`)
          .join("\n");

        snippets.push(block);
        if (snippets.length >= maxSnippets) break;
      }
    }

    return snippets;
  } catch {
    return [];
  }
}