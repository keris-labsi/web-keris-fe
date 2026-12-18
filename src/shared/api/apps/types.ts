export type AppCategory = string;

export type BackendApp = {
  id: string;
  name: string;
  play_store_id: string;
  category: string;
};

export type BackendCategory = {
  id: string;
  name: string;
};

export type BackendAppStatsMetric = {
  count: number;
  functional_percentage: number;
  organizational_percentage: number;
  mixed_percentage: number;
  none_percentage: number;
};

export type BackendSentimentPoint = {
  date: string;
  score: number | null;
  positive: number;
  negative: number;
};

export type BackendVersionChange = {
  date: string;
  version: string;
};

export type StatsRange = "1m" | "3m" | "6m" | "1y";

export type FetchAppStatsParams = {
  range?: StatsRange;
  window?: number;
};

export type BackendSentimentDynamics = {
  range: StatsRange;
  window_days: number;
  overall_score: number | null;
  start_date: string;
  end_date: string;
  points: BackendSentimentPoint[];
  version_changes: BackendVersionChange[];
};

export type BackendAppStats = {
  app_id: string;
  reviews: number;
  positive: BackendAppStatsMetric;
  negative: BackendAppStatsMetric;
  neutral: number;
  sentiment_dynamics: BackendSentimentDynamics;
};

export type CreateAppPayload = {
  name: string;
  play_store_id: string;
  category: string;
};

export type UpdateAppPayload = {
  appId: string;
  name?: string;
  play_store_id?: string;
  category?: string;
};

export type CreateCategoryPayload = {
  name: string;
};

export type AppDirectoryItem = {
  id: string;
  slug: string;
  name: string;
  playStoreId: string;
  category: string;
  platform: string;
  reviewCount: number;
  reviewCountLabel: string;
  averageRating: number;
  sentimentSummary: string;
  statusLabel: string;
};
