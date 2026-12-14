'use client';
import Image from 'next/image';
import { getArtwork } from '@/content/artworks';
import type { LotState } from '@/lib/auction/types';
import { useAuction } from '@/components/auction/auction-provider';
import { Countdown } from '@/components/auction/countdown';
import { useLotView } from '@/components/auction/use-lot-view';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { formatMoney } from '@/lib/format';

export function MyBids() {
  const { snapshot } = useAuction();
  const lots = snapshot?.lots.filter((lot) => lot.iParticipated) ?? [];
  if (!snapshot) return <div className="h-40 animate-pulse rounded-3xl bg-ivory/5" />;
  if (lots.length === 0) return <p className="text-ivory/60">Та одоогоор үнийн санал өгөөгүй байна.</p>;

  return (
    <ul className="divide-y divide-ivory/[0.08] border-y border-ivory/[0.08]">
      {lots.map((lot) => (
        <BidRow key={lot.lotId} lot={lot} />
      ))}
    </ul>
  );
}

function BidRow({ lot }: { lot: LotState }) {
  const view = useLotView(lot.lotId);
  const { openLot } = useViewerNav();
  const artwork = getArtwork(lot.lotId);
  if (!artwork || !view) return null;
  const myTop = Math.max(...lot.bids.filter((bid) => bid.isMine).map((bid) => bid.amount));

  const outcome =
    view.status === 'ended'
      ? lot.winnerIsMe ? { text: 'Та яллаа', tone: 'text-gold' } : { text: 'Өөр оролцогч авсан', tone: 'text-ivory/50' }
      : lot.leaderIsMe ? { text: 'Тэргүүлж байна', tone: 'text-[#bcdcae]' } : { text: 'Таны саналыг давсан', tone: 'text-ember' };

  return (
    <li>
      <button type="button" onClick={() => openLot(lot.lotId)} className="grid w-full grid-cols-[4.5rem_1fr] items-center gap-5 py-6 text-left md:grid-cols-[5rem_1.4fr_1fr_1fr_1fr]">
        <span data-art-anchor={lot.lotId} className="frame-gilt-inset relative block aspect-square overflow-hidden bg-walnut/40">
          <Image src={artwork.image.thumb} alt="" fill sizes="80px" className="object-cover" />
        </span>
        <span>
          <span className="block font-display text-2xl text-ivory">{artwork.title}</span>
          <span className={`text-sm ${outcome.tone}`}>{outcome.text}</span>
        </span>
        <span className="hidden md:block">
          <span className="eyebrow block">Таны санал</span>
          <span className="tabular text-ivory">{Number.isFinite(myTop) ? formatMoney(myTop) : '—'}</span>
        </span>
        <span className="hidden md:block">
          <span className="eyebrow block">Одоогийн дээд үнэ</span>
          <span className="tabular text-ivory">{formatMoney(lot.currentPrice ?? lot.startPrice)}</span>
        </span>
        <span className="col-span-2 md:col-span-1">
          <Countdown view={view} compact />
        </span>
      </button>
    </li>
  );
}
