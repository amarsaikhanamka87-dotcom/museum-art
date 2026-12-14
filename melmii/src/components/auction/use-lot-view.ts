'use client';
import { getStatus, minimumNextBid } from '@/lib/auction/rules';
import type { AuctionStatus, LotState } from '@/lib/auction/types';
import { useServerNow } from '@/lib/server-clock';
import { useAuction } from './auction-provider';

export interface LotView {
  lot: LotState;
  status: AuctionStatus;
  /** Milliseconds until start (upcoming) or end (active); 0 when ended. */
  remainingMs: number;
  minimumBid: number;
}

/** Live, clock-driven view of one lot. Display only — the server re-checks every bid. */
export function useLotView(lotId: string): LotView | null {
  const { getLot } = useAuction();
  const now = useServerNow();
  const lot = getLot(lotId);
  if (!lot || now === 0) return null;

  const startsAt = Date.parse(lot.startsAt);
  const endsAt = Date.parse(lot.endsAt);
  const status = getStatus(startsAt, endsAt, now);
  const remainingMs = status === 'upcoming' ? startsAt - now : status === 'active' ? endsAt - now : 0;
  return { lot, status, remainingMs, minimumBid: minimumNextBid(lot.startPrice, lot.increment, lot.currentPrice) };
}
