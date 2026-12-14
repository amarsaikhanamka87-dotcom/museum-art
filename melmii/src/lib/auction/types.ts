export type AuctionStatus = 'upcoming' | 'active' | 'ended';

export interface PublicBid {
  id: string;
  lotId: string;
  amount: number;
  placedAt: string;
  bidderLabel: string;
  isMine: boolean;
}

export interface LotState {
  lotId: string;
  startsAt: string;
  endsAt: string;
  startPrice: number;
  increment: number;
  currentPrice: number | null;
  bidCount: number;
  leaderIsMe: boolean;
  /** Set only once the server considers the lot closed. */
  winnerLabel: string | null;
  winnerIsMe: boolean;
  /** Newest first, capped. */
  bids: PublicBid[];
  /** Did the current visitor ever bid on this lot. */
  iParticipated: boolean;
}

export type AuctionMode = 'demo' | 'supabase';

export interface AuctionSnapshot {
  serverNow: string;
  mode: AuctionMode;
  myLabel: string;
  lots: LotState[];
}

export type BidErrorCode =
  | 'NOT_FOUND'
  | 'NOT_STARTED'
  | 'ENDED'
  | 'TOO_LOW'
  | 'ALREADY_LEADING'
  | 'INVALID'
  | 'UNAVAILABLE';

export type BidOutcome =
  | { ok: true; bid: PublicBid }
  | { ok: false; code: BidErrorCode; minimum?: number };
