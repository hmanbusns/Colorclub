import React from 'react';
import { Volume2 } from 'lucide-react';

export default function NoticeBar() {
  const notices = [
    '👑 User +91-8739#####94 Win 🎉 --> ₹5990.00',
    '⚡ User +91-9128#####12 Win 🎉 --> ₹120.00',
    '👑 User +91-7019#####41 Win 🎉 --> ₹2450.00',
    '🔥 User +91-9988#####60 Win 🎉 --> ₹800.00',
    '⚡ User email_har#####99 Win 🎉 --> ₹490.00',
    '👑 User +91-8750#####23 Win 🎉 --> ₹12500.00',
    '🔥 User +91-9450#####18 Win 🎉 --> ₹340.00',
  ];

  return (
    <div id="notice-bar-container" className="mx-3 mt-1.5 py-1.5 px-4 bg-[#111218] border border-[#ebb24c]/15 rounded-full flex items-center shadow-md relative overflow-hidden select-none">
      <Volume2 className="w-4 h-4 text-[#ebb24c] flex-shrink-0 animate-pulse" />
      <div className="flex-1 overflow-hidden relative h-5 flex items-center ms-2.5">
        <div id="notice-scrolling-marquee" className="absolute whitespace-nowrap text-[11px] text-[#ebb24c]/90 font-black tracking-wide select-none animate-[marquee_20s_linear_infinite]">
          {notices.join(' \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A6\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0 ')}
        </div>
      </div>
      
      {/* Dynamic Keyframe Animation inject in css inline */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(25%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
}
