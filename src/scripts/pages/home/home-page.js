export default class HomePage {
  async render() {
    return `
      <section class="container my-4">
        <div class="hero-section">
          <div class="container">
            <h1 class="hero-title">Estimasi Harga Penutupan (Close) Saham BBRI</h1>
            <p class="hero-description">Demo portofolio Regresi Linear (Least Squares Loss) di browser dengan TensorFlow.js dan data historis OHLCV.</p>
            <button class="btn btn-predict">Lihat Estimasi</button>
          </div>
        </div>
      </section>
      <section class="container my-5">
        <h2 class="section-title text-center">Fondasi Estimasi: Least Square &amp; Evaluasi Akurasi</h2>
        <div class="row align-items-center">
          <div class="col-lg-6">
            <article class="feature-card card-blue"><div class="row align-items-center"><div class="col-3 col-sm-2"><p class="feature-number text-primary">01</p></div><div class="col-9 col-sm-10"><h3>Regresi Linear</h3><p>Model Least Squares Loss mengestimasi Close saham BBRI untuk tanggal observasi yang dipilih.</p></div></div></article>
            <article class="feature-card card-green"><div class="row align-items-center"><div class="col-3 col-sm-2"><p class="feature-number text-success">02</p></div><div class="col-9 col-sm-10"><h3>Evaluasi Akurasi</h3><p>MAPE, RMSE, dan MSE dihitung pada lima observasi historis sebelumnya.</p></div></div></article>
            <article class="feature-card card-pink"><div class="row align-items-center"><div class="col-3 col-sm-2"><p class="feature-number text-danger">03</p></div><div class="col-9 col-sm-10"><h3>Batasan Demo</h3><p>Hasil merupakan demonstrasi teknis, bukan jaminan akurasi masa depan atau saran investasi.</p></div></div></article>
          </div>
          <div class="col-lg-6 illustration-container"><img src="./images/illustration2.png" alt="Ilustrasi analisis data saham" class="illustration"></div>
        </div>
      </section>
      <section class="container my-5">
        <h2 class="section-title text-center">Informasi Pengembang &amp; Sumber Data</h2>
        <div class="row justify-content-center">
          <div class="col-md-6 mb-4"><article class="info-section"><h3>Virgiawan</h3><p>Portfolio Web Developer — <a href="https://virgiawan.com/projects" target="_blank" rel="noopener noreferrer">virgiawan.com/projects</a></p><h4>Tujuan Pengembangan</h4><p>Demo portofolio estimasi Close saham BBRI berbasis Regresi Linear / Least Squares Loss dengan TensorFlow.js di browser. Bukan saran investasi.</p></article></div>
          <div class="col-md-6 mb-4"><article class="info-section"><h3>Sumber Data Saham</h3><p><a href="https://finance.yahoo.com/quote/BBRI.JK/history" target="_blank" rel="noopener noreferrer">Yahoo Finance BBRI.JK</a> dengan snapshot lokal <code>data/BBRI.json</code>.</p><h4>Metode Pengolahan</h4><p>Data historis OHLCV diproses di browser untuk estimasi dan evaluasi historis MAPE, RMSE, dan MSE.</p></article></div>
        </div>
      </section>`;
  }

  async afterRender() {
    document.title = 'BBRI Stock Price Estimation';
    document.querySelector('.btn-predict')?.addEventListener('click', () => {
      window.location.href = '#/predict';
    });
  }
}
