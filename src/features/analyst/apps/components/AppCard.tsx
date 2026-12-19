import Link from "next/link";
import { AppLogo } from "@/shared/components/AppLogo";
import type { AppDirectoryItem } from "@/shared/api/apps/types";

type AppCardProps = {
  app: AppDirectoryItem;
  href?: string;
};

export function AppCard({ app, href }: AppCardProps) {
  const targetHref = href ?? `/apps/${app.id}`;

  return (
    <Link
      href={targetHref}
      className="group flex flex-col justify-between gap-4 rounded-[16px] border border-[#D6DEE8] bg-white p-5 shadow-[0px_2px_6px_rgba(23,41,66,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#006F99]/60 hover:shadow-[0px_10px_24px_rgba(0,111,153,0.08)]"
    >
      <div className="flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <AppLogo
              slug={app.slug}
              name={app.name}
              playStoreId={app.playStoreId}
              size="md"
            />
            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 className="truncate text-[16px] font-bold leading-snug text-[#192334] transition-colors group-hover:text-[#006F99]">
                {app.name}
              </h3>
              <p className="truncate text-[12px] font-medium text-[#4B5C71]">
                {app.category || "Umum"} · {app.platform}
              </p>
            </div>
          </div>

          {app.averageRating > 0 ? (
            <span
              aria-label={`Rata-rata rating ${app.averageRating.toFixed(1)} dari 5`}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#D6DEE8] bg-warning-soft px-2 py-1 text-[12px] font-semibold text-warning"
            >
              <span aria-hidden="true">★</span>
              <span>{app.averageRating.toFixed(1)}</span>
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center rounded-full bg-[#DDF1FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#006F99]">
              {app.statusLabel}
            </span>
          )}
        </div>

        <p className="truncate rounded-lg bg-[#F6F8FA] px-2.5 py-1.5 font-mono text-[11px] text-[#4B5C71]">
          {app.reviewCountLabel}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-[#EDF1F6] pt-3 text-[12px] font-medium">
        <span className="text-[#4B5C71] transition-colors group-hover:text-[#006F99]">
          Lihat analisis sentimen
        </span>
        <span
          aria-hidden="true"
          className="text-[#006F99] transition-transform duration-200 group-hover:translate-x-1"
        >
          →
        </span>
      </div>
    </Link>
  );
}
