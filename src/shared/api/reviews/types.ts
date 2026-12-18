export type ReviewSentiment =
  "Semua" | "Positif" | "Negatif" | "Netral" | "Campuran";
export type IssueClassification =
  | "Semua"
  | "Functional"
  | "Service"
  | "Functional + Service"
  | "Belum cukup jelas";

export type ReviewsSortBy = "newest" | "oldest";

export type BackendReview = {
  app_id: string;
  review_id: string;
  username: string;
  content: string;
  score: number;
  app_version: string;
  timestamp: string;
  reply_content: string;
  thumbs_up: number;
  import_id: string;
  imported_at: string;
  sentiment: number;
  organizational: boolean;
  functional: boolean;
  labeled: boolean;
};

export type FetchReviewsParams = {
  appId: string;
  limit?: number;
  page?: number;
  sortBy?: ReviewsSortBy;
};

export type ReviewItem = {
  id: string;
  app: string;
  summary: string;
  fullText: string;
  sentiment: Exclude<ReviewSentiment, "Semua">;
  classification: Exclude<IssueClassification, "Semua">;
  topic: string;
  rating: string;
  date: string;
  functionalQuote?: string;
  serviceQuote?: string;
  reviewStatusNote: string;
};
