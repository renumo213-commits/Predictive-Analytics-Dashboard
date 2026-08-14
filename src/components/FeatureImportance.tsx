import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PieChart } from 'lucide-react';

export const FeatureImportance: React.FC = () => {
  // Static representation of relative feature importance from standard ML models for this dataset
  const data = [
    { name: 'Trend (Growth)', value: 45, color: '#10b981' },
    { name: 'Marketing Spend', value: 25, color: '#d946ef' },
    { name: 'Seasonality', value: 20, color: '#06b6d4' },
    { name: 'Weekend Boost', value: 7, color: '#f59e0b' },
    { name: 'Noise (Unexplained)', value: 3, color: '#64748b' }
  ];

  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800/80 mb-6">
      <div className="border-b border-slate-800/80 pb-3 mb-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <PieChart className="h-4 w-4 text-emerald-400" /> Key Revenue Drivers
        </h3>
        <p className="text-xs text-slate-400">Relative impact of features on the prediction model</p>
      </div>
      
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.3} />
            <XAxis type="number" stroke="#94a3b8" fontSize={10} hide />
            <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} width={110} />
            <Tooltip 
              formatter={(value: number) => [`${value}%`, 'Importance']}
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
