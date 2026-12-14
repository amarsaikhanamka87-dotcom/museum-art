'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { getArtist } from '@/content/artists';
import { getArtwork } from '@/content/artworks';
import { KIND_LABEL, type Artwork } from '@/content/types';
import { formatLotNumber } from '@/lib/format';
import { useCollection } from '@/lib/use-collection';

const MISSING = 'Мэдээлэл оруулаагүй';

export function DemoLotTag() {
  return (
    <span className="rounded-full px-2.5 py-1 text-[0.65rem] tracking-wide text-gold ring-1 ring-gold/35" title="Бодит худалдаанд гараагүй">
      Үзүүлэн лот
    </span>
  );
}

export function TitlePanel({ artwork }: { artwork: Artwork }) {
  const { isSaved, toggle } = useCollection();
  const saved = isSaved(artwork.id);
  const artist = getArtist(artwork.artistId);

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="eyebrow">{formatLotNumber(artwork.lot.lotNumber)}</span>
        <DemoLotTag />
      </div>
      <h2 className="mt-3 font-display text-[2.4rem] leading-[1.05] text-ivory">{artwork.title}</h2>
      <p className="mt-2 text-sm text-ivory/70">
        {artist ? (
          <Link href={`/artists/${artist.id}`} className="underline decoration-ivory/25 underline-offset-4 hover:text-ivory">
            {artist.name}
          </Link>
        ) : MISSING}
        <span className="text-ivory/40"> · {artwork.dateLabel ?? MISSING}</span>
      </p>
      <button
        type="button"
        onClick={() => toggle(artwork.id)}
        aria-pressed={saved}
        className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-[0.8rem] ring-1 transition ${saved ? 'bg-gold/15 text-gold ring-gold/40' : 'text-ivory/85 ring-ivory/20 hover:bg-ivory/10'}`}
      >
        {saved ? <BookmarkCheck size={15} aria-hidden /> : <Bookmark size={15} aria-hidden />}
        {saved ? 'Цуглуулгад хадгалсан' : 'Цуглуулгад хадгалах'}
      </button>
    </div>
  );
}

export function DetailsPanel({ artwork }: { artwork: Artwork }) {
  const rows: [string, string][] = [
    ['Бүтээлийн нэр', artwork.title],
    ['Уран бүтээлч', getArtist(artwork.artistId)?.name ?? MISSING],
    ['Бүтээсэн он', artwork.dateLabel ?? MISSING],
    ['Төрөл', KIND_LABEL[artwork.kind]],
    ['Материал, техник', artwork.medium ?? MISSING],
    ['Хэмжээ', artwork.dimensions ?? MISSING],
    ['Хадгалагдаж буй газар', artwork.collection ?? MISSING],
  ];

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-[0.8rem]">
        {rows.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-ivory/50">{term}</dt>
            <dd className={`text-right ${value === MISSING ? 'italic text-ivory/40' : 'text-ivory/90'}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h3 className="eyebrow mb-2">Бүтээлийн тухай</h3>
        <p className="text-[0.88rem] leading-relaxed text-ivory/80">{artwork.about}</p>
      </section>
      <section>
        <h3 className="eyebrow mb-2">Түүхэн утга агуулга</h3>
        <p className="text-[0.88rem] leading-relaxed text-ivory/80">{artwork.context}</p>
      </section>
      <p className="border-t border-ivory/10 pt-4 text-[0.72rem] leading-relaxed text-ivory/45">
        Зургийн эх сурвалж: {artwork.credit.author} · {artwork.credit.license} ·{' '}
        <a href={artwork.credit.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ivory">
          Wikimedia Commons
        </a>
      </p>
    </div>
  );
}

export function RelatedPanel({ artwork, onSelect }: { artwork: Artwork; onSelect: (id: string) => void }) {
  const related = artwork.relatedIds.map(getArtwork).filter((item): item is Artwork => Boolean(item));
  if (related.length === 0) return null;

  return (
    <section>
      <h3 className="eyebrow mb-3">Холбоотой бүтээлүүд</h3>
      <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
        {related.map((item) => (
          <button key={item.id} type="button" onClick={() => onSelect(item.id)} className="group w-28 shrink-0 text-left">
            <span className="frame-gilt-inset relative block aspect-square overflow-hidden bg-ink/50 [--gilt:5px]">
              <Image src={item.image.thumb} alt="" fill sizes="112px" className="object-contain p-1.5 transition duration-500 group-hover:scale-105" />
            </span>
            <span className="mt-2 block truncate text-[0.75rem] text-ivory/80">{item.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
