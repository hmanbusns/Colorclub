import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { BetSelection } from '../types';
import { playSound } from '../utils/audio';

interface BetConfigModalProps {
  selection: BetSelection;
  balance: number;
  onConfirm: (totalAmount: number, multiplier: number, amountBase: number) => void;
  onClose: () => void;
}

export default function BetConfigModal({ selection, balance, onConfirm, onClose }: BetConfigModalProps) {
  const [baseAmount, setBaseAmount] = useState<number>(10);
  const [multiplier, setMultiplier] = useState<number>(1);
  const [agree, setAgree] = useState<boolean>(true);

  const amountPresets = [10, 100, 1000, 10000];
  const multiplierPresets = [1, 5, 10, 20, 50, 100];

  const totalBet = baseAmount * multiplier;
  const isInsufficient = totalBet > balance;

  const handleIncrement = () => {
    playSound('click');
    setMultiplier((prev) => prev + 1);
  };

  const handleDecrement = () => {
    playSound('click');
    setMultiplier((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isInsufficient) {
      playSound('lose');
      return;
    }
    if (!agree) {
      alert('Please agree to the game terms.');
      return;
    }
    onConfirm(totalBet, multiplier, baseAmount);
  };

  // Get dynamic header style
  const getHeaderStyle = () => {
    const val = selection.value;
    if (val === 'green') return 'bg-gradient-to-tr from-emerald-500 to-green-600 text-black';
    if (val === 'red') return 'bg-gradient-to-tr from-rose-500 to-red-600 text-white';
    if (val === 'violet') return 'bg-gradient-to-tr from-purple-500 to-indigo-650 text-white';
    if (val === 'big') return 'bg-gradient-to-tr from-orange-400 to-amber-500 text-black font-black';
    if (val === 'small') return 'bg-gradient-to-tr from-blue-500 to-indigo-600 text-white';

    // Numbers color detection
    const num = parseInt(val);
    if (!isNaN(num)) {
      if (num === 0) return 'bg-gradient-to-tr from-purple-600 via-rose-500 to-purple-600 text-white';
      if (num === 5) return 'bg-gradient-to-tr from-purple-600 via-emerald-500 to-purple-600 text-black';
      return [1, 3, 7, 9].includes(num) ? 'bg-gradient-to-tr from-emerald-500 to-green-600 text-black' : 'bg-gradient-to-tr from-rose-500 to-red-650 text-white';
    }
    return 'bg-gradient-to-tr from-purple-500 to-purple-750 text-white';
  };

  return (
    <div id="bet-config-modal-overlay" className="fixed inset-0 bg-black/75 z-[2000] flex items-end justify-center p-0 transition-opacity duration-300">
      {/* Click outside backdrop close tap helper */}
      <div className="absolute inset-0" onClick={onClose} />
      
      <div className="bg-[#12131a] border-t border-amber-500/20 rounded-t-[28px] w-full max-w-lg overflow-hidden shadow-[0_-8px_40px_rgba(0,0,0,0.85)] relative animate-slide-up flex flex-col max-h-[90vh] z-10">
        
        {/* Pull handle bar notch */}
        <div className="w-12 h-1 bg-white/15 rounded-full mx-auto my-3 shrink-0" />
        
        {/* Dynamic Colorful Header */}
        <div className={`px-5 py-3 flex items-center justify-between ${getHeaderStyle()} border-b border-white/5`}>
          <div className="flex flex-col text-left">
            <span className="text-[9px] uppercase tracking-widest font-extrabold opacity-75">Prediction Choice</span>
            <span className="text-lg font-black tracking-tight uppercase leading-none mt-1">{selection.label}</span>
          </div>
          <button
            id="close-bet-config-btn"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="p-1 rounded-full bg-black/20 hover:bg-black/35 text-inherit cursor-pointer transition-all active:scale-90"
          >
            <X className="w-5 h-5 pointer-events-none" />
          </button>
        </div>

        {/* Content body - scrollable for small screens to prevent keyboard/layout hiding */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 text-left text-sm select-none overflow-y-auto pb-8">
          
          {/* Base Amount Selector */}
          <div>
            <label className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest mb-2 block">
              Contract Money (Base Amount)
            </label>
            <div className="grid grid-cols-4 gap-2">
              {amountPresets.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  id={`preset-money-btn-${amt}`}
                  onClick={() => {
                    playSound('click');
                    setBaseAmount(amt);
                  }}
                  className={`py-2 px-1 rounded-xl font-mono font-black text-center text-xs border transition-all cursor-pointer ${
                    baseAmount === amt
                      ? 'bg-[#ebb24c] border-[#ebb24c] text-black shadow-md'
                      : 'bg-[#1c1e28] border-white/5 text-gray-400 hover:border-white/10'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          {/* Multiplier Adjustment Layout */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] text-gray-500 font-extrabold uppercase tracking-widest block">
                Select Multiplier (x)
              </label>
              <span className="font-mono font-black text-[#ebb24c] bg-[#ebb24c]/10 border border-[#ebb24c]/20 px-2.5 py-0.5 rounded-lg text-[10px] select-none">
                x{multiplier}
              </span>
            </div>

            {/* Stepper controls */}
            <div className="flex items-center gap-3 bg-[#1c1e28] rounded-xl p-1.5 border border-white/5">
              <button
                type="button"
                id="btn-multiplier-decrement"
                onClick={handleDecrement}
                className="w-10 h-10 rounded-lg bg-black/20 font-black text-white hover:bg-black/40 active:scale-95 transition-all text-lg flex items-center justify-center border border-white/5 cursor-pointer"
              >
                -
              </button>
              
              <input
                id="input-multiplier-value"
                type="number"
                min="1"
                max="999"
                value={multiplier}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setMultiplier(isNaN(val) || val < 1 ? 1 : val);
                }}
                className="flex-1 text-center bg-transparent border-none text-[#ebb24c] font-mono font-black text-lg outline-none"
              />

              <button
                type="button"
                id="btn-multiplier-increment"
                onClick={handleIncrement}
                className="w-10 h-10 rounded-lg bg-black/20 font-black text-white hover:bg-black/40 active:scale-95 transition-all text-lg flex items-center justify-center border border-white/5 cursor-pointer"
              >
                +
              </button>
            </div>

            {/* Micro multiplier presets */}
            <div className="grid grid-cols-6 gap-1.5 mt-2">
              {multiplierPresets.map((mult) => (
                <button
                  key={mult}
                  type="button"
                  id={`preset-multiplier-btn-${mult}`}
                  onClick={() => {
                    playSound('click');
                    setMultiplier(mult);
                  }}
                  className={`py-1.5 rounded-lg text-[11px] font-mono font-bold text-center border transition-all cursor-pointer ${
                    multiplier === mult
                      ? 'bg-[#ebb24c]/10 text-[#ebb24c] border-[#ebb24c]/30 font-black shadow-sm'
                      : 'bg-[#1c1e28] border-white/5 text-gray-500 hover:border-white/10'
                  }`}
                >
                  {mult}x
                </button>
              ))}
            </div>
          </div>

          {/* Pricing readout and Agreement */}
          <div className="bg-[#1c1e28] border border-white/5 rounded-2xl p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-[11px] text-gray-505 border-b border-white/5 pb-2">
              <span>Bet Calculation:</span>
              <span className="font-mono text-gray-400 font-bold">
                ₹{baseAmount} × {multiplier} multiplier
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-400 font-extrabold uppercase text-[9px] tracking-widest">Total Payable:</span>
              <span className="font-mono text-[#ebb24c] text-lg font-black">
                ₹{totalBet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {isInsufficient && (
              <div id="insufficient-funds-alert" className="text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2 rounded-xl text-center font-bold">
                ⚠️ Insufficient balance to place bet. Please deposit playground safe-funds.
              </div>
            )}
          </div>

          {/* Agree Box */}
          <label className="flex items-start gap-2.5 text-gray-500 text-[10px] font-bold leading-normal select-none cursor-pointer">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 rounded border-white/10 bg-black/40 text-amber-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer shrink-0"
            />
            <span>
              I agree to the game rules. All activity is secured by the color selection engine.
            </span>
          </label>

          {/* Action buttons */}
          <div className="flex gap-3 mt-1 shrink-0">
            <button
              id="btn-bet-cancel"
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-rose-400 bg-rose-500/10 hover:bg-rose-500/15 active:scale-95 transition-all text-xs font-black rounded-xl border border-rose-500/10 text-center cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-bet-confirm"
              type="submit"
              disabled={isInsufficient || !agree}
              className="flex-1 py-2.5 bg-[#ebb24c] disabled:opacity-40 active:scale-95 transition-all text-xs font-black text-black rounded-xl text-center shadow-lg cursor-pointer hover:brightness-110"
            >
              Confirm Choice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
