import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ExhibitionClient } from '@/components/exhibition/exhibition-client';

export const metadata: Metadata = { title: 'Үзэсгэлэн — МЭЛМИЙ' };

export default function ExhibitionPage() {
  return (
    <main className="h-dvh overflow-hidden bg-ink">
      <h1 className="sr-only">Үзэсгэлэн</h1>
      <Suspense>
        <ExhibitionClient />
      </Suspense>
    </main>
  );
}
