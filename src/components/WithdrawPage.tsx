import React, { useState, useEffect } from 'react';
import { ArrowLeft, X, Loader2, Landmark, CheckCircle, AlertTriangle, HelpCircle, ShieldAlert } from 'lucide-react';
import { playSound } from '../utils/audio';
import { addTransactionToDb, updateUserBalanceInDb, updateUserBankInDb } from '../utils/firebaseSync';
import WalletCard from './WalletCard';
import { TransactionRecord, UserProfile } from '../types';

interface WithdrawPageProps {
  balance: number;
  phone: string;
  bankDetails?: UserProfile['bankDetails'];
  onBack: () => void;
  onRefresh: () => void;
  onSuccess: (amount: number, bankName: string) => void;
}

export default function WithdrawPage({
  balance,
  phone,
  bankDetails,
  onBack,
  onRefresh,
  onSuccess,
}: WithdrawPageProps) {
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string>('');
  const [successText, setSuccessText] = useState<string>('');

  // Bank Form inputs
  const [bankName, setBankName] = useState<string>(bankDetails?.bankName || '');
  const [accountNumber, setAccountNumber] = useState<string>(bankDetails?.accountNumber || '');
  const [ifsc, setIfsc] = useState<string>(bankDetails?.ifsc || '');
  const [accountHolder, setAccountHolder] = useState<string>(bankDetails?.accountHolder || '');
  const [showAddBank, setShowAddBank] = useState<boolean>(!bankDetails?.accountNumber);

  useEffect(() => {
    if (bankDetails) {
      if (bankDetails.bankName) setBankName(bankDetails.bankName);
      if (bankDetails.accountNumber) setAccountNumber(bankDetails.accountNumber);
      if (bankDetails.ifsc) setIfsc(bankDetails.ifsc);
      if (bankDetails.accountHolder) setAccountHolder(bankDetails.accountHolder);
      if (bankDetails.accountNumber) setShowAddBank(false);
    }
  }, [bankDetails]);

  const handleWithdrawSubmit = async () => {
    setErrorText('');
    setSuccessText('');

    const amountVal = parseFloat(withdrawAmount);
    if (isNaN(amountVal) || amountVal < 200) {
      setErrorText('Minimum withdrawal amount is ₹200');
      playSound('lose');
      return;
    }

    if (amountVal > balance) {
      setErrorText('Insufficient available wallet balance');
      playSound('lose');
      return;
    }

    if (!bankName.trim() || !accountNumber.trim() || !ifsc.trim() || !accountHolder.trim()) {
      setErrorText('Please configure your beneficial Bank Account details first.');
      setShowAddBank(true);
      playSound('lose');
      return;
    }

    setIsSubmitting(true);
    playSound('click');

    try {
      // 1. If bank details changed, sync the new bank details first
      if (phone) {
        const activeBank = { bankName, accountNumber, ifsc, accountHolder };
        await updateUserBankInDb(phone, activeBank);

        // 2. Subtract from user profile balance
        const newBalance = balance - amountVal;
        await updateUserBalanceInDb(phone, newBalance);

        // 3. Register transaction record under 'withdrawal'
        const newTxn: TransactionRecord = {
          id: 'WTH_' + Math.random().toString(36).substring(4).toUpperCase(),
          type: 'withdrawal',
          amount: amountVal,
          status: 'pending', // Pending represents bank clearance processing
          method: bankName,
          timestamp: new Date().toISOString(),
          bankDetails: {
            accountNumber,
            ifsc,
            bankName,
          },
        };
        await addTransactionToDb(phone, newTxn);
      }

      setSuccessText('Withdrowal request initialized successfully! Credits process within 2-4 hours.');
      playSound('win');
      onSuccess(amountVal, bankName);
      
      setTimeout(() => {
        onBack();
      }, 3000);

    } catch (err) {
      console.error(err);
      setErrorText('Transaction database synchronization failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = bankName.trim() && accountNumber.trim() && ifsc.trim() && accountHolder.trim();

  return (
    <div id="withdraw-page" className="min-h-screen bg-[#111219] text-white flex flex-col font-sans select-none pb-12">
      
      {/* Header bar */}
      <header className="h-14 flex items-center justify-between px-4 bg-[#171821] border-b border-white/5 sticky top-0 z-50">
        <button
          id="withdraw-back-button"
          onClick={() => {
            playSound('click');
            onBack();
          }}
          className="p-1 text-slate-300 hover:text-white cursor-pointer active:scale-95 transition-all"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </button>

        <h1 className="text-md font-extrabold tracking-wide uppercase text-white font-sans pr-4 justify-self-center mx-auto">
          Withdraw
        </h1>
        
        <div className="w-5" /> {/* Balance spacer spacer */}
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-md mx-auto flex flex-col gap-5 pt-5 px-1 pb-16">
        
        {/* Curved credit card balance container */}
        <WalletCard balance={balance} variant="credit" onRefresh={onRefresh} />

        {/* Withdraw Amount Input (Image 2 style) */}
        <div className="px-4">
          <label className="text-[11px] uppercase font-black text-gray-400 tracking-wider mb-2 block text-left">
            Withdraw Amount
          </label>
          <div className="relative flex items-center bg-[#171821] rounded-2xl border border-white/5 hover:border-white/10 px-4 h-14 transition-all">
            <span className="text-[#e2b041] font-black text-lg mr-2 font-mono">₹</span>
            <input
              type="number"
              placeholder="Withdraw Amount!"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-white font-black font-sans text-md placeholder-gray-500 w-full"
            />
            {withdrawAmount && (
              <button
                onClick={() => {
                  playSound('click');
                  setWithdrawAmount('');
                }}
                className="text-gray-500 hover:text-white p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <span className="text-[9.5px] font-mono text-gray-500 mt-1.5 flex justify-between px-1">
            <span>Min: ₹200.00</span>
            <span>Fee: 0.00%</span>
          </span>
        </div>

        {/* Bank Details section */}
        <div className="px-4">
          <div className="flex justify-between items-center mb-2.5">
            <label className="text-[11px] uppercase font-black text-gray-400 tracking-wider flex items-center gap-1.5">
              <Landmark className="w-3.5 h-3.5 text-[#e2b041]" /> Beneficial bank account
            </label>
            <button
              onClick={() => {
                playSound('click');
                setShowAddBank(!showAddBank);
              }}
              className="text-[10px] text-[#e2b041] font-black uppercase tracking-wider bg-[#e2b041]/10 px-3 py-1 rounded-full border border-[#e2b041]/20 cursor-pointer hover:bg-[#e2b041]/20 active:scale-95 transition-all"
            >
              {showAddBank ? 'Hide' : bankDetails?.accountNumber ? 'Change Bank' : 'Configure Bank'}
            </button>
          </div>

          {/* If bank selected but collapsed */}
          {!showAddBank && bankName ? (
            <div className="bg-[#171821] border border-[#e2b041]/20 p-4.5 rounded-2xl flex items-center justify-between text-left shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#e2b041]/15 rounded-xl flex items-center justify-center text-[#e2b041]">
                  <Landmark className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-black text-white">{bankName}</span>
                  <span className="text-[10px] font-mono text-gray-500">
                    A/C {accountNumber.replace(/.(?=.{4})/g, '*')} • {accountHolder}
                  </span>
                </div>
              </div>
              <span className="bg-emerald-500/15 text-emerald-400 text-[10px] font-bold py-1 px-3 rounded-full border border-emerald-500/10">
                Primary Account
              </span>
            </div>
          ) : showAddBank ? (
            /* Configure Account Info Box */
            <div className="bg-[#171821] border border-white/5 p-4.5 rounded-2xl flex flex-col gap-3 text-left shadow-2xl animate-scale-up">
              <div>
                <span className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest pl-1">Beneficiary Name</span>
                <input
                  type="text"
                  placeholder="Enter Account Holder Name"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="w-full mt-1 bg-black/30 border border-white/5 focus:border-[#e2b041]/40 outline-none rounded-xl h-11 px-3 text-xs font-extrabold text-white placeholder-gray-600"
                />
              </div>

              <div>
                <span className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest pl-1">Bank Name</span>
                <input
                  type="text"
                  placeholder="State Bank of India / HDFC / Paytm etc"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full mt-1 bg-black/30 border border-white/5 focus:border-[#e2b041]/40 outline-none rounded-xl h-11 px-3 text-xs font-extrabold text-white placeholder-gray-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest pl-1">Account Number</span>
                  <input
                    type="text"
                    placeholder="Account Number"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full mt-1 bg-black/30 border border-white/5 focus:border-[#e2b041]/40 outline-none rounded-xl h-11 px-3 text-xs font-mono font-bold text-white placeholder-gray-600"
                  />
                </div>
                <div>
                  <span className="text-[9.5px] font-bold text-gray-400 uppercase tracking-widest pl-1">IFSC Code</span>
                  <input
                    type="text"
                    placeholder="SBIN0001234"
                    value={ifsc}
                    onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                    className="w-full mt-1 bg-black/30 border border-white/5 focus:border-[#e2b041]/40 outline-none rounded-xl h-11 px-3 text-xs font-mono font-bold text-white placeholder-gray-600"
                  />
                </div>
              </div>

              {isFormValid && (
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setShowAddBank(false);
                    if (phone) {
                      updateUserBankInDb(phone, { bankName, accountNumber, ifsc, accountHolder });
                    }
                  }}
                  className="mt-1 w-full bg-[#e2b041]/10 text-[#e2b041] border border-[#e2b041]/35 rounded-xl h-10 text-xs font-black uppercase tracking-wider hover:bg-[#e2b041]/20 active:scale-95 transition-all text-center"
                >
                  Save Beneficial Details
                </button>
              )}
            </div>
          ) : (
            <div className="bg-[#171821] border border-dashed border-rose-500/20 p-5 rounded-2xl text-center flex flex-col items-center justify-center gap-2">
              <Landmark className="w-8 h-8 text-rose-400 opacity-60 animate-bounce" />
              <div className="text-xs text-rose-300 font-extrabold uppercase tracking-wide">
                No bank configured yet
              </div>
              <button
                onClick={() => {
                  playSound('click');
                  setShowAddBank(true);
                }}
                className="mt-1.5 text-[10px] text-[#e2b041] bg-[#e2b041]/10 px-4 py-1.5 rounded-xl border border-[#e2b041]/20 font-black tracking-wide uppercase transition-all active:scale-95 cursor-pointer"
              >
                Add Account Info
              </button>
            </div>
          )}
        </div>

        {/* Feedback Messages */}
        <div className="px-4">
          {errorText && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-center gap-2.5 text-xs font-bold text-left animate-scale-up">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          {successText && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-center gap-2.5 text-xs font-bold text-left animate-scale-up">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successText}</span>
            </div>
          )}
        </div>

        {/* Action Button (Image 2 style: same design) */}
        <div className="px-4 mt-1">
          <button
            onClick={handleWithdrawSubmit}
            disabled={isSubmitting || !withdrawAmount}
            className="w-full h-14 rounded-2xl bg-gradient-to-b from-[#FCE38A] to-[#E9B646] hover:brightness-110 text-amber-950 font-black text-sm uppercase tracking-widest cursor-pointer select-none active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-xl shadow-yellow-500/10 disabled:opacity-40"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-amber-950" />
                Processing request...
              </>
            ) : (
              'Withdraw'
            )}
          </button>
        </div>

        {/* Detailed beneficial instruction lines (Image 2 layout) */}
        <div className="mx-4 p-5 rounded-2xl bg-[#171821] border border-white/5 text-left flex flex-col gap-3 shadow-xl">
          <div className="flex items-center gap-2 text-[#e2b041] text-xs font-extrabold uppercase tracking-wide border-b border-white/5 pb-2">
            <ShieldAlert className="w-4 h-4 text-[#e2b041]" />
            ❖ Withdraw Instructions
          </div>
          <ul className="text-[10.5px] text-gray-400 flex flex-col gap-2.5 leading-relaxed font-sans">
            <li className="flex items-start gap-1">
              <span className="text-[#e2b041] mr-1">•</span>
              <span>Please confirm your beneficial account information before withdrawing. If your information is incorrect, our company will not be liable for the amount of loss.</span>
            </li>
            <li className="flex items-start gap-1">
              <span className="text-[#e2b041] mr-1">•</span>
              <span>If your beneficial information is incorrect, please contact customer service.</span>
            </li>
          </ul>
        </div>

      </main>
    </div>
  );
}
