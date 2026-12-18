export type ExportFormat = "PDF" | "CSV ringkasan";

export type RecommendationCardItem = {
  id: string;
  tag: string;
  title: string;
  description: string;
  evidence: string;
  owner: string;
  status: string;
  ctaLabel: string;
  ctaHref: string;
};
