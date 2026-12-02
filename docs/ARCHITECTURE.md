# Arsitektur

## SPA dan navigasi

Aplikasi adalah SPA dengan Hash-Router: `#/` untuk halaman utama, `#/predict` untuk estimasi, dan `#/about` untuk informasi proyek. `src/scripts/pages/app.js` memilih halaman dari route aktif dan memanggil siklus render halaman. Jika tersedia, browser View Transition API membungkus perpindahan halaman; jika tidak, aplikasi merender langsung.

## Alur state dan data

Alur antarmuka prediksi: `src/scripts/index.js` membuat state dan `dataContext` → `App` menerima context → `routes` membuat halaman → `PredictPage` meneruskannya ke `PredictForm`.

- Saat startup, aplikasi memeriksa cache `localStorage` bernama `bbri_pred_v1_dataset`. Cache diterima jika memiliki `schemaVersion: 1`, `origin: 'yahoo'`, waktu pengambilan valid yang tidak di masa depan, dan usia maksimal 24 jam.
- Jika cache tidak segar, data fallback dimuat dari URL relatif `./data/BBRI.json`. Kegagalan memuatnya akan menerbitkan state error.
- Di luar jalur pemuatan awal, aplikasi meminta data Yahoo Finance melalui `api.allorigins.win`. Fetch memiliki batas waktu 8 detik melalui `AbortController`; proses ini tidak menghalangi penggunaan data cache atau snapshot.
- Jika data baru diterima ketika data aktif sudah tersedia, state menyimpan `pendingLiveData`. UI menawarkan tombol penerapan eksplisit sehingga pembaruan tidak mengganti form yang sedang diedit tanpa persetujuan pengguna.
- `PredictForm` membaca state melalui `getDataState()` dan `subscribeDataState()`, lalu melepas langganan saat unmount.

## Pipeline model dan evaluasi

`src/scripts/utils/core-helpers.cjs` memvalidasi dan memproses payload historis serta validasi form. `src/scripts/utils/predict.js` memuat model TensorFlow.js dan menjalankan inferensi.

- Lima fitur input model adalah `[Open, High, Low, Volume, AdjustedClose]`; target estimasi adalah `Close` pada tanggal observasi yang dipilih.
- Tanggal yang dipilih harus memiliki sedikitnya lima hari bursa sebelumnya. Lima baris terdahulu dipasangkan berurutan sebagai `Lag_1` sampai `Lag_5` (`i-1` sampai `i-5`).
- Evaluasi membandingkan nilai Close aktual dan estimasi pada lima lag tersebut. `MSE`, `RMSE`, dan `MAPE` dihitung tanpa scaling atau pengali buatan.
- Perhitungan tensor sementara dibungkus `tf.tidy()`, dan model dilepas dengan `model.dispose()` setelah prediksi.
- Tidak ada IQR price capping global yang diterapkan pada harga; transformasi semacam itu dapat membuang observasi dan menimbulkan _look-ahead bias_.

## Build dan aset runtime

`webpack.common.js` menetapkan entry `src/scripts/index.js`, output JavaScript ke `dist/`, dan `output.publicPath = 'auto'`. `HtmlWebpackPlugin` memproses `src/index.html`. `CopyWebpackPlugin` menggunakan allowlist eksplisit untuk menerbitkan hanya:

- `images/favicon.png` dan `images/illustration2.png`;
- `data/BBRI.json`;
- `model/tfjs_model_json/model.json` serta `group1-shard1of1.bin`.

Webpack juga menghasilkan bundle aplikasi dan stylesheet. Tidak ada pola penyalinan seluruh direktori sumber publik secara bebas.
