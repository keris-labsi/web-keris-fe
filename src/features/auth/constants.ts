import type { RoleOption } from "./types";

export const ROLE_OPTIONS: RoleOption[] = [
  {
    id: "analyst-pm",
    title: "Analyst / PM",
    description: "Jelajahi aplikasi, insight, evaluasi,\ndan rekomendasi.",
    ctaLabel: "Masuk sebagai Analyst / PM",
    href: "/analisis",
  },
  {
    id: "customer-service",
    title: "Customer Service",
    description:
      "Prioritaskan feedback pelayanan\ndan simpan tinjauan internal.",
    ctaLabel: "Masuk sebagai CS",
    href: "/antrean-layanan",
  },
  {
    id: "admin-data",
    title: "Admin Data",
    description: "Impor CSV, preprocessing,\npelabelan, dan evaluasi model.",
    ctaLabel: "Masuk sebagai Admin Data",
    href: "/admin/dataset",
  },
];
