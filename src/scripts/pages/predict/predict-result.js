import PredictChart from './predict-chart.js';
import PredictTable from './predict-table.js';
import PredictSummary from './predict-summary.js';
import PredictEvaluation from './predict-evaluation.js';
import { resetPredict } from '../../utils/index.js';
import { escapeHtml } from '../../utils/core-helpers.cjs';

export default class PredictResult {
  constructor() {
    this.predictChart = new PredictChart();
    this.predictTable = new PredictTable();
    this.predictSummary = new PredictSummary();
    this.predictEvaluation = new PredictEvaluation();

    this.result = null; // untuk nyimpan data hasil prediksi
  }

  render() {
    const rawValue = this.result?.predictedPrice.value;
    const predictionValue = Number.isFinite(rawValue)
      ? parseFloat((Math.floor(rawValue * 100) / 100).toFixed(2))
      : 0;
    const predictionDirection = this.result?.predictedPrice.direction;
    const predictionDirectionIcon =
      predictionDirection === 'up' ? 'fa-caret-up text-success' : 'fa-caret-down text-danger';
    const predictionDate = this.result?.predictedPrice.predictedDate ?? '';
    const predictionChange = this.result?.predictedPrice.percentageChange ?? '';

    return `
      <section class="container my-5">
        <div class="card pt-4 shadow-sm">
          <div class="card-body">
            <h2 class="section-title mb-3 text-center">📊 Hasil Prediksi</h2>
            <h3 class="section-subtitle text-center">Estimasi Harga Penutupan (Close) untuk tanggal observasi yang dipilih</h3>

            <div class="text-center mb-3">
              <div class="prediction-value">
                Rp. ${escapeHtml(predictionValue)} <i class="fa-solid ${predictionDirectionIcon}" aria-hidden="true"></i>
              </div>
              <p class="text-muted">
                ${escapeHtml(predictionDate)} · Selisih terhadap Adjusted Close input: Rp. ${escapeHtml(this.result?.predictedPrice.change ?? '–')}
              </p>
              <div class="mb-3 ${predictionDirection === 'up' ? 'text-success' : 'text-danger'}"> 
                ${escapeHtml(predictionDirection === 'up' ? '+' : '')} ${escapeHtml(predictionChange)}% dari harga penutupan sebelumnya
              </div>
              <div class="d-flex justify-content-center gap-2 mt-3">
                <button class="btn btn-primary" id="predict-detail-button">Lihat Detail <i class="fa-solid fa-plus"></i></button>
                <button class="btn btn-primary visually-hidden" id="predict-hide-detail-button">Sembunyikan Detail <i class="fa-solid fa-minus"></i></button>
                <button class="btn btn-outline-primary" id="new-predict-button">Prediksi Baru</button>
              </div>
            </div>

            <div class="my-5" id="predict-chart-container"></div>
            <div class="my-5" id="predict-table-container"></div>
            <div class="my-5" id="predict-summary-container"></div>
            <div class="my-5" id="predict-evaluation-container"></div>
          </div>
        </div>
      </section>
    `;
  }

  init() {
    // Inisialisasi event listeners
    const detailBtn = document.getElementById('predict-detail-button');
    const hideDetailBtn = document.getElementById('predict-hide-detail-button');
    const newPredBtn = document.getElementById('new-predict-button');

    if (detailBtn) {
      detailBtn.addEventListener('click', () => {
        this.predictChart.mount('predict-chart-container', this.result);
        this.predictTable.mount('predict-table-container', this.result);
        this.predictSummary.mount('predict-summary-container', this.result);
        this.predictEvaluation.mount('predict-evaluation-container', this.result);

        detailBtn.classList.add('visually-hidden');
        hideDetailBtn.classList.remove('visually-hidden');
      });
    }

    if (hideDetailBtn) {
      hideDetailBtn.addEventListener('click', () => {
        this.predictChart.unmount();
        this.predictTable.unmount();
        this.predictSummary.unmount();
        this.predictEvaluation.unmount();

        detailBtn.classList.remove('visually-hidden');
        hideDetailBtn.classList.add('visually-hidden');
      });
    }

    if (newPredBtn) {
      newPredBtn.addEventListener('click', (event) => {
        event.preventDefault();
        resetPredict(this);
      });
    }
  }

  // Method untuk merender komponen ke container
  mount(container, result) {
    if (typeof container === 'string') {
      container = document.getElementById(container);
    }

    if (!container) {
      console.error('Container not found');
      return;
    }

    this.result = result; // Simpan hasil prediksi ke dalam instance
    container.innerHTML = this.render();
    this.init();
    this.element = container;
  }

  unmount() {
    this.predictChart.unmount();
    this.predictTable.unmount();
    this.predictSummary.unmount();
    this.predictEvaluation.unmount();
    if (this.element) {
      this.element.innerHTML = '';
      this.element = null;
    }
  }
}
