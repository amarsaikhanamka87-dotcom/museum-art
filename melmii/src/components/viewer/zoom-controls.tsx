'use client';
import { Maximize, Minus, Plus, Sparkles } from 'lucide-react';

interface ZoomControlsProps {
  scale: number;
  showHotspots: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToggleHotspots: () => void;
}

const iconButton = 'grid h-9 w-9 place-items-center rounded-full text-ivory/85 transition hover:bg-ivory/12 disabled:opacity-35';

export function ZoomControls({ scale, showHotspots, onZoomIn, onZoomOut, onReset, onToggleHotspots }: ZoomControlsProps) {
  return (
    <div className="glass flex items-center gap-1 rounded-full p-1" role="toolbar" aria-label="Томруулах хэрэгсэл">
      <button type="button" className={iconButton} onClick={onZoomOut} disabled={scale <= 1.01} aria-label="Жижигрүүлэх">
        <Minus size={16} />
      </button>
      <span className="tabular w-12 text-center text-[0.75rem] text-ivory/75" aria-live="polite">{Math.round(scale * 100)}%</span>
      <button type="button" className={iconButton} onClick={onZoomIn} disabled={scale >= 4.99} aria-label="Томруулах">
        <Plus size={16} />
      </button>
      <button type="button" className={iconButton} onClick={onReset} aria-label="Анхны хэмжээ">
        <Maximize size={15} />
      </button>
      <span className="mx-1 h-5 w-px bg-ivory/15" aria-hidden />
      <button
        type="button"
        onClick={onToggleHotspots}
        aria-pressed={showHotspots}
        className={`flex h-9 items-center gap-2 rounded-full px-3 text-[0.75rem] transition ${showHotspots ? 'bg-ivory/90 text-charcoal' : 'text-ivory/85 hover:bg-ivory/12'}`}
      >
        <Sparkles size={14} aria-hidden /> Нарийн ширийн
      </button>
    </div>
  );
}
