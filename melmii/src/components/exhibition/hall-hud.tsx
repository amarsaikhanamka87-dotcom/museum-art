'use client';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getArtist } from '@/content/artists';
import type { Artwork } from '@/content/types';
import { WallLabel } from './wall-label';

interface HallHudProps {
  artwork: Artwork;
  index: number;
  total: number;
  onStep: (direction: 1 | -1) => void;
  onOpen: () => void;
}

/** Minimal overlay while walking: museum wall label, position, and a quiet hint. */
export function HallHud({ artwork, index, total, onStep, onOpen }: HallHudProps) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.6, delay: 0.3 } }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      <div className="pointer-events-auto absolute bottom-8 left-8">
        <WallLabel artwork={artwork} artistName={getArtist(artwork.artistId)?.name ?? ''} onOpen={onOpen} />
      </div>

      <div className="pointer-events-auto absolute bottom-8 right-8 flex items-center gap-4">
        <span className="tabular text-[0.75rem] text-ivory/60">
          {String(index + 1).padStart(2, '0')} <span className="text-ivory/30">/ {String(total).padStart(2, '0')}</span>
        </span>
        <div className="glass flex rounded-full p-1">
          <button type="button" onClick={() => onStep(-1)} disabled={index === 0} aria-label="Өмнөх бүтээл" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ivory/12 disabled:opacity-30">
            <ArrowLeft size={17} />
          </button>
          <button type="button" onClick={() => onStep(1)} disabled={index === total - 1} aria-label="Дараагийн бүтээл" className="grid h-10 w-10 place-items-center rounded-full hover:bg-ivory/12 disabled:opacity-30">
            <ArrowRight size={17} />
          </button>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
        {Array.from({ length: total }, (_, dot) => (
          <span key={dot} className={`h-[3px] rounded-full transition-all duration-500 ${dot === index ? 'w-8 bg-gold' : 'w-3 bg-ivory/20'}`} />
        ))}
      </div>

      <p className="absolute left-1/2 top-24 -translate-x-1/2 text-[0.72rem] tracking-wide text-ivory/45">
        Гүйлгэх эсвэл ← → товчоор алхаж, бүтээл дээр дарж ойртоно уу
      </p>
    </motion.div>
  );
}
