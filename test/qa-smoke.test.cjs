'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const helpers = require('../src/scripts/utils/core-helpers.cjs');

function fixture(count = 7, dates) {
  const timestamp =
    dates ?? Array.from({ length: count }, (_, index) => 1704067200 + index * 86400);
  const values = Array.from({ length: timestamp.length }, (_, index) => index + 100);
  return {
    chart: {
      result: [
        {
          meta: { symbol: 'BBRI.JK' },
          timestamp,
          indicators: {
            quote: [{ open: values, high: values, low: values, close: values, volume: values }],
            adjclose: [{ adjclose: values }],
          },
        },
      ],
    },
  };
}

describe('core helpers', () => {
  it('escapes HTML and handles common values', () => {
    assert.equal(helpers.escapeHtml(`<>&"'`), '&lt;&gt;&amp;&quot;&#39;');
    assert.equal(helpers.escapeHtml(null), '');
    assert.equal(helpers.escapeHtml(42), '42');
    assert.equal(helpers.escapeHtml('normal'), 'normal');
  });
  it('validates Yahoo payload completeness', () => {
    assert.equal(helpers.validateYahooPayload(fixture()), true);
    const error = fixture();
    error.chart.error = { code: 'bad' };
    assert.equal(helpers.validateYahooPayload(error), false);
    const symbol = fixture();
    symbol.chart.result[0].meta.symbol = 'OTHER';
    assert.equal(helpers.validateYahooPayload(symbol), false);
    const missingSymbol = fixture();
    delete missingSymbol.chart.result[0].meta.symbol;
    assert.equal(helpers.validateYahooPayload(missingSymbol), false);
    const extremeTimestamp = fixture();
    extremeTimestamp.chart.result[0].timestamp[0] = 1e20;
    assert.equal(helpers.validateYahooPayload(extremeTimestamp), false);
    const mismatch = fixture();
    mismatch.chart.result[0].indicators.quote[0].open.pop();
    assert.equal(helpers.validateYahooPayload(mismatch), false);
    const short = fixture(5);
    assert.equal(helpers.validateYahooPayload(short), false);
    assert.equal(helpers.validateYahooPayload(fixture(10001)), false);
  });
  it('transforms authentic data, sorts dates and rejects duplicates', () => {
    const data = fixture(
      6,
      [1704067200, 1704153600, 1704240000, 1704326400, 1704412800, 1704499200],
    );
    data.chart.result[0].timestamp.reverse();
    assert.deepEqual(
      helpers.historicalBBRIStockData(data).data.map((row) => row.Date),
      [...helpers.historicalBBRIStockData(data).data.map((row) => row.Date)].sort(),
    );
    assert.equal(helpers.historicalBBRIStockData(fixture(6)).data[0].Close, 100);
    assert.throws(() => helpers.historicalBBRIStockData(fixture(5)), /Payload data/);
    assert.throws(
      () => helpers.historicalBBRIStockData(fixture(6, Array(6).fill(1704067200))),
      /duplikat/,
    );
    assert.equal(helpers.formatJakartaYmd(1704067200), '2024-01-01');
  });
  it('validates form values and date history', () => {
    const data = Array.from({ length: 7 }, (_, index) => ({ Date: `2024-01-0${index + 1}` }));
    const form = {
      tanggal: data[5].Date,
      open: '10',
      high: '12',
      low: '9',
      volume: '100',
      adjusted_close: '20',
    };
    assert.equal(helpers.validateForm(form, data).valid, true);
    for (const field of ['open', 'high', 'low', 'volume', 'adjusted_close'])
      assert.equal(helpers.validateForm({ ...form, [field]: '0' }).valid, false);
    assert.equal(helpers.validateForm({ ...form, open: '' }).valid, false);
    for (const value of ['NaN', 'Infinity'])
      assert.equal(helpers.validateForm({ ...form, volume: value }).valid, false);
    assert.equal(helpers.validateForm({ ...form, volume: '1.5' }).valid, false);
    assert.equal(helpers.validateForm({ ...form, low: '13' }).valid, false);
    assert.equal(helpers.validateForm({ ...form, open: '13' }).valid, false);
    assert.equal(
      helpers.validateForm({ ...form, tanggal: '2024-02-01' }, data).errors.tanggal,
      'Tanggal tidak ditemukan dalam dataset historis BBRI.',
    );
    assert.equal(helpers.validateForm({ ...form, tanggal: data[4].Date }, data).valid, false);
  });
  it('evaluates predictions without scaling and rejects invalid inputs', () => {
    const result = helpers.evaluatePredictions([10, 20], [12, 18]);
    assert.equal(result.mse, 4);
    assert.equal(result.rmse, 2);
    assert.ok(Math.abs(result.mape - 15) < 1e-12);
    assert.equal(result.sampleCount, 2);
    assert.throws(() => helpers.evaluatePredictions([0], [1]));
    assert.throws(() => helpers.evaluatePredictions([1], [Infinity]));
  });
  it('keeps lag records paired when values are missing', () => {
    const actual = {
      Lag_1: { Close: { date: 'd1', value: 10 } },
      Lag_2: { Close: { date: 'd2', value: 9 } },
    };
    const predicted = { Lag_1: { Close: { date: 'd1', value: 11 } } };
    assert.deepEqual(
      helpers.getActualPredictionPrice({
        historicalData: { Previous_Data: actual },
        predictedPreviousPrice: predicted,
      }),
      { labels: ['d1', 'd2'], actualPrices: [10, 9], predictedPrices: [11, null] },
    );
  });
});
