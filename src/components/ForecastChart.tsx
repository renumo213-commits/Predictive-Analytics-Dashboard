import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line } from 'recharts';
import { DailyData } from '../utils/sampleData';

interface ForecastChartProps {
  data: DailyData[];
  forecast: DailyData[];
}

export const ForecastChart: React.FC<ForecastChartProps> = ({ data, forecast }) => {
  // Aggregate to weekly for better visualization readability
  const aggregatedData = useMemo(() => {
    const weekly: Record<string, { actual: number; predicted: number; count: number }> = {};
    
    // Process historical data
    data.forEach(d => {
      // Get week start string
      const date = new Date(d.date);
      date.setDate(date.getDate() - date.getDay());
      const weekStr = date.toISOString().split('T')[0];
      
      if (!weekly[weekStr]) weekly[weekStr] = { actual: 0, predicted: 0, count: 0 };
      weekly[weekStr].actual += d.revenue;
      weekly[weekStr].predicted += d.lrPredicted || 0;
      weekly[weekStr].count += 1;
    });
    
    // Process forecast data
    forecast.forEach(d => {
      const date = new Date(d.date);
      date.setDate(date.getDate() - date.getDay());
      const weekStr = date.toISOString().split('T')[0];
      
      if (!weekly[weekStr]) weekly[weekStr] = { actual: 0, predicted: 0, count: 0 };
      weekly[weekStr].predicted += d.lrPredicted || 0;
      weekly[weekStr].count += 1;
    });

    return Object.keys(weekly).sort().map(date => ({
      date,
      Actual: weekly[date].actual > 0 ? Math.round(weekly[date].actual) : null,
      Predicted: Math.round(weekly[date].predicted),
      IsForecast: weekly[date].actual === 0
    }));
  }, [data, forecast]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const isForecast = payload[0].payload.IsForecast;
      return (
        <div className="glass-panel p-3 rounded-xl border border-slate-700 shadow-xl text-xs space-y-1 z-50 relative">
          <p className="font-bold text-white mb-2">{label} {isForecast ? '(Forecast)' : ''}</p>
          {payload.map((entry: any, idx: number) => (
            entry.value && (
              <div key={idx} className="flex justify-between gap-4">
                <span style={{ color: entry.color }}>{entry.name}:</span>
                <span className="font-semibold text-white">${entry.value.toLocaleString()}</span>
              </div>
            )
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800/80 mb-6">
      <div className="mb-4">
        <h2 className="text-base font-bold text-white">Historical Actuals vs Forecast (Weekly)</h2>
        <p className="text-xs text-slate-400">Multiple Linear Regression Model Projection</p>
      </div>
      
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={aggregatedData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="#94a3b8" 
              fontSize={10} 
              tickMargin={10}
              tickFormatter={(val) => val.substring(0, 7)}
              minTickGap={30}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={10} 
              tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} 
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11, paddingTop: '10px' }} />
            
            <Line 
              type="monotone" 
              dataKey="Actual" 
              stroke="#10b981" 
              strokeWidth={2} 
              dot={false}
              activeDot={{ r: 4, fill: '#10b981' }} 
            />
            <Line 
              type="monotone" 
              dataKey="Predicted" 
              stroke="#d946ef" 
              strokeWidth={2} 
              strokeDasharray="5 5" 
              dot={false}
              activeDot={{ r: 4, fill: '#d946ef' }} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
