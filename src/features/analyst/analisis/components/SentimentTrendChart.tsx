"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type {
  BackendSentimentDynamics,
  BackendSentimentPoint,
  StatsRange,
} from "@/shared/api/apps/types";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import { TIMEFRAME_OPTIONS } from "../constants";

type SentimentTrendChartProps = {
  dynamics: BackendSentimentDynamics;
  timeframe: StatsRange;
  onTimeframeChange: (timeframe: StatsRange) => void;
  windowDays: number;
  onWindowDaysChange: (windowDays: number) => void;
  isWindowPending?: boolean;
  isLoading?: boolean;
};

type Viewport = {
  start: number;
  end: number;
};

type GroupedVersionMarker = {
  key: string;
  date: string;
  index: number;
  versions: string[];
};

type DragState = {
  pointerId: number;
  startX: number;
  startViewport: Viewport;
  moved: boolean;
};

type PinchState = {
  initialDistance: number;
  initialMidX: number;
  initialViewport: Viewport;
};

type TimelineDragMode = "move" | "left" | "right";

type TimelineDragState = {
  mode: TimelineDragMode;
  pointerId: number;
  startX: number;
  initialViewport: Viewport;
  initialVisualWidthPct: number;
};

const SVG_HEIGHT = 250;
const CHART_LEFT = 46;
const CHART_RIGHT_PADDING = 18;
const CHART_TOP = 32;
const CHART_BOTTOM = 204;
const DEFAULT_CONTAINER_WIDTH = 760;
const SCORE_TICKS = [1, 0.5, 0, -0.5, -1] as const;
const VERSION_HIT_HALF_WIDTH = 9;
const TIMELINE_MIN_BAR_PX = 48;

function toY(score: number): number {
  const clamped = Math.max(-1, Math.min(1, score));
  return CHART_TOP + ((1 - clamped) / 2) * (CHART_BOTTOM - CHART_TOP);
}

function parseIsoUtcDate(isoDate: string): Date | null {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return null;
  const date = new Date(
    Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])),
  );
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatShortDate(isoDate: string, includeYear: boolean): string {
  const date = parseIsoUtcDate(isoDate);
  if (!date) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    ...(includeYear ? { year: "2-digit" } : {}),
    timeZone: "UTC",
  }).format(date);
}

function formatFullDate(isoDate: string): string {
  const date = parseIsoUtcDate(isoDate);
  if (!date) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatVersionLabel(version: string): string {
  const trimmed = version.trim();
  if (!trimmed) return "";
  return /^v/i.test(trimmed) ? trimmed : `v${trimmed}`;
}

function formatSignedScore(score: number): string {
  return score > 0 ? `+${score.toFixed(2)}` : score.toFixed(2);
}

function clampViewport(
  start: number,
  end: number,
  fullSpan: number,
  minSpan: number,
): Viewport {
  if (fullSpan <= 0) return { start: 0, end: 0 };
  const targetSpan = Math.max(minSpan, Math.min(fullSpan, end - start));
  let nextStart = start;
  let nextEnd = nextStart + targetSpan;

  if (nextStart < 0) {
    nextStart = 0;
    nextEnd = targetSpan;
  }
  if (nextEnd > fullSpan) {
    nextEnd = fullSpan;
    nextStart = fullSpan - targetSpan;
  }

  return { start: nextStart, end: nextEnd };
}

function pickVisibleLabelIndices(
  total: number,
  viewStart: number,
  viewEnd: number,
  maxLabels: number,
): number[] {
  if (total <= 0) return [];
  if (total === 1) return [0];

  const first = Math.max(0, Math.ceil(viewStart));
  const last = Math.min(total - 1, Math.floor(viewEnd));
  if (first > last) return [];

  const visibleCount = last - first + 1;
  if (visibleCount <= maxLabels) {
    return Array.from({ length: visibleCount }, (_, idx) => first + idx);
  }

  const indices = new Set<number>();
  for (let i = 0; i < maxLabels; i += 1) {
    indices.add(Math.round(first + (i * (last - first)) / (maxLabels - 1)));
  }
  return Array.from(indices);
}

type SentimentTrendCanvasProps = {
  dynamics: BackendSentimentDynamics;
};

function SentimentTrendCanvas({ dynamics }: SentimentTrendCanvasProps) {
  const { points, version_changes, overall_score, window_days } = dynamics;
  const clipId = useId();
  const plotClipId = `sentiment-plot-clip-${clipId.replace(/:/g, "")}`;

  const fullSpan = Math.max(0, points.length - 1);
  const minSpan = fullSpan >= 2 ? Math.min(fullSpan, 2) : fullSpan;
  const canZoom = fullSpan > minSpan;

  const plotContainerRef = useRef<HTMLDivElement | null>(null);
  const timelineTrackRef = useRef<HTMLDivElement | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(
    new Map(),
  );
  const dragRef = useRef<DragState | null>(null);
  const pinchRef = useRef<PinchState | null>(null);
  const timelineDragRef = useRef<TimelineDragState | null>(null);

  const [containerWidth, setContainerWidth] = useState(DEFAULT_CONTAINER_WIDTH);
  const [viewport, setViewport] = useState<Viewport>({
    start: 0,
    end: fullSpan,
  });
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(
    null,
  );
  const [hoveredVersionKey, setHoveredVersionKey] = useState<string | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [activeTimelineMode, setActiveTimelineMode] =
    useState<TimelineDragMode | null>(null);

  const chartRight = Math.max(
    CHART_LEFT + 120,
    containerWidth - CHART_RIGHT_PADDING,
  );
  const plotWidth = chartRight - CHART_LEFT;
  const currentSpan = Math.max(0, viewport.end - viewport.start);
  const isZoomed = canZoom && currentSpan < fullSpan - 0.001;
  const zoomRatio = canZoom && currentSpan > 0 ? fullSpan / currentSpan : 1;

  useEffect(() => {
    const el = plotContainerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const nextWidth = Math.round(entries[0]?.contentRect.width ?? 0);
      if (nextWidth > 0) {
        setContainerWidth(nextWidth);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Non-passive wheel listener so wheel-to-zoom prevents page scroll while active.
  useEffect(() => {
    const el = plotContainerRef.current;
    if (!el || !canZoom) return;

    const handleWheel = (event: WheelEvent) => {
      const rect = el.getBoundingClientRect();
      const mouseX = event.clientX - rect.left;
      const mouseY = event.clientY - rect.top;

      if (
        mouseX < CHART_LEFT - 12 ||
        mouseX > CHART_LEFT + plotWidth + 12 ||
        mouseY < 0 ||
        mouseY > SVG_HEIGHT
      ) {
        return;
      }

      const isHorizontalPan =
        !event.ctrlKey && Math.abs(event.deltaX) > Math.abs(event.deltaY);

      if (isHorizontalPan) {
        if (!isZoomed) return;
        event.preventDefault();
        setHoveredPointIndex(null);
        setHoveredVersionKey(null);
        setViewport((prev) => {
          const span = prev.end - prev.start;
          const deltaIndex = (event.deltaX / plotWidth) * span;
          return clampViewport(
            prev.start + deltaIndex,
            prev.end + deltaIndex,
            fullSpan,
            minSpan,
          );
        });
        return;
      }

      if (event.deltaY === 0) return;
      if (!isZoomed && event.deltaY > 0 && !event.ctrlKey) return;

      event.preventDefault();
      setHoveredPointIndex(null);
      setHoveredVersionKey(null);

      const anchorRatio = Math.max(
        0,
        Math.min(1, (mouseX - CHART_LEFT) / plotWidth),
      );
      const clampedDelta = Math.max(-120, Math.min(120, event.deltaY));
      const zoomFactor = Math.exp(clampedDelta * 0.0025);

      setViewport((prev) => {
        const span = prev.end - prev.start;
        const nextSpan = Math.max(
          minSpan,
          Math.min(fullSpan, span * zoomFactor),
        );
        if (Math.abs(nextSpan - span) < 0.0001) return prev;
        const anchorIndex = prev.start + anchorRatio * span;
        const nextStart = anchorIndex - anchorRatio * nextSpan;
        return clampViewport(
          nextStart,
          nextStart + nextSpan,
          fullSpan,
          minSpan,
        );
      });
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [canZoom, fullSpan, isZoomed, minSpan, plotWidth]);

  const indexToX = (index: number): number => {
    if (points.length <= 1 || currentSpan <= 0) {
      return CHART_LEFT + plotWidth / 2;
    }
    return CHART_LEFT + ((index - viewport.start) / currentSpan) * plotWidth;
  };

  const versionMarkers = useMemo<GroupedVersionMarker[]>(() => {
    const dateIndexMap = new Map(points.map((p, idx) => [p.date, idx]));
    const grouped = new Map<number, GroupedVersionMarker>();

    for (const vc of version_changes) {
      const pointIdx = dateIndexMap.get(vc.date);
      if (pointIdx === undefined) continue;
      const existing = grouped.get(pointIdx);
      if (existing) {
        if (!existing.versions.includes(vc.version)) {
          existing.versions.push(vc.version);
        }
      } else {
        grouped.set(pointIdx, {
          key: `${vc.date}-${pointIdx}`,
          date: vc.date,
          index: pointIdx,
          versions: [vc.version],
        });
      }
    }

    return Array.from(grouped.values()).sort((a, b) => a.index - b.index);
  }, [points, version_changes]);

  const spansMultipleYears = useMemo(() => {
    if (points.length < 2) return false;
    return (
      points[0].date.slice(0, 4) !== points[points.length - 1].date.slice(0, 4)
    );
  }, [points]);

  const scoreSegments = useMemo(() => {
    const startIdx = Math.max(0, Math.floor(viewport.start) - 1);
    const endIdx = Math.min(points.length - 1, Math.ceil(viewport.end) + 1);
    const segments: string[] = [];
    let current: string[] = [];

    for (let index = startIdx; index <= endIdx; index += 1) {
      const point = points[index];
      if (!point || point.score === null) {
        if (current.length > 0) {
          segments.push(current.join(" "));
          current = [];
        }
        continue;
      }
      const x =
        points.length <= 1 || currentSpan <= 0
          ? CHART_LEFT + plotWidth / 2
          : CHART_LEFT + ((index - viewport.start) / currentSpan) * plotWidth;
      current.push(`${x.toFixed(2)},${toY(point.score).toFixed(2)}`);
    }

    if (current.length > 0) {
      segments.push(current.join(" "));
    }

    return segments;
  }, [currentSpan, plotWidth, points, viewport.end, viewport.start]);

  const visiblePoints = useMemo(() => {
    const startIdx = Math.max(0, Math.floor(viewport.start));
    const endIdx = Math.min(points.length - 1, Math.ceil(viewport.end));
    const list: Array<{
      index: number;
      point: BackendSentimentPoint;
      x: number;
      y: number;
    }> = [];

    for (let index = startIdx; index <= endIdx; index += 1) {
      const point = points[index];
      if (!point || point.score === null) continue;
      const x =
        points.length <= 1 || currentSpan <= 0
          ? CHART_LEFT + plotWidth / 2
          : CHART_LEFT + ((index - viewport.start) / currentSpan) * plotWidth;
      if (x < CHART_LEFT - 1 || x > chartRight + 1) continue;
      list.push({ index, point, x, y: toY(point.score) });
    }

    return list;
  }, [
    chartRight,
    currentSpan,
    plotWidth,
    points,
    viewport.end,
    viewport.start,
  ]);

  const visibleVersionMarkers = useMemo(() => {
    return versionMarkers
      .map((marker) => ({
        ...marker,
        x:
          points.length <= 1 || currentSpan <= 0
            ? CHART_LEFT + plotWidth / 2
            : CHART_LEFT +
              ((marker.index - viewport.start) / currentSpan) * plotWidth,
      }))
      .filter(
        (marker) => marker.x >= CHART_LEFT - 1 && marker.x <= chartRight + 1,
      );
  }, [
    chartRight,
    currentSpan,
    plotWidth,
    points.length,
    versionMarkers,
    viewport.start,
  ]);

  const maxLabels = Math.max(2, Math.min(8, Math.floor(plotWidth / 95)));
  const labelIndices = pickVisibleLabelIndices(
    points.length,
    viewport.start,
    viewport.end,
    maxLabels,
  );

  const visiblePointCount = Math.max(1, currentSpan + 1);
  const pointSpacing = plotWidth / visiblePointCount;
  const dotRadius = pointSpacing < 9 ? 2.2 : pointSpacing < 20 ? 3 : 3.5;

  const resetZoom = () => {
    setHoveredPointIndex(null);
    setHoveredVersionKey(null);
    setViewport({ start: 0, end: fullSpan });
  };

  const updateHoverAtClientPoint = (clientX: number, clientY: number) => {
    const el = plotContainerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mouseX = clientX - rect.left;
    const mouseY = clientY - rect.top;

    if (
      mouseX < CHART_LEFT - 12 ||
      mouseX > chartRight + 12 ||
      mouseY < CHART_TOP - 16 ||
      mouseY > CHART_BOTTOM + 12
    ) {
      setHoveredPointIndex(null);
      setHoveredVersionKey(null);
      return;
    }

    let nearestVersionKey: string | null = null;
    let nearestVersionDist = Infinity;
    if (mouseY >= CHART_TOP - 14 && mouseY <= CHART_BOTTOM + 4) {
      for (const marker of visibleVersionMarkers) {
        const dist = Math.abs(mouseX - marker.x);
        if (dist <= VERSION_HIT_HALF_WIDTH && dist < nearestVersionDist) {
          nearestVersionDist = dist;
          nearestVersionKey = marker.key;
        }
      }
    }

    // Tighten dot radius when hovering along a version line so vertical segments stay easy to target.
    const dotHitRadius = nearestVersionKey ? 7 : 12;
    let nearestPointIndex: number | null = null;
    let nearestPointDist = Infinity;

    for (const item of visiblePoints) {
      const dist = Math.hypot(mouseX - item.x, mouseY - item.y);
      if (dist <= dotHitRadius && dist < nearestPointDist) {
        nearestPointDist = dist;
        nearestPointIndex = item.index;
      }
    }

    if (nearestPointIndex !== null) {
      setHoveredPointIndex(nearestPointIndex);
      setHoveredVersionKey(null);
    } else if (nearestVersionKey !== null) {
      setHoveredVersionKey(nearestVersionKey);
      setHoveredPointIndex(null);
    } else {
      setHoveredPointIndex(null);
      setHoveredVersionKey(null);
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    activePointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });

    if (activePointersRef.current.size === 2 && canZoom) {
      const [p1, p2] = Array.from(activePointersRef.current.values());
      const rect = event.currentTarget.getBoundingClientRect();
      pinchRef.current = {
        initialDistance: Math.max(10, Math.hypot(p2.x - p1.x, p2.y - p1.y)),
        initialMidX: (p1.x + p2.x) / 2 - rect.left,
        initialViewport: viewport,
      };
      dragRef.current = null;
      setIsDragging(false);
      setHoveredPointIndex(null);
      setHoveredVersionKey(null);
      return;
    }

    if (activePointersRef.current.size === 1 && isZoomed) {
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startViewport: viewport,
        moved: false,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(event.pointerId)) {
      activePointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
    }

    if (pinchRef.current && activePointersRef.current.size === 2) {
      const [p1, p2] = Array.from(activePointersRef.current.values());
      const rect = event.currentTarget.getBoundingClientRect();
      const currentDistance = Math.max(
        10,
        Math.hypot(p2.x - p1.x, p2.y - p1.y),
      );
      const currentMidX = (p1.x + p2.x) / 2 - rect.left;
      const { initialDistance, initialMidX, initialViewport } =
        pinchRef.current;

      const initialSpan = initialViewport.end - initialViewport.start;
      const nextSpan = Math.max(
        minSpan,
        Math.min(fullSpan, initialSpan * (initialDistance / currentDistance)),
      );
      const initialAnchorRatio = Math.max(
        0,
        Math.min(1, (initialMidX - CHART_LEFT) / plotWidth),
      );
      const currentAnchorRatio = Math.max(
        0,
        Math.min(1, (currentMidX - CHART_LEFT) / plotWidth),
      );
      const anchorIndex =
        initialViewport.start + initialAnchorRatio * initialSpan;
      const nextStart = anchorIndex - currentAnchorRatio * nextSpan;

      setViewport(
        clampViewport(nextStart, nextStart + nextSpan, fullSpan, minSpan),
      );
      return;
    }

    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      const deltaPx = event.clientX - drag.startX;
      if (!drag.moved && Math.abs(deltaPx) > 3) {
        drag.moved = true;
        setIsDragging(true);
        setHoveredPointIndex(null);
        setHoveredVersionKey(null);
      }
      if (drag.moved) {
        const startSpan = drag.startViewport.end - drag.startViewport.start;
        const deltaIndex = -(deltaPx / plotWidth) * startSpan;
        setViewport(
          clampViewport(
            drag.startViewport.start + deltaIndex,
            drag.startViewport.end + deltaIndex,
            fullSpan,
            minSpan,
          ),
        );
      }
      return;
    }

    updateHoverAtClientPoint(event.clientX, event.clientY);
  };

  const handlePointerUpOrCancel = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    activePointersRef.current.delete(event.pointerId);

    if (pinchRef.current && activePointersRef.current.size < 2) {
      pinchRef.current = null;
    }

    if (dragRef.current && dragRef.current.pointerId === event.pointerId) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      dragRef.current = null;
      setIsDragging(false);
    }
  };

  const handlePointerLeave = () => {
    if (!dragRef.current) {
      setHoveredPointIndex(null);
      setHoveredVersionKey(null);
    }
  };

  const handleDoubleClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!canZoom) return;
    if (isZoomed) {
      resetZoom();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const anchorRatio = Math.max(
      0,
      Math.min(1, (mouseX - CHART_LEFT) / plotWidth),
    );
    const nextSpan = Math.max(minSpan, fullSpan * 0.5);
    const anchorIndex = anchorRatio * fullSpan;
    const nextStart = anchorIndex - anchorRatio * nextSpan;
    setHoveredPointIndex(null);
    setHoveredVersionKey(null);
    setViewport(
      clampViewport(nextStart, nextStart + nextSpan, fullSpan, minSpan),
    );
  };

  const minVisualBarPct =
    plotWidth > 0 ? Math.min(40, (TIMELINE_MIN_BAR_PX / plotWidth) * 100) : 10;
  const rawBarWidthPct = fullSpan > 0 ? (currentSpan / fullSpan) * 100 : 100;
  const timelineBarWidthPct = Math.max(
    minVisualBarPct,
    Math.min(100, rawBarWidthPct),
  );
  const timelinePanProgress =
    fullSpan > currentSpan ? viewport.start / (fullSpan - currentSpan) : 0;
  const timelineBarLeftPct = timelinePanProgress * (100 - timelineBarWidthPct);
  const timelineBarWidthPx = (timelineBarWidthPct / 100) * plotWidth;

  const startTimelineDrag = (
    event: ReactPointerEvent<HTMLElement>,
    mode: TimelineDragMode,
    overrideViewport?: Viewport,
  ) => {
    const track = timelineTrackRef.current;
    if (!track) return;

    const initialViewport = overrideViewport ?? viewport;
    const span = initialViewport.end - initialViewport.start;
    const widthPct = Math.max(
      minVisualBarPct,
      Math.min(100, fullSpan > 0 ? (span / fullSpan) * 100 : 100),
    );

    setHoveredPointIndex(null);
    setHoveredVersionKey(null);
    setActiveTimelineMode(mode);

    timelineDragRef.current = {
      mode,
      pointerId: event.pointerId,
      startX: event.clientX,
      initialViewport,
      initialVisualWidthPct: widthPct,
    };
    track.setPointerCapture(event.pointerId);
  };

  const handleTimelineTrackPointerDown = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    if (!isZoomed || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    const track = timelineTrackRef.current;
    if (!track) return;

    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;

    const clickRatio = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width),
    );
    const centeredStart = clickRatio * fullSpan - currentSpan / 2;
    const nextViewport = clampViewport(
      centeredStart,
      centeredStart + currentSpan,
      fullSpan,
      minSpan,
    );
    setViewport(nextViewport);
    startTimelineDrag(event, "move", nextViewport);
  };

  const handleTimelineHandlePointerDown = (
    event: ReactPointerEvent<HTMLElement>,
    mode: TimelineDragMode,
  ) => {
    if (!canZoom || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    event.stopPropagation();
    if (mode === "move" && !isZoomed) return;
    startTimelineDrag(event, mode);
  };

  const handleTimelinePointerMove = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const drag = timelineDragRef.current;
    const track = timelineTrackRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !track) return;

    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;

    const deltaPx = event.clientX - drag.startX;

    if (drag.mode === "move") {
      const span = drag.initialViewport.end - drag.initialViewport.start;
      const movableTrackPx =
        rect.width * (1 - drag.initialVisualWidthPct / 100);
      if (movableTrackPx <= 0 || fullSpan <= span) return;
      const deltaIndex = (deltaPx / movableTrackPx) * (fullSpan - span);
      const nextStart = drag.initialViewport.start + deltaIndex;
      setViewport(
        clampViewport(nextStart, nextStart + span, fullSpan, minSpan),
      );
      return;
    }

    const deltaIndex = (deltaPx / rect.width) * fullSpan;
    if (drag.mode === "left") {
      const nextStart = Math.max(
        0,
        Math.min(
          drag.initialViewport.end - minSpan,
          drag.initialViewport.start + deltaIndex,
        ),
      );
      setViewport({ start: nextStart, end: drag.initialViewport.end });
      return;
    }

    const nextEnd = Math.max(
      drag.initialViewport.start + minSpan,
      Math.min(fullSpan, drag.initialViewport.end + deltaIndex),
    );
    setViewport({ start: drag.initialViewport.start, end: nextEnd });
  };

  const handleTimelinePointerUp = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const drag = timelineDragRef.current;
    const track = timelineTrackRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (track?.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
    timelineDragRef.current = null;
    setActiveTimelineMode(null);
  };

  const handleTimelineKeyDown = (
    event: ReactKeyboardEvent<HTMLElement>,
    mode: TimelineDragMode,
  ) => {
    if (!canZoom) return;
    const step = Math.max(1, currentSpan * 0.12);

    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const direction = event.key === "ArrowLeft" ? -1 : 1;

    if (mode === "move") {
      if (!isZoomed) return;
      event.preventDefault();
      setViewport((prev) =>
        clampViewport(
          prev.start + direction * step,
          prev.end + direction * step,
          fullSpan,
          minSpan,
        ),
      );
      return;
    }

    event.preventDefault();
    if (mode === "left") {
      setViewport((prev) => ({
        start: Math.max(
          0,
          Math.min(prev.end - minSpan, prev.start + direction * step),
        ),
        end: prev.end,
      }));
      return;
    }

    setViewport((prev) => ({
      start: prev.start,
      end: Math.max(
        prev.start + minSpan,
        Math.min(fullSpan, prev.end + direction * step),
      ),
    }));
  };

  const hoveredPoint =
    hoveredPointIndex !== null
      ? (visiblePoints.find((item) => item.index === hoveredPointIndex) ?? null)
      : null;

  const hoveredVersion =
    hoveredVersionKey !== null
      ? (visibleVersionMarkers.find((item) => item.key === hoveredVersionKey) ??
        null)
      : null;

  const visibleStartPoint =
    points[
      Math.max(0, Math.min(points.length - 1, Math.round(viewport.start)))
    ];
  const visibleEndPoint =
    points[Math.max(0, Math.min(points.length - 1, Math.round(viewport.end)))];

  const cursorClass = isDragging
    ? "cursor-grabbing"
    : hoveredPoint || hoveredVersion
      ? "cursor-pointer"
      : isZoomed
        ? "cursor-grab"
        : "cursor-default";

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-text-secondary">
        <span>
          {isZoomed && visibleStartPoint && visibleEndPoint
            ? `Rentang tampil: ${formatShortDate(visibleStartPoint.date, true)} – ${formatShortDate(visibleEndPoint.date, true)}`
            : "Tarik titik ujung kiri/kanan pada timeline di bawah untuk zoom · Geser bar untuk pindah rentang"}
        </span>

        {canZoom ? (
          <div className="inline-flex items-center gap-2">
            <span className="text-[11px] font-semibold tabular-nums text-text-secondary">
              {zoomRatio.toFixed(zoomRatio >= 10 ? 0 : 1)}x
            </span>
            <button
              type="button"
              onClick={resetZoom}
              disabled={!isZoomed}
              className="inline-flex h-7 items-center rounded-md border border-border bg-surface px-2.5 text-[11px] font-semibold text-text-primary transition-colors hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              Reset
            </button>
          </div>
        ) : null}
      </div>

      <div
        ref={plotContainerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onPointerLeave={handlePointerLeave}
        onDoubleClick={handleDoubleClick}
        className={`relative w-full select-none ${
          isZoomed ? "touch-none" : "touch-pan-y"
        } ${cursorClass}`}
      >
        <svg
          width={containerWidth}
          height={SVG_HEIGHT}
          viewBox={`0 0 ${containerWidth} ${SVG_HEIGHT}`}
          className="block h-[250px] w-full overflow-visible"
          role="img"
          aria-label="Grafik dinamika skor sentimen rolling window dengan penanda perubahan versi"
        >
          <defs>
            <clipPath id={plotClipId}>
              <rect
                x={CHART_LEFT}
                y={CHART_TOP - 8}
                width={plotWidth}
                height={CHART_BOTTOM - CHART_TOP + 16}
              />
            </clipPath>
          </defs>

          {SCORE_TICKS.map((tick) => {
            const y = toY(tick);
            const isZero = tick === 0;
            return (
              <g key={tick}>
                <line
                  x1={CHART_LEFT}
                  y1={y}
                  x2={chartRight}
                  y2={y}
                  stroke={isZero ? "#CBD5E1" : "#E6E9ED"}
                  strokeWidth={isZero ? "1.2" : "1"}
                />
                <text x="2" y={y + 4} fill="#66717E" fontSize="11">
                  {tick > 0 ? `+${tick.toFixed(1)}` : tick.toFixed(1)}
                </text>
              </g>
            );
          })}

          {overall_score !== null ? (
            <line
              x1={CHART_LEFT}
              y1={toY(overall_score)}
              x2={chartRight}
              y2={toY(overall_score)}
              stroke="#197352"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              strokeOpacity="0.65"
            />
          ) : null}

          {visibleVersionMarkers.map((marker) => {
            const isHovered = hoveredVersion?.key === marker.key;
            return (
              <g key={marker.key}>
                <line
                  x1={marker.x}
                  y1={CHART_TOP - 6}
                  x2={marker.x}
                  y2={CHART_BOTTOM}
                  stroke="#007AA8"
                  strokeWidth={isHovered ? "2.25" : "1.5"}
                  strokeDasharray="4 4"
                  strokeOpacity={isHovered ? "1" : "0.75"}
                />
                {isHovered ? (
                  <circle
                    cx={marker.x}
                    cy={CHART_TOP - 6}
                    r="3.5"
                    fill="#007AA8"
                  />
                ) : null}
              </g>
            );
          })}

          {hoveredPoint ? (
            <line
              x1={hoveredPoint.x}
              y1={CHART_TOP}
              x2={hoveredPoint.x}
              y2={CHART_BOTTOM}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="2 3"
              pointerEvents="none"
            />
          ) : null}

          <g clipPath={`url(#${plotClipId})`} pointerEvents="none">
            {scoreSegments.map((segment, idx) => (
              <polyline
                key={idx}
                fill="none"
                stroke="#006F99"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={segment}
              />
            ))}
          </g>

          {visiblePoints.map((item) => {
            const isHovered = hoveredPoint?.index === item.index;
            const fillColor =
              (item.point.score ?? 0) >= 0 ? "#197352" : "#B93A43";
            return (
              <g key={item.point.date} pointerEvents="none">
                {isHovered ? (
                  <circle
                    cx={item.x}
                    cy={item.y}
                    r="9"
                    fill={fillColor}
                    fillOpacity="0.18"
                  />
                ) : null}
                <circle
                  cx={item.x}
                  cy={item.y}
                  r={isHovered ? 5 : dotRadius}
                  fill={fillColor}
                  stroke={isHovered ? "#FFFFFF" : "none"}
                  strokeWidth={isHovered ? "2" : "0"}
                />
              </g>
            );
          })}

          {labelIndices.map((idx) => {
            const point = points[idx];
            const x = indexToX(idx);
            const anchor =
              x <= CHART_LEFT + 24
                ? "start"
                : x >= chartRight - 24
                  ? "end"
                  : "middle";
            return (
              <g key={point.date}>
                <line
                  x1={x}
                  y1={CHART_BOTTOM}
                  x2={x}
                  y2={CHART_BOTTOM + 5}
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={CHART_BOTTOM + 21}
                  textAnchor={anchor}
                  fill="#66717E"
                  fontSize="11"
                >
                  {formatShortDate(point.date, spansMultipleYears)}
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredVersion ? (
          <div
            className="pointer-events-none absolute top-0 z-20 flex items-center gap-1.5 whitespace-nowrap rounded-md border border-brand bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-brand shadow-sm"
            style={
              hoveredVersion.x < CHART_LEFT + 80
                ? { left: Math.max(CHART_LEFT, hoveredVersion.x - 10) }
                : hoveredVersion.x > chartRight - 80
                  ? {
                      right: Math.max(
                        CHART_RIGHT_PADDING,
                        containerWidth - hoveredVersion.x - 10,
                      ),
                    }
                  : {
                      left: hoveredVersion.x,
                      transform: "translateX(-50%)",
                    }
            }
          >
            <span>
              {hoveredVersion.versions.map(formatVersionLabel).join(", ")}
            </span>
            <span className="font-normal text-text-secondary">
              · {formatFullDate(hoveredVersion.date)}
            </span>
          </div>
        ) : null}

        {hoveredPoint && hoveredPoint.point.score !== null
          ? (() => {
              const { point, x, y } = hoveredPoint;
              const score = point.score ?? 0;
              const totalPolarized = point.positive + point.negative;
              const positivePct =
                totalPolarized > 0
                  ? Math.round((point.positive / totalPolarized) * 100)
                  : 0;
              const negativePct = totalPolarized > 0 ? 100 - positivePct : 0;
              const placeLeft = x > containerWidth * 0.55;
              const top = Math.max(8, Math.min(SVG_HEIGHT - 172, y - 78));

              return (
                <div
                  className="pointer-events-none absolute z-30 w-[206px] rounded-[10px] border border-border bg-surface p-3 text-[12px] shadow-lg"
                  style={
                    placeLeft
                      ? {
                          top,
                          right: Math.max(
                            8,
                            Math.min(
                              containerWidth - 214,
                              containerWidth - x + 14,
                            ),
                          ),
                        }
                      : {
                          top,
                          left: Math.max(
                            8,
                            Math.min(containerWidth - 214, x + 14),
                          ),
                        }
                  }
                >
                  <div className="border-b border-border pb-1.5 font-semibold text-text-primary">
                    {formatFullDate(point.date)}
                  </div>

                  <div className="mt-2 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-text-secondary">
                        Skor ({window_days} hari)
                      </span>
                      <span
                        className={`font-semibold tabular-nums ${
                          score >= 0 ? "text-success" : "text-danger"
                        }`}
                      >
                        {formatSignedScore(score)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-text-secondary">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        Positif
                      </span>
                      <span className="font-semibold tabular-nums text-text-primary">
                        {point.positive.toLocaleString("id-ID")}
                        {totalPolarized > 0 ? ` (${positivePct}%)` : ""}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-text-secondary">
                        <span className="h-2 w-2 rounded-full bg-danger" />
                        Negatif
                      </span>
                      <span className="font-semibold tabular-nums text-text-primary">
                        {point.negative.toLocaleString("id-ID")}
                        {totalPolarized > 0 ? ` (${negativePct}%)` : ""}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border pt-1.5 text-[11px]">
                      <span className="text-text-secondary">Total</span>
                      <span className="font-semibold tabular-nums text-text-primary">
                        {totalPolarized.toLocaleString("id-ID")} ulasan
                      </span>
                    </div>

                    {totalPolarized > 0 ? (
                      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                        <div
                          className="h-full bg-success"
                          style={{ width: `${positivePct}%` }}
                        />
                        <div
                          className="h-full bg-danger"
                          style={{ width: `${negativePct}%` }}
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })()
          : null}
      </div>

      {canZoom ? (
        <div
          ref={timelineTrackRef}
          onPointerDown={handleTimelineTrackPointerDown}
          onPointerMove={handleTimelinePointerMove}
          onPointerUp={handleTimelinePointerUp}
          onPointerCancel={handleTimelinePointerUp}
          onDoubleClick={resetZoom}
          className="relative h-6 select-none touch-none"
          style={{
            marginLeft: CHART_LEFT,
            marginRight: CHART_RIGHT_PADDING,
          }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 rounded-full border border-border bg-canvas" />

          <div
            className="absolute top-1/2 h-4 -translate-y-1/2"
            style={{
              left: `${timelineBarLeftPct}%`,
              width: `${timelineBarWidthPct}%`,
            }}
          >
            <div
              role="slider"
              tabIndex={isZoomed ? 0 : -1}
              aria-label="Geser rentang waktu grafik"
              aria-valuemin={0}
              aria-valuemax={fullSpan}
              aria-valuenow={Math.round(viewport.start)}
              onPointerDown={(e) => handleTimelineHandlePointerDown(e, "move")}
              onKeyDown={(e) => handleTimelineKeyDown(e, "move")}
              className={`group absolute inset-x-[8px] top-1/2 flex h-6 -translate-y-1/2 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                isZoomed
                  ? activeTimelineMode === "move"
                    ? "cursor-grabbing"
                    : "cursor-grab"
                  : "cursor-default"
              }`}
            >
              <div
                className={`flex h-2.5 w-full items-center justify-center rounded-full transition-colors ${
                  isZoomed
                    ? activeTimelineMode === "move"
                      ? "bg-brand/45"
                      : "bg-brand/25 group-hover:bg-brand/35"
                    : "bg-brand/20"
                }`}
              >
                {timelineBarWidthPx >= 72 ? (
                  <span className="pointer-events-none flex items-center gap-0.5">
                    <span className="h-1.5 w-[1.5px] rounded-full bg-brand/60" />
                    <span className="h-1.5 w-[1.5px] rounded-full bg-brand/60" />
                    <span className="h-1.5 w-[1.5px] rounded-full bg-brand/60" />
                  </span>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              role="slider"
              aria-label="Atur batas kiri zoom"
              aria-valuemin={0}
              aria-valuemax={Math.round(viewport.end - minSpan)}
              aria-valuenow={Math.round(viewport.start)}
              title="Geser titik kiri untuk mengatur zoom"
              onPointerDown={(e) => handleTimelineHandlePointerDown(e, "left")}
              onKeyDown={(e) => handleTimelineKeyDown(e, "left")}
              className={`absolute top-1/2 left-0 z-10 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full border-2 border-brand bg-surface shadow-sm transition-transform cursor-ew-resize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                activeTimelineMode === "left"
                  ? "scale-115 ring-2 ring-brand/25"
                  : "hover:scale-110"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            </button>

            <button
              type="button"
              role="slider"
              aria-label="Atur batas kanan zoom"
              aria-valuemin={Math.round(viewport.start + minSpan)}
              aria-valuemax={fullSpan}
              aria-valuenow={Math.round(viewport.end)}
              title="Geser titik kanan untuk mengatur zoom"
              onPointerDown={(e) => handleTimelineHandlePointerDown(e, "right")}
              onKeyDown={(e) => handleTimelineKeyDown(e, "right")}
              className={`absolute top-1/2 right-0 z-10 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full border-2 border-brand bg-surface shadow-sm transition-transform cursor-ew-resize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                activeTimelineMode === "right"
                  ? "scale-115 ring-2 ring-brand/25"
                  : "hover:scale-110"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function SentimentTrendChart({
  dynamics,
  timeframe,
  onTimeframeChange,
  windowDays,
  onWindowDaysChange,
  isWindowPending = false,
  isLoading = false,
}: SentimentTrendChartProps) {
  const { points, overall_score, window_days } = dynamics;
  const windowSliderId = useId();
  const datasetKey = `${timeframe}-${dynamics.start_date}-${dynamics.end_date}-${points.length}`;

  return (
    <div className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-[18px] font-medium leading-[1.45] text-text-primary">
            Dinamika sentimen
          </h3>
          <p className="text-[12px] font-normal text-text-secondary">
            Skor rolling window {window_days} hari (-1,0 s.d. 1,0) · Garis
            vertikal menandai perubahan versi aplikasi
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:items-end">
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

          <div className="flex w-full flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <label
                htmlFor={windowSliderId}
                className="font-medium text-text-secondary"
              >
                Rolling window
              </label>
              <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-text-primary">
                {windowDays} hari
                {isWindowPending ? (
                  <span className="text-[11px] font-normal text-text-secondary">
                    (menunggu...)
                  </span>
                ) : null}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium tabular-nums text-text-secondary">
                1
              </span>
              <input
                id={windowSliderId}
                type="range"
                min={1}
                max={90}
                step={1}
                value={windowDays}
                onChange={(e) => onWindowDaysChange(Number(e.target.value))}
                aria-label="Ukuran rolling window dalam hari"
                className="h-1.5 w-full cursor-pointer accent-brand"
              />
              <span className="text-[11px] font-medium tabular-nums text-text-secondary">
                90
              </span>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="h-[270px] w-full animate-pulse rounded-lg bg-canvas" />
      ) : points.length === 0 ? (
        <div className="flex h-[180px] items-center justify-center rounded-lg border border-dashed border-border bg-canvas text-[13px] text-text-secondary">
          Belum ada data dinamika sentimen untuk rentang waktu ini.
        </div>
      ) : (
        <SentimentTrendCanvas key={datasetKey} dynamics={dynamics} />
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
          Perubahan versi aplikasi (hover garis)
        </span>
      </div>
    </div>
  );
}
