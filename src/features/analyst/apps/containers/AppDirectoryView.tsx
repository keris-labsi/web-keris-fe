"use client";

import { useMemo, useState } from "react";
import { Button } from "@/shared/components/ui/Button";
import { AppCard } from "../components/AppCard";
import { useAppsQuery, useCategoriesQuery } from "@/shared/api/apps/hooks";
import type { AppCategory, AppDirectoryItem } from "@/shared/api/apps/types";

type AppDirectoryViewProps = {
  variant?: "public" | "workspace";
};

export function AppDirectoryView({
  variant = "public",
}: AppDirectoryViewProps) {
  const isWorkspace = variant === "workspace";
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<AppCategory>("Semua");

  const appsQuery = useAppsQuery();
  const categoriesQuery = useCategoriesQuery();

  const categories = useMemo(() => {
    const names = (categoriesQuery.data ?? [])
      .map((cat) => cat.name.trim())
      .filter(Boolean);
    return ["Semua", ...Array.from(new Set(names))];
  }, [categoriesQuery.data]);

  const directoryItems = useMemo<AppDirectoryItem[]>(() => {
    return (appsQuery.data ?? []).map((app) => ({
      id: app.id,
      slug: app.id,
      name: app.name,
      playStoreId: app.play_store_id,
      category: app.category || "Umum",
      platform: "Android",
      reviewCount: 0,
      reviewCountLabel: app.play_store_id,
      averageRating: 0,
      sentimentSummary: "Klik untuk melihat analisis sentimen & ulasan",
      statusLabel: "Aktif",
    }));
  }, [appsQuery.data]);

  const filteredApps = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return directoryItems.filter((app) => {
      const matchesCategory =
        selectedCategory === "Semua" || app.category === selectedCategory;
      const matchesQuery =
        !normalized ||
        app.name.toLowerCase().includes(normalized) ||
        app.category.toLowerCase().includes(normalized) ||
        app.playStoreId.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [directoryItems, query, selectedCategory]);

  return (
    <div
      className={
        isWorkspace
          ? "flex w-full flex-col gap-6"
          : "mx-auto flex w-full max-w-6xl flex-col gap-7 px-5 py-10 md:px-8"
      }
    >
      {/* Header */}
      <header className="flex flex-col gap-2">
        {!isWorkspace ? (
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#DDF1FA] px-3 py-1 text-[11px] font-semibold text-[#006F99]">
            Katalog Publik · AppInsight
          </div>
        ) : null}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] font-bold leading-[1.25] tracking-[-0.015em] text-[#192334] sm:text-[32px]">
              Daftar Aplikasi
            </h1>
            <p className="max-w-2xl text-[14px] leading-[1.6] text-[#4B5C71]">
              Jelajahi hasil analisis sentimen dan ulasan pengguna dari berbagai
              aplikasi yang tersedia.
            </p>
          </div>
          <span className="rounded-full border border-[#D6DEE8] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#4B5C71]">
            Menampilkan{" "}
            <strong className="font-semibold text-[#192334]">
              {filteredApps.length}
            </strong>{" "}
            dari {directoryItems.length} aplikasi
          </span>
        </div>
      </header>

      {/* Search & Category Filter */}
      <section className="flex flex-col gap-4 rounded-[16px] border border-[#D6DEE8] bg-white p-5 shadow-[0px_2px_8px_rgba(23,41,66,0.04)]">
        <div className="relative">
          <label htmlFor="public-app-search" className="sr-only">
            Cari aplikasi berdasarkan nama atau kategori
          </label>
          <svg
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#4B5C71]"
          >
            <path
              d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <input
            id="public-app-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama aplikasi, kategori, atau Play Store ID..."
            className="h-[44px] w-full rounded-[12px] border border-[#D6DEE8] bg-[#F6F8FA] pr-4 pl-10 text-[14px] text-[#192334] placeholder:text-[#4B5C71] outline-none transition-colors focus:border-[#006F99] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  isActive
                    ? "border border-[#84BED6] bg-[#DDF1FA] text-[#006F99]"
                    : "border border-[#D6DEE8] bg-white text-[#4B5C71] hover:border-[#84BED6]/70 hover:text-[#192334]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* App Grid */}
      {appsQuery.isLoading ? (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[172px] animate-pulse rounded-[16px] border border-[#D6DEE8] bg-white p-5"
            />
          ))}
        </section>
      ) : appsQuery.isError ? (
        <section className="flex flex-col items-start gap-3 rounded-[16px] border border-danger/30 bg-danger-soft p-6">
          <h2 className="text-[18px] font-bold text-[#192334]">
            Gagal memuat daftar aplikasi
          </h2>
          <p className="text-[14px] text-[#4B5C71]">
            {appsQuery.error instanceof Error
              ? appsQuery.error.message
              : "Terjadi kesalahan saat menghubungi server."}
          </p>
          <Button variant="outline" onClick={() => void appsQuery.refetch()}>
            Coba lagi
          </Button>
        </section>
      ) : filteredApps.length > 0 ? (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredApps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              href={isWorkspace ? `/analisis?app=${app.id}` : `/apps/${app.id}`}
            />
          ))}
        </section>
      ) : (
        <section className="flex flex-col items-start gap-3 rounded-[16px] border border-[#D6DEE8] bg-white p-7 shadow-[0px_2px_8px_rgba(23,41,66,0.04)]">
          <h2 className="text-[18px] font-bold text-[#192334]">
            Aplikasi tidak ditemukan
          </h2>
          <p className="text-[14px] text-[#4B5C71]">
            {directoryItems.length === 0
              ? "Belum ada aplikasi yang terdaftar di sistem."
              : `Tidak ada aplikasi yang cocok dengan pencarian “${query}” pada kategori ${selectedCategory}.`}
          </p>
          {directoryItems.length > 0 ? (
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setSelectedCategory("Semua");
              }}
            >
              Reset pencarian
            </Button>
          ) : null}
        </section>
      )}
    </div>
  );
}
