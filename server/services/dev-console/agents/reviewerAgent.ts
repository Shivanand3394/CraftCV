type ReviewerInput = {
  filesToChange: string[];
  rationale: string[];
};

export function runReviewerAgent(input: ReviewerInput) {
  const risks = [
    "Verify experiences, education, and skills all persist, not just personal info.",
    "Verify reopen and refresh are both tested, not only immediate save.",
    "Verify no empty default state is applied after successful fetch.",
  ];

  const reviewNotes = [
    "Patch should stay minimal and focused on the persistence lifecycle.",
    "Avoid broad refactors unrelated to save -> reopen -> refresh.",
    "Any backend change should preserve existing response shape expectations.",
  ];

  return {
    reviewNotes,
    risks,
  };
}