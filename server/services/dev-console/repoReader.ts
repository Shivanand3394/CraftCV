import fs from "fs";
import path from "path";

const ALLOWED_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".json", ".md"];

function walk(dir: string, files: string[] = []): string[] {
  if (!fs.existsSync(dir)) return files;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (["node_modules", ".git", "dist", "build"].includes(entry.name)) continue;
      walk(fullPath, files);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (ALLOWED_EXTENSIONS.includes(ext)) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

export function searchRepoByKeywords(keywords: string[]): string[] {
  const root = process.cwd();
  const searchDirs = ["client", "server", "shared"];
  const allFiles = searchDirs.flatMap((dir) => walk(path.join(root, dir)));

  const hits = new Set<string>();

  for (const file of allFiles) {
    try {
      const content = fs.readFileSync(file, "utf-8").toLowerCase();
      for (const keyword of keywords) {
        if (content.includes(keyword.toLowerCase())) {
          hits.add(path.relative(root, file));
        }
      }
    } catch {
      continue;
    }
  }

  return Array.from(hits).slice(0, 20);
}