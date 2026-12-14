export type ArtworkKind = 'painting' | 'graphic' | 'sculpture';

export interface Hotspot {
  id: string;
  /** Position on the artwork, 0–100 % from the left / top. */
  x: number;
  y: number;
  title: string;
  text: string;
}

export interface LotTerms {
  lotNumber: number;
  startPrice: number;
  increment: number;
  /** Demo schedule, minutes relative to the moment the demo auction is seeded. */
  startOffsetMin: number;
  endOffsetMin: number;
}

export interface ImageCredit {
  /** Photographer or source of the image file (not the artist). */
  author: string;
  license: string;
  sourceUrl: string;
}

export interface Artwork {
  id: string;
  title: string;
  artistId: string;
  /** Date as stated by the source, e.g. "1911–1912 орчим". */
  dateLabel: string | null;
  /** Approximate year for ordering and timelines; null when the source gives no usable date. */
  sortYear: number | null;
  kind: ArtworkKind;
  medium: string | null;
  dimensions: string | null;
  /** Holding museum, only when a source states it. */
  collection: string | null;
  credit: ImageCredit;
  about: string;
  context: string;
  image: { src: string; thumb: string; width: number; height: number };
  hotspots: Hotspot[];
  relatedIds: string[];
  lot: LotTerms;
}

export interface CareerEvent {
  year: number;
  text: string;
}

export interface Artist {
  id: string;
  name: string;
  birthYear: number | null;
  deathYear: number | null;
  biography: string | null;
  style: string | null;
  significance: string | null;
  career: CareerEvent[];
  relatedArtistIds: string[];
  /** Where the biography facts come from. */
  sources: { label: string; url: string }[];
}

export const KIND_LABEL: Record<ArtworkKind, string> = {
  painting: 'Уран зураг',
  graphic: 'График',
  sculpture: 'Баримал (гэрэл зураг)',
};
