import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { AuctionSnapshot, BidErrorCode, BidOutcome } from '@/lib/auction/types';
import type { AuctionRepository } from './repository';
import type { Bidder } from './bidder';
import { toLotState, toPublicBid, type RawBid, type RawLot } from './snapshot-builder';

interface LotRow {
  id: string;
  starts_at: string;
  ends_at: string;
  start_price: number;
  increment: number;
}

interface BidRow {
  id: string;
  lot_id: string;
  bidder_key: string;
  bidder_label: string;
  amount: number;
  placed_at: string;
}

const KNOWN_CODES: BidErrorCode[] = ['NOT_FOUND', 'NOT_STARTED', 'ENDED', 'TOO_LOW', 'ALREADY_LEADING', 'INVALID'];

const toRawLot = (row: LotRow): RawLot => ({
  lotId: row.id,
  startsAt: Date.parse(row.starts_at),
  endsAt: Date.parse(row.ends_at),
  startPrice: Number(row.start_price),
  increment: Number(row.increment),
});

const toRawBid = (row: BidRow): RawBid => ({
  id: row.id,
  lotId: row.lot_id,
  amount: Number(row.amount),
  placedAt: Date.parse(row.placed_at),
  bidderKey: row.bidder_key,
  bidderLabel: row.bidder_label,
});

/** Parses `raise exception 'TOO_LOW:12500000'` style messages from place_bid. */
function parseError(message: string): BidOutcome {
  const [code, minimum] = message.split(':');
  const known = KNOWN_CODES.find((candidate) => candidate === code);
  if (!known) return { ok: false, code: 'UNAVAILABLE' };
  return { ok: false, code: known, minimum: minimum ? Number(minimum) : undefined };
}

export function createSupabaseRepository(url: string, serviceKey: string): AuctionRepository {
  const db = createClient(url, serviceKey, { auth: { persistSession: false } });

  return {
    async snapshot(viewer: Bidder): Promise<AuctionSnapshot> {
      await db.rpc('finalize_ended_lots');
      const [lots, bids] = await Promise.all([
        db.from('lots').select('id, starts_at, ends_at, start_price, increment'),
        db.from('bids').select('id, lot_id, bidder_key, bidder_label, amount, placed_at').order('amount', { ascending: false }),
      ]);
      if (lots.error || bids.error) throw new Error('Auction data unavailable');

      const now = Date.now();
      const rawBids = (bids.data as BidRow[]).map(toRawBid);
      return {
        serverNow: new Date(now).toISOString(),
        mode: 'supabase',
        myLabel: viewer.label,
        lots: (lots.data as LotRow[]).map(toRawLot).map((lot) =>
          toLotState(lot, rawBids.filter((bid) => bid.lotId === lot.lotId), viewer, now),
        ),
      };
    },

    async placeBid(lotId: string, amount: number, bidder: Bidder): Promise<BidOutcome> {
      const { data, error } = await db.rpc('place_bid', {
        p_lot_id: lotId,
        p_bidder_key: bidder.key,
        p_bidder_label: bidder.label,
        p_amount: amount,
      });
      if (error) return parseError(error.message);
      return { ok: true, bid: toPublicBid(toRawBid(data as BidRow), bidder) };
    },
  };
}
