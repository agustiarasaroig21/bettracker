
import type { Timestamp } from 'firebase/firestore';

export type User = {
  uid: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
};

export type BetOutcome = 'pending' | 'won' | 'lost';

export type Bet = {
  id: string;
  userId: string;
  sport: string;
  betType: string;
  event: string | string[];
  betAmount: number;
  odds: number;
  outcome: BetOutcome;
  createdAt: Timestamp;
};
