'use client';
import { useCallback, useEffect, useState } from 'react';
import type { ExhibitPatchInput } from '@/lib/exhibition/schema';
import type { Exhibit, ExhibitionLayout } from '@/lib/exhibition/types';

export type AdminMode = 'password' | 'open-dev' | 'disabled';
export type ActionResult = { ok: true } | { ok: false; message: string };

interface Session {
  isAdmin: boolean;
  mode: AdminMode;
}

const OFFLINE = 'Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.';

async function errorOf(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  return body?.error ?? 'Амжилтгүй боллоо. Дахин оролдоно уу.';
}

/** Admin session plus the hanging plan, with every change sent to the server. */
export function useAdmin() {
  const [session, setSession] = useState<Session | null>(null);
  const [exhibits, setExhibits] = useState<Exhibit[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(async (response) => setSession((await response.json()) as Session))
      .catch(() => setLoadError(OFFLINE));
  }, []);

  const isAdmin = session?.isAdmin ?? false;
  useEffect(() => {
    if (!isAdmin) return;
    fetch('/api/exhibition', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('unavailable');
        setExhibits(((await response.json()) as ExhibitionLayout).exhibits);
      })
      .catch(() => setLoadError('Үзэсгэлэнгийн мэдээлэл ачаалж чадсангүй.'));
  }, [isAdmin]);

  const login = useCallback(async (password: string): Promise<ActionResult> => {
    try {
      const response = await fetch('/api/admin/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      if (!response.ok) return { ok: false, message: await errorOf(response) };
      setSession((current) => (current ? { ...current, isAdmin: true } : current));
      return { ok: true };
    } catch {
      return { ok: false, message: OFFLINE };
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/admin/session', { method: 'DELETE' }).catch(() => null);
    setSession((current) => (current ? { ...current, isAdmin: current.mode === 'open-dev' } : current));
  }, []);

  const create = useCallback(async (form: FormData): Promise<ActionResult & { id?: string }> => {
    try {
      const response = await fetch('/api/admin/exhibits', { method: 'POST', body: form });
      if (!response.ok) return { ok: false, message: await errorOf(response) };
      const { exhibit } = (await response.json()) as { exhibit: Exhibit };
      setExhibits((current) => [...(current ?? []), exhibit]);
      return { ok: true, id: exhibit.id };
    } catch {
      return { ok: false, message: OFFLINE };
    }
  }, []);

  const update = useCallback(async (id: string, patch: ExhibitPatchInput): Promise<ActionResult> => {
    try {
      const response = await fetch(`/api/admin/exhibits/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!response.ok) return { ok: false, message: await errorOf(response) };
      const { exhibit } = (await response.json()) as { exhibit: Exhibit };
      setExhibits((current) => current?.map((item) => (item.id === id ? exhibit : item)) ?? null);
      return { ok: true };
    } catch {
      return { ok: false, message: OFFLINE };
    }
  }, []);

  const remove = useCallback(async (id: string): Promise<ActionResult> => {
    try {
      const response = await fetch(`/api/admin/exhibits/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!response.ok) return { ok: false, message: await errorOf(response) };
      setExhibits((current) => current?.filter((item) => item.id !== id) ?? null);
      return { ok: true };
    } catch {
      return { ok: false, message: OFFLINE };
    }
  }, []);

  /** Local-only change while dragging on the plan; `update` saves it. */
  const preview = useCallback((id: string, change: Partial<Exhibit>) => {
    setExhibits((current) => current?.map((item) => (item.id === id ? ({ ...item, ...change } as Exhibit) : item)) ?? null);
  }, []);

  return { session, exhibits, loadError, login, logout, create, update, remove, preview };
}
