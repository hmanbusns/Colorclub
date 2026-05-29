export type TimeframeType = '30s' | '1m' | '3m' | '5m';

export interface RoomConfig {
  id: TimeframeType;
  name: string;
  duration: number; // in seconds
  description: string;
}

export type BetType = 'color' | 'number' | 'size';

export interface BetSelection {
  type: BetType;
  value: string; // 'green', 'red', 'violet', 'big', 'small', or '0'-'9'
  label: string;
}

export interface GameRecord {
  period: string;
  number: number;
  size: 'Big' | 'Small';
  colors: ('red' | 'green' | 'violet')[];
  timeframe: TimeframeType;
  timestamp: string;
}

export interface BetRecord {
  id: string;
  period: string;
  timeframe: TimeframeType;
  selection: BetSelection;
  amount: number;
  multiplier: number;
  totalBet: number;
  status: 'pending' | 'won' | 'lost';
  outcomeNumber?: number;
  payout?: number;
  timestamp: string;
}

export interface TransactionRecord {
  id: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'success' | 'pending' | 'failed';
  method: string;
  bankDetails?: {
    accountNumber: string;
    ifsc: string;
    bankName: string;
  };
  timestamp: string;
}

export interface LiveBetSimulation {
  id: string;
  phone: string;
  amount: number;
  selection: string;
  type: 'color' | 'number' | 'size';
  status: 'placed' | 'won';
  winAmount?: number;
}

export interface UserProfile {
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

