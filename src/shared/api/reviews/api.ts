import { apiClient } from "@/shared/services/api-client";
import type { BackendReview, FetchReviewsParams } from "./types";

type DataEnvelope<T> = {
  data: T;
};

export async function fetchReviews({
  appId,
  limit = 25,
  page = 1,
  sortBy = "newest",
}: FetchReviewsParams): Promise<BackendReview[]> {
  if (!appId) return [];

  const res = await apiClient.get<DataEnvelope<BackendReview[]>>(
    "/api/v1/reviews",
    {
      query: {
        appId,
        limit,
        page,
        sortBy,
      },
    },
  );
  return Array.isArray(res.data) ? res.data : [];
}

export function mapSentimentLabel(
  sentiment: number,
  labeled: boolean,
): "Positif" | "Negatif" | "Netral" {
  if (!labeled) return "Netral";
  if (sentiment === 2) return "Positif";
  if (sentiment === 0) return "Negatif";
  return "Netral";
}

export function mapContextLabel(
  functional: boolean,
  organizational: boolean,
): "Fungsional & Organisasional" | "Fungsional" | "Organisasional" | "Umum" {
  if (functional && organizational) return "Fungsional & Organisasional";
  if (functional) return "Fungsional";
  if (organizational) return "Organisasional";
  return "Umum";
}
