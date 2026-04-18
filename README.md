# Budget Monitor (Simple HTML/CSS/JS)

Website sederhana untuk monitoring budget yang mobile-friendly, tanpa framework dan tanpa database server.

## Fitur

- Menu utama untuk input belanja (nominal + notes)
- Halaman aset untuk isi total tabungan:
  - Bank A, B, C, D
- Nilai investasi:
  - Emas, Reksadana, SBN
- Uang cash
- Halaman master uang (total keseluruhan)
- Laporan uang masuk & keluar per minggu / bulan
- Pie chart laporan (komposisi uang masuk vs keluar)
- Tampilan UI modern (mobile-first)
- Backup data via Export / Import JSON

## Penyimpanan data

Data disimpan di **localStorage browser** (bukan database server).

Artinya:
- Cocok untuk GitHub Pages
- Data tersimpan di device/browser yang sama
- Jika ganti device/browser, gunakan Export JSON lalu Import JSON

## Jalankan lokal

Cukup buka file `index.html` di browser.

## Deploy ke GitHub Pages

1. Buat repository baru, push semua file ini.
2. Di GitHub repo: **Settings → Pages**.
3. Source: pilih branch `main` (atau `master`) dan folder root (`/`).
4. Save, tunggu URL GitHub Pages muncul.

Selesai, web bisa dibuka dari HP.
