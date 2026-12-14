'use client';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StatusPill } from '@/components/auction/status-pill';
import { useLotView } from '@/components/auction/use-lot-view';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { walkingOrder, type ExhibitAsset, type ExhibitionLayout, type Exhibit } from '@/lib/exhibition/types';
import { formatMoney } from '@/lib/format';

interface Slide {
  exhibit: Exhibit;
  image: ExhibitAsset;
}

/** Exhibits that have a picture to show; built-in stupas and urns are 3D-only. */
function slidesFor(layout: ExhibitionLayout): Slide[] {
  return walkingOrder(layout.exhibits).flatMap((exhibit) => {
    const image = exhibit.kind === 'painting' ? exhibit.image : exhibit.form === 'cutout' ? exhibit.asset : null;
    return image ? [{ exhibit, image }] : [];
  });
}

/** Mobile: one lit artwork per screen, swipe to walk, tap to open. */
export function MobileHall({ layout }: { layout: ExhibitionLayout }) {
  const slides = useMemo(() => slidesFor(layout), [layout]);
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
  }, [slides]);

  return (
    <div className="relative h-full">
      <div ref={trackRef} className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto" aria-label="Үзэсгэлэнгийн бүтээлүүд">
        {slides.map((slide, index) => (
          <SlideView key={slide.exhibit.id} slide={slide} index={index} onOpen={slide.exhibit.lotId ? () => openLot(slide.exhibit.lotId ?? '') : undefined} />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-[6.2rem] flex justify-center gap-1.5" aria-hidden>
        {slides.map((slide, index) => (
          <span key={slide.exhibit.id} className={`h-[3px] rounded-full transition-all duration-500 ${index === activeIndex ? 'w-6 bg-gold' : 'w-2 bg-ivory/25'}`} />
        ))}
      </div>
    </div>
  );
}

function LotPrice({ lotId }: { lotId: string }) {
  const view = useLotView(lotId);
  if (!view) return null;
  return (
    <>
      <StatusPill status={view.status} />
      <span className="tabular text-ivory">{formatMoney(view.lot.currentPrice ?? view.lot.startPrice)}</span>
    </>
  );
}

function SlideView({ slide, index, onOpen }: { slide: Slide; index: number; onOpen?: () => void }) {
  const { exhibit, image } = slide;
  const isPhoto = exhibit.kind === 'sculpture' || exhibit.isPhoto;
  const aspect = image.width / image.height;

  return (
    <section
      data-index={index}
      className="relative flex h-full w-screen shrink-0 snap-center flex-col items-center justify-center px-8 pb-48 pt-20"
      style={{ background: 'radial-gradient(ellipse 60% 45% at 50% 32%, #5c5739 0%, #302e1e 55%, #0e0d0a 100%)' }}
    >
      <button type="button" onClick={onOpen} disabled={!onOpen} className="relative w-full" aria-label={onOpen ? `${exhibit.title} — ойроос үзэх` : exhibit.title}>
        <span
          data-art-anchor={exhibit.lotId ?? undefined}
          className={`relative mx-auto block shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] ${isPhoto ? 'outline outline-[10px] outline-[#efe9dc] ring-[14px] ring-[#141210]' : 'frame-gilt [--gilt:14px]'}`}
          style={{ aspectRatio: `${aspect}`, maxHeight: '46vh', width: `min(100%, calc(46vh * ${aspect}))` }}
        >
          <Image src={image.src} alt={exhibit.title} fill sizes="90vw" priority={index < 2} unoptimized={image.src.startsWith('/api/')} className="object-contain" />
        </span>
      </button>

      <div className="glass absolute inset-x-4 bottom-[7.5rem] rounded-[1.4rem] p-4 md:inset-x-auto md:bottom-14 md:left-1/2 md:w-[26rem] md:-translate-x-1/2">
        <h2 className="font-display text-[1.6rem] leading-tight text-ivory">{exhibit.title}</h2>
        <div className="mt-1 flex items-baseline justify-between gap-3 text-[0.78rem] text-ivory/65">
          <span>{exhibit.artist}</span>
          {exhibit.lotId && <LotPrice lotId={exhibit.lotId} />}
        </div>
      </div>
    </section>
  );
}
