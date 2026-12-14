'use client';
import { useEffect, useState } from 'react';
import { motion, useDragControls, type PanInfo } from 'motion/react';
import { ChevronUp } from 'lucide-react';
import type { Artwork } from '@/content/types';
import { BidPanel } from '@/components/auction/bid-panel';
import { Countdown } from '@/components/auction/countdown';
import { useLotView } from '@/components/auction/use-lot-view';
import { formatMoney } from '@/lib/format';
import { DetailsPanel, RelatedPanel, TitlePanel } from './detail-panels';

const PEEK = 236;

/** Expandable glass sheet: a short summary over the artwork, full details when pulled up. */
export function MobileSheet({ artwork, onSelectRelated }: { artwork: Artwork; onSelectRelated: (id: string) => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(800);
  const dragControls = useDragControls();
  const view = useLotView(artwork.id);
  const sheetHeight = viewportHeight * 0.9;
  const collapsedY = sheetHeight - PEEK;

  useEffect(() => {
    const update = () => setViewportHeight(window.innerHeight);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  function onDragEnd(_: PointerEvent, info: PanInfo) {
    if (info.velocity.y < -300 || info.offset.y < -80) setIsExpanded(true);
    else if (info.velocity.y > 300 || info.offset.y > 80) setIsExpanded(false);
  }

  return (
    <motion.section
      aria-label="Бүтээлийн мэдээлэл"
      className="glass-strong fixed inset-x-0 bottom-0 z-[60] flex flex-col rounded-t-[1.75rem]"
      style={{ height: sheetHeight, background: 'linear-gradient(180deg, rgba(30,26,21,0.94), rgba(18,16,13,0.97))' }}
      initial={{ y: sheetHeight }}
      animate={{ y: isExpanded ? 0 : collapsedY }}
      exit={{ y: sheetHeight }}
      transition={{ type: 'spring', stiffness: 260, damping: 32 }}
      drag="y"
      dragListener={false}
      dragControls={dragControls}
      dragConstraints={{ top: 0, bottom: collapsedY }}
      dragElastic={0.08}
      onDragEnd={onDragEnd}
    >
      <button
        type="button"
        onPointerDown={(event) => dragControls.start(event)}
        onClick={() => setIsExpanded((expanded) => !expanded)}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? 'Мэдээллийг хураах' : 'Мэдээллийг дэлгэх'}
        className="flex shrink-0 touch-none justify-center pb-2 pt-3"
      >
        <span className="h-1 w-10 rounded-full bg-ivory/30" />
      </button>

      <div className="flex shrink-0 items-start justify-between gap-4 px-5">
        <div className="min-w-0">
          <h2 className="truncate font-display text-[1.7rem] leading-tight text-ivory">{artwork.title}</h2>
          {view && (
            <p className="tabular mt-1 text-sm text-ivory/75">
              {view.lot.currentPrice === null ? 'Эхлэх үнэ ' : 'Одоогийн дээд үнэ '}
              <span className="text-ivory">{formatMoney(view.lot.currentPrice ?? view.lot.startPrice)}</span>
            </p>
          )}
        </div>
        <ChevronUp size={20} className={`mt-2 shrink-0 text-ivory/50 transition ${isExpanded ? 'rotate-180' : ''}`} aria-hidden />
      </div>

      {!isExpanded && view && (
        <div className="mt-3 flex items-center justify-between gap-3 px-5">
          <Countdown view={view} compact />
          <button type="button" onClick={() => setIsExpanded(true)} className="shrink-0 whitespace-nowrap rounded-full bg-ivory px-5 py-2.5 text-sm font-medium text-charcoal">
            {view.status === 'active' ? 'Үнийн санал өгөх' : 'Дэлгэрэнгүй'}
          </button>
        </div>
      )}

      <div aria-hidden={!isExpanded} className={`mt-4 flex-1 space-y-8 px-5 pb-28 transition-opacity duration-300 ${isExpanded ? 'overflow-y-auto opacity-100' : 'pointer-events-none overflow-hidden opacity-0'}`}>
        <BidPanel lotId={artwork.id} />
        <TitlePanel artwork={artwork} />
        <DetailsPanel artwork={artwork} />
        <RelatedPanel artwork={artwork} onSelect={onSelectRelated} />
      </div>
    </motion.section>
  );
}
