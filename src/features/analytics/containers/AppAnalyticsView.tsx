"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAppQuery, useAppsQuery } from "@/features/apps/hooks";
import { mapContextLabel, mapSentimentLabel } from "@/features/reviews/api";
import { useReviewsQuery } from "@/features/reviews/hooks";
import type { BackendReview, ReviewsSortBy } from "@/features/reviews/types";
import { AppLogo } from "@/shared/components/AppLogo";
import {
  TopicProgressList,
  type TopicItem,
} from "@/shared/components/TopicProgressList";
import { Button } from "@/shared/components/ui/Button";
import { SentimentTrendChart } from "../components/SentimentTrendChart";
import type {
  SentimentMetricData,
  SentimentTrendPoint,
  TrendTimeframe,
} from "../types";

type SentimentBreakdownCardProps = {
  label: string;
  data: SentimentMetricData;
  tone: "success" | "danger" | "neutral";
};

const TONE_MAP = {
  success: {
    card: "border-t-[3px] border-t-success bg-surface",
    value: "text-success",
    bar: "bg-success",
  },
  danger: {
    card: "border-t-[3px] border-t-danger bg-surface",
    value: "text-danger",
    bar: "bg-danger",
  },
  neutral: {
    card: "border-t-[3px] border-t-brand bg-surface",
    value: "text-text-primary",
    bar: "bg-text-secondary",
  },
};

function SentimentBreakdownCard({
  label,
  data,
  tone,
}: SentimentBreakdownCardProps) {
  const style = TONE_MAP[tone];
  const rows = [
    { name: "Konteks Organisasional", pct: data.breakdown.organizationalPct },
    { name: "Konteks Fungsional", pct: data.breakdown.functionalPct },
    { name: "Umum (Generik)", pct: data.breakdown.generalPct },
  ];

  return (
    <div
      className={`flex flex-col gap-4 rounded-[12px] border border-border p-5 shadow-[var(--shadow-card)] ${style.card}`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[14px] font-semibold text-text-primary">
          {label}
        </span>
        <span className="text-[12px] text-text-secondary">{data.count}</span>
      </div>

      <span className={`text-[34px] font-bold leading-none ${style.value}`}>
        {data.pct}
      </span>

      <div className="flex flex-col gap-2.5 border-t border-border pt-3">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
          Komposisi Konteks (100% {label})
        </span>
        {rows.map((row) => (
          <div key={row.name} className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-text-secondary">{row.name}</span>
              <span className="font-semibold text-text-primary">
                {row.pct}%
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
              <div
                className={`h-full rounded-full ${style.bar}`}
                style={{ width: `${row.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const REVIEWS_PER_PAGE = 10;

function computeMetric(
  reviews: BackendReview[],
  total: number,
): SentimentMetricData {
  const count = reviews.length;
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;

  if (count === 0) {
    return {
      pct: "0%",
      count: "0 review",
      breakdown: { organizationalPct: 0, functionalPct: 0, generalPct: 0 },
    };
  }

  let org = 0;
  let func = 0;
  let gen = 0;
  for (const r of reviews) {
    if (r.organizational) org += 1;
    if (r.functional) func += 1;
    if (!r.organizational && !r.functional) gen += 1;
  }

  const denom = org + func + gen || 1;
  const organizationalPct = Math.round((org / denom) * 100);
  const functionalPct = Math.round((func / denom) * 100);
  const generalPct = Math.max(0, 100 - organizationalPct - functionalPct);

  return {
    pct: `${pct}%`,
    count: `${count.toLocaleString("id-ID")} review`,
    breakdown: { organizationalPct, functionalPct, generalPct },
  };
}

function buildContextTopics(
  reviews: BackendReview[],
  tone: "success" | "danger",
): TopicItem[] {
  const total = reviews.length;
  if (total === 0) return [];

  const functionalCount = reviews.filter((r) => r.functional).length;
  const organizationalCount = reviews.filter((r) => r.organizational).length;
  const generalCount = reviews.filter(
    (r) => !r.functional && !r.organizational,
  ).length;

  return [
    {
      label: "Aspek Fungsional",
      count: `${functionalCount.toLocaleString("id-ID")} review`,
      percent: Math.round((functionalCount / total) * 100),
      tone,
    },
    {
      label: "Layanan Organisasional",
      count: `${organizationalCount.toLocaleString("id-ID")} review`,
      percent: Math.round((organizationalCount / total) * 100),
      tone,
    },
    {
      label: "Ulasan Umum",
      count: `${generalCount.toLocaleString("id-ID")} review`,
      percent: Math.round((generalCount / total) * 100),
      tone,
    },
  ];
}

function buildTrends(
  reviews: BackendReview[],
): Record<TrendTimeframe, SentimentTrendPoint[]> {
  const grouped = new Map<
    string,
    { pos: number; neg: number; neu: number; version: string }
  >();

  const chronological = [...reviews].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  );

  for (const r of chronological) {
    const key = r.timestamp ? r.timestamp.slice(0, 10) : "Tidak diketahui";
    const entry = grouped.get(key) ?? {
      pos: 0,
      neg: 0,
      neu: 0,
      version: r.app_version || "-",
    };
    const label = mapSentimentLabel(r.sentiment, r.labeled);
    if (label === "Positif") entry.pos += 1;
    else if (label === "Negatif") entry.neg += 1;
    else entry.neu += 1;
    if (r.app_version) entry.version = r.app_version;
    grouped.set(key, entry);
  }

  const points: SentimentTrendPoint[] = Array.from(grouped.entries())
    .slice(-12)
    .map(([label, val], idx, arr) => {
      const total = val.pos + val.neg + val.neu || 1;
      const prevVersion = idx > 0 ? arr[idx - 1][1].version : val.version;
      return {
        label,
        positive: Math.round((val.pos / total) * 100),
        negative: Math.round((val.neg / total) * 100),
        neutral: Math.round((val.neu / total) * 100),
        version: val.version,
        isVersionUpdate: idx > 0 && val.version !== prevVersion,
      };
    });

  return {
    "1m": points,
    "3m": points,
    "6m": points,
    "1y": points,
  };
}

function formatDate(iso: string): string {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

type AppAnalyticsViewProps = {
  appId?: string;
};

export function AppAnalyticsView({ appId }: AppAnalyticsViewProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<ReviewsSortBy>("newest");

  const appsQuery = useAppsQuery();
  const appDetailQuery = useAppQuery(appId);
  const app = useMemo(() => {
    if (appId) {
      if (appDetailQuery.data) return appDetailQuery.data;
      const list = appsQuery.data ?? [];
      return list.find((item) => item.id === appId) ?? null;
    }
    const list = appsQuery.data ?? [];
    return list[0] ?? null;
  }, [appId, appDetailQuery.data, appsQuery.data]);
  const isAppLoading = appId
    ? appDetailQuery.isLoading && !app
    : appsQuery.isLoading;
  const resolvedAppId = app?.id ?? "";

  const statsReviewsQuery = useReviewsQuery({
    appId: resolvedAppId,
    limit: 200,
    page: 1,
    sortBy: "newest",
  });

  const paginatedReviewsQuery = useReviewsQuery({
    appId: resolvedAppId,
    limit: REVIEWS_PER_PAGE,
    page: currentPage,
    sortBy,
  });

  const sampleReviews = useMemo(
    () => statsReviewsQuery.data ?? [],
    [statsReviewsQuery.data],
  );
  const pageReviews = paginatedReviewsQuery.data ?? [];

  const analytics = useMemo(() => {
    const total = sampleReviews.length;
    const posReviews = sampleReviews.filter(
      (r) => mapSentimentLabel(r.sentiment, r.labeled) === "Positif",
    );
    const negReviews = sampleReviews.filter(
      (r) => mapSentimentLabel(r.sentiment, r.labeled) === "Negatif",
    );
    const neuReviews = sampleReviews.filter(
      (r) => mapSentimentLabel(r.sentiment, r.labeled) === "Netral",
    );

    const avgRating =
      total > 0
        ? sampleReviews.reduce((sum, r) => sum + (r.score || 0), 0) / total
        : 0;
    const latestVersion =
      sampleReviews.find((r) => r.app_version)?.app_version ?? "-";

    return {
      total,
      avgRating,
      latestVersion,
      positive: computeMetric(posReviews, total),
      negative: computeMetric(negReviews, total),
      neutral: computeMetric(neuReviews, total),
      appreciationTopics: buildContextTopics(posReviews, "success"),
      complaintTopics: buildContextTopics(negReviews, "danger"),
      trends: buildTrends(sampleReviews),
    };
  }, [sampleReviews]);

  if (isAppLoading) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-8 md:px-8">
        <div className="h-24 animate-pulse rounded-[12px] border border-border bg-surface p-5" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-[12px] border border-border bg-surface p-5"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-5 py-16 text-center md:px-8">
        <h1 className="text-[22px] font-bold text-text-primary">
          Aplikasi tidak ditemukan
        </h1>
        <p className="text-[14px] text-text-secondary">
          Aplikasi dengan ID tersebut belum terdaftar atau telah dihapus.
        </p>
        <Link
          href="/apps"
          className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-[13px] font-medium text-white hover:bg-brand-hover"
        >
          ← Kembali ke Daftar Aplikasi
        </Link>
      </div>
    );
  }

  const hasNextPage = pageReviews.length === REVIEWS_PER_PAGE;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-8 md:px-8">
      <div className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <AppLogo slug={app.id} name={app.name} size="lg" />
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[24px] font-bold leading-tight text-text-primary md:text-[28px]">
                {app.name}
              </h1>
              {analytics.latestVersion !== "-" ? (
                <span className="rounded-lg border border-border bg-brand-soft px-2.5 py-0.5 text-[12px] font-semibold text-brand">
                  v{analytics.latestVersion}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 rounded-lg border border-border bg-warning-soft px-2.5 py-0.5 text-[12px] font-semibold text-warning">
                ★ {analytics.avgRating.toFixed(1)}
              </span>
            </div>
            <p className="text-[13px] text-text-secondary">
              {app.category || "Umum"} · {app.play_store_id} ·{" "}
              {analytics.total.toLocaleString("id-ID")} review terindeks
            </p>
          </div>
        </div>

        <Link
          href="/apps"
          className="inline-flex w-fit items-center rounded-lg border border-border bg-surface px-4 py-2 text-[13px] font-medium text-text-primary transition-colors hover:bg-canvas"
        >
          ← Semua aplikasi
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <SentimentBreakdownCard
          label="Positif"
          data={analytics.positive}
          tone="success"
        />
        <SentimentBreakdownCard
          label="Negatif"
          data={analytics.negative}
          tone="danger"
        />
        <SentimentBreakdownCard
          label="Netral"
          data={analytics.neutral}
          tone="neutral"
        />
      </section>

      {analytics.trends["1m"].length > 0 ? (
        <section>
          <SentimentTrendChart trends={analytics.trends} />
        </section>
      ) : null}

      {analytics.total > 0 ? (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <TopicProgressList
            title="Paling diapresiasi"
            subtitle="Distribusi konteks ulasan positif"
            items={analytics.appreciationTopics}
          />
          <TopicProgressList
            title="Keluhan utama"
            subtitle="Distribusi konteks ulasan negatif"
            items={analytics.complaintTopics}
          />
        </section>
      ) : null}

      <section className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
          <div>
            <h2 className="text-[18px] font-bold text-text-primary">
              Daftar Review {app.name}
            </h2>
            <p className="text-[12px] text-text-secondary">
              Halaman {currentPage} · Diurutkan dari{" "}
              {sortBy === "newest" ? "terbaru" : "terlama"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Urutkan review"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as ReviewsSortBy);
                setCurrentPage(1);
              }}
              className="rounded-lg border border-border bg-canvas px-3 py-1.5 text-[12px] font-medium text-text-primary focus:border-brand focus:outline-none"
            >
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
            </select>
          </div>
        </div>

        {paginatedReviewsQuery.isLoading ? (
          <div className="flex flex-col gap-3 py-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-lg bg-canvas"
              />
            ))}
          </div>
        ) : paginatedReviewsQuery.isError ? (
          <div className="rounded-lg border border-danger bg-danger-soft p-4 text-[13px] text-danger">
            Gagal memuat ulasan dari server.
          </div>
        ) : pageReviews.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-text-secondary">
            Belum ada ulasan yang diimpor untuk aplikasi ini.
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-border">
            {pageReviews.map((review) => {
              const sentimentLabel = mapSentimentLabel(
                review.sentiment,
                review.labeled,
              );
              const contextLabel = mapContextLabel(
                review.functional,
                review.organizational,
              );
              const sentimentBadgeClass =
                sentimentLabel === "Positif"
                  ? "bg-success-soft text-success"
                  : sentimentLabel === "Negatif"
                    ? "bg-danger-soft text-danger"
                    : "bg-canvas text-text-secondary";

              return (
                <article
                  key={review.review_id}
                  className="flex flex-col gap-2 py-4 first:pt-1 last:pb-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold text-text-primary">
                        {review.username || "Pengguna"}
                      </span>
                      <span className="text-[12px] text-text-secondary">
                        · {formatDate(review.timestamp)}
                        {review.app_version ? ` · v${review.app_version}` : ""}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-warning-soft px-2 py-0.5 text-[11px] font-semibold text-warning">
                        ★ {review.score}/5
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${sentimentBadgeClass}`}
                      >
                        {sentimentLabel}
                      </span>
                      <span className="rounded-md border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                        {contextLabel}
                      </span>
                    </div>
                  </div>

                  <p className="text-[14px] leading-[1.55] text-text-primary">
                    {review.content}
                  </p>
                </article>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <Button
            variant="outline"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </Button>
          <span className="text-[12px] font-medium text-text-secondary">
            Halaman {currentPage}
          </span>
          <Button
            variant="outline"
            disabled={!hasNextPage}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      </section>
    </div>
  );
}
