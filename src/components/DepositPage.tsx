import React, { useState } from 'react';
import { ArrowLeft, Gift, X, Loader2, UploadCloud, Info } from 'lucide-react';
import { playSound } from '../utils/audio';
import { uploadToImgBB } from '../utils/imgbb';
import { addTransactionToDb, updateUserBalanceInDb } from '../utils/firebaseSync';
import WalletCard from './WalletCard';
import { TransactionRecord } from '../types';

interface DepositPageProps {
  balance: number;
  phone: string;
  onBack: () => void;
  onRefresh: () => void;
  onSuccess: (amount: number, method: string) => void;
}

export default function DepositPage({
  balance,
  phone,
  onBack,
  onRefresh,
  onSuccess,
}: DepositPageProps) {
  const [depositAmount, setDepositAmount] = useState<string>('500');
  const [paymentMethod, setPaymentMethod] = useState<string>('UPI');
  const [uploadedReceiptUrl, setUploadedReceiptUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');

  const PRESETS = [
    { label: '₹ 200', value: 200 },
    { label: '₹ 500', value: 500 },
    { label: '₹ 1K', value: 1000 },
    { label: '₹ 5K', value: 5000 },
    { label: '₹ 10K', value: 10000 },
    { label: '₹ 50K', value: 50000 },
  ];

  const handlePresetSelect = (val: number) => {
    playSound('click');
    setDepositAmount(String(val));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError('');
    try {
      const url = await uploadToImgBB(file);
      setUploadedReceiptUrl(url);
      playSound('win');
    } catch (err: any) {
      setUploadError('Failed to upload screenshot to ImgBB. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDepositSubmit = async () => {
    const amountVal = parseFloat(depositAmount);
    if (isNaN(amountVal) || amountVal < 100) {
      alert('Minimum deposit amount is ₹100');
      return;
    }

    setIsSubmitting(true);
    playSound('click');

    try {
      // 1. Update balance in database (if logged in, otherwise done locally in main app context)
      if (phone) {
        const newBalance = walletBalanceNumber() + amountVal;
        await updateUserBalanceInDb(phone, newBalance);

        // 2. Add transaction of type 'deposit'
        const newTxn: TransactionRecord = {
          id: 'DEP_' + Math.random().toString(36).substring(4).toUpperCase(),
          type: 'deposit',
          amount: amountVal,
          status: 'success',
          method: `${paymentMethod} Transfer`,
          timestamp: new Date().toISOString(),
          // Store uploaded screenshot proof in db
          bankDetails: uploadedReceiptUrl ? {
            accountNumber: 'ImgBB Proof',
            ifsc: 'SUCCESS',
            bankName: uploadedReceiptUrl
          } : undefined
        };
        await addTransactionToDb(phone, newTxn);
      }

      onSuccess(amountVal, paymentMethod);
      playSound('deposit');
      onBack();
    } catch (err) {
      console.error(err);
      alert('Deposit submission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const walletBalanceNumber = () => Number(balance) || 0;

  return (
    <div id="deposit-page" className="min-h-screen bg-[#111219] text-white flex flex-col font-sans select-none pb-12">
      
      {/* Header bar matching exact same look (Image 3) */}
      <header className="h-14 flex items-center justify-between px-4 bg-[#171821] border-b border-white/5 sticky top-0 z-50">
        <button
          id="deposit-back-button"
          onClick={() => {
            playSound('click');
            onBack();
          }}
          className="p-1 text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </button>

        <h1 className="text-md font-extrabold tracking-wide uppercase text-white font-sans mr-[-20px]">
          Deposit
        </h1>

        <button
          id="deposit-gift-card-btn"
          onClick={() => playSound('click')}
          className="flex items-center gap-1 px-3 py-1 text-xs font-bold text-[#e9b646] hover:bg-[#e9b646]/10 border border-[#e9b646]/30 rounded-full transition-all cursor-pointer"
        >
          <Gift className="w-3.5 h-3.5 text-[#e9b646]" />
          Gift Card
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-md mx-auto flex flex-col gap-5 pt-5 px-1 pb-16">
        
        {/* Curved credit card display */}
        <WalletCard balance={balance} variant="credit" onRefresh={onRefresh} />

        {/* Preset Amounts Grid */}
        <div className="px-4">
          <label className="text-[11px] uppercase font-black text-gray-400 tracking-wider mb-2.5 block text-left">
            Select Preset Amount
          </label>
          <div className="grid grid-cols-3 gap-3">
            {PRESETS.map((p) => {
              const isSelected = depositAmount === String(p.value);
              return (
                <button
                  key={p.value}
                  onClick={() => handlePresetSelect(p.value)}
                  className={`py-3.5 px-1 rounded-2xl font-black text-sm transition-all cursor-pointer tracking-wide flex items-center justify-center border ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#FCE38A] to-[#E9B646] text-amber-950 border-0 shadow-lg shadow-yellow-500/15 scale-[1.02]'
                      : 'bg-[#171821] text-slate-300 border-white/5 hover:border-white/15'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Enter Custom Amount block */}
        <div className="px-4">
          <label className="text-[11px] uppercase font-black text-gray-400 tracking-wider mb-2.5 block text-left">
            Or Enter Specific Amount
          </label>
          <div className="relative flex items-center bg-[#171821] rounded-2xl border border-white/5 hover:border-white/10 px-4 h-14 transition-all">
            <span className="text-[#e9b646] font-extrabold text-lg mr-2 font-mono">₹</span>
            <input
              type="number"
              placeholder="Enter Amount"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-white font-black font-sans text-md placeholder-gray-500 w-full"
            />
            {depositAmount && (
              <button
                onClick={() => {
                  playSound('click');
                  setDepositAmount('');
                }}
                className="text-gray-500 hover:text-white p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Select Payment Method */}
        <div className="px-4">
          <label className="text-[11px] uppercase font-black text-gray-400 tracking-wider mb-2.5 block text-left">
            Select Payment Channel
          </label>
          <div className="flex gap-4">
            <button
              onClick={() => {
                playSound('click');
                setPaymentMethod('UPI');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl cursor-pointer border font-extrabold text-sm uppercase transition-all ${
                paymentMethod === 'UPI'
                  ? 'bg-[#181a24] text-[#e9b646] border-[#e9b646] shadow-lg shadow-black/20'
                  : 'bg-[#171821] text-gray-400 border-white/5'
              }`}
            >
              ⚡ UPI Channel
            </button>
          </div>
        </div>

        {/* Screenshot Uploader Interface */}
        <div className="px-4">
          <label className="text-[11px] uppercase font-black text-gray-400 tracking-wider mb-1.5 block text-left">
            Payment Screenshot Receipt (Optional)
          </label>
          <div className="bg-[#171821] rounded-2xl border border-dashed border-white/10 p-5 text-center flex flex-col items-center justify-center gap-3 hover:border-white/20 transition-all cursor-pointer relative overflow-hidden min-h-[140px]">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              disabled={isUploading}
            />
            
            {isUploading ? (
              <div className="flex flex-col items-center gap-2 z-20">
                <Loader2 className="w-8 h-8 text-[#e9b646] animate-spin" />
                <span className="text-xs text-gray-400 font-bold">Uploading receipt to ImgBB...</span>
              </div>
            ) : uploadedReceiptUrl ? (
              <div className="flex flex-col items-center gap-2.5 z-20 w-full px-2">
                <div className="w-16 h-16 rounded-xl border border-white/10 overflow-hidden shadow-lg bg-black/40">
                  <img src={uploadedReceiptUrl} alt="Loaded user proof" className="w-full h-full object-cover" />
                </div>
                <p className="text-emerald-400 text-xs font-black uppercase tracking-wide flex items-center gap-1.5">
                  ✓ Screenshot Proof Uploaded
                </p>
                <p className="text-[9px] text-gray-500 max-w-xs font-mono truncate">
                  {uploadedReceiptUrl}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 z-20">
                <UploadCloud className="w-8 h-8 text-gray-400" />
                <div className="text-xs text-[#e9b646] font-black uppercase tracking-wider">
                  Upload screenshot receipt
                </div>
                <div className="text-[10px] text-gray-500 font-sans">
                  JPEG or PNG. Fast automatic credits instantly
                </div>
              </div>
            )}
            {uploadError && (
              <p className="text-rose-500 text-xs font-medium mt-1 select-none z-20">{uploadError}</p>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="px-4 mt-2">
          <button
            onClick={handleDepositSubmit}
            disabled={isSubmitting || isUploading}
            className="w-full h-14 rounded-2xl bg-gradient-to-b from-[#FCE38A] to-[#E9B646] hover:brightness-110 text-amber-950 font-black text-sm uppercase tracking-widest cursor-pointer select-none active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-xl shadow-yellow-500/10 disabled:opacity-40"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-amber-950" />
                Processing Recharge...
              </>
            ) : (
              `Deposit ₹${depositAmount || '0'}`
            )}
          </button>
        </div>

        {/* Reel guideline text card (Image 3 layout) */}
        <div className="mx-4 p-5 rounded-2xl bg-[#171821] border border-white/5 text-left flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[#e9b646] text-xs font-extrabold uppercase tracking-wide border-b border-white/5 pb-2">
            <Info className="w-4 h-4 text-[#e9b646]" />
            ❖ Recharge Instructions
          </div>
          <ul className="text-[10.5px] text-gray-400 flex flex-col gap-2.5 leading-relaxed font-sans">
            <li className="flex items-start gap-1">
              <span className="text-[#e9b646] mr-1">•</span>
              <span>The transfer amount must match the order you created, otherwise the money cannot be credited successfully.</span>
            </li>
            <li className="flex items-start gap-1">
              <span className="text-[#e9b646] mr-1">•</span>
              <span>If you transfer the wrong amount, our company will not be responsible for the lost amount!</span>
            </li>
            <li className="flex items-start gap-1">
              <span className="text-[#e9b646] mr-1">•</span>
              <span>Note: do not cancel the deposit order after the money has been transferred.</span>
            </li>
          </ul>
        </div>

      </main>
    </div>
  );
}
