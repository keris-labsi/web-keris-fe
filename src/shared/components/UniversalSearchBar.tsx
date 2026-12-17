"use client";

import type { FormEvent } from "react";
import { Button } from "./ui/Button";

type UniversalSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder: string;
  actionLabel?: string;
  secondaryChipLabel?: string;
  onSecondaryChipClick?: () => void;
};

export function UniversalSearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  actionLabel = "Tanya AI",
  secondaryChipLabel,
  onSecondaryChipClick,
}: UniversalSearchBarProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-[12px] border border-brand bg-surface px-4 py-3 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0 text-text-secondary"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full min-w-0 bg-transparent text-[14px] font-normal leading-[1.45] text-text-primary placeholder:text-text-secondary focus:outline-none"
        />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {secondaryChipLabel ? (
          <button
            type="button"
            onClick={onSecondaryChipClick}
            className="rounded-lg border border-border bg-surface px-6 py-3 text-[12px] font-semibold leading-[1.45] text-text-secondary transition-colors hover:bg-canvas hover:text-text-primary cursor-pointer"
          >
            {secondaryChipLabel}
          </button>
        ) : null}
        <Button type="submit">{actionLabel}</Button>
      </div>
    </form>
  );
}
