import type { Artist, Artwork } from '@/content/types';

/** Sourced life events plus dated works, oldest first. Shows an honest empty state when nothing is dated. */
export function ArtistTimeline({ artist, works }: { artist: Artist; works: Artwork[] }) {
  const entries = [
    ...artist.career.map((event) => ({ year: event.year, label: String(event.year), text: event.text })),
    ...works
      .filter((work) => work.sortYear !== null)
      .map((work) => ({ year: work.sortYear as number, label: work.dateLabel ?? String(work.sortYear), text: `«${work.title}»` })),
  ].sort((first, second) => first.year - second.year);

  return (
    <section>
      <h2 className="eyebrow mb-6">Уран бүтээлийн замнал</h2>
      {entries.length === 0 ? (
        <p className="italic text-ivory/40">Мэдээлэл оруулаагүй</p>
      ) : (
        <ol className="relative max-w-2xl border-l border-gold/30 pl-8">
          {entries.map((entry) => (
            <li key={`${entry.year}-${entry.text}`} className="relative pb-8 last:pb-0">
              <span className="absolute -left-[2.32rem] top-1.5 h-2.5 w-2.5 rounded-full bg-gold ring-4 ring-ink" aria-hidden />
              <p className="tabular font-display text-2xl text-ivory">{entry.label}</p>
              <p className="mt-1 text-[0.9rem] text-ivory/70">{entry.text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
