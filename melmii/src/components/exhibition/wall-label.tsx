'use client';
import { AnimatePresence, motion } from 'motion/react';
import type { Artwork } from '@/content/types';
import { Countdown } from '@/components/auction/countdown';
import { StatusPill } from '@/components/auction/status-pill';
import { useLotView } from '@/components/auction/use-lot-view';
import { formatLotNumber, formatMoney } from '@/lib/format';

interface WallLabelProps {
  artwork: Artwork;
  artistName: string;
  onOpen: () => void;
}

/** Glass museum label for the artwork in front of the visitor, with its live auction state. */
export function WallLabel({ artwork, artistName, onOpen }: WallLabelProps) {
  const view = useLotView(artwork.id);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={artwork.id}
        initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -6, filter: 'blur(4px)' }}
        transition={{ duration: 0.45 }}
        className="glass w-[360px] rounded-[1.5rem] p-5 [&_.eyebrow]:whitespace-nowrap"
      >
        <div className="flex items-center justify-between">
          <span className="eyebrow">{formatLotNumber(artwork.lot.lotNumber)}</span>
          {view && <StatusPill status={view.status} />}
        </div>
        <h2 className="mt-2 font-display text-[1.9rem] leading-tight text-ivory">{artwork.title}</h2>
        <p className="text-[0.8rem] text-ivory/65">
          {artistName} · {artwork.dateLabel ?? 'Он тодорхойгүй'}
        </p>

        {view && (
          <div className="mt-4 flex items-end justify-between gap-4 border-t border-ivory/10 pt-4">
            <div>
              <p className="eyebrow mb-1">{view.lot.currentPrice === null ? 'Эхлэх үнэ' : 'Одоогийн дээд үнэ'}</p>
              <p className="tabular font-display text-[1.35rem] leading-none text-ivory">{formatMoney(view.lot.currentPrice ?? view.lot.startPrice)}</p>
            </div>
            <div className="text-right">
              <Countdown view={view} />
            </div>
          </div>
        )}

        <button type="button" onClick={onOpen} className="mt-4 w-full rounded-full bg-ivory/90 py-2.5 text-[0.8rem] font-medium text-charcoal transition hover:bg-ivory">
          Ойроос үзэх
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
