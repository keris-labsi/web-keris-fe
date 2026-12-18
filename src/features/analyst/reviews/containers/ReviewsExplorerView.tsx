"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAppsQuery } from "@/shared/api/apps/hooks";
import { PageHeading } from "@/shared/components/PageHeading";
import { UniversalSearchBar } from "@/shared/components/UniversalSearchBar";
import { buttonClasses, Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { mapSentimentLabel } from "@/shared/api/reviews/api";
import { useReviewsQuery } from "@/shared/api/reviews/hooks";
import type {
  BackendReview,
  IssueClassification,
  ReviewItem,
  ReviewSentiment,
  ReviewsSortBy,
} from "@/shared/api/reviews/types";
import { ISSUE_FILTERS, SENTIMENT_FILTERS } from "../constants";

type ReviewsMode = "explorer" | "filter";

function mapIssueClassification(
  review: BackendReview,
): Exclude<IssueClassification, "Semua"> {
  if (review.functional && review.organizational) {
    return "Functional + Service";
  }
  if (review.functional) return "Functional";
  if (review.organizational) return "Service";
  return "Belum cukup jelas";
}

function toReviewItem(review: BackendReview, appName: string): ReviewItem {
  const sentiment = mapSentimentLabel(review.sentiment, review.labeled);
  const classification = mapIssueClassification(review);
  const dateLabel = review.timestamp
    ? new Intl.DateTimeFormat("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(review.timestamp))
    : "-";

  return {
    id: review.review_id,
    app: appName,
    summary:
      review.content.length > 100
        ? `${review.content.slice(0, 100)}...`
        : review.content,
    fullText: review.content,
    sentiment,
    classification,
    topic: review.app_version ? `v${review.app_version}` : "Umum",
    rating: `${review.score}/5`,
    date: dateLabel,
    functionalQuote: review.functional
      ? "Terdeteksi menyebutkan aspek fungsional aplikasi."
      : undefined,
    serviceQuote: review.organizational
      ? "Terdeteksi menyebutkan aspek layanan organisasional."
      : undefined,
    reviewStatusNote: review.labeled
      ? `Dilabeli oleh model AI${review.reply_content ? ` · Balasan pengembang: "${review.reply_content}"` : ""}`
      : "Menunggu pelabelan model AI",
  };
}

export function ReviewsExplorerView() {
  const router = useRouter();
  const [mode, setMode] = useState<ReviewsMode>("explorer");
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string>("");
  const [query, setQuery] = useState("");
  const [sentimentFilter, setSentimentFilter] =
    useState<ReviewSentiment>("Semua");
  const [issueFilter, setIssueFilter] = useState<IssueClassification>("Semua");
  const [sortBy, setSortBy] = useState<ReviewsSortBy>("newest");
  const [page, setPage] = useState(1);

  const appsQuery = useAppsQuery();
  const apps = useMemo(() => appsQuery.data ?? [], [appsQuery.data]);
  const activeApp = useMemo(
    () => apps.find((a) => a.id === selectedAppId) ?? apps[0] ?? null,
    [apps, selectedAppId],
  );
  const effectiveAppId = activeApp?.id ?? "";

  const reviewsQuery = useReviewsQuery({
    appId: effectiveAppId,
    limit: 50,
    page,
    sortBy,
  });

  const reviewItems = useMemo(() => {
    const appName = activeApp?.name ?? "Aplikasi";
    return (reviewsQuery.data ?? []).map((r) => toReviewItem(r, appName));
  }, [activeApp?.name, reviewsQuery.data]);

  const filteredReviews = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return reviewItems.filter((item) => {
      const matchesQuery =
        !normalized ||
        item.fullText.toLowerCase().includes(normalized) ||
        item.id.toLowerCase().includes(normalized);
      const matchesSentiment =
        sentimentFilter === "Semua" || item.sentiment === sentimentFilter;
      const matchesIssue =
        issueFilter === "Semua" || item.classification === issueFilter;
      return matchesQuery && matchesSentiment && matchesIssue;
    });
  }, [issueFilter, query, reviewItems, sentimentFilter]);

  if (selectedReview) {
    return (
      <>
        <PageHeading
          title={`Detail review ${selectedReview.id}`}
          description={`${selectedReview.app} · Rating ${selectedReview.rating} · ${selectedReview.date}`}
          action={
            <Button variant="outline" onClick={() => setSelectedReview(null)}>
              Tutup detail
            </Button>
          }
        />

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_408px]">
          <article className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
              Review yang dipilih
            </h2>
            <p className="text-[20px] font-medium leading-[1.5] text-text-primary md:text-[24px]">
              {selectedReview.fullText}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <FilterChip active>{selectedReview.sentiment}</FilterChip>
              <FilterChip>{selectedReview.classification}</FilterChip>
              <FilterChip>{selectedReview.topic}</FilterChip>
            </div>
            <p className="whitespace-pre-line text-[13px] font-normal leading-[1.45] text-text-secondary">
              {
                "Teks asli disimpan untuk penelusuran bukti.\nLabel AI belum otomatis menjadi fakta penyebab masalah."
              }
            </p>
            <div className="pt-1">
              <Link href="/rekomendasi" className={buttonClasses("primary")}>
                Buka rekomendasi
              </Link>
            </div>
          </article>

          <aside className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-[20px] font-bold leading-[1.45] text-text-primary">
              Mengapa mendapat label ini?
            </h2>

            {selectedReview.functionalQuote ? (
              <div className="flex flex-col gap-1.5">
                <div>
                  <FilterChip active>Functional</FilterChip>
                </div>
                <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                  {selectedReview.functionalQuote}
                </p>
              </div>
            ) : null}

            {selectedReview.serviceQuote ? (
              <div className="flex flex-col gap-1.5">
                <div>
                  <FilterChip active>Organizational Service</FilterChip>
                </div>
                <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
                  {selectedReview.serviceQuote}
                </p>
              </div>
            ) : null}

            <h3 className="pt-1 text-[16px] font-medium leading-[1.45] text-text-primary">
              Status peninjauan
            </h3>
            <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
              {selectedReview.reviewStatusNote}
            </p>
          </aside>
        </section>
      </>
    );
  }

  if (mode === "filter") {
    return (
      <>
        <PageHeading
          title="Sesuaikan review yang ditampilkan"
          description="Pilih aplikasi, sentimen, klasifikasi isu, dan urutan."
          action={
            <Button variant="outline" onClick={() => setMode("explorer")}>
              Batalkan
            </Button>
          }
        />

        <section className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-normal text-text-primary">
              Aplikasi
            </span>
            <div className="flex flex-wrap gap-2">
              {apps.map((app) => (
                <FilterChip
                  key={app.id}
                  active={effectiveAppId === app.id}
                  onClick={() => {
                    setSelectedAppId(app.id);
                    setPage(1);
                  }}
                >
                  {app.name}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-normal text-text-primary">
              Sentimen
            </span>
            <div className="flex flex-wrap gap-2">
              {SENTIMENT_FILTERS.map((sentiment) => (
                <FilterChip
                  key={sentiment}
                  active={sentimentFilter === sentiment}
                  onClick={() => setSentimentFilter(sentiment)}
                >
                  {sentiment}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-normal text-text-primary">
              Klasifikasi isu
            </span>
            <div className="flex flex-wrap gap-2">
              {ISSUE_FILTERS.map((issue) => (
                <FilterChip
                  key={issue}
                  active={issueFilter === issue}
                  onClick={() => setIssueFilter(issue)}
                >
                  {issue}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="primary" onClick={() => setMode("explorer")}>
              Terapkan filter
            </Button>
          </div>
        </section>
      </>
    );
  }

  const hasNextPage = (reviewsQuery.data?.length ?? 0) === 50;

  return (
    <>
      <PageHeading
        title="Bukti di balik insight"
        description={`${activeApp?.name ?? "Memuat aplikasi..."} · ${filteredReviews.length} review ditampilkan`}
        action={
          effectiveAppId ? (
            <Link
              href={`/apps/${effectiveAppId}`}
              className={buttonClasses("outline")}
            >
              Lihat analitik aplikasi
            </Link>
          ) : undefined
        }
      />

      <UniversalSearchBar
        value={query}
        onChange={setQuery}
        onSubmit={() => {
          const target = query.trim()
            ? `/ai-mode?q=${encodeURIComponent(query.trim())}`
            : "/ai-mode";
          router.push(target);
        }}
        placeholder="Cari kata dalam review atau gunakan AI mode"
        secondaryChipLabel={query ? "Reset" : undefined}
        onSecondaryChipClick={() => setQuery("")}
      />

      <section className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {apps.length > 0 ? (
            <select
              aria-label="Pilih aplikasi"
              value={effectiveAppId}
              onChange={(e) => {
                setSelectedAppId(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-border bg-surface px-3 py-1.5 text-[13px] font-medium text-text-primary focus:border-brand focus:outline-none"
            >
              {apps.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.name}
                </option>
              ))}
            </select>
          ) : null}
          <FilterChip active={sentimentFilter !== "Semua"}>
            Sentimen: {sentimentFilter}
          </FilterChip>
          <FilterChip active={issueFilter !== "Semua"}>
            Isu: {issueFilter}
          </FilterChip>
          <FilterChip onClick={() => setMode("filter")}>Ubah filter</FilterChip>
        </div>

        <select
          aria-label="Urutkan review"
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as ReviewsSortBy);
            setPage(1);
          }}
          className="rounded-lg border border-border bg-surface px-3 py-1.5 text-[13px] font-medium text-text-primary focus:border-brand focus:outline-none"
        >
          <option value="newest">Terbaru</option>
          <option value="oldest">Terlama</option>
        </select>
      </section>

      <section className="overflow-hidden rounded-[12px] border border-border bg-surface shadow-[var(--shadow-card)]">
        {reviewsQuery.isLoading || appsQuery.isLoading ? (
          <div className="p-6 text-center text-[13px] text-text-secondary">
            Memuat daftar ulasan...
          </div>
        ) : reviewsQuery.isError ? (
          <div className="p-6 text-center text-[13px] text-danger">
            Gagal memuat ulasan dari server.
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-8 text-center text-[13px] text-text-secondary">
            Tidak ada ulasan yang cocok dengan filter saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-brand-soft text-[14px] font-medium text-text-primary">
                  <th className="px-4 py-3">Review</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Sentimen</th>
                  <th className="px-4 py-3">Klasifikasi</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[14px] text-text-primary">
                {filteredReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-canvas/60">
                    <td className="px-4 py-3">{review.summary}</td>
                    <td className="px-4 py-3">{review.rating}</td>
                    <td className="px-4 py-3">{review.sentiment}</td>
                    <td className="px-4 py-3">{review.classification}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setSelectedReview(review)}
                        className="cursor-pointer font-medium text-brand hover:underline"
                      >
                        Buka detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </Button>
          <Button
            variant="outline"
            disabled={!hasNextPage}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
        <span className="text-[12px] font-normal leading-[1.45] text-text-secondary">
          Halaman {page} · Menampilkan {filteredReviews.length} review
        </span>
      </section>
    </>
  );
}
