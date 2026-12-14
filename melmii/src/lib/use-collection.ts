'use client';
import { useCallback, useSyncExternalStore } from 'react';

// "Миний цуглуулга": saved artworks live in this browser only (localStorage).
const KEY = 'melmii.saved.v1';
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    cache = Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(ids: string[]) {
  cache = ids;
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Storage blocked (private mode): keep the in-memory copy for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCollection() {
  const savedIds = useSyncExternalStore(subscribe, read, () => EMPTY);
  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);
  const toggle = useCallback((id: string) => {
    const current = read();
    write(current.includes(id) ? current.filter((item) => item !== id) : [id, ...current]);
  }, []);
  return { savedIds, isSaved, toggle };
}
