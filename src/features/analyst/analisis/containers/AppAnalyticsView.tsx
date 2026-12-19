"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  useAppQuery,
  useAppStatsQuery,
  useAppsQuery,
} from "@/shared/api/apps/hooks";
import type {
  BackendAppStatsMetric,
  StatsRange,
} from "@/shared/api/apps/types";
import { mapContextLabel, mapSentimentLabel } from "@/shared/api/reviews/api";
import { useReviewsQuery } from "@/shared/api/reviews/hooks";
import type { ReviewsSortBy } from "@/shared/api/reviews/types";
import { AppLogo } from "@/shared/components/AppLogo";
import {
  TopicProgressList,
  type TopicItem,
} from "@/shared/components/TopicProgressList";
import { Button } from "@/shared/components/ui/Button";
import { SentimentTrendChart } from "../components/SentimentTrendChart";

type SentimentCardRow = {
  name: string;
  pct: number;
};

type SentimentCardData = {
  pct: string;
  count: string;
  rows: SentimentCardRow[];
};

type SentimentBreakdownCardProps = {
  label: string;
  data: SentimentCardData;
  tone: "success" | "danger" | "neutral";
  isLoading?: boolean;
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
  isLoading = false,
}: SentimentBreakdownCardProps) {
  const style = TONE_MAP[tone];

  return (
    <div
      className={`flex flex-col gap-4 rounded-[12px] border border-border p-5 shadow-[var(--shadow-card)] ${style.card}`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[14px] font-semibold text-text-primary">
          {label}
        </span>
        <span className="text-[12px] text-text-secondary">
          {isLoading ? "..." : data.count}
        </span>
      </div>

      <span className={`text-[34px] font-bold leading-none ${style.value}`}>
        {isLoading ? "..." : data.pct}
      </span>

      <div className="flex flex-col gap-2.5 border-t border-border pt-3">
        {data.rows.length > 0 ? (
          <>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
              Komposisi Aspek (100% {label})
            </span>
            {data.rows.map((row) => (
              <div key={row.name} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-text-secondary">{row.name}</span>
                  <span className="font-semibold text-text-primary">
                    {row.pct.toFixed(1)}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                  <div
                    className={`h-full rounded-full ${style.bar}`}
                    style={{ width: `${Math.min(100, Math.max(0, row.pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </>
        ) : (
          <span className="text-[12px] text-text-secondary">
            Ulasan netral tidak memiliki klasifikasi aspek.
          </span>
        )}
      </div>
    </div>
  );
}

const REVIEWS_PER_PAGE = 10;
const WINDOW_DEBOUNCE_MS = 1500;
const MIN_WINDOW_DAYS = 1;
const MAX_WINDOW_DAYS = 90;

function getDefaultWindowForRange(range: StatsRange): number {
  return range === "6m" || range === "1y" ? 30 : 7;
}

function toSentimentCardData(
  metric: BackendAppStatsMetric | undefined,
  totalReviews: number,
): SentimentCardData {
  const count = metric?.count ?? 0;
  const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;

  return {
    pct: `${pct}%`,
    count: `${count.toLocaleString("id-ID")} review`,
    rows: [
      {
        name: "Konteks Fungsional",
        pct: metric?.functional_percentage ?? 0,
      },
      {
        name: "Konteks Organisasional",
        pct: metric?.organizational_percentage ?? 0,
      },
      {
        name: "Campuran (Fungsional & Organisasional)",
        pct: metric?.mixed_percentage ?? 0,
      },
      {
        name: "Umum (Non-Aspek)",
        pct: metric?.none_percentage ?? 0,
      },
    ],
  };
}

function toNeutralCardData(
  neutralCount: number,
  totalReviews: number,
): SentimentCardData {
  const pct =
    totalReviews > 0 ? Math.round((neutralCount / totalReviews) * 100) : 0;

  return {
    pct: `${pct}%`,
    count: `${neutralCount.toLocaleString("id-ID")} review`,
    rows: [],
  };
}

function buildAspectTopics(
  metric: BackendAppStatsMetric | undefined,
  tone: "success" | "danger",
): TopicItem[] {
  if (!metric || metric.count === 0) return [];

  const toCount = (pct: number) =>
    Math.round((pct / 100) * metric.count).toLocaleString("id-ID");

  return [
    {
      label: "Aspek Fungsional",
      count: `${toCount(metric.functional_percentage)} review`,
      percent: Math.round(metric.functional_percentage),
      tone,
    },
    {
      label: "Layanan Organisasional",
      count: `${toCount(metric.organizational_percentage)} review`,
      percent: Math.round(metric.organizational_percentage),
      tone,
    },
    {
      label: "Campuran (Fungsional & Organisasional)",
      count: `${toCount(metric.mixed_percentage)} review`,
      percent: Math.round(metric.mixed_percentage),
      tone,
    },
    {
      label: "Ulasan Umum",
      count: `${toCount(metric.none_percentage)} review`,
      percent: Math.round(metric.none_percentage),
      tone,
    },
  ];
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
  const [timeframe, setTimeframe] = useState<StatsRange>("1m");
  const [windowInput, setWindowInput] = useState<number>(() =>
    getDefaultWindowForRange("1m"),
  );
  const [debouncedWindow, setDebouncedWindow] = useState<number>(() =>
    getDefaultWindowForRange("1m"),
  );
  const [hasCustomWindow, setHasCustomWindow] = useState(false);

  useEffect(() => {
    if (windowInput === debouncedWindow) return;
    const timer = window.setTimeout(() => {
      setDebouncedWindow(windowInput);
    }, WINDOW_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [windowInput, debouncedWindow]);

  const handleTimeframeChange = (nextTimeframe: StatsRange) => {
    setTimeframe(nextTimeframe);
    if (!hasCustomWindow) {
      const defaultWindow = getDefaultWindowForRange(nextTimeframe);
      setWindowInput(defaultWindow);
      setDebouncedWindow(defaultWindow);
    }
  };

  const handleWindowDaysChange = (nextWindow: number) => {
    const clamped = Math.max(
      MIN_WINDOW_DAYS,
      Math.min(MAX_WINDOW_DAYS, Math.round(nextWindow)),
    );
    setHasCustomWindow(true);
    setWindowInput(clamped);
  };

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

  const statsQuery = useAppStatsQuery(resolvedAppId, {
    range: timeframe,
    window: debouncedWindow,
  });

  const paginatedReviewsQuery = useReviewsQuery({
    appId: resolvedAppId,
    limit: REVIEWS_PER_PAGE,
    page: currentPage,
    sortBy,
  });

  const pageReviews = useMemo(
    () => paginatedReviewsQuery.data ?? [],
    [paginatedReviewsQuery.data],
  );
  const stats = statsQuery.data;

  const analytics = useMemo(() => {
    const total = stats?.reviews ?? 0;
    const versionChanges = stats?.sentiment_dynamics.version_changes ?? [];
    const latestVersion =
      versionChanges.length > 0
        ? versionChanges[versionChanges.length - 1].version
        : (pageReviews.find((r) => r.app_version)?.app_version ?? "-");

    return {
      total,
      latestVersion,
      overallScore: stats?.sentiment_dynamics.overall_score ?? null,
      positive: toSentimentCardData(stats?.positive, total),
      negative: toSentimentCardData(stats?.negative, total),
      neutral: toNeutralCardData(stats?.neutral ?? 0, total),
      appreciationTopics: buildAspectTopics(stats?.positive, "success"),
      complaintTopics: buildAspectTopics(stats?.negative, "danger"),
      dynamics: stats?.sentiment_dynamics ?? null,
    };
  }, [pageReviews, stats]);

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
          <AppLogo
            slug={app.id}
            name={app.name}
            playStoreId={app.play_store_id}
            size="lg"
          />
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
              {analytics.overallScore !== null ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-0.5 text-[12px] font-semibold ${
                    analytics.overallScore >= 0
                      ? "bg-success-soft text-success"
                      : "bg-danger-soft text-danger"
                  }`}
                >
                  Skor {analytics.overallScore.toFixed(2)}
                </span>
              ) : null}
            </div>
            <p className="text-[13px] text-text-secondary">
              {app.category || "Umum"} · {app.play_store_id} ·{" "}
              {statsQuery.isLoading
                ? "Memuat statistik..."
                : `${analytics.total.toLocaleString("id-ID")} review berlabel`}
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

      {statsQuery.isError ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-danger/30 bg-danger-soft px-4 py-3 text-[13px] text-danger">
          <span>
            {statsQuery.error instanceof Error
              ? statsQuery.error.message
              : "Gagal memuat statistik aplikasi."}
          </span>
          <Button variant="outline" onClick={() => void statsQuery.refetch()}>
            Coba lagi
          </Button>
        </section>
      ) : null}

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <SentimentBreakdownCard
          label="Positif"
          data={analytics.positive}
          tone="success"
          isLoading={statsQuery.isLoading}
        />
        <SentimentBreakdownCard
          label="Negatif"
          data={analytics.negative}
          tone="danger"
          isLoading={statsQuery.isLoading}
        />
        <SentimentBreakdownCard
          label="Netral"
          data={analytics.neutral}
          tone="neutral"
          isLoading={statsQuery.isLoading}
        />
      </section>

      {analytics.dynamics ? (
        <section>
          <SentimentTrendChart
            dynamics={analytics.dynamics}
            timeframe={timeframe}
            onTimeframeChange={handleTimeframeChange}
            windowDays={windowInput}
            onWindowDaysChange={handleWindowDaysChange}
            isWindowPending={windowInput !== debouncedWindow}
            isLoading={statsQuery.isFetching}
          />
        </section>
      ) : null}

      {analytics.total > 0 ? (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <TopicProgressList
            title="Paling diapresiasi"
            subtitle="Distribusi aspek pada ulasan positif"
            items={analytics.appreciationTopics}
          />
          <TopicProgressList
            title="Keluhan utama"
            subtitle="Distribusi aspek pada ulasan negatif"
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
