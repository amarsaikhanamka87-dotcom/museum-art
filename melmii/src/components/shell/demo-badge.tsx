'use client';
import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { useAuction } from '@/components/auction/auction-provider';

/** Always-visible reminder that bids here are not real transactions. */
export function DemoBadge() {
  const { snapshot } = useAuction();
  const [isOpen, setIsOpen] = useState(false);
  const isDemo = snapshot?.mode !== 'supabase';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        className="glass flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.72rem] text-ivory/85"
      >
        <FlaskConical size={14} strokeWidth={1.6} className="text-gold" aria-hidden />
        Туршилтын горим
      </button>
      {isOpen && (
        <div role="note" className="glass-strong absolute right-0 top-12 w-72 rounded-2xl p-4 text-[0.8rem] leading-relaxed text-ivory/85">
          Энэ бол туршилтын дуудлага худалдаа. Үнийн санал бодит төлбөр, гэрээ үүсгэхгүй.
          {isDemo && ' Бусад оролцогчийн саналыг систем дуурайлгаж байна.'}
          <span className="mt-2 block text-ivory/55">Зургууд нь түр орлуулга бөгөөд бодит бүтээлийн зургаар солигдоно.</span>
        </div>
      )}
    </div>
  );
}
