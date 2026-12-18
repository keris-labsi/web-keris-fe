import Link from "next/link";

type AppSummaryCardProps = {
  id: string;
  name: string;
  category: string;
  reviewCount: number | null;
  positivePct: number | null;
  negativePct: number | null;
  statsLoading: boolean;
};

function formatCount(value: number | null, loading: boolean): string {
  if (loading) return "Memuat review...";
  if (value === null) return "— review";
  return `${value.toLocaleString("id-ID")} review`;
}

function formatSentiment(
  positivePct: number | null,
  negativePct: number | null,
  loading: boolean,
): string {
  if (loading) return "Memuat sentimen...";
  if (positivePct === null || negativePct === null) {
    return "— positif · — negatif";
  }
  return `${positivePct}% positif · ${negativePct}% negatif`;
}

export function AppSummaryCard({
  id,
  name,
  category,
  reviewCount,
  positivePct,
  negativePct,
  statsLoading,
}: AppSummaryCardProps) {
  return (
    <Link
      href={`/apps/${id}`}
      className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:border-brand"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-[17px] font-bold leading-snug text-text-primary">
          {name}
        </h3>
        <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
          {category || "Umum"} · Android
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-[14px] font-semibold leading-[1.45] text-text-primary">
          {formatCount(reviewCount, statsLoading)}
        </p>
        <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
          {formatSentiment(positivePct, negativePct, statsLoading)}
        </p>
      </div>

      <span className="text-[12px] font-semibold leading-[1.45] text-brand">
        Buka analisis →
      </span>
    </Link>
  );
}
