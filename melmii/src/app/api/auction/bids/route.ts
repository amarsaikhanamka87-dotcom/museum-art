import { z } from 'zod';
import { getBidder } from '@/server/auction/bidder';
import { getRepository } from '@/server/auction/repository';
import type { BidOutcome } from '@/lib/auction/types';

const BidBody = z.object({
  lotId: z.string().min(1).max(64),
  amount: z.number().int().positive().max(100_000_000_000),
});

export async function POST(request: Request) {
  const parsed = BidBody.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    const invalid: BidOutcome = { ok: false, code: 'INVALID' };
    return Response.json(invalid, { status: 400 });
  }

  try {
    const bidder = await getBidder();
    const outcome = await getRepository().placeBid(parsed.data.lotId, parsed.data.amount, bidder);
    return Response.json(outcome, { status: outcome.ok ? 201 : 409 });
  } catch {
    const unavailable: BidOutcome = { ok: false, code: 'UNAVAILABLE' };
    return Response.json(unavailable, { status: 503 });
  }
}
