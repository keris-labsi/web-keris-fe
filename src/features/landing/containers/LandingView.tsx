import Link from "next/link";
import { LandingStatsSection } from "../components/LandingStatsSection";

const HERO_PILLARS = [
  {
    badge: "Sentimen",
    badgeClass: "bg-[#DDF1FA] text-[#006F99]",
    title: "Klasifikasi Empat Kelas",
    description:
      "Memetakan ulasan ke dalam kategori Positif, Negatif, Netral, dan Campuran.",
  },
  {
    badge: "Konteks Aspek",
    badgeClass: "bg-[#EAF6EF] text-[#197352]",
    title: "Functional vs Service",
    description:
      "Memisahkan keluhan fitur teknis aplikasi dari kualitas layanan organisasional.",
  },
  {
    badge: "Transparansi",
    badgeClass: "bg-[#EDF1F6] text-[#192334]",
    title: "Berbasis Bukti Ulasan",
    description:
      "Setiap label terhubung langsung ke teks ulasan asli untuk penelusuran objektif.",
  },
];

export function LandingView() {
  return (
    <div className="flex flex-1 flex-col bg-[#F6F8FA]">
      {/* Section 1: Hero */}
      <section className="relative overflow-hidden border-b border-[#D6DEE8] bg-gradient-to-b from-white via-[#F9FBFD] to-[#F6F8FA]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[360px] w-[360px] rounded-full bg-[#006F99]/[0.05] blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 py-14 md:px-8 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#84BED6]/60 bg-[#DDF1FA]/70 px-3.5 py-1.5 text-[12px] font-medium text-[#006F99]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#006F99]" />
              Riset Analisis Sentimen · FILKOM UB
            </div>

            <div className="flex flex-col gap-4">
              <h1 className="text-[32px] font-bold leading-[1.18] tracking-[-0.02em] text-[#192334] sm:text-[42px]">
                Pahami sentimen dan konteks ulasan pengguna secara objektif.
              </h1>
              <p className="max-w-xl text-[16px] font-normal leading-[1.65] text-[#4B5C71] sm:text-[17px]">
                Selamat datang di{" "}
                <span className="font-semibold text-[#192334]">AppInsight</span>{" "}
                — platform pemetaan sentimen ulasan aplikasi yang memisahkan
                aspek fungsional, layanan organisasional, dan ulasan umum secara
                transparan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/apps"
                className="inline-flex h-[44px] items-center justify-center gap-2 rounded-[10px] bg-[#006F99] px-6 text-[14px] font-medium text-white shadow-[0px_2px_6px_rgba(0,111,153,0.22)] transition-colors hover:bg-[#00597D]"
              >
                <span>Lihat semua aplikasi</span>
                <span aria-hidden="true">→</span>
              </Link>
              <a
                href="#tentang-keris"
                className="inline-flex h-[44px] items-center justify-center rounded-[10px] border border-[#D6DEE8] bg-white px-5 text-[14px] font-medium text-[#192334] transition-colors hover:border-[#006F99]/50 hover:text-[#006F99]"
              >
                Tentang riset &amp; KERIS
              </a>
            </div>
          </div>

          {/* Visual Summary Card */}
          <div className="rounded-[16px] border border-[#D6DEE8] bg-white p-6 shadow-[0px_8px_24px_rgba(23,41,66,0.06)]">
            <div className="mb-4 flex items-center justify-between border-b border-[#EDF1F6] pb-3.5">
              <span className="text-[13px] font-semibold text-[#192334]">
                Fokus Analisis AppInsight
              </span>
              <span className="rounded-full bg-[#EDF1F6] px-2.5 py-0.5 text-[11px] font-medium text-[#4B5C71]">
                Google Play
              </span>
            </div>

            <div className="flex flex-col gap-3.5">
              {HERO_PILLARS.map((pillar) => (
                <div
                  key={pillar.badge}
                  className="flex flex-col gap-1.5 rounded-[12px] border border-[#EDF1F6] bg-[#F9FBFD] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${pillar.badgeClass}`}
                    >
                      {pillar.badge}
                    </span>
                    <span className="text-[14px] font-semibold text-[#192334]">
                      {pillar.title}
                    </span>
                  </div>
                  <p className="text-[13px] leading-[1.5] text-[#4B5C71]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Statistik Ringan */}
      <LandingStatsSection />

      {/* Section 3: Latar Belakang & Sekilas tentang KERIS */}
      <section
        id="tentang-keris"
        className="mx-auto w-full max-w-6xl px-5 pb-16 md:px-8"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <article className="flex flex-col gap-3.5 rounded-[16px] border border-[#D6DEE8] bg-white p-7 shadow-[0px_2px_8px_rgba(23,41,66,0.04)]">
            <span className="w-fit rounded-lg bg-[#DDF1FA] px-3 py-1 text-[12px] font-semibold text-[#006F99]">
              Latar Belakang
            </span>
            <h2 className="text-[20px] font-bold leading-[1.35] text-[#192334]">
              Mengapa Aplikasi Ini Dibuat?
            </h2>
            <p className="text-[14px] leading-[1.7] text-[#4B5C71]">
              Ribuan ulasan pengguna di toko aplikasi sering kali mencampurkan
              pujian atau keluhan terhadap fitur teknis aplikasi dengan
              pengalaman layanan organisasional maupun komentar umum. Dasbor ini
              dirancang untuk mengklasifikasikan sentimen (Positif, Negatif,
              Netral) beserta konteksnya sehingga pengembang, peneliti, dan
              masyarakat dapat melihat kualitas layanan digital secara lebih
              jernih.
            </p>
          </article>

          <article className="flex flex-col gap-3.5 rounded-[16px] border border-[#D6DEE8] bg-white p-7 shadow-[0px_2px_8px_rgba(23,41,66,0.04)]">
            <span className="w-fit rounded-lg bg-[#EAF6EF] px-3 py-1 text-[12px] font-semibold text-[#197352]">
              Kelompok Riset
            </span>
            <h2 className="text-[20px] font-bold leading-[1.35] text-[#192334]">
              Sekilas tentang KERIS
            </h2>
            <p className="text-[14px] leading-[1.7] text-[#4B5C71]">
              <span className="font-semibold text-[#192334]">KERIS</span>{" "}
              merupakan kelompok riset di Fakultas Ilmu Komputer (FILKOM)
              Universitas Brawijaya yang berfokus pada rekayasa perangkat lunak,
              sistem informasi, dan pemrosesan bahasa alami. Inisiatif ini
              mendukung evaluasi berbasis data atas umpan balik pengguna untuk
              mendorong peningkatan mutu perangkat lunak di Indonesia.
            </p>
          </article>
        </div>
      </section>

      <div className="flex-1" />

      {/* Section 4: Footer */}
      <footer className="border-t border-[#D6DEE8] bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-5 py-6 text-[13px] text-[#4B5C71] sm:flex-row sm:items-center md:px-8">
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-[#192334]">
              AppInsight · Dasbor Analisis Sentimen KERIS
            </span>
            <span>Fakultas Ilmu Komputer (FILKOM) · Universitas Brawijaya</span>
          </div>
          <div className="flex items-center gap-5 font-medium">
            <Link
              href="/apps"
              className="transition-colors hover:text-[#006F99]"
            >
              Daftar Aplikasi
            </Link>
            <Link
              href="/login"
              className="transition-colors hover:text-[#006F99]"
            >
              Masuk Workspace
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
