import { heritageWorks } from './artworks-heritage';
import { sharavWorks } from './artworks-sharav';
import type { Artwork } from './types';

/** All works, ordered by lot number (also the walking order in the gallery). */
export const artworks: Artwork[] = [...sharavWorks, ...heritageWorks].sort(
  (first, second) => first.lot.lotNumber - second.lot.lotNumber,
);

export function getArtwork(id: string): Artwork | undefined {
  return artworks.find((artwork) => artwork.id === id);
}

export function worksByArtist(artistId: string): Artwork[] {
  return artworks.filter((artwork) => artwork.artistId === artistId);
}
