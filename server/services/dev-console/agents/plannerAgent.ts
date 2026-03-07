import type { DevConsoleContext } from "../../../../shared/dev-console";

export function runPlannerAgent(context: DevConsoleContext) {
  const activeTask = context.activeTask || "";

  const affectedLayers = [
    "frontend",
    "backend",
    "shared contracts/schema",
    "persistence",
  ];

  const likelyKeywords = [
    "resume",
    "contentJson",
    "update",
    "save",
    "editor",
    "hook",
    "patch",
    "get",
  ];

  let nextStep = "Inspect likely files across editor state, save payload, update mapping, and reload hydration.";
  if (!activeTask.toLowerCase().includes("resume")) {
    nextStep = "Inspect the files most closely related to the active task lifecycle.";
  }

  return {
    affectedLayers,
    likelyKeywords,
    nextStep,
  };
}