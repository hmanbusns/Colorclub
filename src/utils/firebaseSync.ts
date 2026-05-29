import { rtdb } from './firebase';
import { ref, get, set, onValue } from 'firebase/database';
import { GameRecord, BetRecord, TransactionRecord, UserProfile } from '../types';

interface UserProfileObj {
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

/**
 * Standardize an account identifier (phone or email) into a safe Firebase Realtime DB key path element.
 */
export function getUserDbKey(identifier: string): string {
  const trimmed = identifier.trim();
  // If it's an email (contains '@'), prefix and replace non-alphanumerics
  if (trimmed.includes('@')) {
    return 'email_' + trimmed.toLowerCase().replace(/[^a-zA-Z0-9]/g, '_');
  }
  // Otherwise, it's a standard/formatted phone number, keep only numeric and plus characters
  return trimmed.replace(/[^0-9+]/g, '');
}

/**
 * Register a user profile in Firebase Realtime Database
 */
export async function registerUserInDb(phoneOrEmail: string, passwordHash: string): Promise<UserProfile> {
  const dbKey = getUserDbKey(phoneOrEmail);
  const userRef = ref(rtdb, `game_data/users_profiles/${dbKey}`);
  
  const snapshot = await get(userRef);
  if (snapshot.exists()) {
    throw new Error("Phone number or email already registered. Please login!");
  }

  // Create standard starting profile with ₹1000 base starting game balance
  const newUser: UserProfile = {
    uid: 'UID_' + Math.random().toString(36).substring(2, 10).toUpperCase(),
    phone: phoneOrEmail.trim(), // Storing raw phone or email in this attribute to preserve compatibility
    balance: 1000.00,
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${dbKey}`,
    createdAt: new Date().toISOString()
  };

  await set(userRef, {
    ...newUser,
    passwordHash
  });

  // Also sync initial game currency node
  const currencyRef = ref(rtdb, `game_data/Game currency/${dbKey}`);
  await set(currencyRef, {
    phoneOrEmail: phoneOrEmail.trim(),
    uid: newUser.uid,
    currencyAmount: 1000.00,
    lastUpdated: new Date().toISOString()
  });

  return newUser;
}

/**
 * Authenticate a user by phone or email and password
 */
export async function loginUserInDb(phoneOrEmail: string, passwordHash: string): Promise<UserProfile> {
  const dbKey = getUserDbKey(phoneOrEmail);
  const userRef = ref(rtdb, `game_data/users_profiles/${dbKey}`);
  
  const snapshot = await get(userRef);
  if (!snapshot.exists()) {
    throw new Error("Phone or email not registered. Please sign up!");
  }

  const data = snapshot.val();
  if (data.passwordHash !== passwordHash) {
    throw new Error("Invalid password. Please try again!");
  }

  const profile: UserProfile = {
    uid: data.uid,
    phone: data.phone || phoneOrEmail.trim(),
    balance: data.balance ?? 1000.00,
    avatarUrl: data.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${dbKey}`,
    bankDetails: data.bankDetails,
    createdAt: data.createdAt
  };

  return profile;
}

/**
 * Real-time listener for current user's profile state
 */
export function listenToUserProfile(phoneOrEmail: string, callback: (profile: UserProfile | null) => void) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const userRef = ref(rtdb, `game_data/users_profiles/${dbKey}`);
  
  return onValue(userRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      callback({
        uid: data.uid,
        phone: data.phone || phoneOrEmail,
        balance: data.balance ?? 0,
        avatarUrl: data.avatarUrl,
        bankDetails: data.bankDetails,
        createdAt: data.createdAt
      });
    } else {
      callback(null);
    }
  });
}

/**
 * Update user's bank details
 */
export async function updateUserBankInDb(phoneOrEmail: string, bank: UserProfile['bankDetails']) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const userRef = ref(rtdb, `game_data/users_profiles/${dbKey}/bankDetails`);
  await set(userRef, bank);
}

/**
 * Update user's avatar Url
 */
export async function updateUserAvatarInDb(phoneOrEmail: string, url: string) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const userRef = ref(rtdb, `game_data/users_profiles/${dbKey}/avatarUrl`);
  await set(userRef, url);
}

/**
 * Update user profile balance
 */
export async function updateUserBalanceInDb(phoneOrEmail: string, newBalance: number) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const cleanBalance = Math.max(0, Number(newBalance.toFixed(2)));
  const userRef = ref(rtdb, `game_data/users_profiles/${dbKey}/balance`);
  await set(userRef, cleanBalance);

  // Sync separate "Game currency" value as requested
  const currencyRef = ref(rtdb, `game_data/Game currency/${dbKey}`);
  await set(currencyRef, {
    phoneOrEmail,
    currencyAmount: cleanBalance,
    lastUpdated: new Date().toISOString()
  });
}

/**
 * Add a transaction receipt (Deposit or Withdrawal)
 */
export async function addTransactionToDb(phoneOrEmail: string, txn: TransactionRecord) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const txnsRef = ref(rtdb, `game_data/transactions/${dbKey}/${txn.id}`);
  await set(txnsRef, txn);
}

/**
 * Listen real-time to user's transaction records
 */
export function listenToUserTransactions(phoneOrEmail: string, callback: (txns: TransactionRecord[]) => void) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const txnsRef = ref(rtdb, `game_data/transactions/${dbKey}`);
  
  return onValue(txnsRef, (snapshot) => {
    if (snapshot.exists()) {
      const raw = snapshot.val();
      const list: TransactionRecord[] = Object.values(raw);
      // Sort newest first
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      callback(list);
    } else {
      callback([]);
    }
  });
}

/**
 * Add a prediction bet record
 */
export async function addBetToDb(phoneOrEmail: string, bet: BetRecord) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const betRef = ref(rtdb, `game_data/bets/${dbKey}/${bet.id}`);
  await set(betRef, bet);
}

/**
 * Listen to user placed bets in real-time
 */
export function listenToUserBets(phoneOrEmail: string, callback: (bets: BetRecord[]) => void) {
  const dbKey = getUserDbKey(phoneOrEmail);
  const betsRef = ref(rtdb, `game_data/bets/${dbKey}`);

  return onValue(betsRef, (snapshot) => {
    if (snapshot.exists()) {
      const raw = snapshot.val();
      const list: BetRecord[] = Object.values(raw);
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      callback(list);
    } else {
      callback([]);
    }
  });
}

/**
 * Sync central drawn outcomes & game history so all players share and verify the exact same results
 */
export function listenToGameHistory(timeframe: string, callback: (history: GameRecord[]) => void) {
  const historyRef = ref(rtdb, `game_history_multiplayer/${timeframe}`);
  
  return onValue(historyRef, (snapshot) => {
    if (snapshot.exists()) {
      const raw = snapshot.val();
      const list: GameRecord[] = Object.values(raw);
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      callback(list);
    } else {
      callback([]);
    }
  });
}

/**
 * Register a drawn result into the multiplayer global feed
 */
export async function publishDrawnGameRecord(timeframe: string, record: GameRecord) {
  const historyRef = ref(rtdb, `game_history_multiplayer/${timeframe}/${record.period}`);
  const snapshot = await get(historyRef);
  if (!snapshot.exists()) {
    await set(historyRef, record);
  }
}
