import { searchRepoByKeywords } from "../repoReader";

export function runRepoAnalystAgent(keywords: string[]) {
  const likelyFiles = searchRepoByKeywords(keywords);

  return {
    likelyFiles,
  };
}