import PredictForm from './predict-form.js';

export default class PredictPage {
  constructor(dataContext) {
    this.dataContext = dataContext;
    this.predictForm = new PredictForm(dataContext);
  }

  unmount() {
    this.predictForm.unmount?.();
  }

  async render() {
    return `
      <section class="container mt-4 mb-5">
        <div class="header-section">
          <h1>Estimasi Harga Penutupan (Close) Saham BBRI</h1>
          <p>Demo Regresi Linear (Least Squares Loss) dengan TensorFlow.js. Hasil ini bukan saran investasi.</p>
        </div>
      </section>
      <div id="predict-form-container"></div>
    `;
  }

  async afterRender() {
    document.title = 'Prediksi Harga - BBRI Stock Price Prediction';

    this.predictForm.mount('predict-form-container');
  }
}
