'use client';
import { ArrowUpRight } from 'lucide-react';
import { getArtist } from '@/content/artists';
import type { Artwork } from '@/content/types';
import { LitArtwork } from '@/components/art/lit-artwork';
import { Countdown } from '@/components/auction/countdown';
import { StatusPill } from '@/components/auction/status-pill';
import { useLotView } from '@/components/auction/use-lot-view';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { formatLotNumber, formatMoney } from '@/lib/format';

const CTA = { active: 'Үнийн санал өгөх', upcoming: 'Дэлгэрэнгүй', ended: 'Үр дүн харах' } as const;

export function LotRow({ artwork, isFlipped }: { artwork: Artwork; isFlipped: boolean }) {
  const view = useLotView(artwork.id);
  const { openLot } = useViewerNav();
  if (!view) return null;
  const { lot, status } = view;

  return (
    <article data-reveal className="grid items-center gap-8 py-12 md:grid-cols-[1.25fr_1fr] md:gap-16 md:py-16">
      <button type="button" onClick={() => openLot(artwork.id)} className={`group block ${isFlipped ? 'md:order-2' : ''}`} aria-label={`${artwork.title} — ойроос үзэх`}>
        <div className="transition duration-700 ease-[var(--ease-museum)] group-hover:scale-[1.015]">
          <LitArtwork artwork={artwork} sizes="(min-width: 768px) 55vw, 90vw" maxHeight="26rem" />
        </div>
      </button>

      <div>
        <div className="flex items-center gap-4">
          <span className="eyebrow">{formatLotNumber(artwork.lot.lotNumber)}</span>
          <StatusPill status={status} />
        </div>
        <h3 className="mt-3 font-display text-[2.6rem] leading-[1.02] text-ivory">{artwork.title}</h3>
        <p className="mt-2 text-sm text-ivory/60">
          {getArtist(artwork.artistId)?.name} · {artwork.dateLabel ?? 'Он тодорхойгүй'}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-ivory/10 pt-6">
          <div>
            <p className="eyebrow mb-1.5">{status === 'ended' ? 'Эцсийн үнэ' : lot.currentPrice === null ? 'Эхлэх үнэ' : 'Одоогийн дээд үнэ'}</p>
            <p className="tabular font-display text-[1.6rem] leading-none text-ivory">{formatMoney(lot.currentPrice ?? lot.startPrice)}</p>
            <p className="mt-1.5 text-[0.72rem] text-ivory/45">{lot.bidCount} санал · алхам {formatMoney(lot.increment)}</p>
          </div>
          <div>
            {status === 'ended' ? (
              <>
                <p className="eyebrow mb-1.5">Ялагч</p>
                <p className={`text-[0.95rem] ${lot.winnerIsMe ? 'text-gold' : 'text-ivory/85'}`}>
                  {lot.winnerIsMe ? 'Та яллаа' : lot.winnerLabel ?? 'Санал ирээгүй'}
                </p>
              </>
            ) : (
              <Countdown view={view} />
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => openLot(artwork.id)}
          className={`mt-8 inline-flex items-center gap-2 rounded-full py-3 pl-6 pr-5 text-sm transition ${status === 'active' ? 'bg-ivory font-medium text-charcoal hover:bg-white' : 'text-ivory ring-1 ring-ivory/25 hover:bg-ivory/10'}`}
        >
          {CTA[status]} <ArrowUpRight size={16} aria-hidden />
        </button>
        {lot.leaderIsMe && status === 'active' && <p className="mt-3 text-[0.8rem] text-[#bcdcae]">Та тэргүүлж байна</p>}
      </div>
    </article>
  );
}
