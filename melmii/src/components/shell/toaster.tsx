'use client';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Trophy, TrendingUp, X } from 'lucide-react';
import { useAuction } from '@/components/auction/auction-provider';

export function Toaster() {
  const { notices, dismissNotice } = useAuction();

  useEffect(() => {
    if (notices.length === 0) return;
    const timer = setTimeout(() => dismissNotice(notices[0].id), 6000);
    return () => clearTimeout(timer);
  }, [notices, dismissNotice]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-24 left-1/2 z-[70] flex w-[min(92vw,26rem)] -translate-x-1/2 flex-col gap-2 md:bottom-8">
      <AnimatePresence>
        {notices.map((notice) => (
          <motion.div
            key={notice.id}
            layout
            initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 8 }}
            className="glass-strong pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3 text-sm"
          >
            {notice.tone === 'won' ? (
              <Trophy size={16} className="shrink-0 text-gold" aria-hidden />
            ) : (
              <TrendingUp size={16} className="shrink-0 text-ember" aria-hidden />
            )}
            <span className="flex-1 text-ivory/90">{notice.text}</span>
            <button type="button" onClick={() => dismissNotice(notice.id)} aria-label="Хаах" className="text-ivory/50 hover:text-ivory">
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
