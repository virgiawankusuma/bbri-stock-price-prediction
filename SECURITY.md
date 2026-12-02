# Keamanan

## Model keamanan

Aplikasi ini merupakan aplikasi murni statis yang berjalan di browser dan menggunakan snapshot historis lokal `data/BBRI.json`. Aplikasi tidak memiliki backend sendiri, tidak mengambil data dari proxy eksternal, dan tidak menyimpan API secret untuk layanan server.

## Kontrol yang diterapkan

- Dependensi runtime tidak memakai `dotenv` atau `dotenv-webpack`; Google Calendar API key tidak digunakan oleh runtime aplikasi.
- Payload historis divalidasi melalui `validateYahooPayload`, termasuk pemeriksaan struktur, tipe, simbol, timestamp, dan jumlah maksimum 10.000 baris.
- Form divalidasi melalui `validateForm`, termasuk angka finite/positif, rentang OHLC, volume integer, tanggal dataset, dan ketersediaan lima observasi sebelumnya.
- Data tidak tepercaya yang masuk ke markup harus di-escape dengan `escapeHtml`; teks yang hanya perlu ditampilkan sebaiknya diatur menggunakan `textContent`.
- `src/index.html` menetapkan Content Security Policy melalui `<meta http-equiv="Content-Security-Policy">`.
- Aset CDN Bootstrap dan Font Awesome memakai Subresource Integrity SHA-512, `crossorigin="anonymous"`, dan `referrerpolicy="no-referrer"`.
- Tautan eksternal yang membuka tab baru harus memakai `rel="noopener noreferrer"`.
- `webpack.common.js` menggunakan allowlist untuk aset yang diterbitkan ke `dist/`, bukan menyalin seluruh pohon sumber.

CSP mengizinkan `'unsafe-inline'` khusus pada `style-src` untuk kebutuhan style dinamis pustaka antarmuka. `script-src` dibatasi pada `'self'` dan URL Bootstrap bundle; `connect-src` dibatasi pada `'self'` dan dua URL source map Bootstrap 5.3.0.

## Pelaporan kerentanan

Laporkan isu keamanan secara privat kepada pemilik proyek melalui kanal kontak yang tertera di [virgiawan.com/projects](https://virgiawan.com/projects). Sertakan langkah reproduksi, dampak, dan versi/commit terkait. Hindari mengungkap rincian eksploitasi secara publik sebelum pemilik proyek memiliki kesempatan menilai dan menangani laporan. Jangan sertakan data pribadi atau kredensial dalam laporan.

## Fork dan kredensial lama

Jika proyek ini digunakan ulang melalui fork atau riwayat Git terdahulu, periksa riwayat dan konfigurasi lokal untuk kredensial yang mungkin pernah tersimpan. Cabut dan rotasi API key lama yang terekspos atau berpotensi terekspos di penyedia terkait; jangan menyalin atau menerbitkan nilai key tersebut. Penghapusan dari versi terbaru tidak menghapus kredensial dari riwayat Git maupun cache/fork yang sudah ada.
