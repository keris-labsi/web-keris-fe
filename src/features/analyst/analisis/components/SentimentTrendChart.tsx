"use client";

import type {
  BackendSentimentDynamics,
  StatsRange,
} from "@/shared/api/apps/types";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { TIMEFRAME_OPTIONS } from "../constants";

type SentimentTrendChartProps = {
  dynamics: BackendSentimentDynamics;
  timeframe: StatsRange;
  onTimeframeChange: (timeframe: StatsRange) => void;
  isLoading?: boolean;
};

const CHART_LEFT = 46;
const CHART_RIGHT = 656;
const CHART_TOP = 26;
const CHART_BOTTOM = 170;
const SCORE_TICKS = [1, 0.5, 0, -0.5, -1] as const;

function toY(score: number): number {
  const clamped = Math.max(-1, Math.min(1, score));
  return CHART_TOP + ((1 - clamped) / 2) * (CHART_BOTTOM - CHART_TOP);
}

function toX(index: number, total: number): number {
  if (total <= 1) return CHART_LEFT;
  return CHART_LEFT + (index / (total - 1)) * (CHART_RIGHT - CHART_LEFT);
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const date = new Date(
    Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])),
  );
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}

function buildScoreSegments(
  points: BackendSentimentDynamics["points"],
): string[] {
  const segments: string[] = [];
  let current: string[] = [];

  points.forEach((point, index) => {
    if (point.score === null) {
      if (current.length > 0) {
        segments.push(current.join(" "));
        current = [];
      }
      return;
    }
    current.push(`${toX(index, points.length)},${toY(point.score)}`);
  });

  if (current.length > 0) {
    segments.push(current.join(" "));
  }

  return segments;
}

function pickLabelIndices(total: number): number[] {
  if (total <= 0) return [];
  if (total <= 6) return Array.from({ length: total }, (_, idx) => idx);
  const count = 6;
  const indices = new Set<number>();
  for (let i = 0; i < count; i += 1) {
    indices.add(Math.round((i * (total - 1)) / (count - 1)));
  }
  return Array.from(indices);
}

export function SentimentTrendChart({
  dynamics,
  timeframe,
  onTimeframeChange,
  isLoading = false,
}: SentimentTrendChartProps) {
  const { points, version_changes, overall_score, window_days } = dynamics;
  const dateIndexMap = new Map(points.map((p, idx) => [p.date, idx]));
  const scoreSegments = buildScoreSegments(points);
  const labelIndices = pickLabelIndices(points.length);

  return (
    <div className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[18px] font-medium leading-[1.45] text-text-primary">
            Dinamika sentimen
          </h3>
          <p className="text-[12px] font-normal text-text-secondary">
            Skor rolling window {window_days} hari (-1,0 s.d. 1,0) · Garis
            vertikal menandai perubahan versi aplikasi
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Pilih jangka waktu tren"
        >
          {TIMEFRAME_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.key}
              active={timeframe === opt.key}
              onClick={() => onTimeframeChange(opt.key)}
            >
              {opt.label}
            </FilterChip>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-[210px] w-full animate-pulse rounded-lg bg-canvas" />
      ) : points.length === 0 ? (
        <div className="flex h-[180px] items-center justify-center rounded-lg border border-dashed border-border bg-canvas text-[13px] text-text-secondary">
          Belum ada data dinamika sentimen untuk rentang waktu ini.
        </div>
      ) : (
        <div className="w-full overflow-x-auto">
          <svg
            viewBox="0 0 680 210"
            className="h-[210px] w-full min-w-[520px]"
            role="img"
            aria-label="Grafik dinamika skor sentimen rolling window dengan penanda perubahan versi"
          >
            {/* Horizontal grid lines */}
            {SCORE_TICKS.map((tick) => {
              const y = toY(tick);
              const isZero = tick === 0;
              return (
                <g key={tick}>
                  <line
                    x1={CHART_LEFT}
                    y1={y}
                    x2={CHART_RIGHT}
                    y2={y}
                    stroke={isZero ? "#CBD5E1" : "#E6E9ED"}
                    strokeWidth={isZero ? "1.2" : "1"}
                  />
                  <text x="2" y={y + 4} fill="#66717E" fontSize="10.5">
                    {tick > 0 ? `+${tick.toFixed(1)}` : tick.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* Overall all-time baseline */}
            {overall_score !== null ? (
              <line
                x1={CHART_LEFT}
                y1={toY(overall_score)}
                x2={CHART_RIGHT}
                y2={toY(overall_score)}
                stroke="#197352"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                strokeOpacity="0.65"
              />
            ) : null}

            {/* Version change vertical markers */}
            {version_changes.map((vc) => {
              const pointIdx = dateIndexMap.get(vc.date);
              if (pointIdx === undefined) return null;
              const x = toX(pointIdx, points.length);
              const boxWidth = Math.max(54, vc.version.length * 6.5 + 16);
              const boxX = Math.max(
                CHART_LEFT,
                Math.min(x - boxWidth / 2, CHART_RIGHT - boxWidth),
              );

              return (
                <g key={`${vc.date}-${vc.version}`}>
                  <line
                    x1={x}
                    y1={CHART_TOP - 6}
                    x2={x}
                    y2={CHART_BOTTOM}
                    stroke="#007AA8"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <rect
                    x={boxX}
                    y="2"
                    width={boxWidth}
                    height="16"
                    rx="4"
                    fill="#E9F5FA"
                    stroke="#007AA8"
                    strokeWidth="0.75"
                  />
                  <text
                    x={boxX + boxWidth / 2}
                    y="13"
                    textAnchor="middle"
                    fill="#007AA8"
                    fontSize="9.5"
                    fontWeight="600"
                  >
                    v{vc.version}
                  </text>
                </g>
              );
            })}

            {/* Rolling-window sentiment score segments */}
            {scoreSegments.map((segment, idx) => (
              <polyline
                key={idx}
                fill="none"
                stroke="#006F99"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={segment}
              />
            ))}

            {/* Data dots */}
            {points.map((point, index) => {
              if (point.score === null) return null;
              const x = toX(index, points.length);
              const y = toY(point.score);
              return (
                <circle
                  key={point.date}
                  cx={x}
                  cy={y}
                  r={points.length > 45 ? "2" : "3"}
                  fill={point.score >= 0 ? "#197352" : "#B93A43"}
                >
                  <title>
                    {`${point.date}: skor ${point.score.toFixed(2)} (${point.positive} positif, ${point.negative} negatif)`}
                  </title>
                </circle>
              );
            })}

            {/* X-axis date labels */}
            {labelIndices.map((idx) => {
              const point = points[idx];
              const x = toX(idx, points.length);
              return (
                <text
                  key={point.date}
                  x={x}
                  y="192"
                  textAnchor="middle"
                  fill="#66717E"
                  fontSize="10.5"
                >
                  {formatShortDate(point.date)}
                </text>
              );
            })}
          </svg>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-5 text-[13px] font-normal leading-[1.45]">
        <span className="inline-flex items-center gap-1.5 text-[#006F99]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#006F99]" />
          Skor sentimen ({window_days} hari)
        </span>
        {overall_score !== null ? (
          <span className="inline-flex items-center gap-1.5 text-success">
            <span className="inline-block w-3.5 border-t-2 border-dashed border-success" />
            Skor all-time ({overall_score.toFixed(2)})
          </span>
        ) : null}
        <span className="inline-flex items-center gap-1.5 text-brand">
          <span className="inline-block h-3.5 w-0 border-l-2 border-dashed border-brand" />
          Perubahan versi aplikasi
        </span>
      </div>
    </div>
  );
}
