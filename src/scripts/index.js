import '../styles/main.css';
import '../styles/responsives.css';
import App from './pages/app';
import { historicalBBRIStockData } from './utils/get_historical_data';

let state = {
  status: 'loading',
  source: null,
  fetchedAt: null,
  processedData: null,
  error: null,
};
const listeners = new Set();
const publish = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener(state));
};
const getDataState = () => state;
const subscribeDataState = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const activate = (processedData, source, fetchedAt) =>
  publish({ status: 'ready', source, fetchedAt, processedData, error: null });

async function loadBundledData() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  publish({ status: 'loading', error: null });
  try {
    const response = await fetch(new URL('data/BBRI.json', document.baseURI).href, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Bundled data gagal: ${response.status}`);
    const payload = await response.json();
    const processedData = historicalBBRIStockData(payload);
    activate(processedData, 'bundled', null);
  } catch (error) {
    publish({ status: 'error', error: error.message });
  } finally {
    clearTimeout(timeout);
  }
}

const dataContext = {
  getDataState,
  subscribeDataState,
  refreshData: loadBundledData,
  retryFetch: loadBundledData,
};

document.addEventListener('DOMContentLoaded', () => {
  const app = new App({
    content: document.getElementById('main-content'),
    skipLinkButton: document.getElementById('skip-link'),
    dataContext,
  });
  app.renderPage();
  window.addEventListener('hashchange', () => app.renderPage());
  try {
    localStorage.removeItem('bbri_pred_v1_dataset');
  } catch {}
  loadBundledData();
});
