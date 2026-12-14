'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { artworks } from '@/content/artworks';
import { getArtist } from '@/content/artists';
import type { Artwork } from '@/content/types';
import { StatusPill } from '@/components/auction/status-pill';
import { useLotView } from '@/components/auction/use-lot-view';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { formatLotNumber, formatMoney } from '@/lib/format';

/** Mobile: one lit artwork per screen, swipe to walk, tap to open. */
export function MobileHall() {
  const { openLot } = useViewerNav();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveIndex(Number((visible.target as HTMLElement).dataset.index));
      },
      { root: track, threshold: 0.6 },
    );
    track.querySelectorAll('[data-index]').forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative h-full">
      <div ref={trackRef} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto" aria-label="Үзэсгэлэнгийн бүтээлүүд">
        {artworks.map((artwork, index) => (
          <Slide key={artwork.id} artwork={artwork} index={index} onOpen={() => openLot(artwork.id)} />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[6.2rem] flex justify-center gap-1.5" aria-hidden>
        {artworks.map((artwork, index) => (
          <span key={artwork.id} className={`h-[3px] rounded-full transition-all duration-500 ${index === activeIndex ? 'w-6 bg-gold' : 'w-2 bg-ivory/25'}`} />
        ))}
      </div>
    </div>
  );
}

function Slide({ artwork, index, onOpen }: { artwork: Artwork; index: number; onOpen: () => void }) {
  const view = useLotView(artwork.id);
  const isPhoto = artwork.kind !== 'painting';

  return (
    <section
      data-index={index}
      className="relative flex h-full w-screen shrink-0 snap-center flex-col items-center justify-center px-8 pb-48 pt-20"
      style={{ background: 'radial-gradient(ellipse 60% 45% at 50% 32%, #4a3b2c 0%, #231d17 55%, #0d0c0a 100%)' }}
    >
      <button type="button" onClick={onOpen} className="relative w-full" aria-label={`${artwork.title} — ойроос үзэх`}>
        <span
          data-art-anchor={artwork.id}
          className={`relative mx-auto block shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] ${isPhoto ? 'outline outline-[10px] outline-[#efe9dc] ring-[14px] ring-[#141210]' : 'ring-[6px] ring-[#a8854c]'}`}
          style={{ aspectRatio: `${artwork.image.width} / ${artwork.image.height}`, maxHeight: '46vh', width: `min(100%, calc(46vh * ${artwork.image.width / artwork.image.height}))` }}
        >
          <Image src={artwork.image.src} alt={artwork.title} fill sizes="90vw" priority={index < 2} className="object-contain" />
        </span>
      </button>

      <div className="glass absolute inset-x-4 bottom-[7.5rem] rounded-[1.4rem] p-4 md:inset-x-auto md:bottom-14 md:left-1/2 md:w-[26rem] md:-translate-x-1/2">
        <div className="flex items-center justify-between">
          <span className="eyebrow">{formatLotNumber(artwork.lot.lotNumber)}</span>
          {view && <StatusPill status={view.status} />}
        </div>
        <h2 className="mt-1.5 font-display text-[1.6rem] leading-tight text-ivory">{artwork.title}</h2>
        <div className="mt-1 flex items-baseline justify-between text-[0.78rem] text-ivory/65">
          <span>{getArtist(artwork.artistId)?.name}</span>
          {view && <span className="tabular text-ivory">{formatMoney(view.lot.currentPrice ?? view.lot.startPrice)}</span>}
        </div>
      </div>
    </section>
  );
}
