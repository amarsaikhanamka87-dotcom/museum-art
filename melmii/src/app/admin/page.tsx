import type { Metadata } from 'next';
import { Suspense } from 'react';
import { AdminClient } from '@/components/admin/admin-client';

export const metadata: Metadata = { title: 'Админ — МЭЛМИЙ', robots: { index: false } };

export default function AdminPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-7xl px-4 pb-24 pt-28 md:px-8">
      <Suspense>
        <AdminClient />
      </Suspense>
    </main>
  );
}
