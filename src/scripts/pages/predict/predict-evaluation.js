export default class PredictEvaluation {
  render() {
    const modelEvaluation = this.result?.evaluation || {};

    let textResult = '';
    if (modelEvaluation.mape < 10 && modelEvaluation.mse < 50) {
      textResult =
        'Hasil Prediksi saham berhasil menunjukkan tingkat akurasi yang tinggi dengan nilai MAPE <10% dan MSE <50. Anda dapat mengandalkan hasil prediksi ini untuk membuat keputusan investasi yang lebih cerdas dan terinformasi.';
    } else if (modelEvaluation.mape < 10 && modelEvaluation.mse >= 50) {
      textResult =
        'Hasil Prediksi saham menunjukkan tingkat akurasi yang baik dengan nilai MAPE <10%, namun MSE di atas 50. Anda masih dapat mempertimbangkan hasil ini, tetapi perlu berhati-hati dalam pengambilan keputusan investasi.';
    } else if (modelEvaluation.mape >= 10 && modelEvaluation.mse < 50) {
      textResult =
        'Hasil Prediksi saham menunjukkan tingkat akurasi yang kurang baik dengan nilai MAPE >=10%, namun MSE di bawah 50. Anda perlu mempertimbangkan faktor lain sebelum mengambil keputusan investasi.';
    } else {
      textResult =
        'Hasil Prediksi saham menunjukkan tingkat akurasi yang kurang baik dengan nilai MAPE >=10% dan MSE >=50. Anda harus berhati-hati dalam mengandalkan hasil prediksi ini untuk keputusan investasi.';
    }

    const mape = Number.isFinite(modelEvaluation.mape)
      ? `${modelEvaluation.mape.toFixed(2)}%`
      : 'N/A';
    const mse = Number.isFinite(modelEvaluation.mse) ? modelEvaluation.mse.toFixed(2) : 'N/A';

    return `
      <h2 class="section-title mb-3 text-center">🔬Evaluasi Akurasi</h2>
      <h3 class="section-subtitle text-center">Mengukur Seberapa Dekat Prediksi dengan Kenyataan</h3>
      <div class="metric-box">
        <div class="row mb-2">
          <div class="col-8 col-sm-10 col-md-8">Nilai MAPE (Mean Absolute Percentage Error):</div>
          <div class="col-4 col-sm-2 col-md-4 text-primary fw-bold text-end">${mape}</div>
        </div>
        <div class="row mb-3">
          <div class="col-8 col-sm-10 col-md-8">Nilai MSE (Mean Squared Error)</div>
          <div class="col-4 col-sm-2 col-md-4 text-primary fw-bold text-end">${mse}</div>
        </div>
        <p class="text-muted mb-0 small">${textResult}</p>
      </div>
    `;
  }

  mount(container, result) {
    this.result = result;
    this.element = typeof container === 'string' ? document.getElementById(container) : container;
    if (this.element) this.element.innerHTML = this.render();
  }

  unmount() {
    if (this.element) this.element.innerHTML = '';
    this.element = null;
  }
}
