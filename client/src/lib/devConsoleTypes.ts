export type DevConsoleContext = {
  operatingRules: string;
  masterContext: string;
  activeTask: string;
  architecture: string;
  repoMap: string;
};

export type ProposedFileChange = {
  file: string;
  summary: string;
  patch: string;
};

export type InvestigateResponse = {
  type: "investigate";
  reply: string;
  affectedLayers: string[];
  likelyFiles: string[];
  nextStep: string;
  risks: string[];
};

export type PatchProposalResponse = {
  type: "propose-patch";
  reply: string;
  suspectedRootCause: string;
  filesToChange: string[];
  rationale: string[];
  proposedChanges: ProposedFileChange[];
  validationSteps: string[];
  risks: string[];
  safetyVerdict?: "safe" | "risky" | "reject";
  blockedChanges?: string[];
  aiSummary?: string;
};

export type ApplyPatchResponse = {
  message: string;
  filesChanged: string[];
};

export type DevConsoleResult = InvestigateResponse | PatchProposalResponse | null;