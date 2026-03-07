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

export type InvestigateRequest = {
  taskTitle?: string;
};

export type ProposePatchRequest = {
  taskTitle?: string;
  observedBehavior?: string;
};

export type DevConsoleMessageResponse = {
  reply: string;
  stepsRun: string[];
  filesInvolved: string[];
  nextStep: string;
  risks: string[];
};