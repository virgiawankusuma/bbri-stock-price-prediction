import { escapeHtml } from '../../utils/core-helpers.cjs';

export default class PredictSummary {
  render() {
    const price = this.result?.predictedPrice;
    return `<h2 class="section-title text-center">Ringkasan estimasi</h2><h3 class="section-subtitle text-center">Hasil model historis, bukan ramalan pasar</h3><q class="quote-text">Estimasi Close untuk tanggal observasi <strong>${escapeHtml(price?.observationDate ?? '—')}</strong> (tanggal prediksi: <strong>${escapeHtml(price?.predictedDate ?? '—')}</strong>) adalah <strong>Rp. ${escapeHtml(price?.value ?? '—')}</strong>. Selisih terhadap Adjusted Close input: <strong>Rp. ${escapeHtml(price?.change ?? '—')}</strong>. Hasil ini merupakan keluaran model, bukan indikator sentimen atau saran investasi.</q>`;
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
