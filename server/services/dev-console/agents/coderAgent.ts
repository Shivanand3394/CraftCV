import { getRelevantSnippets } from "../repoReader";
import { runOpenRouterChat } from "../aiProvider";

type CoderInput = {
  likelyFiles: string[];
  activeTask: string;
  operatingRules: string;
  architecture: string;
  observedBehavior?: string;
  keywords: string[];
  revisionNotes?: string;
};

export async function runCoderAgent(input: CoderInput) {
  const evidence = input.likelyFiles.map((file) => {
    const snippets = getRelevantSnippets(file, input.keywords, 3);
    return {
      file,
      snippets,
    };
  });

  const systemPrompt = `
You are a careful coding agent for CraftCV.
Your job is to propose the smallest safe patch for the active task.
Do not suggest broad refactors.
Do not introduce schema/database changes unless explicitly required.
Do not invent hooks or dependencies unless clearly present in evidence.
Return JSON only with this shape:
{
  "suspectedRootCause": "string",
  "filesToChange": ["string"],
  "rationale": ["string"],
  "proposedChanges": [
    {
      "file": "string",
      "summary": "string",
      "patch": "FULL FINAL FILE CONTENT"
    }
  ],
  "validationSteps": ["string"],
  "risks": ["string"]
}
Important: patch must be full replacement file content for each changed file.
`;

  const userPrompt = `
OPERATING RULES:
${input.operatingRules}

ARCHITECTURE:
${input.architecture}

ACTIVE TASK:
${input.activeTask}

OBSERVED BEHAVIOR:
${input.observedBehavior || "No additional observed behavior provided."}

REVISION NOTES:
${input.revisionNotes || "No revision notes provided."}

LIKELY FILES AND SNIPPETS:
${JSON.stringify(evidence, null, 2)}

Propose a minimal patch for the active task.
`;

  const codingModel =
    process.env.OPENROUTER_CODING_MODEL || "openrouter/free";

  const raw = await runOpenRouterChat(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    codingModel
  );

  try {
    return JSON.parse(raw);
  } catch {
    return {
      suspectedRootCause: "Failed to parse model output cleanly.",
      filesToChange: input.likelyFiles,
      rationale: ["Model output was not valid JSON. Review raw response handling."],
      proposedChanges: [],
      validationSteps: [
        "Review the proposed patch manually.",
        "Validate save, reopen, and refresh behavior.",
      ],
      risks: ["Model output parsing failed."],
    };
  }
}