import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { artists } from '@/content/artists';
import { worksByArtist } from '@/content/artworks';

export const metadata: Metadata = { title: 'Уран бүтээлчид — МЭЛМИЙ' };

export default function ArtistsPage() {
  return (
    <main className="min-h-dvh bg-ink px-5 pb-32 pt-28 md:px-12 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <p className="eyebrow">Цуглуулгын уран бүтээлчид</p>
        <h1 className="mt-4 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] text-ivory">Уран бүтээлчид</h1>

        <ul className="mt-16 divide-y divide-ivory/[0.08] border-y border-ivory/[0.08]">
          {artists.map((artist) => {
            const works = worksByArtist(artist.id);
            return (
              <li key={artist.id}>
                <Link href={`/artists/${artist.id}`} className="group grid items-center gap-6 py-10 md:grid-cols-[1fr_auto] md:py-12">
                  <div>
                    <h2 className="font-display text-4xl text-ivory transition-colors group-hover:text-gold md:text-5xl">{artist.name}</h2>
                    <p className="mt-2 text-sm text-ivory/50">
                      {artist.birthYear ? `${artist.birthYear}–${artist.deathYear ?? ''} · ` : ''}
                      {works.length} бүтээл
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {works.map((work) => (
                      <span key={work.id} className="frame-gilt-inset relative block h-20 w-20 overflow-hidden bg-walnut/40 md:h-24 md:w-24">
                        <Image src={work.image.thumb} alt="" fill sizes="96px" className="object-cover transition duration-700 group-hover:scale-105" />
                      </span>
                    ))}
                    <ArrowUpRight className="ml-3 hidden text-ivory/40 transition group-hover:text-gold md:block" aria-hidden />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
