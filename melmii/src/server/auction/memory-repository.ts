import 'server-only';
import { randomUUID } from 'node:crypto';
import { artworks } from '@/content/artworks';
import { checkBid, getStatus } from '@/lib/auction/rules';
import type { AuctionSnapshot, BidOutcome } from '@/lib/auction/types';
import type { AuctionRepository } from './repository';
import type { Bidder } from './bidder';
import { toLotState, toPublicBid, type RawBid, type RawLot } from './snapshot-builder';
import { simulateRivals, seedRivalBids } from './rivals';

/**
 * Demo auction held in server memory. The server clock is the only authority:
 * deadlines and validation never depend on the browser. Node runs this
 * synchronously, so check-and-insert cannot interleave (atomic per process).
 * Production uses Supabase (see supabase/migrations).
 */
interface DemoState {
  seededAt: number;
  lots: RawLot[];
  bids: RawBid[];
  lastRivalTick: number;
}

const MINUTE = 60_000;
const RESEED_AFTER = 3 * 24 * 60 * MINUTE;
const globalStore = globalThis as typeof globalThis & { melmiiDemo?: DemoState };

function seed(now: number): DemoState {
  const lots: RawLot[] = artworks.map((artwork) => ({
    lotId: artwork.id,
    startsAt: now + artwork.lot.startOffsetMin * MINUTE,
    endsAt: now + artwork.lot.endOffsetMin * MINUTE,
    startPrice: artwork.lot.startPrice,
    increment: artwork.lot.increment,
  }));
  return { seededAt: now, lots, bids: lots.flatMap((lot) => seedRivalBids(lot, now)), lastRivalTick: now };
}

function state(now: number): DemoState {
  const current = globalStore.melmiiDemo;
  const sameCatalogue = current?.lots.map((lot) => lot.lotId).join() === artworks.map((artwork) => artwork.id).join();
  if (current && sameCatalogue && now - current.seededAt < RESEED_AFTER) return current;
  globalStore.melmiiDemo = seed(now);
  return globalStore.melmiiDemo;
}

function lotBids(store: DemoState, lotId: string): RawBid[] {
  return store.bids.filter((bid) => bid.lotId === lotId);
}

function topBid(bids: RawBid[]): RawBid | null {
  return bids.reduce<RawBid | null>((best, bid) => (!best || bid.amount > best.amount ? bid : best), null);
}

export const memoryRepository: AuctionRepository = {
  async snapshot(viewer: Bidder): Promise<AuctionSnapshot> {
    const now = Date.now();
    const store = state(now);
    simulateRivals(store, now, (lot) => getStatus(lot.startsAt, lot.endsAt, now) === 'active');
    return {
      serverNow: new Date(now).toISOString(),
      mode: 'demo',
      myLabel: viewer.label,
      lots: store.lots.map((lot) => toLotState(lot, lotBids(store, lot.lotId), viewer, now)),
    };
  },

  async placeBid(lotId: string, amount: number, bidder: Bidder): Promise<BidOutcome> {
    const now = Date.now();
    const store = state(now);
    const lot = store.lots.find((candidate) => candidate.lotId === lotId);
    if (!lot) return { ok: false, code: 'NOT_FOUND' };

    const top = topBid(lotBids(store, lotId));
    const verdict = checkBid({
      amount,
      startsAt: lot.startsAt,
      endsAt: lot.endsAt,
      startPrice: lot.startPrice,
      increment: lot.increment,
      currentPrice: top?.amount ?? null,
      leaderKey: top?.bidderKey ?? null,
      bidderKey: bidder.key,
      now,
    });
    if (!verdict.ok) return verdict;

    const bid: RawBid = { id: randomUUID(), lotId, amount, placedAt: now, bidderKey: bidder.key, bidderLabel: bidder.label };
    store.bids.push(bid);
    return { ok: true, bid: toPublicBid(bid, bidder) };
  },
};

