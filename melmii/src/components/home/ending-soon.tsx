'use client';
import Image from 'next/image';
import { getArtwork } from '@/content/artworks';
import { useAuction } from '@/components/auction/auction-provider';
import { Countdown } from '@/components/auction/countdown';
import { useLotView } from '@/components/auction/use-lot-view';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { formatMoney } from '@/lib/format';
import { useServerNow } from '@/lib/server-clock';

/** The active lot closest to its deadline. */
export function EndingSoon() {
  const { snapshot } = useAuction();
  const now = useServerNow();
  const soonest = snapshot?.lots
    .filter((lot) => Date.parse(lot.startsAt) <= now && Date.parse(lot.endsAt) > now)
    .sort((first, second) => Date.parse(first.endsAt) - Date.parse(second.endsAt))[0];
  if (!soonest) return null;
  return <EndingSoonCard lotId={soonest.lotId} />;
}

function EndingSoonCard({ lotId }: { lotId: string }) {
  const { openLot } = useViewerNav();
  const view = useLotView(lotId);
  const artwork = getArtwork(lotId);
  if (!view || !artwork) return null;

  return (
    <button type="button" onClick={() => openLot(lotId)} className="glass flex w-[380px] items-center gap-4 rounded-[1.5rem] p-3 pr-5 text-left transition hover:bg-ivory/10">
      <span data-art-anchor={lotId} className="frame-gilt-inset relative block h-20 w-20 shrink-0 overflow-hidden bg-ink/40">
        <Image src={artwork.image.thumb} alt="" fill sizes="80px" className="object-cover" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="eyebrow block">Удахгүй дуусна</span>
        <span className="mt-1 block truncate font-display text-xl text-ivory">{artwork.title}</span>
        <span className="mt-1 flex items-baseline justify-between gap-2 text-[0.78rem]">
          <span className="tabular text-ivory/80">{formatMoney(view.lot.currentPrice ?? view.lot.startPrice)}</span>
          <Countdown view={view} compact />
        </span>
      </span>
    </button>
  );
}
