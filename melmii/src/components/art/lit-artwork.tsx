import Image from 'next/image';
import type { Artwork } from '@/content/types';

interface LitArtworkProps {
  artwork: Artwork;
  sizes: string;
  maxHeight: string;
  priority?: boolean;
}

/** An artwork hung on a dark wall under a warm spot: gilded frame for paintings, matted black frame for photographs. */
export function LitArtwork({ artwork, sizes, maxHeight, priority = false }: LitArtworkProps) {
  const aspect = artwork.image.width / artwork.image.height;
  const isPhoto = artwork.kind !== 'painting';

  return (
    <div
      className="relative flex flex-col items-center justify-center overflow-hidden rounded-[1.75rem] px-8 py-12"
      style={{ background: 'radial-gradient(ellipse 55% 60% at 50% 28%, #4d3e2e 0%, #251f19 55%, #15120f 100%)' }}
    >
      <span
        data-art-anchor={artwork.id}
        className={`relative block shadow-[0_28px_50px_-18px_rgba(0,0,0,0.85)] ${isPhoto ? 'outline outline-[14px] outline-[#efe9dc] ring-[18px] ring-[#141210]' : 'ring-[5px] ring-[#a8854c]'}`}
        style={{ aspectRatio: `${aspect}`, height: `min(${maxHeight}, calc((100vw - 4rem) / ${aspect}))` }}
      >
        <Image src={artwork.image.src} alt={artwork.title} fill sizes={sizes} priority={priority} className="object-contain" />
      </span>
    </div>
  );
}
