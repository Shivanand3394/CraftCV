import { StateGraph, END } from "@langchain/langgraph";

import { loadDevConsoleContext } from "../contextLoader";
import { runPlannerAgent } from "../agents/plannerAgent";
import { runRepoAnalystAgent } from "../agents/repoAnalystAgent";
import { runCoderAgent } from "../agents/coderAgent";
import { runReviewerAgent } from "../agents/reviewerAgent";

export type DevConsoleState = {
  task?: string;
  keywords?: string[];
  files?: string[];
  coderOutput?: any;
  reviewerOutput?: any;
  revisionNotes?: string;
};

async function loadContextNode(state: DevConsoleState) {
  const context = loadDevConsoleContext();

  return {
    ...state,
    task: context.activeTask,
  };
}

async function plannerNode(state: DevConsoleState) {
  const context = loadDevConsoleContext();

  const planner = runPlannerAgent(context);

  return {
    ...state,
    keywords: planner.likelyKeywords,
  };
}

async function repoAnalystNode(state: DevConsoleState) {
  const analyst = runRepoAnalystAgent(state.keywords || []);

  return {
    ...state,
    files: analyst.likelyFiles,
  };
}

async function coderNode(state: DevConsoleState) {
  const context = loadDevConsoleContext();

  const coder = await runCoderAgent({
    likelyFiles: state.files || [],
    activeTask: context.activeTask,
    operatingRules: context.operatingRules,
    architecture: context.architecture,
    keywords: state.keywords || [],
    revisionNotes: state.revisionNotes,
  });

  return {
    ...state,
    coderOutput: coder,
  };
}

async function reviewerNode(state: DevConsoleState) {
  const coder = state.coderOutput;

  const reviewer = runReviewerAgent({
    filesToChange: coder.filesToChange || [],
    rationale: coder.rationale || [],
  });

  return {
    ...state,
    reviewerOutput: reviewer,
  };
}

function router(state: DevConsoleState) {
  const verdict = state.reviewerOutput?.safetyVerdict || "safe";

  if (verdict === "reject") return END;
  if (verdict === "risky") return "coder";
  return END;
}

export function buildDevConsoleGraph() {
  const graph = new StateGraph<DevConsoleState>();

  graph.addNode("loadContext", loadContextNode);
  graph.addNode("planner", plannerNode);
  graph.addNode("repoAnalyst", repoAnalystNode);
  graph.addNode("coder", coderNode);
  graph.addNode("reviewer", reviewerNode);

  graph.setEntryPoint("loadContext");

  graph.addEdge("loadContext", "planner");
  graph.addEdge("planner", "repoAnalyst");
  graph.addEdge("repoAnalyst", "coder");
  graph.addEdge("coder", "reviewer");

  graph.addConditionalEdges("reviewer", router);

  return graph.compile();
}
