import React from 'react';
import { BarChart3, TrendingUp, HelpCircle, Activity, Star } from 'lucide-react';
import { GameRecord } from '../types';

interface StatsDashboardProps {
  historyList: GameRecord[];
}

export default function StatsDashboard({ historyList }: StatsDashboardProps) {
  // If there are no items, display basic mock metrics
  const totalRounds = historyList.length || 1;

  // 1. Color analytics
  let greenCount = 0;
  let redCount = 0;
  let violetCount = 0;

  historyList.forEach((r) => {
    if (r.colors.includes('green')) greenCount++;
    if (r.colors.includes('red')) redCount++;
    if (r.colors.includes('violet')) violetCount++;
  });

  const greenPercent = Math.round((greenCount / totalRounds) * 100) || 45;
  const redPercent = Math.round((redCount / totalRounds) * 100) || 45;
  const violetPercent = Math.round((violetCount / totalRounds) * 100) || 10;

  // 2. Size analytics (Big vs Small)
  const bigCount = historyList.filter((r) => r.size === 'Big').length;
  const smallCount = historyList.filter((r) => r.size === 'Small').length;

  const bigPercent = Math.round((bigCount / totalRounds) * 100) || 50;
  const smallPercent = 100 - bigPercent || 50;

  // 3. Hot vs Cold Numbers
  const numberFrequencies: { [num: number]: number } = {};
  for (let i = 0; i < 10; i++) numberFrequencies[i] = 0;

  historyList.forEach((r) => {
    numberFrequencies[r.number] = (numberFrequencies[r.number] || 0) + 1;
  });

  // Sort numbers by frequency to determine Hot / Cold lists
  const sortedNumbers = Object.entries(numberFrequencies)
    .map(([num, freq]) => ({ num: parseInt(num), freq }))
    .sort((a, b) => b.freq - a.freq);

  // If we have history, fetch top 3 hot, bottom 3 cold
  const hotNumbers = sortedNumbers.slice(0, 3).map((item) => item.num);
  const coldNumbers = sortedNumbers.slice(-3).map((item) => item.num);

  return (
    <div id="stats-dashboard-container" className="mx-3 bg-[#171821] border border-white/5 rounded-3xl p-5 shadow-xl relative overflow-hidden select-none">
      {/* Title block */}
      <h3 className="section-title flex items-center gap-1.5 text-xs text-yellow-500 font-extrabold uppercase tracking-widest mb-4 border-b border-white/10 pb-2.5">
        <Activity className="w-4 h-4 text-yellow-450 animate-pulse" />
        Probability Trends & Distribution
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Color Frequencies Panel */}
        <div className="bg-black/35 rounded-2xl p-4 border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
            <span>Color Drawn Distribution</span>
            <span className="font-mono text-[9px] text-yellow-400 bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/15">Real-Time</span>
          </div>

          <div className="flex flex-col gap-3">
            {/* Green slider */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-[#00E676] flex items-center gap-1">🟢 Green</span>
                <span className="font-mono">{greenPercent}%</span>
              </div>
              <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden">
                <div className="bg-[#00E676] h-full rounded-full transition-all duration-550" style={{ width: `${greenPercent}%` }} />
              </div>
            </div>

            {/* Red slider */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-[#FF1744] flex items-center gap-1">🔴 Red</span>
                <span className="font-mono">{redPercent}%</span>
              </div>
              <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden">
                <div className="bg-[#FF1744] h-full rounded-full transition-all duration-550" style={{ width: `${redPercent}%` }} />
              </div>
            </div>

            {/* Violet slider */}
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span className="text-purple-400 flex items-center gap-1">🟣 Violet</span>
                <span className="font-mono">{violetPercent}%</span>
              </div>
              <div className="w-full bg-black/40 h-2.5 rounded-full overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full transition-all duration-550" style={{ width: `${violetPercent}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Big vs Small percentages and Hot/Cold panel */}
        <div className="flex flex-col gap-3.5">
          {/* Big Vs Small Ratio Slider */}
          <div className="bg-black/35 rounded-2xl p-4 border border-white/5">
            <div className="flex justify-between mb-2.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
              <span>Size Ratio (Big vs Small)</span>
              <span className="font-mono text-xs">{bigPercent}% Big : {smallPercent}% Small</span>
            </div>
            
            {/* Split Bar */}
            <div className="w-full h-4.5 bg-black/40 rounded-full overflow-hidden flex p-0.5 border border-white/5">
              <div className="bg-gradient-to-r from-orange-400 to-amber-500 h-full rounded-l-full transition-all duration-550" style={{ width: `${bigPercent}%` }} />
              <div className="bg-gradient-to-r from-blue-400 to-indigo-505 h-full rounded-r-full transition-all duration-550 flex-1" />
            </div>
            <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1 px-1.5 font-bold uppercase tracking-wider">
              <span>BIG [5-9]</span>
              <span>SMALL [0-4]</span>
            </div>
          </div>

          {/* Hot & Cold Lucky Numbers */}
          <div className="grid grid-cols-2 gap-3">
            {/* Hot Panel */}
            <div className="bg-rose-500/5 p-3 rounded-2xl border border-rose-500/20 text-left">
              <span className="text-[10px] text-rose-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5 mb-2">
                <Star className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20 animate-pulse" /> Hot digits
              </span>
              <div className="flex gap-2">
                {hotNumbers.map((num) => (
                  <div
                    key={num.toString()}
                    className="w-7.5 h-7.5 rounded-full bg-black/40 border border-rose-500/30 text-rose-400 font-extrabold font-mono text-sm flex items-center justify-center shadow-md shadow-rose-950/20"
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>

            {/* Cold Panel */}
            <div className="bg-cyan-500/5 p-3 rounded-2xl border border-cyan-500/20 text-left">
              <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5 mb-2">
                <Star className="w-3.5 h-3.5 text-cyan-500 fill-cyan-500/20 animate-pulse" /> Cold digits
              </span>
              <div className="flex gap-2">
                {coldNumbers.map((num) => (
                  <div
                    key={num.toString()}
                    className="w-7.5 h-7.5 rounded-full bg-black/40 border border-cyan-500/30 text-cyan-400 font-extrabold font-mono text-sm flex items-center justify-center shadow-md shadow-cyan-950/20"
                  >
                    {num}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
