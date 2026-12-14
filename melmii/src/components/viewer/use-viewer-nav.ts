'use client';
import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/** The open artwork lives in the URL (?lot=id) so it can be shared and the back button closes it. */
export function useViewerNav() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const openLotId = params.get('lot');

  const withLot = useCallback(
    (lotId: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (lotId) next.set('lot', lotId);
      else next.delete('lot');
      const query = next.toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [params, pathname],
  );

  const openLot = useCallback((lotId: string) => router.push(withLot(lotId), { scroll: false }), [router, withLot]);
  const switchLot = useCallback((lotId: string) => router.replace(withLot(lotId), { scroll: false }), [router, withLot]);
  const closeLot = useCallback(() => router.replace(withLot(null), { scroll: false }), [router, withLot]);

  return { openLotId, openLot, switchLot, closeLot };
}
