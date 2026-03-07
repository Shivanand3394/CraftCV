export type DevConsoleContext = {
  operatingRules: string;
  masterContext: string;
  activeTask: string;
  architecture: string;
  repoMap: string;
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
  filesToChange: string[];
  rationale: string[];
  validationSteps: string[];
  risks: string[];
};

export type DevConsoleResult = InvestigateResponse | PatchProposalResponse | null;