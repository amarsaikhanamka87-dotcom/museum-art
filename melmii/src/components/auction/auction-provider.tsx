'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { setServerOffset } from '@/lib/server-clock';
import type { AuctionSnapshot, BidOutcome, LotState } from '@/lib/auction/types';
import { detectNotices, type Notice } from './notices';
import { subscribeToRealtime } from './realtime';

interface AuctionContextValue {
  snapshot: AuctionSnapshot | null;
  loadError: string | null;
  getLot: (lotId: string) => LotState | undefined;
  placeBid: (lotId: string, amount: number) => Promise<BidOutcome>;
  notices: Notice[];
  dismissNotice: (id: string) => void;
}

const AuctionContext = createContext<AuctionContextValue | null>(null);
// Demo mode polls; with Supabase Realtime pushing changes, polling is only a safety net.
const POLL_MS = process.env.NEXT_PUBLIC_SUPABASE_URL ? 15_000 : 3000;

export function AuctionProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<AuctionSnapshot | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const previous = useRef<AuctionSnapshot | null>(null);

  const refresh = useCallback(async () => {
    try {
      const sentAt = Date.now();
      const response = await fetch('/api/auction', { cache: 'no-store' });
      if (!response.ok) throw new Error('unavailable');
      const next: AuctionSnapshot = await response.json();
      setServerOffset(Date.parse(next.serverNow) - (sentAt + Date.now()) / 2);
      const fresh = detectNotices(previous.current, next);
      if (fresh.length > 0) setNotices((current) => [...current, ...fresh].slice(-3));
      previous.current = next;
      setSnapshot(next);
      setLoadError(null);
    } catch {
      setLoadError('Дуудлага худалдааны мэдээлэл ачаалж чадсангүй.');
    }
  }, []);

  useEffect(() => {
    // Initial load + steady polling; Supabase Realtime pushes changes sooner when configured.
    const first = setTimeout(refresh, 0);
    const timer = setInterval(refresh, POLL_MS);
    const unsubscribe = subscribeToRealtime(refresh);
    const onFocus = () => void refresh();
    window.addEventListener('focus', onFocus);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      unsubscribe();
      window.removeEventListener('focus', onFocus);
    };
  }, [refresh]);

  useEffect(() => {
    // Refresh right after the next deadline so closing and winners appear on time.
    if (!snapshot) return;
    const serverNow = Date.parse(snapshot.serverNow);
    const upcoming = snapshot.lots
      .flatMap((lot) => [Date.parse(lot.startsAt), Date.parse(lot.endsAt)])
      .filter((moment) => moment > serverNow)
      .sort((first, second) => first - second)[0];
    if (!upcoming || upcoming - serverNow > POLL_MS * 10) return;
    const timer = setTimeout(refresh, upcoming - serverNow + 250);
    return () => clearTimeout(timer);
  }, [snapshot, refresh]);

  const placeBid = useCallback(
    async (lotId: string, amount: number): Promise<BidOutcome> => {
      try {
        const response = await fetch('/api/auction/bids', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lotId, amount }),
        });
        const outcome: BidOutcome = await response.json();
        await refresh();
        return outcome;
      } catch {
        return { ok: false, code: 'UNAVAILABLE' };
      }
    },
    [refresh],
  );

  const value = useMemo<AuctionContextValue>(
    () => ({
      snapshot,
      loadError,
      getLot: (lotId) => snapshot?.lots.find((lot) => lot.lotId === lotId),
      placeBid,
      notices,
      dismissNotice: (id) => setNotices((current) => current.filter((notice) => notice.id !== id)),
    }),
    [snapshot, loadError, placeBid, notices],
  );

  return <AuctionContext.Provider value={value}>{children}</AuctionContext.Provider>;
}

export function useAuction(): AuctionContextValue {
  const context = useContext(AuctionContext);
  if (!context) throw new Error('useAuction must be used inside <AuctionProvider>');
  return context;
}
