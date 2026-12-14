'use client';
import { useRef } from 'react';
import { artworks } from '@/content/artworks';
import type { Artwork } from '@/content/types';
import { getStatus } from '@/lib/auction/rules';
import type { AuctionStatus } from '@/lib/auction/types';
import { useAuction } from '@/components/auction/auction-provider';
import { useServerNow } from '@/lib/server-clock';
import { useReveal } from '@/lib/use-reveal';
import { LotRow } from './lot-row';

const SECTIONS: { status: AuctionStatus; title: string; empty: string }[] = [
  { status: 'active', title: 'Идэвхтэй худалдаа', empty: 'Одоогоор идэвхтэй худалдаа алга.' },
  { status: 'upcoming', title: 'Удахгүй эхлэх', empty: 'Товлосон худалдаа алга.' },
  { status: 'ended', title: 'Дууссан худалдаа', empty: 'Дууссан худалдаа алга.' },
];

export function AuctionBoard() {
  const { snapshot, loadError } = useAuction();
  const now = useServerNow();
  const containerRef = useRef<HTMLDivElement>(null);

  const grouped = new Map<AuctionStatus, Artwork[]>(SECTIONS.map((section) => [section.status, []]));
  if (snapshot && now) {
    for (const artwork of artworks) {
      const lot = snapshot.lots.find((candidate) => candidate.lotId === artwork.id);
      if (lot) grouped.get(getStatus(Date.parse(lot.startsAt), Date.parse(lot.endsAt), now))?.push(artwork);
    }
  }
  const signature = SECTIONS.map((section) => grouped.get(section.status)?.map((artwork) => artwork.id).join()).join('|');
  useReveal(containerRef, signature);

  return (
    <div ref={containerRef} className="mx-auto max-w-6xl">
      <header className="max-w-2xl">
        <p className="eyebrow">Туршилтын дуудлага худалдаа</p>
        <h1 className="mt-4 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] text-ivory">Дуудлага худалдаа</h1>
        <p className="mt-5 max-w-lg text-[0.95rem] leading-relaxed text-ivory/65">
          Дуусах хугацааг сервер тогтооно. Хугацаа дуусмагц худалдаа хаагдаж, хамгийн өндөр санал өгсөн оролцогч ялна.
        </p>
      </header>

      {loadError && <p role="alert" className="mt-10 text-ember">{loadError}</p>}

      {SECTIONS.map((section) => {
        const works = grouped.get(section.status) ?? [];
        return (
          <section key={section.status} className="mt-20 md:mt-28" aria-labelledby={`section-${section.status}`}>
            <div className="flex items-baseline justify-between border-b border-ivory/10 pb-4">
              <h2 id={`section-${section.status}`} className="font-display text-3xl text-ivory md:text-4xl">{section.title}</h2>
              <span className="tabular text-sm text-ivory/45">{works.length}</span>
            </div>
            {snapshot && works.length === 0 && <p className="mt-8 text-ivory/50">{section.empty}</p>}
            {!snapshot && !loadError && <div className="mt-8 h-64 animate-pulse rounded-3xl bg-ivory/5" />}
            <div className="divide-y divide-ivory/[0.07]">
              {works.map((artwork, index) => (
                <LotRow key={artwork.id} artwork={artwork} isFlipped={index % 2 === 1} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
