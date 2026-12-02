import * as tf from '@tensorflow/tfjs';
import helpers from './core-helpers.cjs';
import { formatDisplayDateId } from './index';

export const validateForm = helpers.validateForm;
export const evaluatePredictions = helpers.evaluatePredictions;

export async function predict(formData, processedResult) {
  const processedData = processedResult?.data;
  const validation = validateForm(formData, processedData);
  if (!validation.valid) throw new Error(Object.values(validation.errors)[0]);
  const lastRowIndex = processedData.findIndex((row) => row.Date === validation.values.tanggal);
  if (lastRowIndex < 5)
    throw new Error('Pilih tanggal dengan minimal 5 hari perdagangan historis sebelumnya.');
  const target = processedData[lastRowIndex];
  const lagRows = Array.from({ length: 5 }, (_, index) => processedData[lastRowIndex - index - 1]);
  const features = (row) => [row.Open, row.High, row.Low, row.Volume, row.AdjustedClose];
  const modelUrl = new URL('model/tfjs_model_json/model.json', document.baseURI).href;
  const model = await tf.loadGraphModel(modelUrl);
  try {
    const predictions = tf.tidy(() => {
      const inputTensor = tf.tensor2d(
        [
          [
            validation.values.open,
            validation.values.high,
            validation.values.low,
            validation.values.volume,
            validation.values.adjusted_close,
          ],
        ],
        [1, 5],
      );
      const inputTensorLag = tf.tensor2d(lagRows.map(features), [5, 5]);
      const current = model.predict(inputTensor).dataSync()[0];
      const lag = Array.from(model.predict(inputTensorLag).dataSync());
      return { current, lag };
    });
    const predictedPreviousPrice = Object.fromEntries(
      lagRows.map((row, index) => [
        `Lag_${index + 1}`,
        { Close: { date: row.Date, value: predictions.lag[index] } },
      ]),
    );
    const historicalData = {
      Dataset_Range: { value: processedResult.dateRange },
      Date: { value: target.Date, date: target.Date },
      Open: { value: target.Open, date: target.Date },
      High: { value: target.High, date: target.Date },
      Low: { value: target.Low, date: target.Date },
      Close: { value: target.Close, date: target.Date },
      Volume: { value: target.Volume, date: target.Date },
      Adjusted_Close: { value: target.AdjustedClose, date: target.Date },
      Previous_Data: Object.fromEntries(
        lagRows.map((row, index) => [
          `Lag_${index + 1}`,
          Object.fromEntries(
            ['Open', 'High', 'Low', 'Close', 'Volume', 'AdjustedClose'].map((key) => [
              key === 'AdjustedClose' ? 'Adjusted_Close' : key,
              { value: row[key], date: row.Date },
            ]),
          ),
        ]),
      ),
      Daily_Return: { value: target.Daily_Return, date: target.Date },
      MA_7: { value: target.MA_7, date: target.Date },
      MA_30: { value: target.MA_30, date: target.Date },
    };
    const actual = lagRows.map((row) => row.Close);
    const evaluation = helpers.evaluatePredictions(actual, predictions.lag);
    const value = predictions.current;
    const change = value - validation.values.adjusted_close;
    return {
      predictedPrice: {
        observationDate: formatDisplayDateId(formData.tanggal),
        predictedDate: formatDisplayDateId(formData.tanggal),
        value,
        direction: change >= 0 ? 'up' : 'down',
        change: Number(change.toFixed(2)),
        percentageChange: Number(((change / validation.values.adjusted_close) * 100).toFixed(2)),
      },
      predictedPreviousPrice,
      historicalData,
      evaluation,
    };
  } finally {
    model.dispose();
  }
}
