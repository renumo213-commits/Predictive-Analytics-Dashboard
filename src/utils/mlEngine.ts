import { DailyData, ModelMetrics } from './sampleData';

// Basic Matrix Math for Multiple Linear Regression (OLS via Normal Equation)

function transpose(m: number[][]): number[][] {
  return m[0].map((_, colIndex) => m.map(row => row[colIndex]));
}

function multiply(a: number[][], b: number[][]): number[][] {
  const aRows = a.length, aCols = a[0].length, bCols = b[0].length;
  const res = Array(aRows).fill(0).map(() => Array(bCols).fill(0));
  for (let r = 0; r < aRows; ++r) {
    for (let c = 0; c < bCols; ++c) {
      for (let i = 0; i < aCols; ++i) {
        res[r][c] += a[r][i] * b[i][c];
      }
    }
  }
  return res;
}

function invert(matrix: number[][]): number[][] {
  const n = matrix.length;
  const a = matrix.map(r => [...r]);
  const i = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (r === c ? 1 : 0)));

  for (let c = 0; c < n; c++) {
    // Find pivot
    let pivotRow = c;
    for (let r = c + 1; r < n; r++) {
      if (Math.abs(a[r][c]) > Math.abs(a[pivotRow][c])) {
        pivotRow = r;
      }
    }

    // Swap
    if (pivotRow !== c) {
      [a[c], a[pivotRow]] = [a[pivotRow], a[c]];
      [i[c], i[pivotRow]] = [i[pivotRow], i[c]];
    }

    // Normalize
    const pivot = a[c][c];
    if (Math.abs(pivot) < 1e-10) continue; // Singular

    for (let j = 0; j < n; j++) {
      a[c][j] /= pivot;
      i[c][j] /= pivot;
    }

    // Eliminate
    for (let r = 0; r < n; r++) {
      if (r !== c) {
        const factor = a[r][c];
        for (let j = 0; j < n; j++) {
          a[r][j] -= factor * a[c][j];
          i[r][j] -= factor * i[c][j];
        }
      }
    }
  }
  return i;
}

export class LinearRegressionModel {
  private weights: number[] = [];

  // Features: [1 (bias), dayOfYearSin, dayOfWeek, isWeekend, marketingSpend, trend]
  private extractFeatures(d: DailyData, index: number, totalDays: number): number[] {
    const seasonality = Math.sin((2 * Math.PI * d.dayOfYear) / 365);
    const trend = index / totalDays;
    return [1, seasonality, d.dayOfWeek, d.isWeekend ? 1 : 0, d.marketingSpend, trend];
  }

  public fit(data: DailyData[]) {
    const X = data.map((d, i) => this.extractFeatures(d, i, data.length));
    const y = data.map(d => [d.revenue]);

    const Xt = transpose(X);
    const XtX = multiply(Xt, X);
    const XtX_inv = invert(XtX);
    const XtY = multiply(Xt, y);
    const w = multiply(XtX_inv, XtY);
    
    this.weights = w.map(r => r[0]);
  }

  public predict(d: DailyData, index: number, totalDays: number): number {
    const features = this.extractFeatures(d, index, totalDays);
    return features.reduce((sum, val, i) => sum + val * this.weights[i], 0);
  }
}

export function evaluateModel(yTrue: number[], yPred: number[]): ModelMetrics {
  const n = yTrue.length;
  let maeSum = 0, mseSum = 0;
  
  const meanY = yTrue.reduce((a, b) => a + b, 0) / n;
  let ssTot = 0, ssRes = 0;

  for (let i = 0; i < n; i++) {
    const err = yTrue[i] - yPred[i];
    maeSum += Math.abs(err);
    mseSum += err * err;
    ssTot += (yTrue[i] - meanY) ** 2;
    ssRes += err * err;
  }

  return {
    mae: maeSum / n,
    rmse: Math.sqrt(mseSum / n),
    r2: 1 - (ssRes / (ssTot || 1))
  };
}
