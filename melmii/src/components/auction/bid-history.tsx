import { formatDateTime, formatMoney } from '@/lib/format';
import type { PublicBid } from '@/lib/auction/types';

export function BidHistory({ bids, limit = 6 }: { bids: PublicBid[]; limit?: number }) {
  if (bids.length === 0) {
    return <p className="text-[0.8rem] text-ivory/50">Одоогоор санал ирээгүй байна.</p>;
  }

  return (
    <ol className="space-y-0.5">
      {bids.slice(0, limit).map((bid, index) => (
        <li key={bid.id} className={`flex items-baseline justify-between gap-3 rounded-xl px-3 py-2 text-[0.8rem] ${index === 0 ? 'bg-ivory/[0.06]' : ''}`}>
          <span className={bid.isMine ? 'text-gold' : 'text-ivory/75'}>{bid.isMine ? 'Та' : bid.bidderLabel}</span>
          <span className="text-[0.7rem] text-ivory/40">{formatDateTime(bid.placedAt)}</span>
          <span className="tabular ml-auto text-ivory">{formatMoney(bid.amount)}</span>
        </li>
      ))}
    </ol>
  );
}
