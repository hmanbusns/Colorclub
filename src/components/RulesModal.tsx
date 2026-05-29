import React from 'react';
import { X, HelpCircle, Trophy, BookOpen, Clock, Layers } from 'lucide-react';
import { playSound } from '../utils/audio';

interface RulesModalProps {
  onClose: () => void;
}

export default function RulesModal({ onClose }: RulesModalProps) {
  return (
    <div id="rules-modal-overlay" className="fixed inset-0 bg-black/90 z-[1020] flex items-center justify-center p-4 select-none">
      <div className="bg-[#171821] border border-white/15 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl relative animate-scale-up">
        
        {/* Header */}
        <div className="bg-white/5 px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-yellow-500 font-extrabold uppercase tracking-wider text-xs">
            <BookOpen className="w-5 h-5 text-yellow-500" />
            <span>Rules & Payout Ratios</span>
          </div>
          <button
            id="close-rules-btn"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-5 flex flex-col gap-4 max-h-[72vh] overflow-y-auto text-left text-xs leading-relaxed text-slate-300">
          
          {/* Main Gameplay concept */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-3">
            <Clock className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <h4 className="font-extrabold text-[#eee] text-sm mb-0.5">WinGo Game Concept</h4>
              <p className="text-gray-400">
                A simple color prediction selection tool where rounds take place constantly on independent 1 min, 3 min, 5 min, and 10 min timeframes. Choose to join Red, Green, Violet, predict size (Big/Small), or select lucky single digits 0-9.
              </p>
            </div>
          </div>

          {/* ROI Payouts list */}
          <div>
            <h4 className="font-extrabold text-yellow-400 text-[11px] uppercase tracking-widest mb-3 flex items-center gap-1.5 border-b border-white/10 pb-2">
              <Trophy className="w-4 h-4 text-yellow-500" /> Payout Return Multipliers
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="bg-black/35 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#00E676] block">Green Prediction</span>
                  <span className="text-[10px] text-slate-500">Wins on numbers: 1, 3, 7, 9</span>
                </div>
                <div className="font-sans font-black text-white text-right">
                  <span className="text-[#00E676]">2.0x</span> payout
                </div>
              </div>

              <div className="bg-black/35 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#FF1744] block">Red Prediction</span>
                  <span className="text-[10px] text-slate-500">Wins on numbers: 2, 4, 6, 8</span>
                </div>
                <div className="font-sans font-black text-white text-right">
                  <span className="text-[#FF1744]">2.0x</span> payout
                </div>
              </div>

              <div className="bg-black/35 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <span className="font-bold text-purple-400 block">Violet Prediction</span>
                  <span className="text-[10px] text-slate-500">Wins on numbers: 0 or 5</span>
                </div>
                <div className="font-sans font-black text-white text-right">
                  <span className="text-purple-400">4.5x</span> payout
                </div>
              </div>

              <div className="bg-black/35 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <span className="font-bold text-orange-400 block">Big / Small</span>
                  <span className="text-[10px] text-slate-500">Big: [5-9] | Small: [0-4]</span>
                </div>
                <div className="font-sans font-black text-white text-right">
                  <span className="text-orange-400">2.0x</span> payout
                </div>
              </div>
            </div>

            <div className="bg-black/35 border border-white/10 rounded-2xl p-4.5 mt-2 flex justify-between items-center">
              <div>
                <span className="font-extrabold text-white text-sm block">Lucky Single Digits [0 - 9]</span>
                <span className="text-[10px] text-slate-500 font-bold leading-normal mt-0.5 block">Predict the precise number result drawing next</span>
              </div>
              <div className="font-sans font-black text-lg text-yellow-405 bg-yellow-500/10 px-3.5 py-1 rounded-xl border border-yellow-500/15">
                9.0x ROI
              </div>
            </div>
          </div>

          {/* Mixed results math */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-slate-400">
            <h5 className="font-extrabold text-white mb-1.5 flex items-center gap-1.5 uppercase text-[10px] tracking-widest text-[#eee]">
              <Layers className="w-3.5 h-3.5 text-purple-450" /> Dual Color Outcomes
            </h5>
            <p>
              If the drawn number is **0** (Red+Violet) or **5** (Green+Violet):
            </p>
            <ul className="list-disc list-inside mt-1.5 ml-1 flex flex-col gap-1 text-[11px] text-slate-450 bg-black/25 p-2 rounded-lg border border-white/5 font-medium leading-normal">
              <li>If you bet on Green or Red, you get **1.5x** payout instead of 2.0x.</li>
              <li>If you bet on Violet, you get **4.5x** full payout.</li>
              <li>If you bet on the specific number 0 or 5, you get **9.0x** full payout!</li>
            </ul>
          </div>

          {/* Commission and Service Rules */}
          <div className="border border-yellow-500/20 bg-yellow-505/5 p-4 rounded-2xl">
            <h5 className="font-extrabold text-yellow-400 mb-1 uppercase text-[10px] tracking-widest">Fee & Commission Policy:</h5>
            <p className="text-gray-400 mt-1">
              A standard **2% service charge** is automatically deducted from initial transaction wagers. Your wallet calculates values securely on our selection engine!
            </p>
          </div>

        </div>

        {/* Action Button Footer */}
        <div className="p-4 bg-white/5 border-t border-white/15 flex justify-end">
          <button
            id="rules-got-it-btn"
            onClick={() => {
              playSound('click');
              onClose();
            }}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-yellow-500 to-amber-500 text-black font-black uppercase text-xs tracking-wider shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            I Understand, Play
          </button>
        </div>
      </div>
    </div>
  );
}
