import type { ExportFormat, RecommendationCardItem } from "./types";

export const EXPORT_FORMATS: ExportFormat[] = ["PDF", "CSV ringkasan"];

export const RECOMMENDATION_ITEMS: RecommendationCardItem[] = [
  {
    id: "functional-transfer",
    tag: "Functional improvement",
    title: "Tinjau keandalan transfer",
    description:
      "Periksa penanganan transaksi gagal, status saldo, dan petunjuk pemulihan pengguna.",
    evidence: "Bukti: 1.000 review tentang transfer gagal.",
    owner: "Pemilik usulan: Product Manager",
    status: "Status: menunggu validasi",
    ctaLabel: "Lihat bukti",
    ctaHref: "/reviews",
  },
  {
    id: "service-cs",
    tag: "Service improvement",
    title: "Perjelas tindak lanjut laporan",
    description:
      "Evaluasi antrean penanganan dan berikan pembaruan status laporan yang mudah ditemukan.",
    evidence: "Bukti: 480 review tentang respons CS.",
    owner: "Pemilik usulan: Customer Service",
    status: "Status: menunggu validasi",
    ctaLabel: "Buka antrean CS",
    ctaHref: "/reviews",
  },
];
