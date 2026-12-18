"use client";

import { useAppsQuery, useCategoriesQuery } from "@/shared/api/apps/hooks";

export function LandingStatsSection() {
  const appsQuery = useAppsQuery();
  const categoriesQuery = useCategoriesQuery();

  const appsCount = appsQuery.data?.length ?? 0;
  const categories = categoriesQuery.data ?? [];
  const categoriesSummary =
    categories.length > 0
      ? categories
          .slice(0, 3)
          .map((cat) => cat.name)
          .join(", ")
      : "Belum ada kategori";

  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8">
      <div className="mb-6 flex flex-col gap-1">
        <h2 className="text-[22px] font-bold tracking-[-0.01em] text-[#192334]">
          Ringkasan Data Tersedia
        </h2>
        <p className="text-[14px] text-[#4B5C71]">
          Statistik langsung dari katalog aplikasi dan kategori yang terdaftar
          di sistem.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="flex flex-col gap-3 rounded-[16px] border border-[#D6DEE8] bg-white p-6 shadow-[0px_2px_8px_rgba(23,41,66,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#4B5C71]">
              Jumlah Aplikasi
            </span>
            <span className="rounded-full bg-[#DDF1FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#006F99]">
              Katalog
            </span>
          </div>
          <span className="text-[34px] font-bold leading-none tracking-tight text-[#192334]">
            {appsQuery.isLoading ? "..." : appsCount}
          </span>
          <span className="text-[12px] text-[#4B5C71]">
            Aplikasi aktif terindeks di sistem
          </span>
        </div>

        <div className="flex flex-col gap-3 rounded-[16px] border border-[#D6DEE8] bg-white p-6 shadow-[0px_2px_8px_rgba(23,41,66,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#4B5C71]">
              Jumlah Kategori
            </span>
            <span className="rounded-full bg-[#EAF6EF] px-2.5 py-0.5 text-[11px] font-semibold text-[#197352]">
              Domain
            </span>
          </div>
          <span className="text-[34px] font-bold leading-none tracking-tight text-[#192334]">
            {categoriesQuery.isLoading ? "..." : categories.length}
          </span>
          <span className="truncate text-[12px] text-[#4B5C71]">
            {categoriesSummary}
          </span>
        </div>

        <div className="flex flex-col gap-3 rounded-[16px] border border-[#D6DEE8] bg-white p-6 shadow-[0px_2px_8px_rgba(23,41,66,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#4B5C71]">
              Sumber Data
            </span>
            <span className="rounded-full bg-[#EDF1F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5C71]">
              Otomatis
            </span>
          </div>
          <span className="text-[28px] font-bold leading-tight tracking-tight text-[#006F99]">
            Google Play
          </span>
          <span className="text-[12px] text-[#4B5C71]">
            Klasifikasi sentimen &amp; aspek otomatis
          </span>
        </div>
      </div>
    </section>
  );
}
