'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { artworks, getArtwork } from '@/content/artworks';
import type { Artwork } from '@/content/types';
import { BidPanel } from '@/components/auction/bid-panel';
import { formatLotNumber } from '@/lib/format';
import { useViewport } from '@/lib/use-viewport';
import { DetailsPanel, RelatedPanel, TitlePanel } from './detail-panels';
import { MobileSheet } from './mobile-sheet';
import { isSceneDriving } from './origin-registry';
import { isMobileWidth } from './stage-geometry';
import { useViewerNav } from './use-viewer-nav';
import { ViewerArtwork } from './viewer-artwork';

const ease = [0.22, 1, 0.36, 1] as const;

function neighbour(artwork: Artwork, direction: 1 | -1): Artwork {
  const index = artworks.findIndex((item) => item.id === artwork.id);
  return artworks[(index + direction + artworks.length) % artworks.length];
}

/** Global detail view, opened by ?lot=<id> on any page. */
export function ArtworkViewer() {
  const { openLotId, switchLot, closeLot } = useViewerNav();
  const artwork = openLotId ? getArtwork(openLotId) : undefined;
  return <AnimatePresence>{artwork && <ViewerShell key="viewer" artwork={artwork} onSwitch={switchLot} onClose={closeLot} />}</AnimatePresence>;
}

interface ShellProps {
  artwork: Artwork;
  onSwitch: (id: string) => void;
  onClose: () => void;
}

function ViewerShell({ artwork, onSwitch, onClose }: ShellProps) {
  const viewport = useViewport();
  const isMobile = isMobileWidth(viewport.width);
  const [withScene] = useState(isSceneDriving);
  const panelDelay = withScene ? 0.95 : 0.3;
  const go = (direction: 1 | -1) => onSwitch(neighbour(artwork, direction).id);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest('input, textarea')) return;
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onSwitch(neighbour(artwork, 1).id);
      if (event.key === 'ArrowLeft') onSwitch(neighbour(artwork, -1).id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [artwork, onClose, onSwitch]);

  return (
    <div role="dialog" aria-modal="true" aria-label={artwork.title}>
      <motion.div
        className={`fixed inset-0 z-50 ${withScene ? '' : 'bg-ink/90 backdrop-blur-2xl'}`}
        style={withScene ? { background: 'radial-gradient(ellipse 70% 75% at 38% 50%, rgba(10,9,7,0) 0%, rgba(10,9,7,0.55) 70%, rgba(10,9,7,0.85) 100%)' } : undefined}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.7, delay: withScene ? 0.6 : 0 } }}
        exit={{ opacity: 0, transition: { duration: 0.5 } }}
        onClick={onClose}
      />

      <AnimatePresence mode="wait">
        <ViewerArtwork key={artwork.id} artwork={artwork} onSwipe={go} />
      </AnimatePresence>

      <motion.div
        className="fixed inset-x-0 top-0 z-[58] flex items-center justify-between px-4 pt-4 md:px-8 md:pt-6"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0, transition: { delay: panelDelay } }}
        exit={{ opacity: 0, transition: { duration: 0.2 } }}
      >
        <button type="button" onClick={onClose} className="glass flex items-center gap-2 rounded-full py-2.5 pl-3 pr-4 text-[0.8rem] text-ivory/90">
          <ArrowLeft size={16} aria-hidden /> {withScene ? 'Галерей руу буцах' : 'Буцах'}
        </button>
        <div className="glass flex items-center gap-1 rounded-full p-1">
          <button type="button" onClick={() => go(-1)} aria-label="Өмнөх бүтээл" className="grid h-9 w-9 place-items-center rounded-full hover:bg-ivory/12">
            <ChevronLeft size={17} />
          </button>
          <span className="tabular px-1 text-[0.75rem] text-ivory/75">
            {formatLotNumber(artwork.lot.lotNumber)} / {artworks.length}
          </span>
          <button type="button" onClick={() => go(1)} aria-label="Дараагийн бүтээл" className="grid h-9 w-9 place-items-center rounded-full hover:bg-ivory/12">
            <ChevronRight size={17} />
          </button>
        </div>
      </motion.div>

      {isMobile ? (
        <MobileSheet key={artwork.id} artwork={artwork} onSelectRelated={onSwitch} />
      ) : (
        <motion.aside
          aria-label="Бүтээлийн мэдээлэл"
          className="no-scrollbar fixed bottom-6 right-8 top-[88px] z-[57] w-[410px] space-y-4 overflow-y-auto pb-2"
          initial="hidden"
          animate="shown"
          exit="hidden"
          variants={{ shown: { transition: { staggerChildren: 0.08, delayChildren: panelDelay } }, hidden: {} }}
        >
          {[
            <TitlePanel key="title" artwork={artwork} />,
            <BidPanel key="bid" lotId={artwork.id} />,
            <DetailsPanel key="details" artwork={artwork} />,
            <RelatedPanel key="related" artwork={artwork} onSelect={onSwitch} />,
          ].map((panel) => (
            <motion.div
              key={`${artwork.id}-${panel.key}`}
              className="glass-strong rounded-[1.6rem] p-6"
              variants={{ hidden: { opacity: 0, x: 36, filter: 'blur(8px)' }, shown: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease } } }}
            >
              {panel}
            </motion.div>
          ))}
        </motion.aside>
      )}
    </div>
  );
}
