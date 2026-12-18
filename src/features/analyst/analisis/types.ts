import type { TopicItem } from "@/shared/components/TopicProgressList";

export type SentimentLabel = "Positif" | "Negatif" | "Netral";

export type ReviewContextType = "Fungsional" | "Organisasional" | "Umum";

export type ContextBreakdown = {
  organizationalPct: number;
  functionalPct: number;
  generalPct: number;
};

export type SentimentMetricData = {
  pct: string;
  count: string;
  breakdown: ContextBreakdown;
};

export type TrendTimeframe = "1m" | "3m" | "6m" | "1y";

export type SentimentTrendPoint = {
  label: string;
  positive: number;
  negative: number;
  neutral: number;
  version: string;
  isVersionUpdate?: boolean;
};

export type AppReviewEntry = {
  id: string;
  author: string;
  dateIso: string;
  dateLabel: string;
  rating: number;
  version: string;
  sentiment: SentimentLabel;
  context: ReviewContextType;
  text: string;
};

export type AppAnalyticsProfile = {
  slug: string;
  name: string;
  category: string;
  platform: string;
  averageRating: number;
  totalReviewsLabel: string;
  latestVersion: string;
  positive: SentimentMetricData;
  negative: SentimentMetricData;
  neutral: SentimentMetricData;
  appreciationTopics: TopicItem[];
  complaintTopics: TopicItem[];
  trends: Record<TrendTimeframe, SentimentTrendPoint[]>;
  reviews: AppReviewEntry[];
};
