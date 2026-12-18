import type { ServiceQueueItem } from "./types";

export const CS_QUEUE_ITEMS: ServiceQueueItem[] = [
  {
    id: "RV-01284",
    summary: "RV-01284 · Transfer gagal; CS belum menjawab.",
    fullText:
      "“Transfer gagal tapi saldo berkurang. Sudah menghubungi CS, belum ada jawaban.”",
    topic: "Respons CS lambat",
    status: "Belum ditinjau",
    tags: ["Negatif", "Functional", "Organizational Service"],
    defaultNote:
      "Koordinasikan pemeriksaan status transaksi dengan tim produk. Tinjau kejelasan pembaruan laporan.",
  },
  {
    id: "RV-01198",
    summary: "RV-01198 · Laporan belum ditangani.",
    fullText:
      "“Laporan transfer bermasalah sejak kemarin belum ditangani tim CS.”",
    topic: "Penanganan keluhan",
    status: "Belum ditinjau",
    tags: ["Negatif", "Organizational Service"],
    defaultNote:
      "Periksa antrean tiket dan pastikan pembaruan status dikirimkan melalui kanal layanan.",
  },
  {
    id: "RV-01065",
    summary: "RV-01065 · Lama mendapat jawaban CS.",
    fullText:
      "“Sudah menunggu balasan CS lebih dari dua hari belum ada kejelasan.”",
    topic: "Respons CS lambat",
    status: "Dalam tinjauan",
    tags: ["Negatif", "Organizational Service"],
    defaultNote:
      "Evaluasi SLA respons antrean CS untuk kategori keluhan transaksi.",
  },
];
