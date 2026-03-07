export type DevConsoleContext = {
  operatingRules: string;
  masterContext: string;
  activeTask: string;
  architecture: string;
  repoMap: string;
};

export type InvestigateResponse = {
  reply: string;
  affectedLayers: string[];
  likelyFiles: string[];
  nextStep: string;
  risks: string[];
};

export type InvestigateRequest = {
  taskTitle?: string;
};

export type DevConsoleMessageResponse = {
  reply: string;
  stepsRun: string[];
  filesInvolved: string[];
  nextStep: string;
  risks: string[];
};