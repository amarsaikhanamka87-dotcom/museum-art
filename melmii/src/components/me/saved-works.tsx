'use client';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { getArtwork } from '@/content/artworks';
import { getArtist } from '@/content/artists';
import type { Artwork } from '@/content/types';
import { LitArtwork } from '@/components/art/lit-artwork';
import { useViewerNav } from '@/components/viewer/use-viewer-nav';
import { useCollection } from '@/lib/use-collection';

export function SavedWorks() {
  const { savedIds, toggle } = useCollection();
  const { openLot } = useViewerNav();
  const works = savedIds.map(getArtwork).filter((item): item is Artwork => Boolean(item));

  if (works.length === 0) {
    return (
      <div className="max-w-md">
        <p className="text-ivory/60">Та одоогоор бүтээл хадгалаагүй байна.</p>
        <Link href="/exhibition" className="mt-6 inline-block rounded-full bg-ivory px-6 py-3 text-sm font-medium text-charcoal">Үзэсгэлэн үзэх</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence>
        {works.map((artwork) => (
          <motion.article key={artwork.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} className="relative">
            <button type="button" onClick={() => openLot(artwork.id)} className="block w-full" aria-label={`${artwork.title} — ойроос үзэх`}>
              <LitArtwork artwork={artwork} sizes="(min-width: 1024px) 30vw, 90vw" maxHeight="15rem" />
            </button>
            <button
              type="button"
              onClick={() => toggle(artwork.id)}
              aria-label={`${artwork.title} — цуглуулгаас хасах`}
              className="glass absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-ivory/80 hover:text-ivory"
            >
              <X size={16} />
            </button>
            <h2 className="mt-4 font-display text-2xl text-ivory">{artwork.title}</h2>
            <p className="text-sm text-ivory/55">{getArtist(artwork.artistId)?.name}</p>
          </motion.article>
        ))}
      </AnimatePresence>
    </div>
  );
}
