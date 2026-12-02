import '../styles/main.css';
import '../styles/responsives.css';
import App from './pages/app';
import { historicalBBRIStockData } from './utils/get_historical_data';

const STORAGE_KEY = 'bbri_pred_v1_dataset';
const MAX_AGE = 24 * 60 * 60 * 1000;
let state = {
  status: 'loading',
  source: null,
  fetchedAt: null,
  processedData: null,
  pendingLiveData: null,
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
const fresh = (record) => {
  const time = Date.parse(record?.fetchedAt);
  return (
    record?.schemaVersion === 1 &&
    record.origin === 'yahoo' &&
    Number.isFinite(time) &&
    time <= Date.now() &&
    Date.now() - time <= MAX_AGE
  );
};
function readCache() {
  try {
    const record = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return fresh(record) ? record : null;
  } catch {
    return null;
  }
}
function saveCache(record) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {}
}
const activate = (processedData, source, fetchedAt) =>
  publish({ status: 'ready', source, fetchedAt, processedData, error: null });
async function refreshData() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const start = Math.floor(new Date('2022-01-01T00:00:00Z').getTime() / 1000);
    const end = Math.floor(Date.now() / 1000);
    const yahoo = `https://query1.finance.yahoo.com/v8/finance/chart/BBRI.JK?interval=1d&includeAdjustedClose=true&period1=${start}&period2=${end}`;
    const response = await fetch(
      `https://api.allorigins.win/raw?url=${encodeURIComponent(yahoo)}`,
      { signal: controller.signal },
    );
    if (!response.ok) throw new Error(`Yahoo fetch gagal: ${response.status}`);
    const payload = await response.json();
    const processedData = historicalBBRIStockData(payload);
    const record = {
      schemaVersion: 1,
      origin: 'yahoo',
      fetchedAt: new Date().toISOString(),
      payload,
    };
    saveCache(record);
    if (!state.processedData) activate(processedData, 'live', record.fetchedAt);
    else publish({ pendingLiveData: { processedData, fetchedAt: record.fetchedAt } });
  } catch (error) {
    publish({ error: error.message });
  } finally {
    clearTimeout(timeout);
  }
}
function applyPendingLiveData() {
  if (!state.pendingLiveData) return;
  activate(state.pendingLiveData.processedData, 'live', state.pendingLiveData.fetchedAt);
  publish({ pendingLiveData: null });
}
const dataContext = {
  getDataState,
  subscribeDataState,
  refreshData,
  retryFetch: refreshData,
  applyPendingLiveData,
};

document.addEventListener('DOMContentLoaded', () => {
  const app = new App({
    content: document.getElementById('main-content'),
    skipLinkButton: document.getElementById('skip-link'),
    dataContext,
  });
  app.renderPage();
  window.addEventListener('hashchange', () => app.renderPage());
  let cached = readCache();
  if (cached) {
    try {
      activate(historicalBBRIStockData(cached.payload), 'cache', cached.fetchedAt);
    } catch {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      cached = null;
    }
  }
  if (!cached) {
    fetch(new URL('data/BBRI.json', document.baseURI).href)
      .then((response) => {
        if (!response.ok) throw new Error(`Bundled data gagal: ${response.status}`);
        return response.json();
      })
      .then((payload) => activate(historicalBBRIStockData(payload), 'bundled', null))
      .catch((error) => publish({ status: 'error', error: error.message }));
    refreshData();
  }
});
