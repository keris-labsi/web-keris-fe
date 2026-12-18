export type KamusSectionId = "input-csv" | "pemrosesan" | "output-evaluasi";

export type KamusFieldRow = {
  field: string;
  type: string;
  definition: string;
  example: string;
};

export type KamusFieldGroup = {
  name: string;
  rows: KamusFieldRow[];
};

export type KamusSection = {
  id: KamusSectionId;
  label: string;
  subtitle: string;
  fieldCountLabel: string;
  footerNote: string;
  groups: KamusFieldGroup[];
};

export const KAMUS_DATA_SECTIONS: KamusSection[] = [
  {
    id: "input-csv",
    label: "Input CSV",
    subtitle: "Kolom file dan identitas yang dipakai saat impor.",
    fieldCountLabel: "14 field dalam bagian ini",
    footerNote:
      "Kolom opsional boleh kosong. ID sistem dan metadata dataset dibuat saat file lolos pemeriksaan header.",
    groups: [
      {
        name: "Dataset",
        rows: [
          {
            field: "dataset_id",
            type: "string",
            definition: "ID batch impor yang stabil.",
            example: "DS-2026-001",
          },
          {
            field: "dataset_version",
            type: "string",
            definition: "Versi snapshot dataset yang dirujuk tiap hasil.",
            example: "v1",
          },
          {
            field: "imported_at",
            type: "datetime",
            definition: "Waktu impor dibuat, ISO 8601.",
            example: "2026-12-01T09:30:00+07:00",
          },
          {
            field: "imported_by",
            type: "string",
            definition: "ID akun Admin Data yang mengimpor.",
            example: "USR-ADMIN-01",
          },
        ],
      },
      {
        name: "Aplikasi",
        rows: [
          {
            field: "app_id",
            type: "string",
            definition: "ID aplikasi terdaftar. Wajib pada CSV.",
            example: "NUSAPAY",
          },
          {
            field: "app_name",
            type: "string",
            definition: "Nama dari katalog aplikasi.",
            example: "NusaPay",
          },
          {
            field: "category",
            type: "string",
            definition: "Kategori dari katalog aplikasi.",
            example: "Keuangan",
          },
        ],
      },
      {
        name: "Review",
        rows: [
          {
            field: "review_id",
            type: "string",
            definition:
              "ID internal stabil yang dibuat atau dicocokkan saat validasi.",
            example: "NP-0001",
          },
          {
            field: "source_review_id",
            type: "string/null",
            definition: "Opsional pada CSV. ID dari kanal asal, jika tersedia.",
            example: "gp-38921",
          },
          {
            field: "review_text_raw",
            type: "string",
            definition: "Teks asli UTF-8. Wajib, tidak ditimpa.",
            example: "Transaksi cepat, tetapi CS lambat merespons.",
          },
          {
            field: "rating",
            type: "integer/null",
            definition: "Opsional. Bilangan 1–5.",
            example: "3",
          },
          {
            field: "review_date",
            type: "date/null",
            definition: "Opsional. YYYY-MM-DD.",
            example: "2026-11-10",
          },
          {
            field: "source",
            type: "string/null",
            definition: "Opsional. Kanal yang dinormalisasi.",
            example: "Google Play",
          },
          {
            field: "source_row_number",
            type: "integer",
            definition: "Nomor baris data pada file. Header dikecualikan.",
            example: "1",
          },
        ],
      },
    ],
  },
  {
    id: "pemrosesan",
    label: "Pemrosesan",
    subtitle: "Teks turunan, log pembuangan, dan fitur TF-IDF.",
    fieldCountLabel: "10 field dalam bagian ini",
    footerNote:
      "Teks asli tersimpan. Data yang dibuang tetap bisa dicari lewat versi dataset, nomor baris, dan alasan.",
    groups: [
      {
        name: "Preprocessing",
        rows: [
          {
            field: "preprocessing_version",
            type: "string",
            definition: "Versi pipeline yang menghasilkan teks turunan.",
            example: "prep-id-v1",
          },
          {
            field: "text_casefolded",
            type: "string",
            definition: "Huruf kecil dan spasi dinormalisasi.",
            example: "transaksi cepat, tetapi cs lambat merespons.",
          },
          {
            field: "tokens",
            type: "string[]",
            definition: "Token dari teks yang dinormalisasi.",
            example: "transaksi · cepat · tetapi · cs · lambat · merespons",
          },
          {
            field: "tokens_no_stopwords",
            type: "string[]",
            definition: "Token setelah kata umum disaring.",
            example: "transaksi · cepat · cs · lambat · merespons",
          },
          {
            field: "text_stemmed",
            type: "string",
            definition: "Teks yang dibentuk dari token dasarnya.",
            example: "transaksi cepat cs lambat respons",
          },
        ],
      },
      {
        name: "Audit",
        rows: [
          {
            field: "discarded",
            type: "boolean",
            definition: "Penanda baris dikeluarkan dari analisis.",
            example: "false",
          },
          {
            field: "discard_reason",
            type: "enum/null",
            definition: "Alasan wajib jika discarded = true.",
            example: "DUPLICATE · hanya untuk baris yang dibuang",
          },
        ],
      },
      {
        name: "Fitur",
        rows: [
          {
            field: "tfidf_vector_ref",
            type: "string",
            definition: "Referensi vektor. UI menampilkan kata teratas.",
            example: "TFIDF-V1/NP-0001",
          },
          {
            field: "top_terms",
            type: "string[]",
            definition: "Kata dengan bobot fitur tertinggi.",
            example: "transaksi · cepat · lambat · respons",
          },
          {
            field: "feature_version",
            type: "string",
            definition: "Versi artefak kosakata dan bobot TF-IDF.",
            example: "tfidf-id-v1",
          },
        ],
      },
    ],
  },
  {
    id: "output-evaluasi",
    label: "Output dan evaluasi",
    subtitle: "Label hasil analisis dan metrik pada set uji manusia.",
    fieldCountLabel: "12 field dalam bagian ini",
    footerNote:
      "Keyakinan dihitung per review. Metrik evaluasi dihitung pada set uji yang memiliki label manusia.",
    groups: [
      {
        name: "Pelabelan",
        rows: [
          {
            field: "sentiment_label",
            type: "enum",
            definition: "positive, negative, neutral, mixed.",
            example: "mixed",
          },
          {
            field: "sentiment_confidence",
            type: "number/null",
            definition: "Skor model per review, rentang 0–1.",
            example: "0,91",
          },
          {
            field: "issue_labels",
            type: "enum[]",
            definition: "Functional atau Organizational Service. Boleh kosong.",
            example: "Functional · Organizational Service",
          },
          {
            field: "topic_labels",
            type: "string[]",
            definition:
              "Topik yang terkait. Boleh kosong atau lebih dari satu.",
            example: "Transaction · Customer Service",
          },
          {
            field: "model_version",
            type: "string",
            definition: "Model yang menghasilkan prediksi.",
            example: "sentiment-v2.1",
          },
        ],
      },
      {
        name: "Evaluasi",
        rows: [
          {
            field: "evaluation_set_id",
            type: "string",
            definition: "ID set uji dengan label manusia.",
            example: "EV-2026-001",
          },
          {
            field: "ground_truth_label",
            type: "enum",
            definition: "Sentimen yang ditetapkan peninjau manusia.",
            example: "mixed",
          },
          {
            field: "predicted_label",
            type: "enum",
            definition: "Prediksi sentimen pada review uji.",
            example: "mixed",
          },
          {
            field: "accuracy",
            type: "number",
            definition: "Jumlah benar ÷ ukuran set uji.",
            example: "0,9375",
          },
          {
            field: "precision",
            type: "number",
            definition: "Macro precision dari empat kelas.",
            example: "≈ 0,9376",
          },
          {
            field: "recall",
            type: "number",
            definition: "Macro recall dari empat kelas.",
            example: "0,9375",
          },
          {
            field: "f1_score",
            type: "number",
            definition: "Rata-rata F1 per kelas.",
            example: "≈ 0,9375",
          },
        ],
      },
    ],
  },
];
