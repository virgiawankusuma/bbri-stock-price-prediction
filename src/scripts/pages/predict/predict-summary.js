import { escapeHtml } from '../../utils/core-helpers.cjs';

export default class PredictSummary {
  render() {
    const predictionDate = this.result?.predictedPrice.predictedDate ?? '';
    const rawValue = this.result?.predictedPrice.value;
    const predictionValue = Number.isFinite(rawValue)
      ? parseFloat((Math.floor(rawValue * 100) / 100).toFixed(2))
      : 0;
    const predictionDirection = this.result?.predictedPrice.direction;
    const rawChange = Number(this.result?.predictedPrice.percentageChange ?? 0);
    const absChange = Number.isFinite(rawChange) ? Math.abs(rawChange) : 0;
    const summaryText = `Harga saham BBRI diprediksi <b>${predictionDirection === 'up' ? 'naik' : 'turun'}</b> sebesar <b>${escapeHtml(absChange)}%</b> pada <b>${escapeHtml(predictionDate)}</b> dibandingkan dengan harga penutupan sebelumnya <b>Rp. ${escapeHtml(predictionValue)}</b>. Ini menunjukkan bahwa ${predictionDirection === 'up' ? 'investor optimis' : 'investor pesimis'} terhadap kinerja saham BBRI di masa mendatang.`;

    return `
      <h2 class="section-title mb-3 text-center">📄 Ringkasan Kesimpulan</h2>
      <h3 class="section-subtitle text-center">Kesimpulan Singkat dari Prediksi yang dihasilkan</h3>
      <q class="quote-text">${summaryText}</q>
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
