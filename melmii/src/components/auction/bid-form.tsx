'use client';
import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Loader2 } from 'lucide-react';
import { BID_ERROR_MESSAGE } from '@/lib/auction/rules';
import { formatMoney } from '@/lib/format';
import { useAuction } from './auction-provider';
import type { LotView } from './use-lot-view';

type Step = 'edit' | 'confirm' | 'sending';
interface Feedback {
  tone: 'error' | 'success';
  text: string;
}

const digitsOnly = (raw: string) => raw.replace(/\D/g, '').slice(0, 12);
const groupDigits = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function BidForm({ view }: { view: LotView }) {
  const { placeBid } = useAuction();
  const [digits, setDigits] = useState('');
  const [step, setStep] = useState<Step>('edit');
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const amount = Number(digits || 0);
  const suggestions = [0, 1, 3].map((steps) => view.minimumBid + steps * view.lot.increment);

  function review(event: FormEvent) {
    event.preventDefault();
    if (amount < view.minimumBid) {
      setFeedback({ tone: 'error', text: `Хамгийн багадаа ${formatMoney(view.minimumBid)} санал болгоно уу.` });
      return;
    }
    setFeedback(null);
    setStep('confirm');
  }

  async function confirm() {
    setStep('sending');
    const outcome = await placeBid(view.lot.lotId, amount);
    setStep('edit');
    if (outcome.ok) {
      setDigits('');
      setFeedback({ tone: 'success', text: 'Таны санал бүртгэгдлээ.' });
      return;
    }
    const minimumText = outcome.minimum ? ` Хамгийн бага: ${formatMoney(outcome.minimum)}.` : '';
    setFeedback({ tone: 'error', text: BID_ERROR_MESSAGE[outcome.code] + minimumText });
  }

  if (view.lot.leaderIsMe) {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-[#8fbf7a]/12 px-4 py-3 text-sm text-[#cfe6c4]">
        <Check size={16} aria-hidden /> Та тэргүүлж байна
      </p>
    );
  }

  return (
    <form onSubmit={review} className="space-y-3" noValidate>
      <label htmlFor={`bid-${view.lot.lotId}`} className="eyebrow block">Таны санал</label>
      <div className="flex items-center gap-2 rounded-2xl bg-ink/40 px-4 py-3 ring-1 ring-ivory/10 focus-within:ring-gold/60">
        <input
          id={`bid-${view.lot.lotId}`}
          inputMode="numeric"
          autoComplete="off"
          placeholder={groupDigits(String(view.minimumBid))}
          value={groupDigits(digits)}
          onChange={(event) => {
            setDigits(digitsOnly(event.target.value));
            setStep('edit');
          }}
          className="tabular w-full bg-transparent font-display text-2xl text-ivory outline-none placeholder:text-ivory/30"
        />
        <span className="font-display text-xl text-ivory/60">₮</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              setDigits(String(suggestion));
              setStep('edit');
              setFeedback(null);
            }}
            className="tabular rounded-full px-3 py-1.5 text-[0.75rem] text-ivory/80 ring-1 ring-ivory/15 transition hover:bg-ivory/10"
          >
            {formatMoney(suggestion)}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === 'edit' ? (
          <motion.button
            key="review"
            type="submit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full rounded-2xl bg-ivory py-3.5 text-sm font-medium text-charcoal transition hover:bg-white"
          >
            Үнийн санал өгөх
          </motion.button>
        ) : (
          <motion.div key="confirm" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl bg-gold/12 p-4 ring-1 ring-gold/30">
            <p className="text-[0.8rem] text-ivory/75">Саналаа баталгаажуулна уу</p>
            <p className="tabular mt-1 font-display text-2xl text-ivory">{formatMoney(amount)}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setStep('edit')} disabled={step === 'sending'} className="rounded-xl py-2.5 text-sm text-ivory/80 ring-1 ring-ivory/20">
                Буцах
              </button>
              <button type="button" onClick={confirm} disabled={step === 'sending'} className="flex items-center justify-center gap-2 rounded-xl bg-gold py-2.5 text-sm font-medium text-charcoal">
                {step === 'sending' && <Loader2 size={15} className="animate-spin" aria-hidden />}
                Батлах
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {feedback && (
        <p role={feedback.tone === 'error' ? 'alert' : 'status'} className={`text-[0.8rem] ${feedback.tone === 'error' ? 'text-ember' : 'text-[#bcdcae]'}`}>
          {feedback.text}
        </p>
      )}
    </form>
  );
}
