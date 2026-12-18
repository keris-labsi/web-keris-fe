import { APP_CATALOG, APP_CATEGORY_LIST } from "@/shared/lib/apps-catalog";
import type { AppCategory, AppDirectoryItem } from "@/shared/api/apps/types";

export const APP_CATEGORIES: AppCategory[] = ["Semua", ...APP_CATEGORY_LIST];

export const APP_DIRECTORY_ITEMS: AppDirectoryItem[] = APP_CATALOG.map(
  (item) => ({
    id: item.slug,
    slug: item.slug,
    name: item.name,
    playStoreId: `com.keris.${item.slug}`,
    category: item.category,
    platform: item.platform,
    reviewCount: item.reviewCount,
    reviewCountLabel: item.reviewCountLabel,
    averageRating: item.averageRating,
    sentimentSummary: item.sentimentSummary,
    statusLabel: item.statusLabel,
  }),
);
