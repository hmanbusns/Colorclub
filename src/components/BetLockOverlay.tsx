import React from 'react';
import { Lock } from 'lucide-react';

interface BetLockOverlayProps {
  secondsLeft: number;
}

export default function BetLockOverlay({ secondsLeft }: BetLockOverlayProps) {
  if (secondsLeft > 10) return null;

  return (
    <div id="bet-lock-screen-overlay" className="absolute inset-0 bg-black/92 z-[20] flex flex-col items-center justify-center select-none animate-fade-in">
      <div className="flex flex-col items-center text-center px-4">
        {/* Pulsing Lock Icon */}
        <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/35 rounded-full flex items-center justify-center shadow-lg shadow-rose-500/5 mb-3.5 animate-pulse">
          <Lock className="w-5 h-5 text-rose-500" />
        </div>

        {/* Big Countdown Card */}
        <div className="text-5xl font-mono font-black text-rose-500 bg-rose-500/10 border border-rose-500/25 rounded-2xl py-2.5 px-6 tracking-tight shadow-xl shadow-rose-500/5 animate-bounce">
          {String(secondsLeft).padStart(2, '0')}
        </div>

        {/* Labels */}
        <p className="text-rose-500 font-extrabold uppercase tracking-widest text-xs mt-3.5 mb-1">Betting Locked</p>
        <p className="text-gray-400 text-[10px] font-semibold">Waiting for next round results...</p>
      </div>
    </div>
  );
}
