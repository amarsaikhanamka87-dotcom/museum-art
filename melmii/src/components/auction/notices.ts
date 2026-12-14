import { getArtwork } from '@/content/artworks';
import type { AuctionSnapshot } from '@/lib/auction/types';

export interface Notice {
  id: string;
  lotId: string;
  tone: 'outbid' | 'won' | 'lost';
  text: string;
}

/** Compares two snapshots and describes what changed for this visitor. */
export function detectNotices(before: AuctionSnapshot | null, after: AuctionSnapshot): Notice[] {
  if (!before) return [];
  const notices: Notice[] = [];
  for (const lot of after.lots) {
    const old = before.lots.find((candidate) => candidate.lotId === lot.lotId);
    if (!old) continue;
    const title = getArtwork(lot.lotId)?.title ?? '';
    const stamp = `${lot.lotId}-${after.serverNow}`;

    if (!old.winnerLabel && lot.winnerIsMe) {
      notices.push({ id: `won-${stamp}`, lotId: lot.lotId, tone: 'won', text: `«${title}» — та энэ худалдаанд яллаа.` });
      continue;
    }
    if (!old.winnerLabel && lot.winnerLabel && lot.iParticipated && !lot.winnerIsMe) {
      notices.push({ id: `lost-${stamp}`, lotId: lot.lotId, tone: 'lost', text: `«${title}» — худалдаа дууслаа. Өөр оролцогч авлаа.` });
      continue;
    }
    if (old.leaderIsMe && !lot.leaderIsMe && !lot.winnerLabel) {
      notices.push({ id: `outbid-${stamp}`, lotId: lot.lotId, tone: 'outbid', text: `«${title}» — таны саналыг давлаа.` });
    }
  }
  return notices;
}
