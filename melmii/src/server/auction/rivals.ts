import 'server-only';
import { createHash } from 'node:crypto';
import { labelFor } from './bidder';
import type { RawBid, RawLot } from './snapshot-builder';

// Simulated other bidders for the demo auction only. Never used with Supabase.

const RIVAL_COUNT = 6;
const TICK_MS = 25_000;
const CEILING_RATIO = 2.4;

const rivals = Array.from({ length: RIVAL_COUNT }, (_, index) => {
  const key = createHash('sha256').update(`rival-${index}`).digest('hex');
  return { key, label: labelFor(key) };
});

function rivalBid(lot: RawLot, amount: number, placedAt: number, rivalIndex: number): RawBid {
  const rival = rivals[rivalIndex % RIVAL_COUNT];
  return { id: `${lot.lotId}-${placedAt}-${rivalIndex}`, lotId: lot.lotId, amount, placedAt, bidderKey: rival.key, bidderLabel: rival.label };
}

/** Plausible history for lots that already started when the demo was seeded. */
export function seedRivalBids(lot: RawLot, now: number): RawBid[] {
  if (lot.startsAt > now) return [];
  const until = Math.min(now, lot.endsAt) - 60_000;
  const count = 3 + (lot.startPrice % 7);
  const bids: RawBid[] = [];
  let amount = lot.startPrice;
  for (let index = 0; index < count; index += 1) {
    const placedAt = lot.startsAt + ((until - lot.startsAt) * (index + 1)) / (count + 1);
    bids.push(rivalBid(lot, amount, Math.round(placedAt), index * 2 + (lot.startPrice % 3)));
    amount += lot.increment * (1 + (index % 2));
  }
  return bids;
}

interface RivalState {
  lots: RawLot[];
  bids: RawBid[];
  lastRivalTick: number;
}

/** Advance the rival clock lazily: roughly one counter-bid every TICK_MS. */
export function simulateRivals(store: RivalState, now: number, isActive: (lot: RawLot) => boolean): void {
  while (now - store.lastRivalTick >= TICK_MS) {
    store.lastRivalTick += TICK_MS;
    const tickAt = store.lastRivalTick;
    const open = store.lots.filter((lot) => isActive(lot) && lot.endsAt > tickAt && lot.startsAt <= tickAt);
    if (open.length === 0) continue;

    const lot = open[Math.floor(Math.random() * open.length)];
    const lotBids = store.bids.filter((bid) => bid.lotId === lot.lotId);
    const top = lotBids.reduce<RawBid | null>((best, bid) => (!best || bid.amount > best.amount ? bid : best), null);
    const next = top ? top.amount + lot.increment * (1 + Math.floor(Math.random() * 2)) : lot.startPrice;
    if (next > lot.startPrice * CEILING_RATIO) continue;

    const rivalIndex = Math.floor(Math.random() * RIVAL_COUNT);
    if (top && top.bidderKey === rivals[rivalIndex].key) continue;
    store.bids.push(rivalBid(lot, next, tickAt, rivalIndex));
  }
}
