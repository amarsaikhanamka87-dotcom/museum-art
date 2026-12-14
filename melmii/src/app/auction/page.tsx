import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AuctionBoard } from '@/components/auction-board/auction-board';

export const metadata: Metadata = { title: 'Дуудлага худалдаа — МЭЛМИЙ' };

export default function AuctionPage() {
  return (
    <main className="min-h-dvh bg-ink px-5 pb-32 pt-28 md:px-12 md:pt-36">
      <Suspense>
        <AuctionBoard />
      </Suspense>
    </main>
  );
}
