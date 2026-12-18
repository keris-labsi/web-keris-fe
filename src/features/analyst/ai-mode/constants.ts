import type { TopicItem } from "@/shared/components/TopicProgressList";

export const AI_DEFAULT_PROMPT =
  "Apa keluhan utama NusaPay pada November 2026?";

export const AI_CONTEXT_CHIPS = [
  "NusaPay",
  "1–30 Nov 2026",
  "Keluhan",
  "Data siap",
];

export const AI_FOUND_TOPICS: TopicItem[] = [
  { label: "Transfer gagal", count: "1.000", percent: 100, tone: "danger" },
  { label: "Kesulitan login", count: "620", percent: 62, tone: "danger" },
  { label: "Respons CS lambat", count: "480", percent: 48, tone: "danger" },
];
