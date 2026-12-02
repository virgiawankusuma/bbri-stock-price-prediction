'use strict';

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );
}

function formatJakartaYmd(timestampSec) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(timestampSec * 1000));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function validateYahooPayload(payload) {
  if (payload?.chart?.error) return false;
  const result = payload?.chart?.result?.[0];
  const timestamps = result?.timestamp;
  const quote = result?.indicators?.quote?.[0];
  if (!result || result.meta?.symbol !== 'BBRI.JK') return false;
  if (!Array.isArray(timestamps) || timestamps.length < 1 || timestamps.length > 10000)
    return false;
  if (!timestamps.every((value) => Number.isFinite(value) && value > 0 && value <= 8.64e12))
    return false;
  const fields = ['open', 'high', 'low', 'close', 'volume'];
  if (
    !quote ||
    !fields.every(
      (field) => Array.isArray(quote[field]) && quote[field].length === timestamps.length,
    )
  )
    return false;
  const adjusted = result.indicators?.adjclose?.[0]?.adjclose;
  if (adjusted !== undefined && (!Array.isArray(adjusted) || adjusted.length !== timestamps.length))
    return false;
  let validRows = 0;
  for (let index = 0; index < timestamps.length; index += 1) {
    const values = fields.map((field) => quote[field][index]);
    values.push(adjusted === undefined ? quote.close[index] : adjusted[index]);
    if (values.every((value) => typeof value === 'number' && Number.isFinite(value) && value > 0))
      validRows += 1;
  }
  return validRows >= 6;
}

function historicalBBRIStockData(payload) {
  if (!validateYahooPayload(payload))
    throw new Error('Payload data saham BBRI tidak valid atau tidak lengkap.');
  const result = payload.chart.result[0];
  const quote = result.indicators.quote[0];
  const adjusted = result.indicators?.adjclose?.[0]?.adjclose;
  let df = result.timestamp
    .map((timestamp, index) => ({
      Date: formatJakartaYmd(timestamp),
      Open: quote.open[index],
      High: quote.high[index],
      Low: quote.low[index],
      Close: quote.close[index],
      Volume: quote.volume[index],
      AdjustedClose: adjusted === undefined ? quote.close[index] : adjusted[index],
    }))
    .filter((row) =>
      [row.Open, row.High, row.Low, row.Close, row.Volume, row.AdjustedClose].every(
        (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
      ),
    );
  df.sort((a, b) => a.Date.localeCompare(b.Date));
  if (df.some((row, index) => index > 0 && row.Date === df[index - 1].Date)) {
    throw new Error('Dataset mengandung tanggal observasi duplikat.');
  }
  if (df.length < 6) throw new Error('Dataset historis minimal harus memiliki 6 hari bursa valid.');
  for (let index = 0; index < df.length; index += 1) {
    for (let lag = 1; lag <= 3; lag += 1)
      df[index][`Close_Lag_${lag}`] = df[index - lag]?.Close ?? null;
    df[index].Daily_Return = index
      ? (df[index].Close - df[index - 1].Close) / df[index - 1].Close
      : null;
    for (const window of [7, 30]) {
      df[index][`MA_${window}`] =
        index >= window - 1
          ? df.slice(index - window + 1, index + 1).reduce((sum, row) => sum + row.Close, 0) /
            window
          : null;
    }
  }
  return { dateRange: { start: df[0].Date, end: df[df.length - 1].Date }, data: df };
}

function validateForm(rawFormData, processedData = []) {
  const errors = {};
  const values = {};
  for (const field of ['tanggal', 'open', 'high', 'low', 'volume', 'adjusted_close']) {
    const raw = rawFormData?.[field];
    if (raw === undefined || raw === null || String(raw).trim() === '') {
      errors[field] = `Field ${field} tidak boleh kosong.`;
      continue;
    }
    if (field === 'tanggal') {
      values[field] = String(raw).trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(values[field])) errors[field] = 'Format tanggal tidak valid.';
      continue;
    }
    const value = Number(String(raw).trim());
    values[field] = value;
    if (!Number.isFinite(value)) errors[field] = `Field ${field} harus berupa angka finite.`;
    else if (value <= 0) errors[field] = `Field ${field} harus lebih besar dari 0.`;
    else if (field === 'volume' && !Number.isInteger(value))
      errors[field] = 'Field volume harus berupa bilangan bulat.';
  }
  if (Number.isFinite(values.low) && Number.isFinite(values.high) && values.low > values.high)
    errors.high = 'Low tidak boleh lebih tinggi dari high.';
  if (
    Number.isFinite(values.open) &&
    Number.isFinite(values.low) &&
    Number.isFinite(values.high) &&
    !(values.low <= values.open && values.open <= values.high)
  )
    errors.open = 'Open harus berada di antara low dan high.';
  if (!errors.tanggal && Array.isArray(processedData) && processedData.length) {
    const idx = processedData.findIndex((row) => row.Date === values.tanggal);
    if (idx === -1) errors.tanggal = 'Tanggal tidak ditemukan dalam dataset historis BBRI.';
    else if (idx < 5)
      errors.tanggal = 'Pilih tanggal dengan minimal 5 hari perdagangan historis sebelumnya.';
  }
  return { valid: Object.keys(errors).length === 0, errors, values };
}

function evaluatePredictions(actualValues, predictedValues) {
  if (
    !Array.isArray(actualValues) ||
    !Array.isArray(predictedValues) ||
    actualValues.length === 0 ||
    actualValues.length !== predictedValues.length ||
    !actualValues.every((value) => Number.isFinite(value) && value > 0) ||
    !predictedValues.every(Number.isFinite)
  )
    throw new Error('Nilai aktual dan prediksi tidak valid.');
  const n = actualValues.length;
  const mse =
    actualValues.reduce((sum, actual, index) => sum + (predictedValues[index] - actual) ** 2, 0) /
    n;
  const mape =
    (actualValues.reduce(
      (sum, actual, index) => sum + Math.abs(actual - predictedValues[index]) / actual,
      0,
    ) *
      100) /
    n;
  return { mse, rmse: Math.sqrt(mse), mape, sampleCount: n };
}

function getActualPredictionPrice(result) {
  const labels = [];
  const actualPrices = [];
  const predictedPrices = [];
  for (let i = 1; i <= 5; i += 1) {
    const lag = result?.historicalData?.Previous_Data?.[`Lag_${i}`];
    const predicted = result?.predictedPreviousPrice?.[`Lag_${i}`];
    if (lag || predicted) {
      labels.push(lag?.Close?.date ?? predicted?.Close?.date ?? null);
      actualPrices.push(lag?.Close?.value ?? null);
      predictedPrices.push(predicted?.Close?.value ?? null);
    }
  }
  return { labels, actualPrices, predictedPrices };
}

module.exports = {
  escapeHtml,
  formatJakartaYmd,
  validateYahooPayload,
  historicalBBRIStockData,
  validateForm,
  evaluatePredictions,
  getActualPredictionPrice,
};
