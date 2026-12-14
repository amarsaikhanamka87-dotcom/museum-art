import type { AuctionStatus } from '@/lib/auction/types';

export const STATUS_LABEL: Record<AuctionStatus, string> = {
  active: 'Идэвхтэй',
  upcoming: 'Удахгүй эхэлнэ',
  ended: 'Дууссан',
};

const DOT: Record<AuctionStatus, string> = {
  active: 'bg-[#8fbf7a] shadow-[0_0_10px_#8fbf7a]',
  upcoming: 'bg-gold',
  ended: 'bg-ivory/40',
};

export function StatusPill({ status, className = '' }: { status: AuctionStatus; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[0.72rem] tracking-wide text-ivory/80 ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[status]} ${status === 'active' ? 'animate-pulse' : ''}`} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}
