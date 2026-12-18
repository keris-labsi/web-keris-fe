export type EvaluationSubView = "workspace" | "model" | "report";

export type AppSentimentRow = {
  app: string;
  analyzed: string;
  positive: string;
  negative: string;
  neutral: string;
  mixed: string;
};

export type ConfusionMatrixRow = {
  actual: string;
  positive: number;
  negative: number;
  neutral: number;
  mixed: number;
};

export type ClassMetricRow = {
  label: string;
  precision: string;
  recall: string;
  f1: string;
  support: string;
  isSummary?: boolean;
};
