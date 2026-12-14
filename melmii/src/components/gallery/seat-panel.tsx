'use client';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Gavel } from 'lucide-react';
import { StatusPill } from '@/components/auction/status-pill';
import { useLotView } from '@/components/auction/use-lot-view';
import type { Exhibit } from '@/lib/exhibition/types';
import { formatMoney } from '@/lib/format';

interface SeatPanelProps {
  exhibit: Exhibit;
  onExit: () => void;
  onStep: (direction: 1 | -1) => void;
  onOpenLot: (lotId: string) => void;
}

function LotLine({ lotId }: { lotId: string }) {
  const view = useLotView(lotId);
  if (!view) return null;
  return (
    <div className="mt-4 flex items-center justify-between border-t border-ivory/10 pt-3 text-[0.8rem]">
      <StatusPill status={view.status} />
      <span className="tabular text-ivory">{formatMoney(view.lot.currentPrice ?? view.lot.startPrice)}</span>
    </div>
  );
}

/** Museum label shown while seated in front of an exhibit. */
export function SeatPanel({ exhibit, onExit, onStep, onOpenLot }: SeatPanelProps) {
  const subtitle = [exhibit.artist, exhibit.year].filter(Boolean).join(' · ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.7, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
      className="pointer-events-none absolute inset-x-4 bottom-6 flex items-end justify-between gap-4 md:inset-x-8"
    >
      <div className="glass-strong pointer-events-auto w-full max-w-[24rem] rounded-[1.4rem] p-5">
        <p className="eyebrow">{exhibit.kind === 'sculpture' ? 'Баримал' : exhibit.isPhoto ? 'Баримал · гэрэл зураг' : 'Уран зураг'}</p>
        <h2 className="mt-1.5 font-display text-[1.75rem] leading-tight text-ivory">{exhibit.title}</h2>
        {subtitle && <p className="mt-1 text-[0.8rem] text-ivory/65">{subtitle}</p>}
        {exhibit.description && <p className="mt-3 line-clamp-4 text-[0.82rem] leading-relaxed text-ivory/75">{exhibit.description}</p>}
        {exhibit.lotId && <LotLine lotId={exhibit.lotId} />}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={onExit} className="flex items-center gap-2 rounded-full bg-ivory/10 px-4 py-2 text-[0.8rem] text-ivory hover:bg-ivory/20">
            <ArrowLeft size={15} /> Босох <span className="text-ivory/40">Esc</span>
          </button>
          {exhibit.lotId && (
            <button type="button" onClick={() => exhibit.lotId && onOpenLot(exhibit.lotId)} className="flex items-center gap-2 rounded-full bg-ivory px-4 py-2 text-[0.8rem] text-ink hover:bg-ivory/90">
              <Gavel size={15} /> Ойроос үзэх, санал өгөх
            </button>
          )}
        </div>
      </div>

      <div className="glass pointer-events-auto flex rounded-full p-1">
        <button type="button" onClick={() => onStep(-1)} aria-label="Өмнөх бүтээл" className="grid h-11 w-11 place-items-center rounded-full hover:bg-ivory/12">
          <ChevronLeft size={18} />
        </button>
        <button type="button" onClick={() => onStep(1)} aria-label="Дараагийн бүтээл" className="grid h-11 w-11 place-items-center rounded-full hover:bg-ivory/12">
          <ChevronRight size={18} />
        </button>
      </div>
    </motion.div>
  );
}
