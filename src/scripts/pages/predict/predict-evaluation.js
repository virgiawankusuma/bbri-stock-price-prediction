export default class PredictEvaluation {
  render() {
    const metrics = this.result?.evaluation ?? {};
    const value = (number, suffix = '') =>
      typeof number === 'number' && Number.isFinite(number)
        ? `${number.toFixed(2)}${suffix}`
        : 'N/A';
    return `<h2 class="section-title text-center">Evaluasi Historis Lokal</h2><h3 class="section-subtitle text-center">Lima observasi sebelumnya (Lag_1–Lag_5)</h3><div class="metric-box"><div class="row align-items-center"><div class="col-8">MAPE</div><div class="col-4 text-primary fw-bold text-end">${value(metrics.mape, '%')}</div></div><div class="row align-items-center"><div class="col-8">RMSE</div><div class="col-4 text-primary fw-bold text-end">${value(metrics.rmse)}</div></div><div class="row align-items-center"><div class="col-8">MSE</div><div class="col-4 text-primary fw-bold text-end">${value(metrics.mse)}</div></div><p class="text-muted mt-3 mb-0">Evaluasi ini menggunakan lima observasi historis lokal dan bukan jaminan akurasi prediksi masa depan.</p></div>`;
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
