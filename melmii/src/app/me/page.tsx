import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MyCollection } from '@/components/me/my-collection';

export const metadata: Metadata = { title: 'Миний цуглуулга — МЭЛМИЙ' };

export default function MePage() {
  return (
    <main className="min-h-dvh bg-ink px-5 pb-32 pt-28 md:px-12 md:pt-36">
      <Suspense>
        <MyCollection />
      </Suspense>
    </main>
  );
}
