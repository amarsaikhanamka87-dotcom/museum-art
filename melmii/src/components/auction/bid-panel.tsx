'use client';
import { Trophy } from 'lucide-react';
import { formatDateTime, formatMoney } from '@/lib/format';
import { BidForm } from './bid-form';
import { BidHistory } from './bid-history';
import { Countdown } from './countdown';
import { StatusPill } from './status-pill';
import { useLotView } from './use-lot-view';

export function BidPanel({ lotId }: { lotId: string }) {
  const view = useLotView(lotId);
  if (!view) return <div className="h-48 animate-pulse rounded-2xl bg-ivory/5" aria-label="Ачаалж байна" />;
  const { lot, status } = view;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Дуудлага худалдаа</span>
        <StatusPill status={status} />
      </div>

      <div className="grid grid-cols-2 gap-4 [&_.eyebrow]:whitespace-nowrap">
        <div>
          <p className="eyebrow mb-1">{status === 'ended' && lot.currentPrice !== null ? 'Эцсийн үнэ' : lot.currentPrice === null ? 'Эхлэх үнэ' : 'Одоогийн дээд үнэ'}</p>
          <p className="tabular font-display text-[1.7rem] leading-none text-ivory">{formatMoney(lot.currentPrice ?? lot.startPrice)}</p>
          <p className="mt-1.5 text-[0.72rem] text-ivory/50">{lot.bidCount} санал</p>
        </div>
        <Countdown view={view} />
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-ivory/10 pt-4 text-[0.75rem]">
        <dt className="text-ivory/50">Эхлэх үнэ</dt>
        <dd className="tabular text-right text-ivory/85">{formatMoney(lot.startPrice)}</dd>
        <dt className="text-ivory/50">Үнийн алхам</dt>
        <dd className="tabular text-right text-ivory/85">{formatMoney(lot.increment)}</dd>
        <dt className="text-ivory/50">{status === 'upcoming' ? 'Эхлэх' : 'Эхэлсэн'}</dt>
        <dd className="tabular text-right text-ivory/85">{formatDateTime(lot.startsAt)}</dd>
        <dt className="text-ivory/50">Дуусах</dt>
        <dd className="tabular text-right text-ivory/85">{formatDateTime(lot.endsAt)}</dd>
      </dl>

      <p className="text-[0.72rem] leading-relaxed text-ivory/45">Музейн бүтээл бодитоор худалдаанд гараагүй. Үнийн санал зөвхөн туршилтын зориулалттай.</p>

      {status === 'active' && <BidForm view={view} />}
      {status === 'upcoming' && <p className="rounded-2xl bg-ivory/5 px-4 py-3 text-sm text-ivory/70">Худалдаа эхэлмэгц санал өгөх боломжтой.</p>}
      {status === 'ended' && (
        <div className="rounded-2xl bg-gold/10 px-4 py-3 ring-1 ring-gold/25">
          {lot.winnerLabel ? (
            <p className="flex items-center gap-2 text-sm text-ivory">
              <Trophy size={16} className="text-gold" aria-hidden />
              {lot.winnerIsMe ? 'Та энэ худалдаанд яллаа' : `Ялагч: ${lot.winnerLabel}`}
            </p>
          ) : (
            <p className="text-sm text-ivory/70">{lot.bidCount === 0 ? 'Санал ирээгүй тул худалдаа хүчингүй боллоо.' : 'Үр дүнг баталгаажуулж байна…'}</p>
          )}
        </div>
      )}

      <div>
        <p className="eyebrow mb-2">Үнийн саналын түүх</p>
        <BidHistory bids={lot.bids} />
      </div>
    </div>
  );
}
