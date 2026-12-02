import Chart from 'chart.js/auto';
import getActualPredictionPrice from '../../utils/get_actual_prediction_price.js';

export default class PredictChart {
  constructor() {
    this.result = null;
    this.chart = null;
  }

  render() {
    return `<h2 class="section-title text-center">Evaluasi harga historis</h2><h3 class="section-subtitle text-center">Close aktual dan estimasi</h3><div class="chart-container"><canvas id="predict-chart" aria-label="Grafik Close aktual dan estimasi" role="img"></canvas></div>`;
  }

  init() {
    this.chart?.destroy();
    const { labels, actualPrices, predictedPrices } = getActualPredictionPrice(this.result);
    this.chart = new Chart(document.getElementById('predict-chart').getContext('2d'), {
      type: 'line',
      data: {
        labels: [...labels].reverse(),
        datasets: [
          {
            label: 'Close aktual',
            data: [...actualPrices].reverse(),
            borderColor: '#146c43',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
          },
          {
            label: 'Close estimasi',
            data: [...predictedPrices].reverse(),
            borderColor: '#b91c1c',
            backgroundColor: 'rgba(255, 99, 132, 0.2)',
          },
        ],
      },
      options: { responsive: true, plugins: { legend: { position: 'top' } } },
    });
  }

  mount(container, result) {
    container = typeof container === 'string' ? document.getElementById(container) : container;
    if (!container) return;
    this.chart?.destroy();
    this.result = result;
    container.innerHTML = this.render();
    this.element = container;
    this.init();
  }

  unmount() {
    this.chart?.destroy();
    this.chart = null;
    if (this.element) this.element.innerHTML = '';
    this.element = null;
  }
}
