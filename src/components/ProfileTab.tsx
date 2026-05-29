import React, { useState } from 'react';
import {
  User,
  Phone,
  Lock,
  Wallet,
  LogOut,
  History,
  TrendingDown,
  TrendingUp,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  UserCheck,
  Mail,
  Eye,
  EyeOff,
  MessageSquare,
  Globe,
  ChevronLeft,
  UserPlus,
  Headphones,
  Copy,
  Check,
  RotateCw,
  Bell,
  Gift,
  BarChart3,
  Settings,
  HelpCircle,
  Info,
  ShieldCheck,
  Award,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  Users,
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { registerUserInDb, loginUserInDb } from '../utils/firebaseSync';
import { UserProfile, TransactionRecord, BetRecord } from '../types';

interface ProfileTabProps {
  user: UserProfile | null;
  onLoginSuccess: (profile: UserProfileObj) => void;
  onLogout: () => void;
  transactions: TransactionRecord[];
  myBets: BetRecord[];
}

export interface UserProfileObj {
  uid: string;
  phone: string;
  balance: number;
  avatarUrl?: string;
  bankDetails?: {
    accountNumber: string;
    ifsc: string;
    bankName: string;
    accountHolder: string;
  };
  createdAt: string;
}

export default function ProfileTab({
  user,
  onLoginSuccess,
  onLogout,
  transactions,
  myBets,
}: ProfileTabProps) {
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState<string>('');
  const [inviteCodeInput, setInviteCodeInput] = useState<string>('843177933338');
  const [rememberPassword, setRememberPassword] = useState<boolean>(true);
  const [agreePrivacy, setAgreePrivacy] = useState<boolean>(true);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Filter history: 'bets' | 'txns' | 'deposits' | 'withdrawals'
  const [activeHistoryFilter, setActiveHistoryFilter] = useState<'bets' | 'txns' | 'deposits' | 'withdrawals'>('bets');

  // Interactive control items
  const [copiedId, setCopiedId] = useState<boolean>(false);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [activeServiceFeature, setActiveServiceFeature] = useState<string | null>(null);
  
  // Gift claim states
  const [giftCode, setGiftCode] = useState<string>('');
  const [giftMessage, setGiftMessage] = useState<string | null>(null);

  // Stats dialog
  const [showStats, setShowStats] = useState<boolean>(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    let cleanIdentifier = '';

    if (authMethod === 'phone') {
      const rawDigits = phoneInput.replace(/[^0-9]/g, '');
      if (!rawDigits || rawDigits.length < 10) {
        setErrorMsg('Please enter a valid 10-digit mobile number');
        playSound('lose');
        return;
      }
      let formatted = rawDigits;
      if (formatted.length === 10) {
        formatted = '91' + formatted;
      }
      cleanIdentifier = '+' + formatted;
    } else {
      if (!emailInput.trim() || !emailInput.includes('@')) {
        setErrorMsg('Please enter a valid email address');
        playSound('lose');
        return;
      }
      cleanIdentifier = emailInput.trim().toLowerCase();
    }

    if (!passwordInput.trim() || passwordInput.length < 4) {
      setErrorMsg('Password must be at least 4 characters');
      playSound('lose');
      return;
    }

    if (isSignUp) {
      if (passwordInput !== confirmPasswordInput) {
        setErrorMsg('Passwords do not match');
        playSound('lose');
        return;
      }
      if (!agreePrivacy) {
        setErrorMsg('Please read and agree to the Privacy Agreement');
        playSound('lose');
        return;
      }
    }

    setIsLoading(true);
    playSound('click');

    try {
      if (isSignUp) {
        const profile = await registerUserInDb(cleanIdentifier, passwordInput);
        setSuccessMsg('Account registered successfully! Logging in...');
        setTimeout(() => {
          onLoginSuccess(profile);
          setPhoneInput('');
          setEmailInput('');
          setPasswordInput('');
          setConfirmPasswordInput('');
          setSuccessMsg('');
        }, 1200);
      } else {
        const profile = await loginUserInDb(cleanIdentifier, passwordInput);
        onLoginSuccess(profile);
        setPhoneInput('');
        setEmailInput('');
        setPasswordInput('');
      }
      playSound('win');
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication error. Please verify info.');
      playSound('lose');
    } finally {
      setIsLoading(false);
    }
  };

  const getMaskedIdentifier = (text: string) => {
    if (!text) return 'Member';
    if (text.includes('@')) {
      const [name, domain] = text.split('@');
      if (name.length <= 2) return `${name}***@${domain}`;
      return `${name.slice(0, 2)}***${name.slice(-1)}@${domain}`;
    }
    return text.replace(/(\d{3})\d{4}(\d{4})/, '$1****$3');
  };

  const handleCopyId = (id: string) => {
    playSound('click');
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleRefreshBalance = () => {
    playSound('click');
    setIsSpinning(true);
    setTimeout(() => {
      setIsSpinning(false);
    }, 1000);
  };

  const handleOpenServiceModal = (text: string) => {
    playSound('click');
    setActiveServiceFeature(text);
  };

  const handleClaimGift = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('click');
    if (!giftCode.trim()) {
      setGiftMessage('Please fill in code');
      return;
    }
    const cleanCode = giftCode.trim().toUpperCase();
    if (cleanCode === 'GOA500' || cleanCode === 'WELCOME20') {
      setGiftMessage('Code redeemed successfully! Playground reward added to ledger list.');
      playSound('win');
    } else {
      setGiftMessage('Invalid code or expired coupon.');
      playSound('lose');
    }
    setTimeout(() => {
      setGiftCode('');
      setGiftMessage(null);
    }, 4000);
  };

  // Dynamically calculate VIP level based on balance
  const getVipLevel = (bal: number) => {
    if (bal >= 100000) return 'VIP 6';
    if (bal >= 50000) return 'VIP 4';
    if (bal >= 20000) return 'VIP 2';
    if (bal >= 5000) return 'VIP 1';
    return 'VIP 0';
  };

  // Helper calculations for game statistics
  const totalBetsCount = myBets.length;
  const wonBetsCount = myBets.filter(b => b.status === 'won').length;
  const totalWageredValue = myBets.reduce((sum, b) => sum + (b.totalBet || 0), 0);
  const winRatePercent = totalBetsCount > 0 ? Math.round((wonBetsCount / totalBetsCount) * 100) : 0;

  // Filtered lists shown below the sub grid buttons
  const getFilteredRecords = () => {
    if (activeHistoryFilter === 'bets') {
      return myBets;
    }
    if (activeHistoryFilter === 'txns') {
      return transactions;
    }
    if (activeHistoryFilter === 'deposits') {
      return transactions.filter(t => t.type === 'deposit');
    }
    if (activeHistoryFilter === 'withdrawals') {
      return transactions.filter(t => t.type === 'withdrawal');
    }
    return [];
  };

  const filteredHistoryList = getFilteredRecords();

  if (!user) {
    return (
      <div id="profile-auth-section" className="mx-4 rounded-[32px] bg-[#090a10] border border-[#ebb24c]/20 shadow-2xl text-left select-none max-w-sm mx-auto my-6 overflow-hidden animate-scale-up">
        {/* Luxury top navbar */}
        <div className="bg-gradient-to-r from-[#171f30] to-[#121622] px-4 py-3.5 flex items-center justify-between border-b border-[#ebb24c]/10">
          <button 
            type="button"
            onClick={() => {
              playSound('click');
              setIsSignUp(false);
            }}
            className="p-1 rounded-full text-gray-400 hover:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded bg-gradient-to-tr from-[#fce092] to-[#cca03c] flex items-center justify-center shadow-inner">
              <span className="text-amber-950 font-black text-xs">G</span>
            </div>
            <span className="text-sm font-black tracking-widest text-[#fce092] uppercase font-sans">
              GOA<span className="text-white">GAMES</span>
            </span>
          </div>

          <div className="flex items-center gap-1 text-[10px] font-black text-[#fce092] bg-white/5 px-2 py-1 rounded-full border border-white/5">
            <Globe className="w-3 h-3 text-[#fce092]" />
            <span>EN</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          <div className="flex flex-col mb-5">
            <h2 className="text-lg font-black text-[#fce092] tracking-tight flex items-center gap-2">
              {isSignUp ? (
                <>
                  <UserPlus className="w-5 h-5 text-[#fce092]" />
                  <span>Register Account</span>
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 text-[#fce092]" />
                  <span>Account Log in</span>
                </>
              )}
            </h2>
            <p className="text-[10px] text-gray-500 font-sans mt-1 leading-snug">
              {isSignUp 
                ? 'Create a secure user account stored in real-time Firebase DB without OTP verification delays.'
                : 'Please login with your mobile phone or Email accounts.'
              }
            </p>
          </div>

          <div className="flex bg-black/45 p-1 rounded-2xl gap-1 border border-white/5 mb-5 h-12">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setAuthMethod('phone');
                setErrorMsg('');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-black tracking-wider uppercase h-full rounded-xl transition-all cursor-pointer ${
                authMethod === 'phone'
                  ? 'bg-gradient-to-r from-[#fce092]/10 to-transparent border border-[#ebb24c]/20 text-[#fce092]'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Phone</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setAuthMethod('email');
                setErrorMsg('');
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-black tracking-wider uppercase h-full rounded-xl transition-all cursor-pointer ${
                authMethod === 'email'
                  ? 'bg-gradient-to-r from-[#fce092]/10 to-transparent border border-[#ebb24c]/20 text-[#fce092]'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 bg-rose-500/10 border border-rose-500/25 text-rose-400 p-3 rounded-xl flex items-center gap-2 text-xs font-bold animate-pulse">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 p-3 rounded-xl flex items-center gap-2 text-xs font-bold animate-pulse">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
            {authMethod === 'phone' ? (
              <div>
                <label className="text-[10px] uppercase font-black text-[#fce092]/80 tracking-wider pl-1 mb-1.5 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-[#fce092]" /> Phone Number
                </label>
                <div className="flex gap-2 w-full">
                  <div className="flex items-center justify-center bg-black/45 rounded-xl px-2.5 h-12 shrink-0 border border-[#ebb24c]/20">
                    <span className="text-white text-xs font-black mr-1">+91</span>
                    <ChevronRight className="w-3 h-3 text-[#fce092] rotate-90" />
                  </div>
                  <div className="relative flex-grow flex items-center bg-black/45 rounded-xl px-3 focus-within:border-[#ebb24c]/50 h-12 border border-[#ebb24c]/20">
                    <input
                      type="tel"
                      placeholder="Enter 10-digit number"
                      className="bg-transparent border-none outline-none focus:ring-0 text-white font-bold font-sans text-xs w-full placeholder-gray-600"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value.replace(/[^0-9]/g, ''))}
                      maxLength={10}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="text-[10px] uppercase font-black text-[#fce092]/80 tracking-wider pl-1 mb-1.5 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-[#fce092]" /> Email Address
                </label>
                <div className="relative flex items-center bg-black/45 rounded-xl px-3.5 focus-within:border-[#ebb24c]/50 h-12 border border-[#ebb24c]/20">
                  <Mail className="w-4 h-4 text-gray-500 mr-2 shrink-0" />
                  <input
                    type="text"
                    placeholder="Enter email address"
                    className="bg-transparent border-none outline-none focus:ring-0 text-white font-bold font-sans text-xs w-full placeholder-gray-600"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[10px] uppercase font-black text-[#fce092]/80 tracking-wider pl-1 mb-1.5 flex items-center gap-1">
                <Lock className="w-3 h-3 text-[#fce092]" /> Password
              </label>
              <div className="relative flex items-center bg-black/45 rounded-xl px-3.5 focus-within:border-[#ebb24c]/50 h-12 border border-[#ebb24c]/20">
                <Lock className="w-4 h-4 text-gray-500 mr-2.5 shrink-0" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  className="bg-transparent border-none outline-none focus:ring-0 text-white font-bold font-mono text-xs w-full placeholder-gray-600"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 rounded text-gray-500 hover:text-[#fce092]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSignUp && (
              <>
                <div>
                  <label className="text-[10px] uppercase font-black text-[#fce092]/80 tracking-wider pl-1 mb-1.5 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-[#fce092]" /> Confirm Password
                  </label>
                  <div className="relative flex items-center bg-black/45 rounded-xl px-3.5 focus-within:border-[#ebb24c]/50 h-12 border border-[#ebb24c]/20">
                    <Lock className="w-4 h-4 text-gray-500 mr-2.5 shrink-0" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm password"
                      className="bg-transparent border-none outline-none focus:ring-0 text-white font-bold font-mono text-xs w-full placeholder-gray-600"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="p-1 rounded text-gray-500 hover:text-[#fce092]"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-black text-[#fce092]/80 tracking-wider pl-1 mb-1.5 flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-[#fce092]" /> Invite Code
                  </label>
                  <div className="relative flex items-center bg-black/45 rounded-xl px-3.5 focus-within:border-[#ebb24c]/50 h-12 border border-[#ebb24c]/20">
                    <MessageSquare className="w-4 h-4 text-gray-500 mr-2.5 shrink-0" />
                    <input
                      type="text"
                      className="bg-transparent border-none outline-none focus:ring-0 text-white font-bold font-sans text-xs w-full"
                      value={inviteCodeInput}
                      onChange={(e) => setInviteCodeInput(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="flex items-center gap-2 px-1 mt-0.5">
              {isSignUp ? (
                <label className="flex items-center gap-2 text-[10px] text-gray-400 font-sans cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreePrivacy}
                    onChange={(e) => setAgreePrivacy(e.target.checked)}
                    className="rounded border-[#ebb24c]/30 bg-black/40 text-[#ebb24c] focus:ring-0 shrink-0"
                  />
                  <span>
                    I have read and agree <span className="text-[#fce092] font-bold">Privacy Agreement</span>
                  </span>
                </label>
              ) : (
                <label className="flex items-center gap-2 text-[10px] text-gray-400 font-sans cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberPassword}
                    onChange={(e) => setRememberPassword(e.target.checked)}
                    className="rounded border-[#ebb24c]/30 bg-black/40 text-[#ebb24c] focus:ring-0 shrink-0"
                  />
                  <span>Remember password</span>
                </label>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 hover:brightness-110 active:scale-95 text-[#4a2b02] font-black text-xs uppercase tracking-widest cursor-pointer mt-3.5 rounded-full transition-all flex items-center justify-center gap-2"
              style={{
                background: 'linear-gradient(135deg, #fce092 0%, #ebb24c 50%, #cca03c 100%)',
                boxShadow: '0 4px 15px rgba(235, 178, 76, 0.25)',
              }}
            >
              {isLoading ? (
                <span>Processing...</span>
              ) : isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4 text-[#4a2b02]" strokeWidth={2.5} />
                  <span>Register</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-[#4a2b02]" strokeWidth={2.5} />
                  <span>Log in</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setIsSignUp(!isSignUp);
                setErrorMsg('');
              }}
              className="w-full h-12 border rounded-full bg-transparent text-[#e9b646] font-black text-xs uppercase tracking-widest cursor-pointer transition-all hover:bg-white/5 active:scale-95 flex items-center justify-center gap-2"
              style={{
                borderColor: '#e9b646',
              }}
            >
              {isSignUp ? 'Already registered Log in' : 'Create Account'}
            </button>
          </div>

          <div className="mt-6 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-sans">
            <button
              type="button"
              onClick={() => {
                playSound('click');
                setErrorMsg('Direct messaging support can be reached at support@goagames.org');
              }}
              className="text-gray-500 hover:text-[#fce092] flex items-center gap-1 transition-all cursor-pointer"
            >
              <Lock className="w-3 h-3 text-[#ebb24c]" />
              <span>Forgot password</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('click');
                setErrorMsg('Direct messaging support can be reached at support@goagames.org');
              }}
              className="text-gray-500 hover:text-[#fce092] flex items-center gap-1 transition-all cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5 text-[#ebb24c]" />
              <span>Customer Service</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="active-profile-section" className="w-full max-w-lg mx-auto flex flex-col gap-4 pt-3 px-3 select-none pb-12">
      
      {/* 1. Header Section: User details details with avatar and VIP tags */}
      <div 
        id="profile-header-card"
        className="rounded-[28px] p-5 relative overflow-hidden shadow-xl border border-white/10 flex items-center justify-between"
        style={{
          background: 'linear-gradient(135deg, #161a26 0%, #111218 100%)',
        }}
      >
        <div className="flex items-center gap-4 z-10 text-left">
          {/* Avatar sphere */}
          <div className="w-16 h-16 rounded-full border-2 border-[#ebb24c]/40 p-0.5 overflow-hidden bg-black/40 flex-shrink-0">
            <img 
              src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop'} 
              alt="Avatar Portrait" 
              className="w-full h-full object-cover rounded-full"
            />
          </div>

          {/* Texts metadata */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-md font-black text-white font-sans tracking-tight leading-none">
                {getMaskedIdentifier(user.phone)}
              </span>
              {/* Dynamic Golden VIP Badge */}
              <span className="bg-[#ebb24c] text-black font-black text-[9px] px-2 py-0.5 rounded-full flex items-center gap-0.5">
                <Award className="w-2.5 h-2.5 stroke-[3]" />
                {getVipLevel(user.balance)}
              </span>
            </div>

            {/* Copyable UID bar */}
            <div className="flex items-center gap-1.5 bg-black/40 border border-[#ebb24c]/20 py-1 px-2.5 rounded-full text-[10px] font-mono mt-2 font-bold text-[#fce092] w-fit">
              <span>UID | {user.uid.substring(0, 8).toUpperCase()}</span>
              <button 
                onClick={() => handleCopyId(user.uid)} 
                className="hover:text-white transition-all p-0.5 rounded"
                title="Copy user UID ID"
              >
                {copiedId ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-[#ebb24c]" />}
              </button>
            </div>

            <div className="text-[9px] font-mono text-gray-500 mt-1.5">
              Last login: {currentLocalTimeStringRef(user.createdAt)}
            </div>
          </div>
        </div>

        {/* Sync Status / Logout top icon helper */}
        <button
          onClick={() => {
            playSound('click');
            onLogout();
          }}
          className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl hover:bg-rose-500/20 active:scale-90 transition-all cursor-pointer z-10 shrink-0"
          title="Sign out account"
        >
          <LogOut className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* 2. Wallet balance and direct mini shortcut rows */}
      <div 
        id="profile-wallet-balance-card"
        className="rounded-[28px] p-5 border border-white/5 flex flex-col gap-4 relative overflow-hidden shadow-xl"
        style={{
          background: 'linear-gradient(135deg, #171821 0%, #111218 100%)',
        }}
      >
        <div className="flex items-center justify-between text-left">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-black tracking-widest text-gray-500">Total balance</span>
            <div className="flex items-center gap-2.5 mt-1.5">
              <span className="text-2xl font-black text-[#ebb24c] font-sans">
                ₹{Number(user.balance).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <button 
                onClick={handleRefreshBalance} 
                className="p-1 rounded-full bg-black/25 text-[#ebb24c] hover:bg-black/40 transition-all border border-white/5 flex items-center justify-center shrink-0 active:scale-90"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isSpinning ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          <button 
            onClick={() => handleOpenServiceModal('Enter Wallet: Use withdraw or deposit history widgets directly listed below to route playground balances.')}
            className="px-4 py-2 bg-gradient-to-r from-[#fce092] to-[#ebb24c] text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-md hover:brightness-110 active:scale-95 transition-all shrink-0"
          >
            Enter wallet
          </button>
        </div>

        {/* 4 horizontal action tabs row */}
        <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/5 select-none text-center">
          <button 
            onClick={() => handleOpenServiceModal('ARWallet functions as a secure virtual lockbox. Total reserves are secure.')} 
            className="flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-full bg-black/20 border border-[#ebb24c]/10 flex items-center justify-center group-hover:border-[#ebb24c]/40 transition-all text-[#ebb24c]">
              <Wallet className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-black text-gray-400 group-hover:text-[#ebb24c] transition-colors leading-none">ARWallet</span>
          </button>

          <button 
            onClick={() => handleOpenServiceModal('To Deposit game currency, click the Deposit button on bottom action bar or home lobby banner.')} 
            className="flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-full bg-black/20 border border-[#ebb24c]/10 flex items-center justify-center group-hover:border-[#ebb24c]/40 transition-all text-[#ebb24c]">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-black text-gray-400 group-hover:text-[#ebb24c] transition-colors leading-none">Deposit</span>
          </button>

          <button 
            onClick={() => handleOpenServiceModal('To Withdraw safe playground tokens, click the Withdraw buttons on navigation action bar or profile tab widgets.')} 
            className="flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-full bg-black/20 border border-[#ebb24c]/10 flex items-center justify-center group-hover:border-[#ebb24c]/40 transition-all text-[#ebb24c]">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-black text-gray-400 group-hover:text-[#ebb24c] transition-colors leading-none">Withdraw</span>
          </button>

          <button 
            onClick={() => handleOpenServiceModal('VIP status provides bonus multipliers, extra commissions, and immediate outcome draw updates.')} 
            className="flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-full bg-black/20 border border-[#ebb24c]/10 flex items-center justify-center group-hover:border-[#ebb24c]/40 transition-all text-[#ebb24c]">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-black text-gray-400 group-hover:text-[#ebb24c] transition-colors leading-none">VIP VIP</span>
          </button>
        </div>
      </div>

      {/* 3. Sub-grid (4 blocks) for live tab history filtering triggers */}
      <div id="historical-subgrid-tabs" className="grid grid-cols-2 gap-3">
        
        {/* Game History */}
        <div 
          onClick={() => {
            playSound('click');
            setActiveHistoryFilter('bets');
          }} 
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
            activeHistoryFilter === 'bets' 
              ? 'bg-[#1c1d28] border-[#ebb24c]/40 shadow-lg' 
              : 'bg-[#121319] border-white/5 hover:border-white/10'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <History className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-black text-white">Game History</span>
            <span className="text-[8.5px] text-gray-500 font-bold leading-none mt-1">My game history</span>
          </div>
        </div>

        {/* Transaction History */}
        <div 
          onClick={() => {
            playSound('click');
            setActiveHistoryFilter('txns');
          }} 
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
            activeHistoryFilter === 'txns' 
              ? 'bg-[#1c1d28] border-[#ebb24c]/40 shadow-lg' 
              : 'bg-[#121319] border-white/5 hover:border-white/10'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/10 to-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <FileText className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-black text-white">Transaction</span>
            <span className="text-[8.5px] text-gray-500 font-bold leading-none mt-1">My ledger history</span>
          </div>
        </div>

        {/* Deposit History */}
        <div 
          onClick={() => {
            playSound('click');
            setActiveHistoryFilter('deposits');
          }} 
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
            activeHistoryFilter === 'deposits' 
              ? 'bg-[#1c1d28] border-[#ebb24c]/40 shadow-lg' 
              : 'bg-[#121319] border-white/5 hover:border-white/10'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/10 to-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
            <CreditCard className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-black text-white">Deposit</span>
            <span className="text-[8.5px] text-gray-500 font-bold leading-none mt-1">My deposit history</span>
          </div>
        </div>

        {/* Withdraw History */}
        <div 
          onClick={() => {
            playSound('click');
            setActiveHistoryFilter('withdrawals');
          }} 
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
            activeHistoryFilter === 'withdrawals' 
              ? 'bg-[#1c1d28] border-[#ebb24c]/40 shadow-lg' 
              : 'bg-[#121319] border-white/5 hover:border-white/10'
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500/10 to-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
            <Wallet className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-black text-white">Withdraw</span>
            <span className="text-[8.5px] text-gray-500 font-bold leading-none mt-1">My withdraw history</span>
          </div>
        </div>

      </div>

      {/* 4. Display of active records matching select grid block trigger */}
      <div id="filtered-records-container" className="flex flex-col min-h-[140px] bg-[#121319] border border-white/5 rounded-2xl p-4">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] uppercase font-black tracking-wider text-[#ebb24c]">
            Active selection ({filteredHistoryList.length})
          </span>
          <span className="text-[9px] text-gray-500 font-bold uppercase transition-all">
            Filter: {activeHistoryFilter}
          </span>
        </div>

        {filteredHistoryList.length === 0 ? (
          <div className="py-6 text-center text-gray-500 text-xs flex flex-col items-center justify-center gap-1">
            <AlertCircle className="w-6 h-6 text-gray-600 mb-1" />
            <span className="font-bold">No Records Found</span>
            <span className="text-[9px] text-gray-600 max-w-xs">Play rounds or add balance to list transactions here.</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
            {activeHistoryFilter === 'bets' ? (
              // Placed Bets History Layout
              (filteredHistoryList as BetRecord[]).map((b) => (
                <div 
                  key={b.id} 
                  className="bg-[#171821] border border-white/5 p-3 rounded-xl flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black ${
                      b.selection.type === 'color' && b.selection.value === 'green' ? 'bg-[#00b454]' :
                      b.selection.type === 'color' && b.selection.value === 'red' ? 'bg-[#f93c5c]' :
                      b.selection.type === 'color' && b.selection.value === 'violet' ? 'bg-[#924fe8]' :
                      b.selection.type === 'size' && b.selection.value === 'small' ? 'bg-[#1976d2]' :
                      b.selection.type === 'size' && b.selection.value === 'big' ? 'bg-amber-600' :
                      'bg-gradient-to-br from-[#fce092] to-[#ebb24c] text-black'
                    }`}>
                      {b.selection.value.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-extrabold text-white">{b.selection.label}</span>
                      <span className="text-[9px] font-mono text-gray-500">
                        P #{b.period} • {b.timeframe === '30s' ? '30 Sec' : b.timeframe === '1m' ? '1 Min' : b.timeframe === '3m' ? '3 Min' : '5 Min'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end">
                    <span className="text-xs font-black text-white">₹{b.totalBet}</span>
                    <span className={`text-[8.5px] font-extrabold uppercase px-1.5 py-0.5 rounded mt-1 ${
                      b.status === 'won' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {b.status} {b.status === 'won' ? `+₹${b.payout}` : ''}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              // Ledger / Deposit / Withdraw History Layout
              (filteredHistoryList as TransactionRecord[]).map((t) => (
                <div 
                  key={t.id} 
                  className="bg-[#171821] border border-white/5 p-3 rounded-xl flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                      t.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-orange-500/10 text-orange-400'
                    }`}>
                      {t.type === 'deposit' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-extrabold text-white uppercase">{t.type}</span>
                      <span className="text-[9px] font-mono text-gray-500">
                        {t.method} • {new Date(t.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end">
                    <span className={`text-xs font-black ${t.type === 'deposit' ? 'text-emerald-400' : 'text-orange-400'}`}>
                      {t.type === 'deposit' ? '+' : '-'} ₹{t.amount}
                    </span>
                    <span className={`text-[8.5px] font-extrabold uppercase px-1.5 py-0.5 rounded mt-1 ${
                      t.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 5. List items details blocks (Gifts, stats claim blocks) */}
      <div id="list-items-sections" className="flex flex-col bg-[#121319] border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5 text-left text-sm font-sans">
        
        {/* Row 1: Notification trigger */}
        <div 
          onClick={() => handleOpenServiceModal('Announcements: VIP levels up daily bonuses directly upon active gameplay across sapre and parity boards.')}
          className="flex items-center justify-between p-4.5 hover:bg-white/5 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-4 h-4 text-[#ebb24c]" />
            <span className="font-extrabold text-[#eaeaea]">Notification</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="bg-rose-500 text-white font-black text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center">
              1
            </span>
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </div>
        </div>

        {/* Row 2: Gifts promotion claimant view */}
        <div className="p-4.5 bg-[#14151e]/30 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Gift className="w-4 h-4 text-[#ebb24c]" />
              <span className="font-extrabold text-[#eaeaea]">Gifts Promo code</span>
            </div>
          </div>
          {/* Claim promo inline widget */}
          <form onSubmit={handleClaimGift} className="flex gap-2.5 mt-1.5">
            <input 
              type="text" 
              placeholder="Enter Redeem Code e.g. GOA500" 
              value={giftCode}
              onChange={(e) => setGiftCode(e.target.value)}
              className="bg-black/45 border border-white/15 px-3 py-1.5 text-xs text-white rounded-xl focus:outline-none focus:border-[#ebb24c]/40 flex-grow placeholder-gray-600 font-bold"
            />
            <button 
              type="submit"
              className="bg-[#ebb24c] hover:brightness-110 active:scale-95 transition-all text-black font-black text-xs px-4 py-1.5 rounded-xl uppercase shrink-0"
            >
              Claim
            </button>
          </form>
          {giftMessage && (
            <div className="text-[10px] font-bold text-[#ebb24c] mt-0.5 animate-pulse pl-1.5">
              Ref: {giftMessage}
            </div>
          )}
        </div>

        {/* Row 3: Game statistics dialog trigger */}
        <div 
          onClick={() => {
            playSound('click');
            setShowStats(!showStats);
          }}
          className="flex items-center justify-between p-4.5 hover:bg-white/5 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <BarChart3 className="w-4 h-4 text-[#ebb24c]" />
            <span className="font-extrabold text-[#eaeaea]">Game statistics</span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </div>

        {/* Row 4: Language option */}
        <div 
          onClick={() => handleOpenServiceModal('Language configurations in Indian English is configured as default standard.')}
          className="flex items-center justify-between p-4.5 hover:bg-white/5 transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-[#ebb24c]" />
            <span className="font-extrabold text-[#eaeaea]">Language</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-400 font-bold text-xs">
            <span>English</span>
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </div>
        </div>

      </div>

      {/* Inline Statistics Expansion block (Row 3 toggle representation) */}
      {showStats && (
        <div className="bg-[#121319] border border-[#ebb24c]/20 p-4 rounded-2xl flex flex-col gap-3 text-left animate-slide-up">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-xs font-black text-[#ebb24c] uppercase tracking-wide">Gameplay Analytics</span>
            <span className="text-[10px] text-gray-500 font-bold">Wager Summary</span>
          </div>
          
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-black/25 p-2 rounded-xl">
              <span className="block text-[8.5px] uppercase font-black text-gray-500">Total Bets</span>
              <span className="font-sans text-sm font-black text-white">{totalBetsCount}</span>
            </div>
            <div className="bg-black/25 p-2 rounded-xl">
              <span className="block text-[8.5px] uppercase font-black text-gray-500">Won Count</span>
              <span className="font-sans text-sm font-black text-emerald-400">{wonBetsCount}</span>
            </div>
            <div className="bg-black/25 p-2 rounded-xl">
              <span className="block text-[8.5px] uppercase font-black text-gray-500">Win Rate</span>
              <span className="font-sans text-sm font-black text-[#ebb24c]">{winRatePercent}%</span>
            </div>
          </div>

          <div className="bg-[#161720] rounded-xl p-3 flex justify-between items-center text-xs">
            <span className="text-gray-400 font-bold">Accumulated Play Turnover:</span>
            <span className="font-black text-[#ebb24c]">₹{totalWageredValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      )}

      {/* 6. Service Center details menu layout mimicking grid of 6 */}
      <div id="service-center-container" className="flex flex-col bg-[#121319] border border-white/5 p-4 rounded-2xl text-left">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ebb24c] pl-1.5 mb-3.5 block">
          Service center
        </span>

        {/* 3x2 grid of buttons */}
        <div className="grid grid-cols-3 gap-3">
          
          {/* Box 1: Settings */}
          <button 
            onClick={() => handleOpenServiceModal('Settings: Set up automatic sound muting or client session preferences across active game boards.')}
            className="p-3 bg-black/20 hover:bg-black/40 transition-all rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-1.5 group select-none"
          >
            <Settings className="w-5 h-5 text-gray-400 group-hover:text-[#ebb24c] transition-colors" />
            <span className="text-[10px] font-bold text-gray-450 group-hover:text-white transition-colors">Settings</span>
          </button>

          {/* Box 2: Feedback */}
          <button 
            onClick={() => handleOpenServiceModal('Feedback: We appreciate your suggestions! Submit comments instantly in our client support email group.')}
            className="p-3 bg-black/20 hover:bg-black/40 transition-all rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-1.5 group select-none"
          >
            <MessageSquare className="w-5 h-5 text-gray-400 group-hover:text-[#ebb24c] transition-colors" />
            <span className="text-[10px] font-bold text-gray-450 group-hover:text-white transition-colors">Feedback</span>
          </button>

          {/* Box 3: Announcement */}
          <button 
            onClick={() => handleOpenServiceModal('Announcements: Double payout returns are fully simulated across sapre strategic prediction rooms.')}
            className="p-3 bg-black/20 hover:bg-black/40 transition-all rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-1.5 group select-none"
          >
            <Bell className="w-5 h-5 text-gray-400 group-hover:text-[#ebb24c] transition-colors" />
            <span className="text-[10px] font-bold text-gray-450 group-hover:text-white transition-colors">Notify</span>
          </button>

          {/* Box 4: Customer service */}
          <button 
            onClick={() => handleOpenServiceModal('Customer Service: Standard playground customer live-agent response desk remains active 24/7 at support@goagames.org')}
            className="p-3 bg-black/20 hover:bg-black/40 transition-all rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-1.5 group select-none"
          >
            <Headphones className="w-5 h-5 text-gray-400 group-hover:text-[#ebb24c] transition-colors" />
            <span className="text-[10px] font-bold text-gray-450 group-hover:text-white transition-colors">Support</span>
          </button>

          {/* Box 5: Beginner guide */}
          <button 
            onClick={() => handleOpenServiceModal('Beginner Guide: Color predictions require guessing green, violet, red or matching single numbers (9x multipliers).')}
            className="p-3 bg-black/20 hover:bg-black/40 transition-all rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-1.5 group select-none"
          >
            <HelpCircle className="w-5 h-5 text-gray-400 group-hover:text-[#ebb24c] transition-colors" />
            <span className="text-[10px] font-bold text-gray-450 group-hover:text-white transition-colors">Guide</span>
          </button>

          {/* Box 6: About us */}
          <button 
            onClick={() => handleOpenServiceModal('About Goa Games: The ultimate VIP color club predictive multiplier board utilizing secure real-time database integrations.')}
            className="p-3 bg-black/20 hover:bg-black/40 transition-all rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center gap-1.5 group select-none"
          >
            <Info className="w-5 h-5 text-gray-400 group-hover:text-[#ebb24c] transition-colors" />
            <span className="text-[10px] font-bold text-gray-450 group-hover:text-white transition-colors">About Us</span>
          </button>

        </div>
      </div>

      {/* 7. Beautiful Golden border log out bar */}
      <button 
        id="btn-interactive-signout"
        onClick={() => {
          playSound('click');
          onLogout();
        }}
        className="w-full h-11 border border-rose-500/10 hover:bg-rose-500/5 active:scale-95 text-rose-400 font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
      >
        <LogOut className="w-4 h-4 text-rose-400" />
        <span>Log out</span>
      </button>

      {/* Overlay modal helper to view interactive customer service messages */}
      {activeServiceFeature && (
        <div className="fixed inset-0 bg-black/80 z-[3000] flex items-center justify-center p-4">
          <div className="bg-[#121319] border border-[#ebb24c]/20 max-w-sm rounded-[24px] p-5 w-full flex flex-col text-left gap-4 shadow-2xl animate-scale-up">
            <span className="text-xs uppercase font-black text-[#ebb24c] tracking-widest">Notification details</span>
            
            <p className="text-xs text-gray-300 font-sans leading-relaxed">
              {activeServiceFeature}
            </p>

            <button 
              onClick={() => {
                playSound('click');
                setActiveServiceFeature(null);
              }}
              className="bg-[#ebb24c] hover:brightness-110 text-black font-black text-xs py-2 rounded-xl text-center uppercase tracking-wide transition-all active:scale-95"
            >
              Close Info
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

// Simple calculations helper format for dates representation
function currentLocalTimeStringRef(dateStr?: string) {
  if (!dateStr) return '2026-05-29 14:52:06';
  try {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  } catch {
    return '2026-05-29 14:52:06';
  }
}
