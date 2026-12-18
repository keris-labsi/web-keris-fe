import type {
  AppSentimentRow,
  ClassMetricRow,
  ConfusionMatrixRow,
} from "./types";

export const APP_SENTIMENT_ROWS: AppSentimentRow[] = [
  {
    app: "NusaPay",
    analyzed: "10.000",
    positive: "5.400",
    negative: "2.800",
    neutral: "1.100",
    mixed: "700",
  },
  {
    app: "DompetKita",
    analyzed: "8.000",
    positive: "4.800",
    negative: "1.760",
    neutral: "800",
    mixed: "640",
  },
  {
    app: "BelajarPlus",
    analyzed: "9.000",
    positive: "6.120",
    negative: "1.620",
    neutral: "630",
    mixed: "630",
  },
  {
    app: "KelasKu",
    analyzed: "7.000",
    positive: "4.340",
    negative: "1.400",
    neutral: "770",
    mixed: "490",
  },
  {
    app: "PasarKita",
    analyzed: "8.000",
    positive: "4.000",
    negative: "2.560",
    neutral: "880",
    mixed: "560",
  },
  {
    app: "BelanjaGo",
    analyzed: "6.000",
    positive: "3.180",
    negative: "1.620",
    neutral: "840",
    mixed: "360",
  },
];

export const CONFUSION_MATRIX_ROWS: ConfusionMatrixRow[] = [
  { actual: "Positif", positive: 460, negative: 20, neutral: 10, mixed: 10 },
  { actual: "Negatif", positive: 20, negative: 260, neutral: 10, mixed: 10 },
  { actual: "Netral", positive: 5, negative: 10, neutral: 80, mixed: 5 },
  { actual: "Campuran", positive: 5, negative: 10, neutral: 5, mixed: 80 },
];

export const CLASS_METRIC_ROWS: ClassMetricRow[] = [
  {
    label: "Positif",
    precision: "0,939",
    recall: "0,920",
    f1: "0,929",
    support: "500",
  },
  {
    label: "Negatif",
    precision: "0,867",
    recall: "0,867",
    f1: "0,867",
    support: "300",
  },
  {
    label: "Netral",
    precision: "0,762",
    recall: "0,800",
    f1: "0,780",
    support: "100",
  },
  {
    label: "Campuran",
    precision: "0,762",
    recall: "0,800",
    f1: "0,780",
    support: "100",
  },
  {
    label: "Macro avg",
    precision: "0,832",
    recall: "0,847",
    f1: "0,839",
    support: "1.000",
    isSummary: true,
  },
];
