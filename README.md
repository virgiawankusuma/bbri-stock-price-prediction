# Estimasi Harga Saham BBRI

Demo portofolio **Estimasi Harga Saham BBRI (PT Bank Rakyat Indonesia Tbk)** oleh **Achmad Eriel Pangestu**, peneliti dan pengembang proyek tugas akhir/skripsi Teknik Informatika UNISNU Jepara, bersama **Virgiawan** ([virgiawan.com/projects](https://virgiawan.com/projects)) sebagai kontributor web dan pemelihara demo. Aplikasi menjalankan inferensi **Regresi Linear (Least Squares Loss)** dengan **TensorFlow.js** langsung di browser (_client-side inference_).

> **Disclaimer:** Proyek ini hanya demo eksperimen dan rekayasa web. Hasilnya bukan saran atau rekomendasi investasi, bukan jaminan akurasi prediksi masa depan, dan tidak memodelkan sentimen pasar maupun aksi korporasi.

## Fitur

- Inferensi TensorFlow.js lokal menggunakan `model/tfjs_model_json/model.json` dan bobot model yang disertakan.
- Snapshot historis lokal `data/BBRI.json` sebagai fallback otomatis ketika cache belum tersedia. Snapshot berisi 808 observasi dari `2022-01-03` sampai `2025-05-21`.
- Sinkronisasi Yahoo Finance secara opsional melalui proxy `allorigins.win`, dengan cache browser `localStorage` pada key `bbri_pred_v1_dataset`.
- Grafik Chart.js dan tabel perbandingan Close aktual/estimasi untuk lima lag historis.
- Evaluasi transparan menggunakan `MAPE`, `RMSE`, dan `MSE` tanpa pengali artifisial.
- Form tanggal observasi yang mengisi variabel OHLCV serta Adjusted Close dari snapshot aktif.

## Tech stack dan prasyarat

- Node.js; pengembangan proyek ini diverifikasi menggunakan `v24.11.0`.
- Webpack 5.
- TensorFlow.js 4.
- Chart.js 4.
- Bootstrap 5.3.
- Flatpickr 4.

## Menjalankan secara lokal

```sh
npm ci
npm run start-dev
```

Perintah pemeriksaan proyek:

```sh
npm test
npm run prettier
npm run build
```

`npm run build` menghasilkan aplikasi statis di `dist/`. Untuk menyajikan hasil build secara lokal, jalankan `npm run serve`.

## Deployment pada subpath

Webpack menggunakan `output.publicPath = 'auto'`, sementara referensi aset runtime seperti favicon dan data fallback menggunakan URL relatif `./`. Host aplikasi di direktori subpath dengan **trailing slash**, misalnya:

```text
/projects/bbri-stock-price-prediction/
```

Trailing slash menjaga resolusi URL relatif agar tetap berada di direktori aplikasi. Pastikan web server menyajikan isi `dist/` pada path tersebut.

## Dokumentasi

- [Arsitektur aplikasi](docs/ARCHITECTURE.md)
- [Keamanan](SECURITY.md)

© 2025–2026 Achmad Eriel Pangestu & Virgiawan. All rights reserved.
