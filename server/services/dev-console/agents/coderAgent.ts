type CoderInput = {
  likelyFiles: string[];
  activeTask: string;
  observedBehavior?: string;
};

export function runCoderAgent(input: CoderInput) {
  const filesToChange = input.likelyFiles.slice(0, 5);

  const rationale = [
    "Inspect the editor hydration/reset flow to ensure fetched resume data is not overwritten by empty defaults.",
    "Inspect the resume update request payload to confirm nested resume content is fully preserved during save.",
    "Inspect backend update mapping to ensure partial payloads do not replace the full nested resume object.",
  ];

  if (input.observedBehavior) {
    rationale.unshift(`Observed behavior considered: ${input.observedBehavior}`);
  }

  const validationSteps = [
    "Create a resume and fill multiple sections.",
    "Save the resume.",
    "Return to the list/dashboard.",
    "Reopen the same resume.",
    "Refresh the editor page.",
    "Confirm all edited sections persist.",
  ];

  const risks = [
    "Fixing only title persistence but not nested sections.",
    "Masking the issue in the UI while backend mapping remains incorrect.",
    "Introducing a stale hydration race after save and refetch.",
  ];

  return {
    filesToChange,
    rationale,
    validationSteps,
    risks,
  };
}