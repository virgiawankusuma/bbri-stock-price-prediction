import getActualPredictionPrice from '../../utils/get_actual_prediction_price.js';
import { escapeHtml } from '../../utils/core-helpers.cjs';

const display = (value) => (value === null || value === undefined ? '–' : `Rp. ${value}`);

export default class PredictTable {
  render() {
    const { labels, actualPrices, predictedPrices } = getActualPredictionPrice(this.result);
    return `<h2 class="section-title text-center">Tabel hasil historis</h2><h3 class="section-subtitle text-center">Perbandingan Close aktual dan estimasi</h3><div class="table-responsive"><table class="table table-bordered table-hover"><thead><tr><th scope="col">Tanggal</th><th scope="col">Close aktual</th><th scope="col">Close estimasi</th><th scope="col">Selisih</th></tr></thead><tbody>${labels
      .map((label, index) => {
        const actual = actualPrices[index];
        const predicted = predictedPrices[index];
        const difference =
          actual == null || predicted == null ? null : Math.abs(predicted - actual);
        const deltaClass =
          actual == null || predicted == null
            ? ''
            : predicted >= actual
              ? 'text-success'
              : 'text-danger';
        return `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(display(actual))}</td><td>${escapeHtml(display(predicted))}</td><td class="${deltaClass}">${escapeHtml(display(difference))}</td></tr>`;
      })
      .join('')}</tbody></table></div>`;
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
