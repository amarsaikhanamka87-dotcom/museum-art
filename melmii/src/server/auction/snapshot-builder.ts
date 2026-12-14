import 'server-only';
import type { LotState, PublicBid } from '@/lib/auction/types';
import type { Bidder } from './bidder';

export interface RawLot {
  lotId: string;
  startsAt: number;
  endsAt: number;
  startPrice: number;
  increment: number;
}

export interface RawBid {
  id: string;
  lotId: string;
  amount: number;
  placedAt: number;
  bidderKey: string;
  bidderLabel: string;
}

const HISTORY_LIMIT = 30;

export function toPublicBid(bid: RawBid, viewer: Bidder): PublicBid {
  return {
    id: bid.id,
    lotId: bid.lotId,
    amount: bid.amount,
    placedAt: new Date(bid.placedAt).toISOString(),
    bidderLabel: bid.bidderLabel,
    isMine: bid.bidderKey === viewer.key,
  };
}

/** `bids` must belong to `lot`. The highest valid bid placed before the deadline wins. */
export function toLotState(lot: RawLot, bids: RawBid[], viewer: Bidder, now: number): LotState {
  const valid = bids
    .filter((bid) => bid.placedAt >= lot.startsAt && bid.placedAt < lot.endsAt)
    .sort((first, second) => second.amount - first.amount || first.placedAt - second.placedAt);
  const top = valid[0] ?? null;
  const isClosed = now >= lot.endsAt;
  const newestFirst = [...valid].sort((first, second) => second.placedAt - first.placedAt);

  return {
    lotId: lot.lotId,
    startsAt: new Date(lot.startsAt).toISOString(),
    endsAt: new Date(lot.endsAt).toISOString(),
    startPrice: lot.startPrice,
    increment: lot.increment,
    currentPrice: top?.amount ?? null,
    bidCount: valid.length,
    leaderIsMe: top?.bidderKey === viewer.key,
    winnerLabel: isClosed && top ? top.bidderLabel : null,
    winnerIsMe: isClosed && top?.bidderKey === viewer.key,
    bids: newestFirst.slice(0, HISTORY_LIMIT).map((bid) => toPublicBid(bid, viewer)),
    iParticipated: valid.some((bid) => bid.bidderKey === viewer.key),
  };
}
