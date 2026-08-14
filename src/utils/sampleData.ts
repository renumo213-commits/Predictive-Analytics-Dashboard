export interface DailyData {
  date: string;
  dayOfWeek: number;
  month: number;
  dayOfYear: number;
  isWeekend: boolean;
  marketingSpend: number;
  revenue: number;
  // Predictions
  lrPredicted?: number;
}

export interface ModelMetrics {
  mae: number;
  rmse: number;
  r2: number;
}

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function gaussianRandom(rng: () => number, mean: number, std: number): number {
  const u1 = rng();
  const u2 = rng();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return mean + std * z;
}

export function generateHistoricalData(days: number = 730): DailyData[] {
  const rng = seededRandom(42);
  const data: DailyData[] = [];
  
  // Start date: 2 years ago
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  for (let i = 0; i < days; i++) {
    const current = new Date(startDate);
    current.setDate(current.getDate() + i);
    
    const dayOfWeek = current.getDay();
    const month = current.getMonth() + 1;
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    // Day of year approx
    const startOfYear = new Date(current.getFullYear(), 0, 0);
    const diff = current.getTime() - startOfYear.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

    // Marketing Spend
    let spend = Math.max(200, Math.min(1000, gaussianRandom(rng, 500, 100)));
    // Burst campaigns (approx 3% chance)
    if (rng() < 0.03) {
      spend += gaussianRandom(rng, 1500, 300);
    }

    // Revenue generation: Trend + Seasonality + ROI + Weekend
    const trend = 2000 + (i / days) * 2500;
    const seasonality = 1000 * Math.sin((2 * Math.PI * dayOfYear) / 365);
    const marketingROI = spend * (2.5 + rng());
    const weekendBoost = isWeekend ? 800 : 0;
    const noise = gaussianRandom(rng, 0, 400);

    const revenue = Math.max(0, trend + seasonality + marketingROI + weekendBoost + noise);

    data.push({
      date: current.toISOString().split('T')[0],
      dayOfWeek,
      month,
      dayOfYear,
      isWeekend,
      marketingSpend: Math.round(spend),
      revenue: Math.round(revenue)
    });
  }
  
  return data;
}
