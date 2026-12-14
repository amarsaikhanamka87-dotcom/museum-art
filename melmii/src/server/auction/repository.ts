import 'server-only';
import type { AuctionSnapshot, BidOutcome } from '@/lib/auction/types';
import type { Bidder } from './bidder';
import { memoryRepository } from './memory-repository';
import { createSupabaseRepository } from './supabase-repository';

export interface AuctionRepository {
  snapshot(bidder: Bidder): Promise<AuctionSnapshot>;
  placeBid(lotId: string, amount: number, bidder: Bidder): Promise<BidOutcome>;
}

let cached: AuctionRepository | null = null;

/** Supabase when configured, otherwise the in-process demo auction. */
export function getRepository(): AuctionRepository {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  cached = url && serviceKey ? createSupabaseRepository(url, serviceKey) : memoryRepository;
  return cached;
}
