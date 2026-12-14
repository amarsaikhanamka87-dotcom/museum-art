import 'server-only';
import { artworks } from '@/content/artworks';
import { getArtist } from '@/content/artists';
import type { Exhibit, PaintingExhibit, SculptureExhibit, Wall } from '@/lib/exhibition/types';

/**
 * Where each collection work hangs on the round хана, in metres from the door: salon-style,
 * big works alone, small ones stacked. The back (хоймор, ~37 m) is left to the great stupa.
 */
const HANGING: Record<string, { wall: Wall; along: number; elevation: number; size: number }> = {
  'one-day': { wall: 'left', along: 7, elevation: 2.7, size: 2.3 },
  'day-summer': { wall: 'right', along: 7, elevation: 2.7, size: 2.5 },
  'bogd-khan': { wall: 'left', along: 14.5, elevation: 3.55, size: 1.25 },
  dondogdulam: { wall: 'left', along: 14.5, elevation: 1.85, size: 1.25 },
  'white-tara-thangka': { wall: 'right', along: 14.5, elevation: 2.8, size: 2.8 },
  'green-tara': { wall: 'left', along: 22, elevation: 2.8, size: 2.7 },
  yama: { wall: 'right', along: 22, elevation: 2.6, size: 1.7 },
  'zanabazar-self': { wall: 'left', along: 29.5, elevation: 2.6, size: 1.8 },
  'white-tara-sculpture': { wall: 'right', along: 28.3, elevation: 2.5, size: 1.6 },
  maitreya: { wall: 'right', along: 30.8, elevation: 2.5, size: 1.6 },
};

/**
 * Bronze urns and gilded суврага in the gaps between the pictures (x, along from the door;
 * the hall's centre is along 12), and the great суврага at the хоймор facing the door.
 */
const SCULPTURES: Omit<SculptureExhibit, 'kind' | 'lotId' | 'isBuiltIn' | 'isHidden' | 'asset' | 'artist' | 'year'>[] = [
  { id: 'urn-left', form: 'urn', title: 'Хүрэл хөөмөл ваар', description: 'Танхимын чимэглэлийн ваар.', x: -6.2, along: 7, rotation: 0, scale: 1 },
  { id: 'urn-right', form: 'urn', title: 'Хүрэл хөөмөл ваар', description: 'Танхимын чимэглэлийн ваар.', x: 6.2, along: 7, rotation: 0, scale: 1 },
  { id: 'stupa-left', form: 'stupa', title: 'Алтан суврага', description: 'Буддын шашны бэлгэдэлт суврага. Танхимын чимэглэл.', x: -6.7, along: 16.4, rotation: 0, scale: 1 },
  { id: 'stupa-right', form: 'stupa', title: 'Алтан суврага', description: 'Буддын шашны бэлгэдэлт суврага. Танхимын чимэглэл.', x: 6.7, along: 16.4, rotation: 0, scale: 1 },
  { id: 'stupa-end', form: 'stupa', title: 'Их суврага', description: 'Хойморт залсан том суврага.', x: 0, along: 21.4, rotation: 0, scale: 1.35 },
];

export function defaultExhibits(): Exhibit[] {
  const paintings: PaintingExhibit[] = artworks.flatMap((artwork) => {
    const hang = HANGING[artwork.id];
    if (!hang) return [];
    return [
      {
        kind: 'painting',
        id: artwork.id,
        title: artwork.title,
        artist: getArtist(artwork.artistId)?.name ?? 'Зохиогч тодорхойгүй',
        year: artwork.dateLabel,
        description: artwork.about,
        lotId: artwork.id,
        isBuiltIn: true,
        isHidden: false,
        image: { src: artwork.image.src, width: artwork.image.width, height: artwork.image.height },
        isPhoto: artwork.kind !== 'painting',
        ...hang,
      },
    ];
  });
  const sculptures: SculptureExhibit[] = SCULPTURES.map((sculpture) => ({
    ...sculpture,
    kind: 'sculpture',
    artist: 'МЭЛМИЙ танхим',
    year: null,
    lotId: null,
    asset: null,
    isBuiltIn: true,
    isHidden: false,
  }));
  return [...paintings, ...sculptures];
}
