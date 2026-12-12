# Simulasi SKD CPNS

Web simulasi latihan SKD CPNS 2026 (kurikulum KepmenPANRB 674/2026), static
single-page app tanpa build step: buka `index.html` langsung jalan.

## Isi

- Bank **405 soal** original: TWK 210, TIU 105, TKP 90 (skor berbobot 1–5).
- Mode: Simulasi SKD Penuh (110 soal / 100 menit, PG TWK 65 · TIU 80 ·
  TKP 166), Simulasi per Bagian, Latihan per Topik.
- File: `index.html`, `app.js`, `bank-twk-1.js`, `bank-twk-2.js`,
  `bank-tiu.js`, `bank-tkp.js`.

Bank soal diperbarui mingguan oleh Muse (pola dari sumber gratis/resmi,
soal ditulis original). Setiap push ke folder ini otomatis ter-deploy
ulang oleh Vercel.

## Deploy di Vercel

Import repo ini sebagai project baru, lalu set:

- **Root Directory:** `simulasi-skd`
- **Framework Preset:** Other (static, tanpa build command)

Setelah itu setiap push ke branch `main` yang mengubah folder ini akan
auto-deploy ke production.
