export default class PredictEvaluation {
  render() {
    const metrics = this.result?.evaluation ?? {};
    const value = (number, suffix = '') =>
      typeof number === 'number' && Number.isFinite(number)
        ? `${number.toFixed(2)}${suffix}`
        : 'N/A';
    return `<h2 class="section-title text-center">Evaluasi Historis Lokal (5 Hari Sebelumnya / Lag_1–Lag_5)</h2><div class="metric-box"><p>MAPE: <strong>${value(metrics.mape, '%')}</strong></p><p>RMSE: <strong>${value(metrics.rmse)}</strong></p><p>MSE: <strong>${value(metrics.mse)}</strong></p><p class="text-muted mb-0">Evaluasi ini menggunakan lima observasi historis lokal dan bukan jaminan akurasi prediksi masa depan.</p></div>`;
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
