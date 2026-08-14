import React from 'react';
import { Sliders, Sparkles } from 'lucide-react';

interface ScenarioSimulatorProps {
  marketingMultiplier: number;
  setMarketingMultiplier: (val: number) => void;
  forecastDays: number;
  setForecastDays: (val: number) => void;
}

export const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({
  marketingMultiplier,
  setMarketingMultiplier,
  forecastDays,
  setForecastDays
}) => {
  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800/80 mb-6">
      <div className="border-b border-slate-800/80 pb-3 mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="h-4 w-4 text-brand-400" /> Scenario Simulator
          </h3>
          <p className="text-xs text-slate-400">Adjust parameters to simulate future forecast outcomes dynamically</p>
        </div>
        <div className="px-2 py-1 rounded bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold flex items-center gap-1.5">
          <Sparkles className="h-3 w-3" /> Live ML Prediction
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-semibold text-slate-300">Marketing Budget Multiplier</label>
            <span className="text-sm font-bold text-emerald-400">{marketingMultiplier.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.1"
            value={marketingMultiplier}
            onChange={(e) => setMarketingMultiplier(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1.5">
            <span>50% Budget (-50%)</span>
            <span>Current (1.0x)</span>
            <span>300% Budget (+200%)</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-end mb-2">
            <label className="text-xs font-semibold text-slate-300">Forecast Horizon</label>
            <span className="text-sm font-bold text-cyan-400">{forecastDays} Days</span>
          </div>
          <input
            type="range"
            min="7"
            max="90"
            step="1"
            value={forecastDays}
            onChange={(e) => setForecastDays(parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1.5">
            <span>1 Week</span>
            <span>1 Month</span>
            <span>1 Quarter</span>
          </div>
        </div>
      </div>
    </div>
  );
};
