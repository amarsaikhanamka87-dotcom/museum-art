import type { Artist } from '@/content/types';

export function SourcesNote({ artist }: { artist: Artist }) {
  if (artist.sources.length === 0) return null;
  return (
    <section>
      <h2 className="eyebrow mb-3">Эх сурвалж</h2>
      <ul className="space-y-1.5 text-[0.85rem]">
        {artist.sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer" className="text-ivory/65 underline underline-offset-4 hover:text-ivory">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
