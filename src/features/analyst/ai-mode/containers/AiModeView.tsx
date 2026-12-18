"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeading } from "@/shared/components/PageHeading";
import { TopicProgressList } from "@/shared/components/TopicProgressList";
import { UniversalSearchBar } from "@/shared/components/UniversalSearchBar";
import { buttonClasses, Button } from "@/shared/components/ui/Button";
import { FilterChip } from "@/shared/components/ui/FilterChip";
import {
  AI_CONTEXT_CHIPS,
  AI_DEFAULT_PROMPT,
  AI_FOUND_TOPICS,
} from "../constants";

export function AiModeView() {
  const [prompt, setPrompt] = useState(AI_DEFAULT_PROMPT);
  const [submittedPrompt, setSubmittedPrompt] = useState(AI_DEFAULT_PROMPT);

  return (
    <>
      <PageHeading
        title="Tanyakan kebutuhan datamu"
        description="AI membantu menemukan analisis. Semua jawaban ditautkan ke bukti."
        action={
          <Link href="/apps" className={buttonClasses("outline")}>
            Kembali ke aplikasi
          </Link>
        }
      />

      <UniversalSearchBar
        value={prompt}
        onChange={setPrompt}
        onSubmit={() => {
          if (prompt.trim()) {
            setSubmittedPrompt(prompt.trim());
          }
        }}
        placeholder="Tanyakan kebutuhan datamu..."
        actionLabel="Tanya AI"
      />

      <section className="flex flex-wrap items-center gap-2">
        {AI_CONTEXT_CHIPS.map((chip, index) => (
          <FilterChip key={chip} active={index === 0}>
            {chip}
          </FilterChip>
        ))}
      </section>

      <div className="rounded-[12px] border border-border bg-brand-soft px-5 py-4">
        <p className="text-[13px] font-normal leading-[1.45] text-text-primary">
          {submittedPrompt}
        </p>
      </div>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_352px]">
        <article className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <h2 className="text-[24px] font-bold leading-[1.45] text-text-primary">
            Transfer gagal paling sering dikeluhkan
          </h2>
          <p className="text-[16px] font-normal leading-[1.45] text-text-primary">
            1.000 dari 2.800 review negatif membahas transfer gagal (35,7%).
            Keluhan berikutnya adalah kesulitan login dan respons CS lambat.
          </p>

          <TopicProgressList
            title="Topik yang ditemukan"
            subtitle="Basis: 2.800 review negatif"
            items={AI_FOUND_TOPICS}
          />

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/analisis?app=nusapay"
              className={buttonClasses("outline")}
            >
              Buka analisis NusaPay
            </Link>
            <Link href="/reviews" className={buttonClasses("primary")}>
              Lihat 1.000 review
            </Link>
          </div>
        </article>

        <aside className="flex flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-3">
            <h3 className="text-[18px] font-medium leading-[1.45] text-text-primary">
              Sumber jawaban
            </h3>
            <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
              {
                "Dataset NusaPay v3\n1–30 November 2026\n10.000 review dianalisis"
              }
            </p>

            <h4 className="text-[12px] font-normal leading-[1.45] text-text-primary">
              Intent yang dipahami
            </h4>
            <p className="whitespace-pre-line text-[12px] font-normal leading-[1.45] text-text-secondary">
              {"Aplikasi: NusaPay\nFokus: keluhan\nSentimen: negatif"}
            </p>

            <h4 className="text-[12px] font-normal leading-[1.45] text-text-primary">
              Perlu diperhatikan
            </h4>
            <p className="text-[12px] font-normal leading-[1.45] text-text-secondary">
              Jawaban merupakan ringkasan review, bukan diagnosis penyebab
              teknis.
            </p>
          </div>

          <div className="pt-2">
            <Button variant="primary" onClick={() => setPrompt("")}>
              Ubah konteks
            </Button>
          </div>
        </aside>
      </section>
    </>
  );
}
