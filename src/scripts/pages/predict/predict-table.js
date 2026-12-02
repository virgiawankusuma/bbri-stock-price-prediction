import getActualPredictionPrice from '../../utils/get_actual_prediction_price.js';
import { escapeHtml } from '../../utils/core-helpers.cjs';

const display = (value) => (value === null || value === undefined ? '–' : `Rp. ${value}`);

export default class PredictTable {
  render() {
    const { labels, actualPrices, predictedPrices } = getActualPredictionPrice(this.result);
    return `<h2 class="section-title text-center">Tabel hasil historis</h2><div class="table-responsive"><table class="table table-bordered"><thead><tr><th scope="col">Tanggal</th><th scope="col">Close aktual</th><th scope="col">Close estimasi</th><th scope="col">Selisih</th></tr></thead><tbody>${labels
      .map((label, index) => {
        const actual = actualPrices[index];
        const predicted = predictedPrices[index];
        const difference =
          actual == null || predicted == null ? null : Math.abs(predicted - actual);
        return `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(display(actual))}</td><td>${escapeHtml(display(predicted))}</td><td>${escapeHtml(display(difference))}</td></tr>`;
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
