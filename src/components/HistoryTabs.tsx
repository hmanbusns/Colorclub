import React, { useState } from 'react';
import { History, NotebookTabs, LineChart as ChartIcon, Trophy, Circle, Play } from 'lucide-react';
import { GameRecord, BetRecord, TimeframeType } from '../types';
import { playSound } from '../utils/audio';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface HistoryTabsProps {
  timeframe: TimeframeType;
  historyList: GameRecord[];
  myBetsList: BetRecord[];
}

export default function HistoryTabs({ timeframe, historyList, myBetsList }: HistoryTabsProps) {
  const [activeTab, setActiveTab] = useState<'records' | 'mybets' | 'trend'>('records');

  // Filter history and mybets for the active timeframe
  const filteredHistory = historyList.filter((item) => item.timeframe === timeframe).slice(0, 15);
  const filteredMyBets = myBetsList.filter((item) => item.timeframe === timeframe).slice(0, 15);

  // Parse history into a data structure suitable for Recharts line chart
  const trendChartData = [...historyList]
    .filter((item) => item.timeframe === timeframe)
    .slice(0, 12)
    .reverse() // Chronological order
    .map((record) => ({
      periodShort: record.period.slice(-4), // Truncate to save horizontal chart space
      number: record.number,
      size: record.size,
    }));

  const handleTabChange = (tab: 'records' | 'mybets' | 'trend') => {
    playSound('click');
    setActiveTab(tab);
  };

  // Helper colors mapping
  const resolveCircleColor = (colorName: 'red' | 'green' | 'violet') => {
    if (colorName === 'green') return 'bg-[#00E676]';
    if (colorName === 'red') return 'bg-[#FF1744]';
    return 'bg-purple-500';
  };

  const getBilliardBallColor = (num: number) => {
    if (num === 0) return 'from-purple-500 via-rose-500 to-purple-500 text-white';
    if (num === 5) return 'from-purple-500 via-emerald-500 to-purple-500 text-black';
    return [1, 3, 7, 9].includes(num) ? 'from-emerald-500 to-green-600 text-black' : 'from-rose-500 to-red-650 text-white';
  };

  return (
    <div id="game-history-tabs-container" className="mx-3 mt-6 bg-[#171821] border border-white/5 rounded-3xl p-5 shadow-xl text-sm select-none">
      {/* Top selection bar */}
      <div className="flex gap-2.5 mb-5 border-b border-white/10 pb-4">
        <button
          id="tab-btn-records"
          onClick={() => handleTabChange('records')}
          className={`flex-1 py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'records'
              ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/15 font-black'
              : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
          }`}
        >
          <History className="w-4 h-4" />
          Game Record
        </button>

        <button
          id="tab-btn-mybets"
          onClick={() => handleTabChange('mybets')}
          className={`flex-1 py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'mybets'
              ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/15 font-black'
              : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
          }`}
        >
          <NotebookTabs className="w-4 h-4" />
          My Bets
        </button>

        <button
          id="tab-btn-trend"
          onClick={() => handleTabChange('trend')}
          className={`flex-1 py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'trend'
              ? 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/15 font-black'
              : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
          }`}
        >
          <ChartIcon className="w-4 h-4" />
          Trend Chart
        </button>
      </div>

      {/* GAME HISTORY RECORDS LIST */}
      {activeTab === 'records' && (
        <div id="game-records-subpanel" className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/15 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">
                <th className="py-3 px-2">Period ID</th>
                <th className="py-3 px-2 text-center">Number</th>
                <th className="py-3 px-2 text-center">Big/Small</th>
                <th className="py-3 px-2 text-right">Color drawn</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-500 font-bold">
                    No historic results recorded. Waiting for first period countdown...
                  </td>
                </tr>
              ) : (
                filteredHistory.map((item) => (
                  <tr key={item.period} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-2 font-mono text-xs text-white font-bold">#{item.period}</td>
                    <td className="py-3 px-2 text-center">
                      <div className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-extrabold text-xs bg-gradient-to-br shadow-md ${getBilliardBallColor(item.number)}`}>
                        {item.number}
                      </div>
                    </td>
                    <td className="py-3 px-2 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase ${
                        item.size === 'Big' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/25' : 'bg-blue-500/10 text-blue-400 border border-blue-500/25'
                      }`}>
                        {item.size}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <div className="inline-flex gap-1">
                        {item.colors.map((c) => (
                          <div key={c} className={`w-2.5 h-2.5 rounded-full ${resolveCircleColor(c)} shadow shadow-black/80`} />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* MY BETS HISTORY SUBPANEL */}
      {activeTab === 'mybets' && (
        <div id="my-bets-records-subpanel" className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/15 text-[10px] font-extrabold text-gray-400 uppercase tracking-widest">
                <th className="py-3 px-2">Period ID</th>
                <th className="py-3 px-2 text-center">Prediction</th>
                <th className="py-3 px-2 text-center">Bet money</th>
                <th className="py-3 px-2 text-right">Status / Net</th>
              </tr>
            </thead>
            <tbody>
              {filteredMyBets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-gray-500 font-bold">
                    No active rounds recorded. Make standard selections to place bets!
                  </td>
                </tr>
              ) : (
                filteredMyBets.map((bet) => (
                  <tr key={bet.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-2 font-mono text-xs text-white font-bold">#{bet.period}</td>
                    <td className="py-3 px-2 text-center">
                      <span className="bg-white/5 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase text-yellow-400 border border-white/10">
                        {bet.selection.label}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-xs text-slate-300 font-bold">
                      ₹{bet.totalBet.toLocaleString()}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {bet.status === 'pending' ? (
                        <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-lg animate-pulse uppercase">
                          Pending
                        </span>
                      ) : bet.status === 'won' ? (
                        <div className="flex flex-col text-right">
                          <span className="text-xs font-black text-[#00E676] font-mono leading-none flex items-center justify-end gap-0.5 animate-pulse">
                            Won +₹{(bet.payout || 0).toLocaleString()}
                          </span>
                          <span className="text-[9px] text-zinc-500 font-bold mt-1">Outcome: {bet.outcomeNumber}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col text-right">
                          <span className="text-xs font-bold text-[#FF1744] font-mono leading-none">
                            Lost -₹{bet.totalBet.toLocaleString()}
                          </span>
                          <span className="text-[9px] text-zinc-500 font-bold mt-1">Outcome: {bet.outcomeNumber}</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* RECHARTS TREND LINE CHART */}
      {activeTab === 'trend' && (
        <div id="trend-recharts-subpanel" className="pt-2 text-center">
          <p className="text-[10.5px] text-slate-400 font-bold uppercase tracking-widest mb-3.5 flex items-center justify-center gap-1.5 leading-none">
            <Trophy className="w-4 h-4 text-yellow-450 fill-yellow-500/10" /> 12-Period Drawn Trajectory Chart (Number Trends)
          </p>

          {trendChartData.length < 2 ? (
            <div className="py-12 text-zinc-500 font-bold text-xs">
              Need at least 2 rounds of game entries to render trace curves...
            </div>
          ) : (
            <div className="h-[210px] w-full text-slate-300 font-mono text-xs bg-black/35 rounded-2xl p-3 border border-white/5 shadow-inner">
              <ResponsiveContainer width="99%" height="100%">
                <LineChart data={trendChartData}>
                  <CartesianGrid stroke="#222" strokeDasharray="3 3" />
                  <XAxis dataKey="periodShort" stroke="#666" tickLine={false} style={{ fontSize: '10px', fontWeight: 'bold' }} />
                  <YAxis domain={[0, 9]} stroke="#666" tickCount={10} style={{ fontSize: '10px', fontWeight: 'bold' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#050505', borderColor: 'rgba(255,255,255,0.15)', borderRadius: '16px' }}
                    itemStyle={{ color: '#FFD700', fontWeight: 'extrabold' }}
                    labelStyle={{ color: '#fff', fontWeight: 'black' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="number"
                    stroke="#a855f7"
                    strokeWidth={3}
                    dot={{ fill: '#eab308', stroke: '#a855f7', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: '#10b981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
