import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { ModelEvaluationCards } from './components/ModelEvaluationCards';
import { ForecastChart } from './components/ForecastChart';
import { ScenarioSimulator } from './components/ScenarioSimulator';
import { FeatureImportance } from './components/FeatureImportance';

import { DailyData, generateHistoricalData, ModelMetrics } from './utils/sampleData';
import { LinearRegressionModel, evaluateModel } from './utils/mlEngine';

const App: React.FC = () => {
  const [historicalData, setHistoricalData] = useState<DailyData[]>([]);
  const [forecastData, setForecastData] = useState<DailyData[]>([]);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  
  // Simulator state
  const [marketingMultiplier, setMarketingMultiplier] = useState(1.0);
  const [forecastDays, setForecastDays] = useState(30);

  const model = useMemo(() => new LinearRegressionModel(), []);

  // Initialize data and train model
  useEffect(() => {
    const data = generateHistoricalData(730); // 2 years
    
    // Train model on historical data
    model.fit(data);
    
    // Evaluate and set predictions on training set
    const yTrue: number[] = [];
    const yPred: number[] = [];
    
    const dataWithPreds = data.map((d, i) => {
      const pred = model.predict(d, i, data.length);
      yTrue.push(d.revenue);
      yPred.push(pred);
      return { ...d, lrPredicted: pred };
    });

    setHistoricalData(dataWithPreds);
    setMetrics(evaluateModel(yTrue, yPred));
  }, [model]);

  // Generate Forecast based on simulator parameters
  useEffect(() => {
    if (historicalData.length === 0) return;
    
    const lastDate = new Date(historicalData[historicalData.length - 1].date);
    const avgMarketing = historicalData.reduce((s, d) => s + d.marketingSpend, 0) / historicalData.length;
    
    const newForecast: DailyData[] = [];
    
    for (let i = 1; i <= forecastDays; i++) {
      const current = new Date(lastDate);
      current.setDate(current.getDate() + i);
      
      const dayOfWeek = current.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      
      const startOfYear = new Date(current.getFullYear(), 0, 0);
      const diff = current.getTime() - startOfYear.getTime();
      const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
      
      const simulatedSpend = avgMarketing * marketingMultiplier;
      
      const pseudoData: DailyData = {
        date: current.toISOString().split('T')[0],
        dayOfWeek,
        month: current.getMonth() + 1,
        dayOfYear,
        isWeekend,
        marketingSpend: simulatedSpend,
        revenue: 0 // unknown
      };
      
      // index continues from historical length
      const pred = model.predict(pseudoData, historicalData.length + i, historicalData.length);
      pseudoData.lrPredicted = Math.max(0, pred);
      
      newForecast.push(pseudoData);
    }
    
    setForecastData(newForecast);
  }, [historicalData, marketingMultiplier, forecastDays, model]);

  const handleExport = () => {
    const headers = ['Date', 'ActualRevenue', 'PredictedRevenue', 'IsForecast'];
    const rows = [headers.join(',')];
    
    historicalData.forEach(d => {
      rows.push([d.date, d.revenue, Math.round(d.lrPredicted || 0), 'FALSE'].join(','));
    });
    
    forecastData.forEach(d => {
      rows.push([d.date, '', Math.round(d.lrPredicted || 0), 'TRUE'].join(','));
    });
    
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `predictive_forecast_${forecastDays}d.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-10">
      <Header onExport={handleExport} />
      
      <main className="max-w-[1400px] mx-auto px-4 lg:px-8 mt-6">
        {metrics && <ModelEvaluationCards metrics={metrics} />}
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ForecastChart data={historicalData} forecast={forecastData} />
          </div>
          <div className="space-y-6">
            <ScenarioSimulator 
              marketingMultiplier={marketingMultiplier}
              setMarketingMultiplier={setMarketingMultiplier}
              forecastDays={forecastDays}
              setForecastDays={setForecastDays}
            />
            <FeatureImportance />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
