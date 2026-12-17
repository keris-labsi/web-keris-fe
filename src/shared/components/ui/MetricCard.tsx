export type MetricTone =
  "brand" | "neutral" | "success" | "danger" | "warning" | "purple";

const TONE_STYLES: Record<
  MetricTone,
  { accent: string; surface: string; value: string }
> = {
  brand: {
    accent: "border-t-[3px] border-t-brand",
    surface: "bg-surface",
    value: "text-brand",
  },
  neutral: {
    accent: "border-t-[3px] border-t-brand",
    surface: "bg-surface",
    value: "text-text-primary",
  },
  success: {
    accent: "border-t-[3px] border-t-success",
    surface: "bg-success-soft",
    value: "text-success",
  },
  danger: {
    accent: "border-t-[3px] border-t-danger",
    surface: "bg-danger-soft",
    value: "text-danger",
  },
  warning: {
    accent: "border-t-[3px] border-t-warning",
    surface: "bg-warning-soft",
    value: "text-text-primary",
  },
  purple: {
    accent: "border-t-[3px] border-t-purple",
    surface: "bg-surface",
    value: "text-purple",
  },
};

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
  tone?: MetricTone;
  accent?: boolean;
};

export function MetricCard({
  label,
  value,
  detail,
  tone = "brand",
  accent = true,
}: MetricCardProps) {
  const styles = TONE_STYLES[tone];

  return (
    <div
      className={`flex flex-col gap-2 rounded-[12px] p-5 shadow-[var(--shadow-card)] ${styles.surface} ${accent ? styles.accent : "border border-border"}`}
    >
      <span className="text-[13px] font-normal leading-[1.45] text-text-secondary">
        {label}
      </span>
      <span className={`text-[36px] font-bold leading-[1.45] ${styles.value}`}>
        {value}
      </span>
      <span className="text-[12px] font-normal leading-[1.45] text-text-secondary">
        {detail}
      </span>
    </div>
  );
}
