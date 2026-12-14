import type { AuctionStatus, BidErrorCode } from './types';

export function getStatus(startsAt: number, endsAt: number, now: number): AuctionStatus {
  if (now < startsAt) return 'upcoming';
  if (now >= endsAt) return 'ended';
  return 'active';
}

export function minimumNextBid(startPrice: number, increment: number, currentPrice: number | null): number {
  return currentPrice === null ? startPrice : currentPrice + increment;
}

interface BidCheck {
  amount: number;
  startsAt: number;
  endsAt: number;
  startPrice: number;
  increment: number;
  currentPrice: number | null;
  leaderKey: string | null;
  bidderKey: string;
  now: number;
}

/** Pure validation, mirrored by the `place_bid` SQL function. */
export function checkBid(check: BidCheck): { ok: true } | { ok: false; code: BidErrorCode; minimum?: number } {
  if (!Number.isSafeInteger(check.amount) || check.amount <= 0) return { ok: false, code: 'INVALID' };

  const status = getStatus(check.startsAt, check.endsAt, check.now);
  if (status === 'upcoming') return { ok: false, code: 'NOT_STARTED' };
  if (status === 'ended') return { ok: false, code: 'ENDED' };
  if (check.leaderKey === check.bidderKey) return { ok: false, code: 'ALREADY_LEADING' };

  const minimum = minimumNextBid(check.startPrice, check.increment, check.currentPrice);
  if (check.amount < minimum) return { ok: false, code: 'TOO_LOW', minimum };

  return { ok: true };
}

export const BID_ERROR_MESSAGE: Record<BidErrorCode, string> = {
  NOT_FOUND: 'Энэ худалдаа олдсонгүй.',
  NOT_STARTED: 'Худалдаа хараахан эхлээгүй байна.',
  ENDED: 'Худалдаа дууссан тул санал хүлээн авахгүй.',
  TOO_LOW: 'Санал хамгийн бага үнээс доогуур байна.',
  ALREADY_LEADING: 'Та одоо тэргүүлж байна.',
  INVALID: 'Зөвхөн бүхэл тоо оруулна уу.',
  UNAVAILABLE: 'Холболт тасарлаа. Дахин оролдоно уу.',
};
