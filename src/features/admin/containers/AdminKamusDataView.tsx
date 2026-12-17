"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import {
  KAMUS_DATA_SECTIONS,
  type KamusSectionId,
} from "../kamus-data";

export function AdminKamusDataView() {
  const [activeSectionId, setActiveSectionId] =
    useState<KamusSectionId>("input-csv");
  const [showContractNote, setShowContractNote] = useState(false);

  const activeSection =
    KAMUS_DATA_SECTIONS.find((section) => section.id === activeSectionId) ??
    KAMUS_DATA_SECTIONS[0];

  return (
    <div className="flex flex-col gap-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-[30px] font-bold leading-[38px] text-[#192334]">
            Kamus data
          </h1>
          <p className="text-[14px] font-normal leading-[1.45] text-[#4B5C71]">
            {activeSection.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowContractNote((prev) => !prev)}
          aria-expanded={showContractNote}
          className="cursor-pointer rounded-[12px] border border-[#D6DEE8] bg-white px-4 py-3 text-[13px] font-medium leading-[19px] text-[#192334] shadow-[0px_2px_5px_0px_rgba(23,41,66,0.06),0px_1px_2px_0px_rgba(20,38,64,0.04)] transition-colors hover:border-[#84BED6] hover:bg-[#DDF1FA]/40"
        >
          Kontrak data
        </button>
      </div>

      {showContractNote ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#84BED6] bg-[#DDF1FA] px-4 py-3 text-[13px] leading-[18px] text-[#192334]">
          <p>
            Kontrak data menjaga konsistensi kolom antara impor CSV, pipeline
            preprocessing, pelabelan AI, dan evaluasi manusia.
          </p>
          <Link
            href="/admin/impor"
            className="font-medium text-[#006F99] hover:underline"
          >
            Buka halaman Impor CSV →
          </Link>
        </div>
      ) : null}

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Bagian kamus data"
          className="flex flex-wrap items-center gap-2"
        >
          {KAMUS_DATA_SECTIONS.map((section) => {
            const isActive = section.id === activeSection.id;
            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSectionId(section.id)}
                className={`cursor-pointer rounded-[12px] px-4 py-2.5 text-[13px] font-medium leading-[19px] transition-colors ${
                  isActive
                    ? "border border-[#84BED6] bg-[#DDF1FA] text-[#006F99]"
                    : "border border-[#D6DEE8] bg-white text-[#192334] hover:border-[#84BED6]/70"
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </div>

        <span className="text-[12px] font-normal leading-[18px] text-[#4B5C71]">
          {activeSection.fieldCountLabel}
        </span>
      </div>

      {/* Dictionary Table */}
      <section className="overflow-hidden rounded-[12px] border border-[#D6DEE8] bg-white shadow-[0px_2px_5px_0px_rgba(23,41,66,0.06),0px_1px_2px_0px_rgba(20,38,64,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#D6DEE8] text-[13px] font-medium leading-[19px] text-[#192334]">
                <th className="w-[238px] px-5 py-3.5">Field</th>
                <th className="w-[110px] px-4 py-3.5">Tipe data</th>
                <th className="w-[365px] px-4 py-3.5">Definisi</th>
                <th className="px-5 py-3.5">Contoh</th>
              </tr>
            </thead>
            <tbody>
              {activeSection.groups.map((group) => (
                <Fragment key={group.name}>
                  <tr className="border-b border-[#D6DEE8] bg-[#EDF1F6]/50">
                    <td
                      colSpan={4}
                      className="px-5 py-2.5 text-[13px] font-medium leading-[19px] text-[#006F99]"
                    >
                      {group.name}
                    </td>
                  </tr>
                  {group.rows.map((row) => (
                    <tr
                      key={row.field}
                      className="border-b border-[#D6DEE8] last:border-b-0 hover:bg-[#EDF1F6]/30"
                    >
                      <td className="px-5 py-3 text-[14px] font-medium leading-[20px] text-[#192334]">
                        {row.field}
                      </td>
                      <td className="px-4 py-3 text-[12px] font-normal leading-[18px] text-[#4B5C71]">
                        {row.type}
                      </td>
                      <td className="px-4 py-3 text-[14px] font-normal leading-[1.45] text-[#192334]">
                        {row.definition}
                      </td>
                      <td className="px-5 py-3 text-[14px] font-normal leading-[1.45] text-[#192334]">
                        {row.example}
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Footer Note */}
      <p className="text-[12px] font-normal leading-[18px] text-[#4B5C71]">
        {activeSection.footerNote}
      </p>
    </div>
  );
}
