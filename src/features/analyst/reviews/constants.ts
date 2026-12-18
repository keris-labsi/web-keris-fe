import type {
  IssueClassification,
  ReviewItem,
  ReviewSentiment,
} from "@/shared/api/reviews/types";

export const SENTIMENT_FILTERS: ReviewSentiment[] = [
  "Semua",
  "Positif",
  "Negatif",
  "Netral",
  "Campuran",
];

export const ISSUE_FILTERS: IssueClassification[] = [
  "Semua",
  "Functional",
  "Service",
  "Functional + Service",
  "Belum cukup jelas",
];

export const NEGATIVE_REVIEWS: ReviewItem[] = [
  {
    id: "RV-01284",
    app: "NusaPay",
    summary: "RV-01284 · Transfer gagal, saldo berkurang. CS belum menjawab.",
    fullText:
      "“Transfer gagal tapi saldo berkurang. Sudah menghubungi CS, belum ada jawaban.”",
    sentiment: "Negatif",
    classification: "Functional + Service",
    topic: "Transfer gagal",
    rating: "1/5",
    date: "12 November 2026",
    functionalQuote: "“Transfer gagal” membahas fungsi transaksi.",
    serviceQuote: "“CS belum menjawab” membahas respons pelayanan.",
    reviewStatusNote:
      "Label otomatis · model v1.2\nKeyakinan rendah: perlu ditinjau manusia.",
  },
  {
    id: "RV-01265",
    app: "NusaPay",
    summary: "RV-01265 · Transfer ke bank lain berulang kali gagal.",
    fullText: "“Transfer ke bank lain berulang kali gagal sejak pagi.”",
    sentiment: "Negatif",
    classification: "Functional",
    topic: "Transfer gagal",
    rating: "1/5",
    date: "14 November 2026",
    functionalQuote: "“Transfer ke bank lain gagal” membahas fungsi transaksi.",
    reviewStatusNote: "Label otomatis · model v1.2\nKeyakinan tinggi.",
  },
  {
    id: "RV-01232",
    app: "NusaPay",
    summary: "RV-01232 · Muncul error saat transaksi transfer.",
    fullText: "“Muncul error saat transaksi transfer ke rekening tujuan.”",
    sentiment: "Negatif",
    classification: "Functional",
    topic: "Transfer gagal",
    rating: "2/5",
    date: "16 November 2026",
    functionalQuote:
      "“Error saat transaksi transfer” membahas fungsi transaksi.",
    reviewStatusNote: "Label otomatis · model v1.2\nKeyakinan tinggi.",
  },
  {
    id: "RV-01198",
    app: "NusaPay",
    summary: "RV-01198 · Laporan transfer belum ditangani.",
    fullText:
      "“Laporan transfer bermasalah sejak kemarin belum ditangani tim CS.”",
    sentiment: "Negatif",
    classification: "Service",
    topic: "Transfer gagal",
    rating: "2/5",
    date: "18 November 2026",
    serviceQuote: "“Laporan belum ditangani” membahas respons pelayanan.",
    reviewStatusNote: "Label otomatis · model v1.2\nKeyakinan sedang.",
  },
];

export const POSITIVE_REVIEWS: ReviewItem[] = [
  {
    id: "RV-00812",
    app: "NusaPay",
    summary: "RV-00812 · Transaksi cepat, tampilannya mudah dipahami.",
    fullText: "“Transaksi cepat, tampilannya mudah dipahami.”",
    sentiment: "Positif",
    classification: "Functional",
    topic: "Transaksi, tampilan",
    rating: "5/5",
    date: "20 November 2026",
    functionalQuote: "“Transaksi cepat” membahas kemudahan penggunaan.",
    reviewStatusNote: "Label otomatis · model v1.2\nKeyakinan tinggi.",
  },
  {
    id: "RV-00765",
    app: "NusaPay",
    summary: "RV-00765 · QRIS praktis untuk pembayaran harian.",
    fullText: "“QRIS praktis untuk pembayaran harian di mana saja.”",
    sentiment: "Positif",
    classification: "Functional",
    topic: "QRIS",
    rating: "5/5",
    date: "22 November 2026",
    functionalQuote: "“QRIS praktis” membahas fitur pembayaran.",
    reviewStatusNote: "Label otomatis · model v1.2\nKeyakinan tinggi.",
  },
  {
    id: "RV-00741",
    app: "NusaPay",
    summary: "RV-00741 · Transfer lancar dan tidak ribet.",
    fullText: "“Transfer lancar dan tidak ribet untuk kirim ke sesama.”",
    sentiment: "Positif",
    classification: "Functional",
    topic: "Transaksi",
    rating: "4/5",
    date: "24 November 2026",
    functionalQuote: "“Transfer lancar” membahas fungsi transaksi.",
    reviewStatusNote: "Label otomatis · model v1.2\nKeyakinan tinggi.",
  },
];
