import { loadDevConsoleContext } from "./contextLoader";
import { runPlannerAgent } from "./agents/plannerAgent";
import { runRepoAnalystAgent } from "./agents/repoAnalystAgent";
import type { InvestigateResponse } from "../../../shared/dev-console";

export function investigateActiveTask(): InvestigateResponse {
  const context = loadDevConsoleContext();
  const planner = runPlannerAgent(context);
  const analyst = runRepoAnalystAgent(planner.likelyKeywords);

  return {
    reply:
      "Investigation complete. I identified the most likely affected layers and files for the current active task.",
    affectedLayers: planner.affectedLayers,
    likelyFiles: analyst.likelyFiles,
    nextStep: planner.nextStep,
    risks: [
      "Frontend reset logic may overwrite fetched data.",
      "Backend update mapping may be replacing nested resume content incorrectly.",
      "Shared response shape may not match editor expectations.",
    ],
  };
}