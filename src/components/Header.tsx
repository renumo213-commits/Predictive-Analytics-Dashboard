import React from 'react';
import { LineChart, Activity, Download } from 'lucide-react';

interface HeaderProps {
  onExport: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onExport }) => (
  <header className="sticky top-0 z-30 w-full glass-panel border-b border-slate-800/80 px-4 lg:px-8 py-3.5 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-500 p-0.5 shadow-lg shadow-brand-500/20">
        <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
          <LineChart className="h-5 w-5 text-brand-400" />
        </div>
      </div>
      <div>
        <h1 className="text-lg font-bold tracking-tight text-white">
          Predictive Analytics
        </h1>
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Activity className="h-3 w-3 text-emerald-400" />
          Time-Series Forecasting & Regression
        </p>
      </div>
    </div>
    
    <button
      onClick={onExport}
      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-600 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition"
    >
      <Download className="h-4 w-4 text-brand-400" />
      Export Forecast
    </button>
  </header>
);
