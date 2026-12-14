'use client';
import { useEffect, useState } from 'react';
import type { ExhibitionLayout } from '@/lib/exhibition/types';

export type ExhibitionState = { status: 'loading' } | { status: 'ready'; layout: ExhibitionLayout } | { status: 'error'; message: string };

/** Loads the current hanging plan (built-in collection plus everything added in the admin). */
export function useExhibition(): ExhibitionState {
  const [state, setState] = useState<ExhibitionState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/exhibition', { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('unavailable');
        setState({ status: 'ready', layout: (await response.json()) as ExhibitionLayout });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'error', message: 'Үзэсгэлэнг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.' });
      });
    return () => controller.abort();
  }, []);

  return state;
}
