import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  HelpCircle,
  Copy,
  Check,
  Zap,
  VolumeX,
  Volume2,
  Trophy,
  ShieldCheck,
  TrendingUp,
  Award,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Home,
  Activity,
  User,
  Coins,
  Plane,
  LayoutGrid,
  Mail,
} from 'lucide-react';

import { TimeframeType, GameRecord, BetRecord, TransactionRecord, BetSelection, RoomConfig } from './types';
import { playSound, enableAudioContextOnInteraction, setGlobalVolume } from './utils/audio';

import WalletCard from './components/WalletCard';
import NoticeBar from './components/NoticeBar';
import BetLockOverlay from './components/BetLockOverlay';
import BetSelectionPanel from './components/BetSelectionPanel';
import BetConfigModal from './components/BetConfigModal';
import LiveBetsFeed from './components/LiveBetsFeed';
import HistoryTabs from './components/HistoryTabs';
import RulesModal from './components/RulesModal';

// Router views/tabs components
import DepositPage from './components/DepositPage';
import WithdrawPage from './components/WithdrawPage';
import ProfileTab, { UserProfileObj } from './components/ProfileTab';

// Firebase Database helpers
import { rtdb } from './utils/firebase';
import { ref as dbRef, set as dbSet, get as dbGet } from 'firebase/database';
import {
  listenToUserProfile,
  listenToUserBets,
  listenToUserTransactions,
  listenToGameHistory,
  publishDrawnGameRecord,
  addBetToDb,
  updateUserBalanceInDb,
} from './utils/firebaseSync';

const ROOMS: RoomConfig[] = [
  { id: '30s', name: 'Emerd 30S', duration: 30, description: 'Super fast speed prediction' },
  { id: '1m', name: 'Parity 1M', duration: 60, description: 'High speed block prediction' },
  { id: '3m', name: 'Sapre 3M', duration: 180, description: 'Medium speed block prediction' },
  { id: '5m', name: 'Bcone 5M', duration: 300, description: 'Strategic analysis prediction' },
];

export default function App() {
  // Navigation Routing States
  const [activeTab, setActiveTab] = useState<'home' | 'game' | 'profile'>('game');
  const [currentView, setCurrentView] = useState<'lobby' | 'deposit' | 'withdraw'>('lobby');

  // Multiuser Sync Profile state
  const [loggedInUser, setLoggedInUser] = useState<UserProfileObj | null>(() => {
    const saved = localStorage.getItem('wingo_active_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Sound Config
  const [soundMuted, setSoundMuted] = useState<boolean>(() => {
    return localStorage.getItem('sound_muted') === 'true';
  });

  // Balance and ledger record hooks (Guest state vs database synced)
  const [guestBalance, setGuestBalance] = useState<number>(() => {
    const saved = localStorage.getItem('wallet_balance');
    return saved ? parseFloat(saved) : 1000.00;
  });

  const [guestBets, setGuestBets] = useState<BetRecord[]>(() => {
    const saved = localStorage.getItem('bets_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [guestTxns, setGuestTxns] = useState<TransactionRecord[]>(() => {
    const saved = localStorage.getItem('transaction_history');
    return saved ? JSON.parse(saved) : [
      {
        id: 'TXN_WELCOME',
        type: 'deposit',
        amount: 1000.00,
        status: 'success',
        method: 'Welcome Active Bonus',
        timestamp: new Date().toISOString(),
      },
    ];
  });

  // Live arrays loaded from Firebase when logged in, or fallbacks
  const [syncedUserBets, setSyncedUserBets] = useState<BetRecord[]>([]);
  const [syncedUserTxns, setSyncedUserTxns] = useState<TransactionRecord[]>([]);

  // Shared multiplayer central outcome drawings list
  const [gameHistory, setGameHistory] = useState<GameRecord[]>([]);

  // GUI control configurations
  const [activeTimeframe, setActiveTimeframe] = useState<TimeframeType>('30s');
  const [selectedBet, setSelectedBet] = useState<BetSelection | null>(null);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Victory Celebration Pop-up
  const [victoryBanner, setVictoryBanner] = useState<{
    winAmount: number;
    choice: string;
    drawnNumber: number;
    period: string;
    colors: string[];
  } | null>(null);

  // Precision countdown structures
  const [roomSeconds, setRoomSeconds] = useState<Record<TimeframeType, number>>({
    '30s': 30,
    '1m': 60,
    '3m': 180,
    '5m': 300,
  });

  const [roomPeriods, setRoomPeriods] = useState<Record<TimeframeType, string>>({
    '30s': '',
    '1m': '',
    '3m': '',
    '5m': '',
  });

  const lastProcessedPeriodsRef = useRef<Record<TimeframeType, string>>({
    '30s': '',
    '1m': '',
    '3m': '',
    '5m': '',
  });

  const currentLocalTimeStringRef = useRef<string>('');

  // 1. LISTENERS OVERLAYS (Firebase DB Synchronizer hooks)
  useEffect(() => {
    if (loggedInUser) {
      // Sync active user balance, bank, avatar
      const unsubscribeProfile = listenToUserProfile(loggedInUser.phone, (newProfile) => {
        if (newProfile) {
          setLoggedInUser((prev) => prev ? { ...prev, ...newProfile } : newProfile);
        }
      });

      // Sync user bets
      const unsubscribeBets = listenToUserBets(loggedInUser.phone, (bets) => {
        setSyncedUserBets(bets);
      });

      // Sync user transactions
      const unsubscribeTxns = listenToUserTransactions(loggedInUser.phone, (txns) => {
        setSyncedUserTxns(txns);
      });

      return () => {
        unsubscribeProfile();
        unsubscribeBets();
        unsubscribeTxns();
      };
    }
  }, [loggedInUser?.phone]);

  // Sync multiplayer drawn outcomes for active timeframe
  useEffect(() => {
    const unsubscribeHistory = listenToGameHistory(activeTimeframe, (history) => {
      if (history && history.length > 0) {
        setGameHistory(history);
      } else {
        // Fallback to local default set if table is fresh
        seedDefaultLocalDrawns();
      }
    });

    return () => {
      unsubscribeHistory();
    };
  }, [activeTimeframe]);

  // Synchronise volume modifiers
  useEffect(() => {
    localStorage.setItem('sound_muted', soundMuted.toString());
    setGlobalVolume(soundMuted ? 0 : 0.5);
  }, [soundMuted]);

  useEffect(() => {
    enableAudioContextOnInteraction();
    setGlobalVolume(soundMuted ? 0 : 0.5);
  }, []);

  const seedDefaultLocalDrawns = () => {
    const list: GameRecord[] = [];
    let basePeriod = 202605290100;
    for (let i = 0; i < 15; i++) {
      const num = Math.floor(Math.random() * 10);
      const size = num >= 5 ? 'Big' : 'Small';
      let colors: ('red' | 'green' | 'violet')[] = [];
      if (num === 0) colors = ['red', 'violet'];
      else if (num === 5) colors = ['green', 'violet'];
      else if ([1, 3, 7, 9].includes(num)) colors = ['green'];
      else colors = ['red'];

      list.push({
        period: `20260529${String(basePeriod + i).slice(-4)}`,
        number: num,
        size,
        colors,
        timeframe: activeTimeframe,
        timestamp: new Date(Date.now() - (20 - i) * 60000).toISOString(),
      });
    }
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setGameHistory(list);
  };

  // MATHEMATICAL BLOCK TIMER CALCULATION ENGINE
  useEffect(() => {
    const calculateBlockState = () => {
      const now = new Date();
      currentLocalTimeStringRef.current = now.toLocaleTimeString();

      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}${mm}${dd}`;

      const hh = String(now.getHours()).padStart(2, '0');
      const min = now.getMinutes();
      const sec = now.getSeconds();

      const calculatedSeconds: Record<TimeframeType, number> = {
        '30s': sec < 30 ? 30 - sec : 60 - sec,
        '1m': 60 - sec,
        '3m': 180 - (sec + (min % 3) * 60),
        '5m': 300 - (sec + (min % 5) * 60),
      };

      const calculatedPeriods: Record<TimeframeType, string> = {
        '30s': `${dateStr}${hh}${String(min).padStart(2, '0')}${sec < 30 ? '0' : '1'}`,
        '1m': `${dateStr}${hh}${String(min).padStart(2, '0')}`,
        '3m': `${dateStr}${hh}${String(min - (min % 3)).padStart(2, '0')}`,
        '5m': `${dateStr}${hh}${String(min - (min % 5)).padStart(2, '0')}`,
      };

      setRoomSeconds(calculatedSeconds);
      setRoomPeriods(calculatedPeriods);

      // Play tick sound inside final countdowns on active block
      const activeSecLeft = calculatedSeconds[activeTimeframe];
      if (activeSecLeft <= 5 && activeSecLeft > 0) {
        playSound('tick');
      } else if (activeSecLeft === 0) {
        playSound('lock');
      }

      // Detect Crossing round boundary limits to trigger outcome drawings
      const tfs: TimeframeType[] = ['30s', '1m', '3m', '5m'];
      tfs.forEach((tf) => {
        const activePer = calculatedPeriods[tf];
        const lastPer = lastProcessedPeriodsRef.current[tf];

        if (!lastPer) {
          lastProcessedPeriodsRef.current[tf] = activePer;
        } else if (activePer !== lastPer) {
          // Trigger outcome drawing for previous ended period block ID
          resolvePeriodOutcome(tf, lastPer);
          lastProcessedPeriodsRef.current[tf] = activePer;
        }
      });
    };

    calculateBlockState();
    const intervalId = setInterval(calculateBlockState, 1000);
    return () => clearInterval(intervalId);
  }, [activeTimeframe, soundMuted, gameHistory.length]);

  // CENTRAL WINNING NUMBER GENERATION (Shared Multiplayer)
  const resolvePeriodOutcome = async (tf: TimeframeType, closedPeriodId: string) => {
    // Try to safely retrieve from DB to ensure consensus
    const dbPath = `game_history_multiplayer/${tf}/${closedPeriodId}`;
    const resultRef = dbRef(rtdb, dbPath);

    let finalRecord: GameRecord;
    try {
      const snap = await dbGet(resultRef);
      if (snap.exists()) {
        finalRecord = snap.val();
      } else {
        // We're headlining round resolution! Draw and write to share
        const winningNum = Math.floor(Math.random() * 10);
        const size: 'Big' | 'Small' = winningNum >= 5 ? 'Big' : 'Small';

        let colors: ('red' | 'green' | 'violet')[] = [];
        if (winningNum === 0) colors = ['red', 'violet'];
        else if (winningNum === 5) colors = ['green', 'violet'];
        else if ([1, 3, 7, 9].includes(winningNum)) colors = ['green'];
        else colors = ['red'];

        finalRecord = {
          period: closedPeriodId,
          number: winningNum,
          size,
          colors,
          timeframe: tf,
          timestamp: new Date().toISOString(),
        };

        await publishDrawnGameRecord(tf, finalRecord);
      }

      // Check current user's placements to settle
      evaluatePlacedBetsAtPeriod(tf, closedPeriodId, finalRecord);
    } catch (e) {
      console.error('Error settling multiuser period:', e);
    }
  };

  // PLACED BETS APP-STATE EVALUATION
  const evaluatePlacedBetsAtPeriod = (tf: TimeframeType, periodId: string, result: GameRecord) => {
    const activeBets = loggedInUser ? syncedUserBets : guestBets;

    let totalPayout = 0;
    let didBetExist = false;
    let wonAnItem = false;

    const settledBets = activeBets.map((bet) => {
      if (bet.timeframe === tf && bet.period === periodId && bet.status === 'pending') {
        didBetExist = true;
        const winMultiplier = calculateWinningsMultiplier(bet.selection, result.number);

        if (winMultiplier > 0) {
          wonAnItem = true;
          const payoutAmount = bet.totalBet * winMultiplier * 0.98; // Deduct 2% casino fee
          totalPayout += payoutAmount;

          if (activeTimeframe === tf) {
            setVictoryBanner({
              winAmount: Math.round(payoutAmount),
              choice: bet.selection.label,
              drawnNumber: result.number,
              period: periodId,
              colors: result.colors,
            });
          }

          const updatedBet = {
            ...bet,
            status: 'won' as const,
            outcomeNumber: result.number,
            payout: Math.round(payoutAmount),
          };

          if (loggedInUser) {
            addBetToDb(loggedInUser.phone, updatedBet).catch((err) => 
              console.error('Firebase update individual won bet failed:', err)
            );
          }

          return updatedBet;
        } else {
          const updatedBet = {
            ...bet,
            status: 'lost' as const,
            outcomeNumber: result.number,
            payout: 0,
          };

          if (loggedInUser) {
            addBetToDb(loggedInUser.phone, updatedBet).catch((err) => 
              console.error('Firebase update individual lost bet failed:', err)
            );
          }

          return updatedBet;
        }
      }
      return bet;
    });

    if (didBetExist) {
      if (wonAnItem) {
        playSound('win');
        confetti({
          particleCount: 160,
          spread: 80,
          origin: { y: 0.65 },
        });

        if (loggedInUser) {
          const newBal = Number(loggedInUser.balance) + totalPayout;
          updateUserBalanceInDb(loggedInUser.phone, newBal);
        } else {
          setGuestBalance((b) => b + Math.round(totalPayout));
        }
      } else {
        playSound('lose');
      }

      if (!loggedInUser) {
        setGuestBets(settledBets);
        localStorage.setItem('bets_history', JSON.stringify(settledBets));
      }
    }
  };

  // MULTIPLIER ALGORITHM MECHANICS
  const calculateWinningsMultiplier = (selection: BetSelection, drawnNumber: number): number => {
    const val = selection.value;

    if (selection.type === 'color') {
      if (val === 'green') {
        if ([1, 3, 7, 9].includes(drawnNumber)) return 2.0;
        if (drawnNumber === 5) return 1.5;
        return 0;
      }
      if (val === 'red') {
        if ([2, 4, 6, 8].includes(drawnNumber)) return 2.0;
        if (drawnNumber === 0) return 1.5;
        return 0;
      }
      if (val === 'violet') {
        if ([0, 5].includes(drawnNumber)) return 4.5;
        return 0;
      }
    }

    if (selection.type === 'size') {
      if (val === 'big' && drawnNumber >= 5) return 2.0;
      if (val === 'small' && drawnNumber < 5) return 2.0;
      return 0;
    }

    if (selection.type === 'number') {
      if (parseInt(val) === drawnNumber) return 9.0;
      return 0;
    }

    return 0;
  };

  // PROCESS CONFIRMED PLACEMENTS FROM MODAL
  const handleConfirmBetPlacement = async (totalAmount: number, multiplier: number, baseAmount: number) => {
    if (!selectedBet) return;
    const currentBalance = loggedInUser ? loggedInUser.balance : guestBalance;

    if (totalAmount > currentBalance) {
      playSound('lose');
      alert('Wallet balance insufficient for this bet wager.');
      return;
    }

    playSound('click');

    const activePeriodStr = roomPeriods[activeTimeframe];
    const newBet: BetRecord = {
      id: 'BET_' + Math.random().toString(36).substring(4).toUpperCase(),
      period: activePeriodStr,
      timeframe: activeTimeframe,
      selection: selectedBet,
      amount: baseAmount,
      multiplier,
      totalBet: totalAmount,
      status: 'pending',
      timestamp: new Date().toISOString(),
    };

    if (loggedInUser) {
      // 1. Subtract balance in DB
      const newBal = currentBalance - totalAmount;
      await updateUserBalanceInDb(loggedInUser.phone, newBal);

      // 2. Add bet record to DB
      await addBetToDb(loggedInUser.phone, newBet);
    } else {
      // Local Guest adjustments
      const newBal = guestBalance - totalAmount;
      setGuestBalance(newBal);
      const updated = [newBet, ...guestBets];
      setGuestBets(updated);
      localStorage.setItem('wallet_balance', newBal.toString());
      localStorage.setItem('bets_history', JSON.stringify(updated));
    }

    setSelectedBet(null);
  };

  // LOGOUT/LOGIN TRIGGER WRAPPERS
  const handleLoginSuccess = (profile: UserProfileObj) => {
    setLoggedInUser(profile);
    localStorage.setItem('wingo_active_user', JSON.stringify(profile));
    setActiveTab('game');
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    localStorage.removeItem('wingo_active_user');
    setSyncedUserBets([]);
    setSyncedUserTxns([]);
    setActiveTab('game');
  };

  const handleCopyPeriod = () => {
    const periodValue = roomPeriods[activeTimeframe];
    navigator.clipboard.writeText(periodValue);
    playSound('click');
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // GUEST SPECIFIC WALLET HELPERS
  const handleGuestDepositSuccess = (amount: number, method: string) => {
    if (!loggedInUser) {
      const newBal = guestBalance + amount;
      setGuestBalance(newBal);
      const newTxn: TransactionRecord = {
        id: 'DEP_' + Math.random().toString(36).substring(4).toUpperCase(),
        type: 'deposit',
        amount,
        status: 'success',
        method: `${method} Transfer`,
        timestamp: new Date().toISOString(),
      };
      setGuestTxns((prev) => [newTxn, ...prev]);
    }
  };

  const handleGuestWithdrawSuccess = (amount: number, bankName: string) => {
    if (!loggedInUser) {
      const newBal = guestBalance - amount;
      setGuestBalance(newBal);
      const newTxn: TransactionRecord = {
        id: 'WTH_' + Math.random().toString(36).substring(4).toUpperCase(),
        type: 'withdrawal',
        amount,
        status: 'pending',
        method: bankName,
        timestamp: new Date().toISOString(),
      };
      setGuestTxns((prev) => [newTxn, ...prev]);
    }
  };

  const getMiniOutcomeBallColorClass = (num: number) => {
    if (num === 0) return 'from-[#924fe8] to-[#f93c5c]';
    if (num === 5) return 'from-[#924fe8] to-[#00b454]';
    return [1, 3, 7, 9].includes(num) ? 'from-[#00b454] to-[#019043]' : 'from-[#f93c5c] to-[#d61939]';
  };

  // Variable properties mapping
  const currentBalance = loggedInUser ? loggedInUser.balance : 0.00;
  const activeSecondsRemaining = roomSeconds[activeTimeframe];
  const activePeriodId = roomPeriods[activeTimeframe];
  const recentResults = gameHistory.slice(0, 5);

  const activeBetsList = loggedInUser ? syncedUserBets : guestBets;
  const activeTxnsList = loggedInUser ? syncedUserTxns : guestTxns;

  // Render Full Screen routed views first
  if (currentView === 'deposit') {
    return (
      <DepositPage
        balance={currentBalance}
        phone={loggedInUser ? loggedInUser.phone : ''}
        onBack={() => setCurrentView('lobby')}
        onRefresh={() => playSound('click')}
        onSuccess={handleGuestDepositSuccess}
      />
    );
  }

  if (currentView === 'withdraw') {
    return (
      <WithdrawPage
        balance={currentBalance}
        phone={loggedInUser ? loggedInUser.phone : ''}
        bankDetails={loggedInUser?.bankDetails}
        onBack={() => setCurrentView('lobby')}
        onRefresh={() => playSound('click')}
        onSuccess={handleGuestWithdrawSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#090a10] text-[#eaeaea] flex flex-col font-sans select-none pb-24 antialiased relative overflow-x-hidden">
      
      {/* Clean high-contrast solid dark design without GPU-glitching blur elements */}

      {/* 1. COMPACT APPLICATION HEADER */}
      <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-[#13141f]/95 z-50 sticky top-0 select-none">
        
        {/* Logo and Name block */}
        <div className="flex items-center gap-3">
          {activeTab === 'home' ? (
            <div className="grid grid-cols-2 gap-0.5 w-[22px] h-[22px] shrink-0">
              <div className="w-[10px] h-[10px] rounded-[4px] bg-[#f93c5c] shadow shadow-red-500/20" />
              <div className="w-[10px] h-[10px] rounded-[4px] bg-[#1e88e5] shadow shadow-blue-500/20" />
              <div className="w-[10px] h-[10px] rounded-[4px] bg-[#00b454] shadow shadow-green-500/20" />
              <div className="w-[10px] h-[10px] rounded-[4px] bg-[#e9b646] shadow shadow-yellow-500/20" />
            </div>
          ) : (
            <div className="w-9 h-9 bg-gradient-to-tr from-[#FCE38A] to-[#E9B646] rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/10">
              <span className="text-amber-950 font-black text-lg">W</span>
            </div>
          )}
          
          <div className="text-left flex flex-col">
            <h1 className="text-md font-extrabold tracking-tighter text-white uppercase">
              {activeTab === 'home' ? (
                <>Color <span className="text-[#e2b041]">Club</span></>
              ) : (
                <>WINGO <span className="text-[#e2b041]">PREDICTION</span></>
              )}
            </h1>
            <span className="text-[7.5px] uppercase tracking-widest font-black text-gray-500">
              {activeTab === 'home' ? 'VIP GUEST LOBBY' : 'Multiframe Playroom'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Sound volume controller */}
          <button
            id="toggle-mute-speaker"
            onClick={() => {
              playSound('click');
              setSoundMuted(!soundMuted);
            }}
            className="p-1 px-3 rounded-lg bg-white/5 border border-white/5 text-gray-400 hover:text-white flex items-center gap-1.5 text-[10px] font-bold select-none cursor-pointer"
          >
            {soundMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{soundMuted ? 'Mute' : 'Audio'}</span>
          </button>

          {/* Quick rules tutorial guide */}
          <button
            id="rules-guide-btn"
            onClick={() => {
              playSound('click');
              setIsRulesOpen(true);
            }}
            className="flex items-center justify-center gap-1 text-[10px] font-sans font-black bg-gradient-to-tr from-[#FCE38A] to-[#E9B646] text-amber-950 py-1.5 px-4 rounded-full transition-all cursor-pointer shadow-md select-none"
          >
            Tutorial
          </button>
        </div>
      </header>

      {/* 2. TAB ROUTED MULTIPAGE CONTAINER BODIES */}
      {/* 2. TAB ROUTED MULTIPAGE CONTAINER BODIES */}
      {activeTab === 'home' ? (
        /* Home portal/lobby tab (VIP design style) matching screenshot */
        <div id="home-lobby-view" className="flex-grow w-full max-w-lg mx-auto flex flex-col gap-4 pt-3 px-3 select-none animate-scale-up pb-10">
          
          {/* Custom promo slides/banners matching screenshot */}
          <div className="flex gap-3 overflow-x-auto pb-1.5 scrollbar-none snap-x snap-mandatory">
            
            {/* Slide 1: MEMBER'S FIRST DEPOSIT BONUS */}
            <div className="bg-[#60050c] bg-gradient-to-r from-[#500408] via-[#a61322] to-[#60050d] border border-red-500/10 rounded-2xl min-w-[280px] xs:min-w-[320px] flex-1 h-32 flex flex-col justify-between relative overflow-hidden shadow-md snap-center">
              {/* Premium Background Graphics / Silhouettes */}
              <div className="absolute right-2 top-0 h-full w-28 opacity-30 select-none pointer-events-none flex items-center justify-center">
                <Trophy className="w-20 h-20 text-[#ffe29a]" strokeWidth={1} />
              </div>
              <div className="absolute left-2 bottom-0 h-full w-20 opacity-25 select-none pointer-events-none flex items-center justify-center">
                <Coins className="w-14 h-14 text-yellow-400" strokeWidth={1} />
              </div>

              {/* Banner Text Content */}
              <div className="flex flex-col items-center justify-center text-center px-4 pt-4 z-10 w-full">
                <h3 className="text-[13px] sm:text-[14px] font-serif tracking-wide text-white font-extrabold uppercase drop-shadow">
                  MEMBER'S FIRST
                </h3>
                <h4 className="text-[14px] sm:text-[16px] tracking-widest text-[#fcd15b] font-black uppercase drop-shadow -mt-1">
                  DEPOSIT BONUS
                </h4>
              </div>

              {/* Bottom White label curve matching visual design */}
              <div className="w-full bg-white text-center py-0.5 z-10">
                <p className="text-[#a61322] font-black text-[9px] xs:text-[10px] sm:text-[11px] uppercase tracking-wide">
                  Deposit now and get instant bonus
                </p>
              </div>
            </div>

            {/* Slide 2: REFER & WIN SHARE COMMISSION */}
            <div className="bg-[#0b172a] bg-gradient-to-r from-[#0a1424] via-[#103054] to-[#0b172a] border border-blue-500/10 rounded-2xl min-w-[280px] xs:min-w-[320px] flex-1 h-32 flex flex-col justify-between relative overflow-hidden shadow-md snap-center">
              {/* Premium Background Graphics / Silhouettes */}
              <div className="absolute right-4 top-2 opacity-30 select-none pointer-events-none">
                <Award className="w-16 h-16 text-yellow-400" strokeWidth={1.5} />
              </div>

              {/* Banner Text Content */}
              <div className="flex flex-col items-center justify-center text-center px-4 pt-4 z-10 w-full">
                <h3 className="text-[13px] sm:text-[14px] font-serif tracking-wide text-white font-extrabold uppercase drop-shadow">
                  REFER & WIN
                </h3>
                <h4 className="text-[14px] sm:text-[16px] tracking-widest text-emerald-400 font-black uppercase drop-shadow -mt-1">
                  COMMISSION SHARE
                </h4>
              </div>

              {/* Bottom White label curve */}
              <div className="w-full bg-white text-center py-0.5 z-10">
                <p className="text-[#103054] font-black text-[9px] xs:text-[10px] sm:text-[11px] uppercase tracking-wide">
                  Refer with your friends to win daily
                </p>
              </div>
            </div>

          </div>

          {/* Grid container with left column (Loteries categories) and right column (Win Go Card + Button) */}
          <div className="grid grid-cols-12 gap-3 mt-1.5 items-stretch">
            
            {/* Left Column (col-span-4): small golden category buttons vertically stacked */}
            <div className="col-span-4 flex flex-col gap-3 h-full">
              
              {/* Block 1: Lottery */}
              <div
                onClick={() => {
                  playSound('click');
                  setActiveTab('game');
                }}
                className="flex-1 bg-gradient-to-b from-[#fcd373] via-[#e2ab46] to-[#b67a1a] border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-between shadow-md active:scale-95 transition-all cursor-pointer relative overflow-hidden min-h-[96px]"
              >
                {/* 3D spheres layout simulating realistic drawing balls */}
                <div className="flex -space-x-2.5 mt-1 relative z-10 drop-shadow">
                  {/* Ball 1: Green */}
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-green-700 via-green-500 to-emerald-300 border border-white/20 flex items-center justify-center font-bold text-white text-[9px] relative overflow-hidden shrink-0">
                    <div className="absolute top-[1.5px] left-[3px] w-1.5 h-1 bg-white/40 rounded-full blur-[0.25px]" />
                    <span>7</span>
                  </div>
                  {/* Ball 2: Red */}
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-700 via-red-500 to-rose-300 border border-white/20 flex items-center justify-center font-black text-white text-xs relative overflow-hidden z-20 shrink-0 select-none shadow">
                    <div className="absolute top-[2px] left-[4px] w-2 h-1.5 bg-white/40 rounded-full blur-[0.25px]" />
                    <span>5</span>
                  </div>
                  {/* Ball 3: Violet */}
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-700 via-purple-500 to-violet-300 border border-white/20 flex items-center justify-center font-bold text-white text-[9px] relative overflow-hidden shrink-0">
                    <div className="absolute top-[1.5px] left-[3px] w-1.5 h-1 bg-white/40 rounded-full blur-[0.25px]" />
                    <span>3</span>
                  </div>
                </div>

                <span className="text-amber-950 font-black text-[13px] tracking-tight uppercase relative z-10">
                  Lottery
                </span>
              </div>

              {/* Block 2: Mini */}
              <div
                onClick={() => {
                  playSound('click');
                  setActiveTab('game');
                }}
                className="flex-1 bg-gradient-to-b from-[#fcd373] via-[#e2ab46] to-[#b67a1a] border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-between shadow-md active:scale-95 transition-all cursor-pointer relative overflow-hidden min-h-[96px]"
              >
                {/* Red flying jet plane + star graphic drawing */}
                <div className="flex flex-col items-center justify-center h-10 w-full relative z-10 drop-shadow mt-1">
                  <Plane className="w-7 h-7 text-red-750 -rotate-45 relative z-20 fill-red-800" strokeWidth={2.5} />
                  <div className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping opacity-75 -top-1" />
                  <Sparkles className="absolute w-3.5 h-3.5 text-yellow-300 top-4 right-1 animate-pulse" />
                </div>

                <span className="text-amber-950 font-black text-[13px] tracking-tight uppercase relative z-10">
                  Mini
                </span>
              </div>

              {/* Block 3: Popular */}
              <div
                onClick={() => {
                  playSound('click');
                  setActiveTab('game');
                }}
                className="flex-1 bg-gradient-to-b from-[#fcd373] via-[#e2ab46] to-[#b67a1a] border border-white/20 rounded-2xl p-2.5 flex flex-col items-center justify-between shadow-md active:scale-95 transition-all cursor-pointer relative overflow-hidden min-h-[96px]"
              >
                {/* Mascot character visual block */}
                <div className="flex flex-col items-center justify-center h-10 w-full relative z-10 drop-shadow mt-1">
                  <div className="text-3xl filter drop-shadow">🐰</div>
                  <Sparkles className="absolute w-3 h-3 text-cyan-300 bottom-1 left-2 animate-pulse" />
                  <div className="absolute bg-[#111218]/50 text-[6.5px] text-yellow-300 font-extrabold px-1 rounded-full top-0 uppercase tracking-widest leading-none">
                    Hot
                  </div>
                </div>

                <span className="text-amber-950 font-black text-[13px] tracking-tight uppercase relative z-10">
                  Popular
                </span>
              </div>

            </div>

            {/* Right Column (col-span-8): Win Go metallic rectangle card + wide pill btn */}
            <div className="col-span-8 flex flex-col gap-3 justify-between">
              
              {/* The Win Go metallic game launcher card */}
              <div
                onClick={() => {
                  playSound('click');
                  setActiveTab('game');
                }}
                className="flex-grow rounded-[24px] p-5 flex flex-col justify-between relative overflow-hidden shadow-xl active:scale-[0.98] transition-all cursor-pointer border border-white/25 select-none"
                style={{
                  background: 'linear-gradient(135deg, #fcd373 0%, #e2ab46 45%, #b67a1a 100%)',
                }}
              >
                {/* Text attributes (Left aligned as per image) */}
                <div className="flex flex-col items-start text-left z-10 max-w-[65%]">
                  <h2 className="text-[20px] xs:text-[23px] font-black text-amber-950 uppercase tracking-tighter leading-none mb-1">
                    Win Go
                  </h2>
                  <p className="text-amber-950/90 text-[10px] xs:text-[11px] font-extrabold font-sans leading-tight mb-0.5">
                    Guess Number / Color
                  </p>
                  <p className="text-amber-950/80 text-[7.5px] xs:text-[8px] font-black uppercase tracking-widest leading-none">
                    Green/Red/Violet To Win
                  </p>
                </div>

                {/* 3D spheres layout simulating floating layout on the right */}
                <div className="absolute right-3.5 bottom-6 flex items-center justify-center select-none pointer-events-none drop-shadow-lg z-10">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20">
                    
                    {/* Pink/Red Ball 9 (Large, top right) */}
                    <div className="absolute top-0 right-1 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-pink-700 via-rose-500 to-[#fd6b82] border border-white/40 flex items-center justify-center font-black text-white text-xs sm:text-sm animate-bounce">
                      <div className="absolute top-[2.5px] left-[5px] w-2.5 h-1.5 bg-white/40 rounded-full blur-[0.25px]" />
                      <span className="relative z-10">9</span>
                    </div>

                    {/* Violet Ball (Medium, lower right) */}
                    <div className="absolute bottom-1 right-0 w-7.5 h-7.5 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-indigo-700 via-purple-500 to-violet-300 border border-white/30 flex items-center justify-center">
                      <div className="absolute top-[1.5px] left-[3px] w-1.5 h-1 bg-white/40 rounded-full blur-[0.1px]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                    </div>

                    {/* Green Ball 4 (Medium, left side) */}
                    <div className="absolute top-4 left-0 w-8 h-8 sm:w-9.5 sm:h-9.5 rounded-full bg-gradient-to-tr from-emerald-700 via-green-500 to-teal-300 border border-white/30 flex items-center justify-center font-black text-white text-[11px] sm:text-xs">
                      <div className="absolute top-[2px] left-[4px] w-2 h-1.5 bg-white/40 rounded-full blur-[0.25px]" />
                      <span className="relative z-10">4</span>
                    </div>

                  </div>
                </div>
              </div>

              {/* Custom View More Pill Button */}
              <button
                onClick={() => {
                  playSound('click');
                  setActiveTab('game');
                }}
                className="w-full py-2.5 sm:py-3.5 border border-[#ebb24c]/60 hover:border-[#ebb24c] rounded-full flex items-center justify-center gap-2 text-[#ebb24c] hover:text-white hover:bg-[#ebb24c]/5 active:scale-95 transition-all text-xs font-black uppercase tracking-widest cursor-pointer"
              >
                {/* Triple vertical bar list columns icon */}
                <span className="flex gap-0.5 items-center justify-center select-none" aria-hidden="true">
                  <span className="w-1 h-3.5 bg-current rounded-sm"></span>
                  <span className="w-1 h-3.5 bg-current rounded-sm"></span>
                  <span className="w-1 h-3.5 bg-current rounded-sm"></span>
                </span>
                <span>View More</span>
              </button>

            </div>

          </div>

        </div>
      ) : activeTab === 'profile' ? (
        /* Profile and Authentication Tab */
        <ProfileTab
          user={loggedInUser}
          onLoginSuccess={handleLoginSuccess}
          onLogout={handleLogout}
          transactions={activeTxnsList}
          myBets={activeBetsList}
        />
      ) : (
        /* Dynamic WinGo predictions main application component area */
        <main className="flex-1 w-full max-w-lg mx-auto flex flex-col gap-4 pt-4 px-1 select-none animate-scale-up">

          <NoticeBar />

          {/* Gold Wallet State visual Card */}
          <WalletCard
            balance={currentBalance}
            onRefresh={() => playSound('click')}
            onNavigateDeposit={() => setCurrentView('deposit')}
            onNavigateWithdraw={() => setCurrentView('withdraw')}
            variant="game"
          />

          {/* Multiple timeframe room controllers */}
          <div id="room-tabs-container" className="grid grid-cols-4 gap-2.5 px-4 mt-1">
            {ROOMS.map((room) => {
              const isSelected = activeTimeframe === room.id;
              const secLeft = roomSeconds[room.id];
              const displayMin = String(Math.floor(secLeft / 60)).padStart(2, '0');
              const displaySec = String(secLeft % 60).padStart(2, '0');

              return (
                <button
                  key={room.id}
                  id={`room-selector-${room.id}`}
                  onClick={() => {
                    playSound('click');
                    setActiveTimeframe(room.id);
                  }}
                  className={`py-3 px-1 rounded-[18px] flex flex-col items-center justify-center border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1e1f2d] text-[#e2b041] border-[#e2b041]/35 shadow-lg'
                      : 'bg-[#13141f]/90 text-gray-400 border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="text-[9.5px] font-extrabold uppercase tracking-widest leading-none mb-1">
                    {room.id === '30s' ? '30 Sec' : room.id === '1m' ? '1 Min' : room.id === '3m' ? '3 Min' : '5 Min'}
                  </div>
                  <div className="text-[8px] font-semibold text-gray-500 hidden sm:block">
                    {room.id === '1m' ? 'Parity' : room.id === '3m' ? 'Sapre' : room.id === '5m' ? 'Bcone' : 'Emerd'}
                  </div>
                  <div className={`text-[11px] font-mono font-bold mt-1.5 px-2 py-0.5 rounded ${
                    isSelected ? 'bg-[#e2b041]/10 text-[#e2b041]' : 'bg-black/35 text-gray-500'
                  }`}>
                    {displayMin}:{displaySec}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Ticket styling status details card */}
          <section 
            id="round-status-display" 
            className="mx-4 my-1.5 rounded-[22px] p-5 flex flex-col gap-4 relative overflow-hidden shadow-xl"
            style={{
              background: 'linear-gradient(135deg, #fce092 0%, #ebb24c 50%, #cca03c 100%)',
              border: '1px solid rgba(255, 255, 255, 0.4)',
            }}
          >
            {/* Authentic side-notches cutout for classic ticket layout */}
            <div className="absolute top-1/2 -left-3.5 w-7 h-7 bg-[#090a10] rounded-full -translate-y-1/2 z-10" />
            <div className="absolute top-1/2 -right-3.5 w-7 h-7 bg-[#090a10] rounded-full -translate-y-1/2 z-10" />

            <div className="grid grid-cols-12 gap-2 w-full relative z-10 items-center justify-between">
              
              {/* Left Side: Game rules + Drawn visual outcome balls */}
              <div className="col-span-7 flex flex-col items-start text-left">
                {/* How to play pill button */}
                <button
                  onClick={() => {
                    playSound('click');
                    setIsRulesOpen(true);
                  }}
                  className="flex items-center gap-1 px-2.5 py-0.5 sm:px-3 sm:py-1 bg-amber-950/10 hover:bg-amber-950/20 text-amber-950 font-black text-[9.5px] sm:text-[11px] rounded-full border border-amber-950/15 active:scale-95 transition-all select-none cursor-pointer shrink-0"
                >
                  <Mail className="w-3.5 h-3.5 text-amber-950 stroke-[2.5]" />
                  <span>How to play !</span>
                </button>

                {/* 5 Shiny 3D Billiard Balls with responsive managed sizes */}
                <div className="flex gap-1 mt-3 select-none font-sans overflow-x-auto max-w-full scrollbar-none">
                  {recentResults.slice(0, 5).map((r, idx) => {
                    let ballStyle = {};
                    if (r.number === 0) {
                      ballStyle = { background: 'linear-gradient(135deg, #f93c5c 50%, #924fe8 50%)' };
                    } else if (r.number === 5) {
                      ballStyle = { background: 'linear-gradient(135deg, #00b454 50%, #924fe8 50%)' };
                    } else if ([1, 3, 7, 9].includes(r.number)) {
                      ballStyle = { background: 'linear-gradient(135deg, #007233 0%, #00b454 60%, #46f590 100%)' };
                    } else {
                      ballStyle = { background: 'linear-gradient(135deg, #9b011d 0%, #f93c5c 60%, #ffa5b4 100%)' };
                    }

                    return (
                      <div
                        key={`${r.period}-${idx}`}
                        style={ballStyle}
                        className="w-5.5 h-5.5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-black text-[10px] sm:text-xs text-white shadow-md border border-white/35 relative overflow-hidden shrink-0"
                        title={`Period ${r.period}: ${r.number}`}
                      >
                        {/* Reflective light sphere overlay */}
                        <div className="absolute top-[1.5px] left-[3.5px] sm:top-[2.5px] sm:left-[5px] w-1.5 h-1 sm:w-2 sm:h-1.5 bg-white/40 rounded-full blur-[0.25px]" />
                        <span className="relative z-10 drop-shadow text-[9px] xs:text-[10px] sm:text-[11px] font-bold">{r.number}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Side: Countdown remaining + active Period display */}
              <div className="col-span-5 flex flex-col items-end text-right">
                <span className="uppercase tracking-wider text-amber-950/80 font-black text-[9px] sm:text-[10px] pl-0.5">Time Remaining</span>
                
                {/* Beautiful digital scoreboard design */}
                <div className="flex gap-1 items-center mt-1.5 select-none shrink-0">
                  <div className="bg-[#111218] text-white px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-xs sm:text-base md:text-lg font-mono font-black border border-white/5 shadow-md">
                    0
                  </div>
                  <div className="bg-[#111218] text-white px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md text-xs sm:text-base md:text-lg font-mono font-black border border-white/5 shadow-md animate-pulse">
                    {Math.floor(activeSecondsRemaining / 60)}
                  </div>
                  <span className="text-xs sm:text-base md:text-lg font-black text-amber-950 animate-pulse">:</span>
                  <div className="bg-[#fafafa] text-amber-950 px-1 rounded-md text-xs sm:text-base md:text-lg font-mono font-black border border-amber-950/20 shadow-inner">
                    {Math.floor((activeSecondsRemaining % 60) / 10)}
                  </div>
                  <div className="bg-[#fafafa] text-amber-950 px-1 rounded-md text-xs sm:text-base md:text-lg font-mono font-black border border-amber-950/20 shadow-inner">
                    {(activeSecondsRemaining % 60) % 10}
                  </div>
                </div>

                {/* Period number copy selector */}
                <div className="text-[10px] sm:text-xs font-black font-mono tracking-wider text-amber-950 mt-3 flex items-center gap-1.5 shrink-0">
                  <span>#{activePeriodId || 'Generating...'}</span>
                  <button
                    onClick={handleCopyPeriod}
                    className="text-amber-950/60 hover:text-amber-950 p-0.5 rounded cursor-pointer transition-all active:scale-90"
                    title="Copy active Period"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-800" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

            </div>
          </section>

          {/* Interactive Keyboard Panel */}
          <div id="relative-keyboard-wrapper" className="relative bg-[#171821] border border-white/5 rounded-[22px] mx-3 shadow-xl overflow-hidden pt-5">
            <BetLockOverlay secondsLeft={activeSecondsRemaining} />
            <BetSelectionPanel
              onSelectBet={(selection) => {
                if (!loggedInUser) {
                  playSound('click');
                  setActiveTab('profile');
                  return;
                }
                setSelectedBet(selection);
              }}
              secondsLeft={activeSecondsRemaining}
            />
          </div>

          <LiveBetsFeed />

          {/* Lists tab containing Placed Bets history */}
          <div id="rounds-history-tables-wrapper" className="px-1 mt-1">
            <HistoryTabs
              timeframe={activeTimeframe}
              historyList={gameHistory}
              myBetsList={activeBetsList}
            />
          </div>

        </main>
      )}

      {/* 3. MULTIPAGE NAVIGATION BAR FIXED AT BOTTOM */}
      <nav id="bottom-tabs-dock-navigation" className="fixed bottom-0 left-0 right-0 h-16 bg-[#13141f]/98 border-t border-white/5 z-[1000] flex justify-around items-center px-4 shadow-[0_-4px_16px_rgba(0,0,0,0.45)]">
        
        {/* Home Tab navigation bar button */}
        <button
          onClick={() => {
            playSound('click');
            setActiveTab('home');
          }}
          className={`flex flex-col items-center justify-center gap-1 w-16 focus:outline-none transition-all cursor-pointer h-full ${
            activeTab === 'home' ? 'text-[#e9b646]' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Home className="w-5 h-5 shrink-0" strokeWidth={2.5} />
          <span className="text-[10px] font-black uppercase tracking-wider font-sans">Home</span>
        </button>

        {/* Color Club game center button */}
        <button
          onClick={() => {
            playSound('click');
            setActiveTab('game');
          }}
          className={`flex flex-col items-center justify-center gap-1 w-24 focus:outline-none transition-all cursor-pointer h-full border-b-2 ${
            activeTab === 'game' ? 'text-[#e9b646] border-[#e9b646]' : 'text-gray-500 hover:text-gray-300 border-transparent'
          }`}
        >
          <Activity className="w-5 h-5 shrink-0 animate-pulse" strokeWidth={2.5} />
          <span className="text-[10px] font-black uppercase tracking-wider font-sans leading-none">Color Club</span>
        </button>

        {/* Profile Tab button */}
        <button
          onClick={() => {
            playSound('click');
            setActiveTab('profile');
          }}
          className={`flex flex-col items-center justify-center gap-1 w-16 focus:outline-none transition-all cursor-pointer h-full ${
            activeTab === 'profile' ? 'text-[#e9b646]' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <User className="w-5 h-5 shrink-0" strokeWidth={2.5} />
          <span className="text-[10px] font-black uppercase tracking-wider font-sans">Profile</span>
        </button>
      </nav>

      {/* Modals structures */}
      {selectedBet && (
        <BetConfigModal
          selection={selectedBet}
          balance={currentBalance}
          onConfirm={handleConfirmBetPlacement}
          onClose={() => setSelectedBet(null)}
        />
      )}

      {isRulesOpen && (
        <RulesModal onClose={() => setIsRulesOpen(false)} />
      )}

      {/* Victory Pop-up celebration overlay card banner */}
      {victoryBanner && (
        <div id="victory-confetti-banner-overlay" className="fixed inset-0 bg-black/95 z-[3000] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-gradient-to-b from-[#1a0c2c] to-[#0d0416] border border-[#e2b041]/30 p-8 rounded-[28px] w-full max-w-sm text-center relative shadow-2xl animate-scale-up">
            
            <div className="w-20 h-20 bg-gradient-to-br from-[#FCE38A] to-[#E9B646] rounded-full mx-auto flex items-center justify-center shadow-lg shadow-yellow-500/10 mb-5 relative">
              <Trophy className="w-10 h-10 text-amber-950 fill-amber-950/10" />
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white flex items-center justify-center animate-bounce text-xs font-black shadow-md border-2 border-yellow-400">
                ⭐
              </div>
            </div>

            <h2 className="text-[#e2b041] text-2xl font-black tracking-tight uppercase leading-none">
              🏁 WinGo Win!
            </h2>
            <p className="text-white/50 text-[9px] tracking-widest uppercase font-black font-mono mt-2 mb-5">
              Period: {victoryBanner.period}
            </p>

            <div className="bg-black/40 rounded-2xl border border-white/5 p-5 flex flex-col gap-3 text-left">
              <div className="flex justify-between items-center text-xs text-gray-400">
                <span>Select choice:</span>
                <span className="font-extrabold text-white text-xs bg-white/5 px-2.5 py-0.5 rounded-lg border border-white/5">
                  {victoryBanner.choice}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs text-gray-400">
                <span>Outcome Result:</span>
                <span className="font-extrabold text-[#924fe8] text-xs font-mono">
                  Number {victoryBanner.drawnNumber} ({victoryBanner.drawnNumber >= 5 ? 'Big' : 'Small'})
                </span>
              </div>

              <div className="flex justify-between items-center pt-2.5 mt-2 border-t border-white/5">
                <span className="text-gray-400 text-xs font-bold">Winnings Payout:</span>
                <span className="font-mono text-[#00b454] text-xl font-black">
                  +₹{victoryBanner.winAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <p className="text-[9px] text-gray-500 mt-4 leading-relaxed font-sans">
              *Payout updated instantly inside safe synced wallet.
            </p>

            <button
              id="close-victory-overlay-btn"
              onClick={() => {
                playSound('click');
                setVictoryBanner(null);
              }}
              className="mt-6 w-full py-3.5 rounded-2xl bg-gradient-to-b from-[#FCE38A] to-[#E9B646] text-amber-950 font-black shadow-lg hover:brightness-105 active:scale-95 transition-all text-xs uppercase tracking-widest"
            >
              Great, Continue Playing
            </button>
          </div>
        </div>
      )}

      {/* Safety info footer */}
      <footer id="simple-casino-app-footer" className="text-center text-[9px] text-gray-600 font-bold px-4 pt-10 pb-5 max-w-sm mx-auto leading-relaxed uppercase tracking-widest shrink-0">
        <ShieldCheck className="w-4 h-4 text-emerald-500 mx-auto mb-1 opacity-70" />
        <p>Secure Decoupled Entertainment Platform Operations</p>
      </footer>

    </div>
  );
}
