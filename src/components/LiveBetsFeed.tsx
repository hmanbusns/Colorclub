import React, { useEffect, useState } from 'react';
import { Eye, TrendingUp, Users } from 'lucide-react';
import { LiveBetSimulation } from '../types';

export default function LiveBetsFeed() {
  const [liveBets, setLiveBets] = useState<LiveBetSimulation[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(3148);

  const phonePrefixes = ['+91 98', '+91 87', '+91 74', '+91 93', '+91 81', '+91 63', '+91 90', '+91 70'];
  const colorsText = ['Green', 'Red', 'Violet'];
  const sizesText = ['Big', 'Small'];
  const numbersText = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

  const selectRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  // Create a randomized active user bet record
  const generateSimulatedBet = (): LiveBetSimulation => {
    const phone = `${selectRandom(phonePrefixes)}***${Math.floor(1000 + Math.random() * 9000)}`;
    const betCategory = selectRandom<'color' | 'number' | 'size'>(['color', 'size', 'number']);
    
    let selection = '';
    let amount = selectRandom([10, 50, 100, 200, 500, 1000, 5000, 10000]);

    if (betCategory === 'color') {
      selection = selectRandom(colorsText);
    } else if (betCategory === 'size') {
      selection = selectRandom(sizesText);
    } else {
      selection = `Number ${selectRandom(numbersText)}`;
      amount = selectRandom([10, 50, 100, 200, 500]); // Numbers have smaller bets initially
    }

    return {
      id: Math.random().toString(36).substring(4),
      phone,
      amount,
      selection,
      type: betCategory,
      status: 'placed',
    };
  };

  useEffect(() => {
    // Generate initial live bets list
    const initialList = Array.from({ length: 6 }, generateSimulatedBet);
    setLiveBets(initialList);

    // Continuous update interval simulation
    const timer = setInterval(() => {
      // 30% chance to update winning status on the last item, 70% to add a new placed bet
      setLiveBets((prev) => {
        let newList = [...prev];
        
        if (Math.random() > 0.65 && newList.length > 0) {
          // Select mock bet and make it "won"
          const idxToWin = Math.floor(Math.random() * newList.length);
          if (newList[idxToWin].status === 'placed') {
            const betObj = newList[idxToWin];
            const multiplier = betObj.type === 'number' ? 9 : (betObj.selection === 'Violet' ? 4.5 : 2);
            const winAmt = betObj.amount * multiplier * 0.98; // minus 2% fee
            
            newList[idxToWin] = {
              ...betObj,
              status: 'won',
              winAmount: Math.round(winAmt),
            };
          }
        } else {
          // Add a new raw bet
          const newBetObj = generateSimulatedBet();
          newList.unshift(newBetObj);
          if (newList.length > 7) {
            newList.pop();
          }
        }
        return newList;
      });

      // Update online players counter slightly
      setOnlineCount((prev) => prev + Math.floor(Math.random() * 7 - 3));
    }, 2800);

    return () => clearInterval(timer);
  }, []);

  return (
    <div id="live-bets-feed-panel" className="mx-3 bg-[#171821] border border-white/5 rounded-3xl p-5 shadow-xl relative overflow-hidden select-none">
      {/* Header and status counts */}
      <div className="flex items-center justify-between mb-4.5 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs text-[#eee] font-extrabold uppercase tracking-widest flex items-center gap-1.5 font-sans">
            <Users className="w-4 h-4 text-yellow-400" /> Live Bets Feed
          </span>
        </div>
        <div className="text-[10px] text-[#00E676] bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-mono font-extrabold flex items-center gap-1">
          <Eye className="w-3" />
          {onlineCount.toLocaleString()} ONLINE
        </div>
      </div>

      {/* Bets Scroller Lists */}
      <div className="flex flex-col gap-2.5 max-h-[300px] overflow-hidden">
        {liveBets.map((bet) => (
          <div
            key={bet.id}
            id={`live-bet-card-${bet.id}`}
            className={`px-3.5 py-2.5 rounded-2xl border flex items-center justify-between transition-all duration-500 ease-in-out ${
              bet.status === 'won'
                ? 'bg-emerald-500/10 border-emerald-500/30 shadow-inner'
                : 'bg-black/35 border-white/5'
            }`}
          >
            <div className="flex flex-col text-left">
              <span className="text-[11px] text-slate-400 font-mono font-bold leading-normal">{bet.phone}</span>
              <span className="text-[#eee] font-medium text-xs mt-1">
                Placed <span className="font-extrabold text-yellow-500 bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded-lg text-[10px] mx-0.5">{bet.selection}</span>
              </span>
            </div>

            <div className="text-right">
              <div className="text-[11px] font-mono font-bold text-slate-500">Vol: ₹{bet.amount}</div>
              {bet.status === 'won' ? (
                <div className="text-xs font-extrabold text-[#00E676] font-mono mt-1 flex items-center justify-end gap-0.5 animate-pulse">
                  🏆 Won +₹{bet.winAmount}
                </div>
              ) : (
                <div className="text-[10px] text-gray-400 font-bold bg-white/5 border border-white/15 rounded-lg px-2 py-0.5 mt-1 inline-block font-mono uppercase">
                  Active
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
