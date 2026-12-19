"use client";

import Image from "next/image";
import { useState } from "react";
import { usePlayStoreIconQuery } from "@/shared/api/apps/hooks";

type AppLogoSize = "sm" | "md" | "lg";

type AppLogoProps = {
  slug?: string;
  name: string;
  playStoreId?: string;
  size?: AppLogoSize;
};

const SIZE_CLASSES: Record<AppLogoSize, string> = {
  sm: "h-10 w-10 rounded-[10px] text-[14px]",
  md: "h-12 w-12 rounded-[12px] text-[16px]",
  lg: "h-16 w-16 rounded-[14px] text-[20px]",
};

const SIZE_PIXELS: Record<AppLogoSize, number> = {
  sm: 40,
  md: 48,
  lg: 64,
};

function getMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0] ?? "AP").slice(0, 2).toUpperCase();
}

export function AppLogo({ name, playStoreId, size = "md" }: AppLogoProps) {
  const normalizedPlayStoreId = playStoreId?.trim() ?? "";
  const iconQuery = usePlayStoreIconQuery(normalizedPlayStoreId || undefined);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const iconUrl = iconQuery.data ?? null;
  const showImage = Boolean(iconUrl && failedUrl !== iconUrl);
  const pixelSize = SIZE_PIXELS[size];

  if (normalizedPlayStoreId && iconQuery.isPending) {
    return (
      <div
        aria-label={`Memuat logo ${name}`}
        className={`shrink-0 animate-pulse border border-border bg-canvas ${SIZE_CLASSES[size]}`}
      />
    );
  }

  if (showImage && iconUrl) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-border/80 bg-surface shadow-[0_1px_2px_rgba(14,43,61,0.06)] ${SIZE_CLASSES[size]}`}
      >
        <Image
          src={iconUrl}
          alt={`Logo ${name}`}
          width={pixelSize}
          height={pixelSize}
          unoptimized
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(iconUrl)}
        />
      </div>
    );
  }

  return (
    <div
      aria-label={`Logo ${name}`}
      className={`flex shrink-0 items-center justify-center border border-border bg-brand-soft font-bold tracking-tight text-brand ${SIZE_CLASSES[size]}`}
    >
      {getMonogram(name)}
    </div>
  );
}
