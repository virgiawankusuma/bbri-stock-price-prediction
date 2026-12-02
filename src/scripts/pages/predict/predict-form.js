import PredictResult from './predict-result.js';
import { setupDatePicker } from '../../utils/index.js';
import { validateForm, predict } from '../../utils/predict.js';
import { escapeHtml } from '../../utils/core-helpers.cjs';

export default class PredictForm {
  constructor(dataContext) {
    this.dataContext = dataContext;
    this.predictResult = new PredictResult();
    this.unsubscribe = null;
    this.flatpickrInstance = null;
    this.renderToken = 0;
  }

  render() {
    return `
      <section class="container my-5">
        <h3 class="section-subtitle">Data Saham Harian</h3><p>Data historis saham BBRI. Sumber: <a href="https://finance.yahoo.com/quote/BBRI.JK/history" target="_blank" rel="noopener noreferrer">Yahoo Finance BBRI.JK</a>.</p>
        <p id="data-status-badge" class="data-status-bar" role="status"></p>
        <div id="data-error-banner" class="alert alert-danger" role="alert" hidden></div>
        <div id="pending-live-banner" class="alert alert-info" role="status" hidden></div>
        <form class="row g-3" id="predict-form" novalidate>
          <div class="col-md-6"><label class="form-label" for="datePicker">Tanggal observasi</label><input id="datePicker" name="tanggal" class="form-control" required readonly disabled></div>
          <div class="col-md-6"><label class="form-label" for="open">Open</label><div class="input-group has-validation"><span class="input-group-text">Rp.</span><input id="open" name="open" class="form-control" type="number" step="any" required disabled><div class="invalid-feedback"></div></div></div>
          <div class="col-md-6"><label class="form-label" for="high">High</label><div class="input-group has-validation"><span class="input-group-text">Rp.</span><input id="high" name="high" class="form-control" type="number" step="any" required disabled><div class="invalid-feedback"></div></div></div>
          <div class="col-md-6"><label class="form-label" for="low">Low</label><div class="input-group has-validation"><span class="input-group-text">Rp.</span><input id="low" name="low" class="form-control" type="number" step="any" required disabled><div class="invalid-feedback"></div></div></div>
          <div class="col-md-6"><label class="form-label" for="volume">Volume</label><div class="input-group has-validation"><input id="volume" name="volume" class="form-control" type="number" step="any" required disabled><span class="input-group-text">Lembar</span><div class="invalid-feedback"></div></div></div>
          <div class="col-md-6"><label class="form-label" for="adjusted_close">Adjusted Close</label><div class="input-group has-validation"><span class="input-group-text">Rp.</span><input id="adjusted_close" name="adjusted_close" class="form-control" type="number" step="any" required disabled><div class="invalid-feedback"></div></div></div>
          <div class="col-12"><div class="alert alert-info">Pilih tanggal observasi dan tinjau data sebelum mengirim.</div><div id="form-error-banner" class="alert alert-danger" role="alert" hidden></div>
          <div class="d-flex gap-2 align-items-center">
            <button class="btn btn-primary px-4" id="predict-button" type="submit" disabled>Kirim Data &amp; Lihat Estimasi</button>
            <button class="btn btn-danger d-flex align-items-center" id="reset-button" type="reset" disabled><i class="fa-solid fa-rotate-left me-1" aria-hidden="true"></i> Reset</button>
          </div></div>
        </form>
      </section>
      <div id="predict-result-container"></div>`;
  }

  mount(container) {
    this.element = typeof container === 'string' ? document.getElementById(container) : container;
    if (!this.element) return;
    this.element.innerHTML = this.render();
    this.element
      .querySelector('#predict-form')
      .addEventListener('submit', (event) => this.submit(event));
    this.element.querySelector('#predict-form').addEventListener('reset', (event) => {
      event.preventDefault();
      this.renderToken += 1;
      this.element.querySelectorAll('.is-invalid').forEach((input) => {
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
      });
      this.element.querySelectorAll('.invalid-feedback').forEach((feedback) => {
        feedback.textContent = '';
      });
      const errorBanner = this.element.querySelector('#form-error-banner');
      errorBanner.hidden = true;
      errorBanner.textContent = '';
      if (this.latestEligibleRow) {
        this.flatpickrInstance?.setDate(this.latestEligibleRow.Date, false);
        this.fillRowInputs(this.latestEligibleRow);
      }
      this.predictResult.unmount();
      this.element.querySelector('#predict-result-container').replaceChildren();
    });
    this.unsubscribe = this.dataContext.subscribeDataState((state) => this.updateState(state));
    this.updateState(this.dataContext.getDataState());
  }

  updateState(state) {
    this.state = state;
    const badge = this.element?.querySelector('#data-status-badge');
    const error = this.element?.querySelector('#data-error-banner');
    if (!badge) return;
    const data = state.processedData?.data ?? [];
    const first = data[0]?.Date;
    const last = data[data.length - 1]?.Date;
    badge.className = `data-status-badge--${state.status === 'error' ? 'error' : state.source || 'snapshot'}`;
    badge.textContent = state.processedData
      ? `Sumber: ${state.source} · Data ${first} – ${last}`
      : state.status === 'error'
        ? 'Data belum tersedia.'
        : 'Memuat data historis…';
    if (error) {
      error.hidden = state.status !== 'error';
      error.innerHTML =
        state.status === 'error'
          ? `${escapeHtml(state.error)} <button id="retry-fetch-btn" class="btn btn-sm btn-outline-danger" type="button">Coba lagi</button>`
          : '';
      error
        .querySelector('#retry-fetch-btn')
        ?.addEventListener('click', () => this.dataContext.refreshData());
    }
    let pending = this.element.querySelector('#pending-live-banner');
    pending.hidden = !state.pendingLiveData;
    pending.innerHTML = state.pendingLiveData
      ? `Data terbaru tersedia. <button id="apply-live-btn" class="btn btn-sm btn-outline-primary" type="button">Terapkan Data Terbaru</button>`
      : '';
    pending
      .querySelector('#apply-live-btn')
      ?.addEventListener('click', () => this.dataContext.applyPendingLiveData());
    const ready = Boolean(state.processedData?.data?.length);
    if (this.source !== state.source && ready) {
      this.source = state.source;
    }
    this.element
      .querySelectorAll('#predict-form input, #predict-button, #reset-button')
      .forEach((input) => {
        input.disabled = !ready;
      });
    if (ready && this.lastData !== state.processedData) {
      this.flatpickrInstance?.destroy();
      this.initDatePicker(data);
      this.lastData = state.processedData;
    }
  }

  initDatePicker(data) {
    const eligible = data.filter((row, index) => index >= 5 && row.Date);
    const picker = this.element.querySelector('#datePicker');
    if (!eligible.length || !picker) return;
    const rows = new Map(eligible.map((row) => [row.Date, row]));
    this.flatpickrInstance = setupDatePicker(
      picker,
      eligible.map((row) => row.Date),
      eligible[eligible.length - 1].Date,
      (date) => {
        const row = rows.get(date);
        if (!row) return;
        this.fillRowInputs(row);
      },
    );
    this.latestEligibleRow = eligible[eligible.length - 1];
    this.fillRowInputs(this.latestEligibleRow);
  }

  fillRowInputs(row) {
    for (const [name, value] of Object.entries({
      open: row.Open,
      high: row.High,
      low: row.Low,
      volume: row.Volume,
      adjusted_close: row.AdjustedClose,
    })) {
      this.element.querySelector(`[name="${name}"]`).value = value ?? '';
    }
  }

  async submit(event) {
    event.preventDefault();
    const form = this.element.querySelector('#predict-form');
    const raw = Object.fromEntries(new FormData(form));
    const validation = validateForm(raw, this.state?.processedData?.data);
    const numericPayload = {
      ...raw,
      open: Number(raw.open),
      high: Number(raw.high),
      low: Number(raw.low),
      volume: Number(raw.volume),
      adjusted_close: Number(raw.adjusted_close),
    };
    form.querySelectorAll('input[name]').forEach((input) => {
      const message = validation.errors?.[input.name];
      input.classList.toggle('is-invalid', Boolean(message));
      input.setAttribute('aria-invalid', String(Boolean(message)));
      input.parentElement.querySelector('.invalid-feedback').textContent = message || '';
    });
    const banner = form.querySelector('#form-error-banner');
    banner.hidden = validation.valid;
    banner.textContent = validation.valid ? '' : 'Periksa kembali data yang ditandai.';
    if (!validation.valid) {
      form.querySelector('.is-invalid')?.focus();
      return;
    }
    const token = ++this.renderToken;
    const button = form.querySelector('#predict-button');
    button.disabled = true;
    try {
      const result = await predict(numericPayload, this.state.processedData);
      if (token === this.renderToken && this.element?.isConnected) {
        this.predictResult.mount('predict-result-container', result);
      }
    } catch (exception) {
      banner.hidden = false;
      banner.textContent = exception.message;
    } finally {
      if (token === this.renderToken && button.isConnected) button.disabled = false;
    }
  }

  unmount() {
    this.renderToken += 1;
    this.flatpickrInstance?.destroy();
    this.unsubscribe?.();
    this.predictResult.unmount();
    if (this.element) this.element.innerHTML = '';
    this.element = null;
  }
}
