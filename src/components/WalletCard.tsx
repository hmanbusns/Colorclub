import React, { useState } from 'react';
import { RotateCw, AlertCircle } from 'lucide-react';
import { playSound } from '../utils/audio';

interface WalletCardProps {
  balance: number;
  onRefresh: () => void;
  onNavigateDeposit?: () => void;
  onNavigateWithdraw?: () => void;
  variant?: 'game' | 'credit';
}

export default function WalletCard({
  balance,
  onRefresh,
  onNavigateDeposit,
  onNavigateWithdraw,
  variant = 'game',
}: WalletCardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshClick = () => {
    setIsRefreshing(true);
    playSound('click');
    onRefresh();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  // Safe decimal and currency formatting matching '9967.83' format
  const formattedBalance = Number(balance).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  if (variant === 'credit') {
    // Elegant credit card variant shown in Deposit/Withdraw screens (Image 2/3)
    return (
      <div 
        id="credit-card-container" 
        className="mx-4 relative overflow-hidden rounded-[24px] p-6 shadow-xl aspect-[1.8/1] flex flex-col justify-between"
        style={{
          background: 'linear-gradient(135deg, #F9D976 0%, #E9B646 50%, #C18E28 100%)',
          border: '1px solid rgba(255, 255, 255, 0.25)',
        }}
      >
        {/* Subtle background curved lines */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,50 Q25,80 50,55 T100,60" fill="none" stroke="#fff" strokeWidth="2" />
            <path d="M0,30 Q30,10 60,40 T100,20" fill="none" stroke="#fff" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Top bar of credit card */}
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2 text-amber-950/80">
            {/* Wallet Bag Vector SVG Icon matching exact look */}
            <svg className="w-5 h-5 text-amber-950/80" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 000-4z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1" />
            </svg>
            <span className="text-[13px] font-extrabold uppercase tracking-wider font-sans">Balance</span>
          </div>

          <div className="w-5 h-5 bg-amber-950/20 rounded-full flex items-center justify-center text-amber-950 text-xs font-black">
            !
          </div>
        </div>

        {/* Large Balance display */}
        <div className="text-left py-4">
          <span className="text-3xl md:text-4xl font-black font-sans text-amber-950 tracking-tight block">
            ₹ {formattedBalance}
          </span>
        </div>

        {/* Bottom bar with chip and masked numbers */}
        <div className="flex justify-between items-end">
          {/* Credit card chip graphic matching screenshot */}
          <div className="w-9 h-7 bg-[linear-gradient(45deg,#b17e1e,#ffe39f)] rounded-lg border border-amber-950/25 relative flex flex-col justify-between p-1.5 shadow">
            <div className="grid grid-cols-3 gap-0.5 h-full w-full">
              <div className="border border-amber-950/15"></div>
              <div className="border border-amber-950/15"></div>
              <div className="border border-amber-950/15"></div>
            </div>
          </div>

          <div className="text-right text-xs font-mono font-black text-amber-950/70 tracking-[0.25em]">
            **** ****
          </div>
        </div>
      </div>
    );
  }

  // Standard Game Menu Wallet Card shown in Image 1
  return (
    <div 
      id="game-wallet-card-container" 
      className="mx-4 relative overflow-hidden rounded-[28px] p-6 shadow-2xl transition-all duration-300"
      style={{
        background: 'linear-gradient(135deg, #fce092 0%, #ebb24c 50%, #cca03c 100%)', // Real authentic gold shine gradient
        border: '1px solid rgba(255, 255, 255, 0.4)',
      }}
    >
      {/* Luxury background curve lines matching Image 1 */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,40 C30,70 70,30 100,50" fill="none" stroke="#fff" strokeWidth="2.5" />
          <path d="M0,65 C40,85 75,50 100,75" fill="none" stroke="#fff" strokeWidth="1.5" />
          <path d="M0,15 C35,35 65,5 100,20" fill="none" stroke="#fff" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Actual Card content */}
      <div className="relative z-10 flex flex-col gap-5">
        {/* Top label + Rotate trigger */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-[#7c4d05] font-sans font-bold text-sm">
            {/* Wallet Cash Icon */}
            <svg className="w-5 h-5 text-[#7c4d05] font-bold" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-sans font-extrabold tracking-wide uppercase text-xs">Wallet balance</span>
          </div>

          <button
            id="refresh-game-balance-btn"
            onClick={handleRefreshClick}
            className="p-1 rounded-full text-[#7c4d05] focus:outline-none cursor-pointer hover:bg-black/5 active:scale-90 transition-all"
            title="Refresh balance"
          >
            <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} strokeWidth={3} />
          </button>
        </div>

        {/* Big Rupee Balance text */}
        <div className="text-left -mt-1">
          <span className="text-3xl md:text-4xl font-extrabold font-sans text-[#7c4d05] tracking-tight">
            ₹ {formattedBalance}
          </span>
        </div>

        {/* Interactive same-designed Deposit / Withdraw buttons */}
        <div className="flex gap-4 w-full mt-1">
          <button
            id="balance-card-deposit-btn"
            onClick={() => {
              playSound('click');
              if (onNavigateDeposit) onNavigateDeposit();
            }}
            className="flex-1 py-3 px-5 rounded-[18px] text-xs font-black uppercase text-white shadow-md cursor-pointer hover:brightness-110 active:scale-95 transition-all text-center"
            style={{
              backgroundColor: '#8c5506',
              boxShadow: '0 4px 10px rgba(140, 85, 6, 0.25)',
            }}
          >
            Deposit
          </button>

          <button
            id="balance-card-withdraw-btn"
            onClick={() => {
              playSound('click');
              if (onNavigateWithdraw) onNavigateWithdraw();
            }}
            className="flex-1 py-3 px-5 rounded-[18px] text-xs font-black uppercase text-center active:scale-95 transition-all border cursor-pointer bg-transparent hover:bg-white/5"
            style={{
              borderColor: '#8c5506',
              color: '#8c5506',
            }}
          >
            Withdraw
          </button>
        </div>
      </div>
    </div>
  );
}
