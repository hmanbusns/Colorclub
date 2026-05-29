import React from 'react';
import { Trophy } from 'lucide-react';
import { BetSelection } from '../types';
import { playSound } from '../utils/audio';

interface BetSelectionPanelProps {
  onSelectBet: (selection: BetSelection) => void;
  secondsLeft: number;
}

export default function BetSelectionPanel({ onSelectBet, secondsLeft }: BetSelectionPanelProps) {
  const [multiplierPreset, setMultiplierPreset] = React.useState<number>(1);
  const isLocked = secondsLeft <= 10;

  const handleSelect = (type: 'color' | 'number' | 'size', value: string, label: string) => {
    if (isLocked) return;
    playSound('click');
    onSelectBet({ type, value, label });
  };

  // Solid, shiny commercial colors for balls match India's elite Wingo platform (Image 1)
  const getBilliardBallStyle = (num: number) => {
    if (num === 0) {
      return 'bg-gradient-to-r from-[#f93c5c] via-[#f93c5c] 50%, to-[#924fe8] 50% text-white font-sans';
    }
    if (num === 5) {
      return 'bg-gradient-to-r from-[#00b454] via-[#00b454] 50%, to-[#924fe8] 50% text-white font-sans';
    }
    const isGreen = [1, 3, 7, 9].includes(num);
    if (isGreen) {
      return 'bg-[#00b454] text-white font-sans border-t border-white/20';
    } else {
      return 'bg-[#f93c5c] text-white font-sans border-t border-white/20';
    }
  };

  return (
    <div id="bet-selection-keyboard-panel" className="px-4 pb-4">
      
      {/* 1. Primary Color Tiles Layout Matches Screenshot */}
      <div className="flex gap-4 mb-5">
        <button
          id="btn-bet-green"
          disabled={isLocked}
          onClick={() => handleSelect('color', 'green', 'Green')}
          className="flex-1 py-3.5 rounded-[18px] bg-[#00b454] hover:scale-[1.02] active:scale-95 transition-all font-black text-white text-md shadow-lg shadow-green-950/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 select-none"
        >
          Green
        </button>
        <button
          id="btn-bet-violet"
          disabled={isLocked}
          onClick={() => handleSelect('color', 'violet', 'Violet')}
          className="flex-1 py-3.5 rounded-[18px] bg-[#924fe8] hover:scale-[1.02] active:scale-95 transition-all font-black text-white text-md shadow-lg shadow-purple-950/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 select-none"
        >
          Violet
        </button>
        <button
          id="btn-bet-red"
          disabled={isLocked}
          onClick={() => handleSelect('color', 'red', 'Red')}
          className="flex-1 py-3.5 rounded-[18px] bg-[#f93c5c] hover:scale-[1.02] active:scale-95 transition-all font-black text-white text-md shadow-lg shadow-red-950/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 select-none"
        >
          Red
        </button>
      </div>

      {/* 2. Shiny 3D Billiard Ball Numbers Row Selection */}
      <div className="number-section mb-5 bg-[#17181f]/90 border border-white/5 rounded-[28px] p-5 shadow-2xl relative select-none">
        
        <div className="grid grid-cols-5 gap-4">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              id={`btn-bet-number-${num}`}
              disabled={isLocked}
              onClick={() => handleSelect('number', String(num), `Number ${num}`)}
              className={`aspect-square rounded-full font-extrabold text-2xl flex items-center justify-center transition-all cursor-pointer relative shadow-lg shadow-black/40 ${getBilliardBallStyle(num)} disabled:opacity-30 disabled:pointer-events-none transform active:scale-90`}
            >
              {/* Inner polished glass overlay for 3D sphere look */}
              <div className="absolute inset-0.5 rounded-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none opacity-80" />
              <span className="relative z-10 drop-shadow-md select-none">{num}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. High-Contrast Connected Double-Sided Size Split Picker */}
      <div className="bs-btns flex rounded-[22px] overflow-hidden border border-white/10 shadow-xl mb-5 select-none h-14">
        <button
          id="btn-bet-small"
          disabled={isLocked}
          onClick={() => handleSelect('size', 'small', 'Small [0-4]')}
          className="flex-1 h-full bg-[#1e88e5] text-white font-extrabold text-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-45 hover:brightness-110 active:opacity-90 select-none"
        >
          Small
        </button>
        <div className="w-[1.5px] bg-[#101116] h-full" />
        <button
          id="btn-bet-big"
          disabled={isLocked}
          onClick={() => handleSelect('size', 'big', 'Big [5-9]')}
          className="flex-1 h-full bg-[#ff9800] text-white font-extrabold text-lg flex items-center justify-center transition-all cursor-pointer disabled:opacity-45 hover:brightness-110 active:opacity-90 select-none"
        >
          Big
        </button>
      </div>

      {/* 4. Multiplier Selection Row Matches Screenshot */}
      <div className="flex gap-2 w-full justify-between select-none">
        <button
          disabled={isLocked}
          onClick={() => {
            playSound('click');
            const randomType = (['color', 'number', 'size'] as const)[Math.floor(Math.random() * 3)];
            let randomVal = '';
            let label = '';
            if (randomType === 'color') {
              const vals = ['green', 'red', 'violet'];
              randomVal = vals[Math.floor(Math.random() * 3)];
              label = randomVal.charAt(0).toUpperCase() + randomVal.slice(1);
            } else if (randomType === 'size') {
              randomVal = Math.random() > 0.5 ? 'big' : 'small';
              label = randomVal.charAt(0).toUpperCase() + randomVal.slice(1);
            } else {
              const numVal = Math.floor(Math.random() * 10);
              randomVal = String(numVal);
              label = `Number ${numVal}`;
            }
            onSelectBet({ type: randomType, value: randomVal, label });
          }}
          className="border border-[#e9b646] text-[#e9b646] hover:bg-[#e9b646]/10 text-xs font-bold px-3 py-2 rounded-xl active:scale-95 transition-all cursor-pointer disabled:opacity-30"
        >
          Random
        </button>

        <div className="flex gap-1.5">
          {[1, 5, 10, 20, 50].map((item) => (
            <button
              key={item}
              disabled={isLocked}
              onClick={() => {
                playSound('click');
                setMultiplierPreset(item);
                // Trigger quick multiplier tip context
              }}
              className={`text-xs font-black w-10 py-2 rounded-xl text-center cursor-pointer transition-all ${
                multiplierPreset === item 
                  ? 'bg-gradient-to-b from-[#FCE38A] to-[#E9B646] text-amber-950 font-black shadow-md border-0'
                  : 'bg-[#1a1b24] text-gray-400 border border-white/5 hover:border-white/20'
              }`}
            >
              {item}x
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
