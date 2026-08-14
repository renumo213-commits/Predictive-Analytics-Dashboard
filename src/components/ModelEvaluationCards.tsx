import React from 'react';
import { Target, TrendingUp, BarChart2 } from 'lucide-react';
import { ModelMetrics } from '../utils/sampleData';

interface ModelEvaluationCardsProps {
  metrics: ModelMetrics;
}

export const ModelEvaluationCards: React.FC<ModelEvaluationCardsProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="glass-card rounded-2xl p-5 border border-slate-800/80 hover:border-brand-500/30 transition">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <Target className="h-5 w-5 text-emerald-400" />
          </div>
          <h3 className="text-sm font-semibold text-slate-300">R² Score (Accuracy)</h3>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white">{(metrics.r2 * 100).toFixed(1)}%</span>
          <span className="text-xs text-emerald-400">Variance Explained</span>
        </div>
      </div>
      
      <div className="glass-card rounded-2xl p-5 border border-slate-800/80 hover:border-brand-500/30 transition">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <BarChart2 className="h-5 w-5 text-amber-400" />
          </div>
          <h3 className="text-sm font-semibold text-slate-300">Mean Absolute Error</h3>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white">${metrics.mae.toFixed(0)}</span>
          <span className="text-xs text-amber-400">Avg Off by</span>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5 border border-slate-800/80 hover:border-brand-500/30 transition">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
            <TrendingUp className="h-5 w-5 text-rose-400" />
          </div>
          <h3 className="text-sm font-semibold text-slate-300">Root Mean Sq. Error</h3>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-white">${metrics.rmse.toFixed(0)}</span>
          <span className="text-xs text-rose-400">Deviation</span>
        </div>
      </div>
    </div>
  );
};
