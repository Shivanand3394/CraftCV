import { loadDevConsoleContext } from "./contextLoader";
import { runPlannerAgent } from "./agents/plannerAgent";
import { runRepoAnalystAgent } from "./agents/repoAnalystAgent";
import { runCoderAgent } from "./agents/coderAgent";
import { runReviewerAgent } from "./agents/reviewerAgent";
import type { InvestigateResponse, PatchProposalResponse } from "../../../shared/dev-console";

export function investigateActiveTask(): InvestigateResponse {
  const context = loadDevConsoleContext();
  const planner = runPlannerAgent(context);
  const analyst = runRepoAnalystAgent(planner.likelyKeywords);

  return {
    type: "investigate",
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

export function proposePatchForActiveTask(observedBehavior?: string): PatchProposalResponse {
  const context = loadDevConsoleContext();
  const planner = runPlannerAgent(context);
  const analyst = runRepoAnalystAgent(planner.likelyKeywords);
  const coder = runCoderAgent({
    likelyFiles: analyst.likelyFiles,
    activeTask: context.activeTask,
    observedBehavior,
  });
  const reviewer = runReviewerAgent({
    filesToChange: coder.filesToChange,
    rationale: coder.rationale,
  });

  return {
    type: "propose-patch",
    reply:
      "Patch proposal ready. I identified the most likely files to change and the smallest safe fix direction for the active task.",
    filesToChange: coder.filesToChange,
    rationale: [...coder.rationale, ...reviewer.reviewNotes],
    validationSteps: coder.validationSteps,
    risks: [...coder.risks, ...reviewer.risks],
  };
}