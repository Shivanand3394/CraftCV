import { loadDevConsoleContext } from "./contextLoader";
import { runPlannerAgent } from "./agents/plannerAgent";
import { runRepoAnalystAgent } from "./agents/repoAnalystAgent";
import { runCoderAgent } from "./agents/coderAgent";
import { runReviewerAgent } from "./agents/reviewerAgent";
import type {
  InvestigateResponse,
  PatchProposalResponse,
} from "../../../shared/dev-console";

function buildAISummary(
  task: string,
  rootCause: string,
  files: string[],
  rationale: string[],
  validationSteps: string[],
  risks: string[],
  verdict?: string
) {
  return `
Task:
${task}

Suspected Root Cause:
${rootCause}

Files Involved:
${files.join("\n")}

Rationale:
${rationale.join("\n")}

Validation Steps:
${validationSteps.join("\n")}

Risks:
${risks.join("\n")}

Safety Verdict:
${verdict || "unknown"}
`;
}

export async function investigateActiveTask(): Promise<InvestigateResponse> {
  const context = loadDevConsoleContext();

  const planner = await runPlannerAgent({
    activeTask: context.activeTask,
    architecture: context.architecture,
    repoMap: context.repoMap,
  });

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

export async function proposePatchForActiveTask(
  observedBehavior?: string,
  revisionNotes?: string
): Promise<PatchProposalResponse> {
  const context = loadDevConsoleContext();

  const planner = await runPlannerAgent({
    activeTask: context.activeTask,
    architecture: context.architecture,
    repoMap: context.repoMap,
  });

  const analyst = runRepoAnalystAgent(planner.likelyKeywords);

  const coder = await runCoderAgent({
    likelyFiles: analyst.likelyFiles,
    activeTask: context.activeTask,
    operatingRules: context.operatingRules,
    architecture: context.architecture,
    observedBehavior,
    keywords: planner.likelyKeywords,
    revisionNotes,
  });

  const reviewer = await runReviewerAgent({
    activeTask: context.activeTask,
    filesToChange: Array.isArray(coder.filesToChange)
      ? coder.filesToChange
      : analyst.likelyFiles,
    rationale: Array.isArray(coder.rationale) ? coder.rationale : [],
    proposedChanges: Array.isArray(coder.proposedChanges)
      ? coder.proposedChanges
      : [],
  });

  let safetyVerdict: "safe" | "risky" | "reject" = "safe";
  const blockedChanges: string[] = [];

  if (coder.proposedChanges?.some((c: any) => c.patch.includes("useResume("))) {
    safetyVerdict = "reject";
    blockedChanges.push("Invalid React hook usage detected.");
  }

  if (
    coder.proposedChanges?.some(
      (c: any) =>
        c.patch.includes("jsonb(") ||
        c.patch.includes("pgTable(") ||
        c.patch.includes("contentJsonNormalized")
    )
  ) {
    safetyVerdict = "reject";
    blockedChanges.push("Schema/database changes are not allowed for this task.");
  }

  if (
    coder.proposedChanges?.some(
      (c: any) =>
        !Array.isArray(coder.filesToChange) ||
        !coder.filesToChange.includes(c.file)
    )
  ) {
    safetyVerdict = "reject";
    blockedChanges.push("Patch includes files outside the approved target list.");
  }

  const filesToChange = Array.isArray(coder.filesToChange)
    ? coder.filesToChange
    : analyst.likelyFiles;

  const rationale = Array.isArray(coder.rationale)
    ? [...coder.rationale, ...reviewer.reviewNotes]
    : [...reviewer.reviewNotes];

  const validationSteps = Array.isArray(coder.validationSteps)
    ? coder.validationSteps
    : [
        "Create a resume and fill multiple sections.",
        "Save the resume.",
        "Return to the list/dashboard.",
        "Reopen the same resume.",
        "Refresh the editor page.",
        "Confirm all edited sections persist.",
      ];

  const risks = Array.isArray(coder.risks)
    ? [...coder.risks, ...reviewer.risks]
    : [...reviewer.risks];

  const aiSummary = buildAISummary(
    context.activeTask,
    coder.suspectedRootCause || "No root cause returned.",
    filesToChange,
    rationale,
    validationSteps,
    risks,
    safetyVerdict
  );

  return {
    type: "propose-patch",
    reply:
      "Patch proposal ready. I analyzed relevant files and generated a minimal fix proposal.",
    suspectedRootCause:
      coder.suspectedRootCause || "No root cause returned.",
    filesToChange,
    rationale,
    proposedChanges: Array.isArray(coder.proposedChanges)
      ? coder.proposedChanges
      : [],
    validationSteps,
    risks,
    safetyVerdict,
    blockedChanges,
    aiSummary,
  };
}