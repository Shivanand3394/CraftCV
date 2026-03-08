type PlannerOutput = {
  affectedLayers: string[];
  likelyKeywords: string[];
  nextStep: string;
};

export function runPlannerAgent(context: { activeTask: string }): PlannerOutput {
  const task = context.activeTask.toLowerCase();

  const keywords: string[] = [];

  if (task.includes("resume")) keywords.push("resume");
  if (task.includes("editor")) keywords.push("editor");
  if (task.includes("persist")) keywords.push("save", "update", "contentJson");
  if (task.includes("reload")) keywords.push("get", "fetch");
  if (task.includes("stability")) keywords.push("state", "hydration");

  return {
    affectedLayers: [
      "frontend",
      "backend",
      "shared schema",
      "persistence",
    ],
    likelyKeywords: keywords,
    nextStep:
      "Inspect resume editor hydration, resume update payload mapping, and resume persistence logic.",
  };
}