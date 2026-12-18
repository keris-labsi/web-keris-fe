"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchReviews } from "./api";
import type { FetchReviewsParams } from "./types";

export function reviewsQueryKey(params: FetchReviewsParams) {
  return [
    "reviews",
    params.appId,
    params.limit ?? 25,
    params.page ?? 1,
    params.sortBy ?? "newest",
  ] as const;
}

export function useReviewsQuery(
  params: FetchReviewsParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: reviewsQueryKey(params),
    queryFn: () => fetchReviews(params),
    enabled: Boolean(params.appId) && (options?.enabled ?? true),
  });
}
