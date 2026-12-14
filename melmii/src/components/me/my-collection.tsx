'use client';
import { useState } from 'react';
import { motion } from 'motion/react';
import { useAuction } from '@/components/auction/auction-provider';
import { useCollection } from '@/lib/use-collection';
import { MyBids } from './my-bids';
import { SavedWorks } from './saved-works';

type Tab = 'saved' | 'bids';

export function MyCollection() {
  const [tab, setTab] = useState<Tab>('saved');
  const { savedIds } = useCollection();
  const { snapshot } = useAuction();
  const bidCount = snapshot?.lots.filter((lot) => lot.iParticipated).length ?? 0;
  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'saved', label: 'Хадгалсан бүтээл', count: savedIds.length },
    { id: 'bids', label: 'Миний үнийн санал', count: bidCount },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <p className="eyebrow">{snapshot ? `Таны дугаар: ${snapshot.myLabel.replace('Оролцогч ', '')}` : ' '}</p>
      <h1 className="mt-4 font-display text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] text-ivory">Миний цуглуулга</h1>

      <div role="tablist" aria-label="Миний цуглуулга" className="glass mt-10 inline-flex rounded-full p-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className="relative rounded-full px-5 py-2.5 text-[0.85rem]"
          >
            {tab === item.id && <motion.span layoutId="me-tab" className="absolute inset-0 rounded-full bg-ivory" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className={`relative ${tab === item.id ? 'text-charcoal' : 'text-ivory/75'}`}>
              {item.label} <span className="tabular opacity-60">{item.count}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-12" role="tabpanel">
        {tab === 'saved' ? <SavedWorks /> : <MyBids />}
      </div>
    </div>
  );
}
