export default class HomePage {
  async render() {
    return `
      <section class="container my-4"><div class="hero-section"><div class="container"><h1 class="hero-title">Estimasi Harga Penutupan (Close) Saham BBRI</h1><p class="hero-description">Demo portofolio Regresi Linear (Least Squares Loss) di browser dengan TensorFlow.js dan data historis OHLCV.</p><button class="btn btn-predict">Lihat Estimasi</button></div></div></section>
      <section class="container my-5"><h2 class="section-title text-center">Cara kerja demo</h2><div class="row align-items-center"><div class="col-lg-6"><article class="feature-card card-blue"><h3>Regresi Linear</h3><p>Model menggunakan Least Squares Loss untuk mengestimasi Close pada tanggal observasi yang dipilih.</p></article><article class="feature-card card-green"><h3>Data historis OHLCV</h3><p>Data Yahoo Finance, dengan fallback snapshot lokal <code>data/BBRI.json</code>.</p></article><article class="feature-card card-pink"><h3>Evaluasi transparan</h3><p>MAPE, RMSE, dan MSE dihitung pada lima observasi historis sebelumnya.</p></article></div><div class="col-lg-6 illustration-container"><img src="./images/illustration2.png" alt="Ilustrasi analisis data saham" class="illustration"></div></div></section>
      <section class="container my-5"><h2 class="section-title text-center">Informasi Proyek</h2><div class="contact-card"><h3>Virgiawan © 2026</h3><p>Demo portofolio estimasi Close saham BBRI. Bukan model peramalan sentimen pasar atau aksi korporasi.</p><a href="https://virgiawan.com/projects" target="_blank" rel="noopener noreferrer">virgiawan.com/projects</a><div class="disclaimer-banner"><p class="mb-0">Hasil demonstrasi ini bukan saran investasi dan bukan jaminan akurasi prediksi masa depan.</p></div></div></section>
    `;
  }

  async afterRender() {
    document.title = 'BBRI Stock Price Estimation';
    document.querySelector('.btn-predict')?.addEventListener('click', () => {
      window.location.href = '#/predict';
    });
  }
}
