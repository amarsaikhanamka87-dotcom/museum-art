'use client';
import Image from 'next/image';
import type { Artwork } from '@/content/types';
import { StatusPill } from '@/components/auction/status-pill';
import { useLotView } from '@/components/auction/use-lot-view';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';

export function ArtistWorks({ works }: { works: Artwork[] }) {
  return (
    <section>
      <h2 className="eyebrow mb-6">Бүтээлүүд</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {works.map((work) => (
          <WorkTile key={work.id} artwork={work} />
        ))}
      </div>
    </section>
  );
}

function WorkTile({ artwork }: { artwork: Artwork }) {
  const { openLot } = useViewerNav();
  const view = useLotView(artwork.id);
  return (
    <button type="button" onClick={() => openLot(artwork.id)} className="group text-left">
      <span className="flex aspect-[4/5] items-center justify-center rounded-[1.5rem] bg-[radial-gradient(ellipse_at_50%_30%,#4a3b2c,#1a1612)] p-8">
        <span data-art-anchor={artwork.id} className={`relative block w-full ${artwork.kind === 'painting' ? 'frame-gilt [--gilt:12px]' : ''}`} style={{ aspectRatio: `${artwork.image.width / artwork.image.height}` }}>
          <Image src={artwork.image.thumb} alt={artwork.title} fill sizes="(min-width: 1024px) 30vw, 80vw" className="object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)] transition duration-700 group-hover:scale-[1.03]" />
        </span>
      </span>
      <span className="mt-4 flex items-center justify-between gap-3">
        <span className="font-display text-xl text-ivory">{artwork.title}</span>
        {view && <StatusPill status={view.status} />}
      </span>
    </button>
  );
}
