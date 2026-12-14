import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { artists, getArtist } from "@/content/artists";
import { worksByArtist } from "@/content/artworks";
import { ArtistTimeline } from "@/components/artists/artist-timeline";
import { ArtistWorks } from "@/components/artists/artist-works";
import { SourcesNote } from "@/components/artists/sources-note";

const MISSING = "Мэдээлэл оруулаагүй";

export function generateStaticParams() {
  return artists.map((artist) => ({ id: artist.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/artists/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `${getArtist(id)?.name ?? "Уран бүтээлч"} — МЭЛМИЙ` };
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <section>
      <h2 className="eyebrow mb-3">{label}</h2>
      <p
        className={`max-w-2xl text-[0.98rem] leading-relaxed ${value ? "text-ivory/80" : "italic text-ivory/40"}`}>
        {value ?? MISSING}
      </p>
    </section>
  );
}

export default function ArtistPage({ params }: PageProps<"/artists/[id]">) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-ink" />}>
      <ArtistProfile params={params} />
    </Suspense>
  );
}

async function ArtistProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const artist = getArtist(id);
  if (!artist) notFound();
  const works = worksByArtist(artist.id);
  const related = artist.relatedArtistIds
    .map(getArtist)
    .filter((item) => item !== undefined);
  const years = artist.birthYear
    ? `${artist.birthYear}–${artist.deathYear ?? ""}`
    : null;
  const portrait = works.find(
    (work) => work.id === "zanabazar-self" && artist.id === "zanabazar",
  );

  return (
    <main className="min-h-dvh bg-ink px-5 pb-32 pt-28 md:px-12 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <Link href="/artists" className="eyebrow hover:text-ivory">
          ← Уран бүтээлчид
        </Link>

        <header className="mt-10 grid items-end gap-10 md:grid-cols-[auto_1fr]">
          {portrait ? (
            <div className="relative h-56 w-44 overflow-hidden rounded-[1.75rem] ring-1 ring-ivory/10">
              <Image
                src={portrait.image.thumb}
                alt={`${artist.name} — ${portrait.title}`}
                fill
                sizes="176px"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              className="grid h-56 w-44 place-items-center rounded-[1.75rem] bg-[radial-gradient(ellipse_at_50%_30%,#4d3e2e,#1a1612)] ring-1 ring-ivory/10"
              role="img"
              aria-label="Хөрөг зураг оруулаагүй">
              <span className="font-display text-6xl text-ivory/70">
                {artist.name.split(" ").pop()?.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <h1 className="font-display text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.95] text-ivory">
              {artist.name}
            </h1>
            <p
              className={`mt-3 text-sm ${years ? "text-ivory/60" : "italic text-ivory/40"}`}>
              Төрсөн, нас барсан он: {years ?? MISSING}
            </p>
          </div>
        </header>

        <div className="mt-16 grid gap-14">
          <Field label="Намтар" value={artist.biography} />
          <Field label="Уран сайхны хэв маяг" value={artist.style} />
          <Field label="Түүхэн ач холбогдол" value={artist.significance} />
          <ArtistTimeline artist={artist} works={works} />
          <ArtistWorks works={works} />
          <SourcesNote artist={artist} />
          {related.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4">Холбоотой уран бүтээлчид</h2>
              <div className="flex flex-wrap gap-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/artists/${item.id}`}
                    className="glass rounded-full px-5 py-2.5 text-sm text-ivory/85 hover:text-ivory">
                    {item.name}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
