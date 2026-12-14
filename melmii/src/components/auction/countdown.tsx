'use client';
import { formatCountdown } from '@/lib/format';
import type { LotView } from './use-lot-view';

/** "Дуусах хүртэл 02:14:09" — switches label by status; urgent under 5 minutes. */
export function Countdown({ view, compact = false }: { view: LotView; compact?: boolean }) {
  if (view.status === 'ended') {
    return <span className="text-ivory/60">Худалдаа дууссан</span>;
  }
  const label = view.status === 'upcoming' ? 'Эхлэх хүртэл' : 'Дуусах хүртэл';
  const isUrgent = view.status === 'active' && view.remainingMs < 5 * 60_000;

  return (
    <span className="inline-flex flex-col">
      {!compact && <span className="eyebrow mb-1">{label}</span>}
      <span
        role="timer"
        aria-label={`${label} ${formatCountdown(view.remainingMs)}`}
        className={`tabular whitespace-nowrap font-display leading-none ${compact ? 'text-[1.2rem]' : 'text-[1.45rem]'} ${isUrgent ? 'text-ember' : 'text-ivory'}`}
      >
        {compact && <span className="mr-2 font-sans text-[0.7rem] text-ivory/60">{label}</span>}
        {formatCountdown(view.remainingMs)}
      </span>
    </span>
  );
}
