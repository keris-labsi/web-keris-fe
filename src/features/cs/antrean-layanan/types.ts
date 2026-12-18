export type ServiceQueueStatus =
  "Belum ditinjau" | "Dalam tinjauan" | "Ditinjau";

export type ServiceQueueItem = {
  id: string;
  summary: string;
  fullText: string;
  topic: string;
  status: ServiceQueueStatus;
  tags: string[];
  defaultNote: string;
};
