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