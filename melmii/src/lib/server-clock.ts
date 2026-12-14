'use client';
import { useSyncExternalStore } from 'react';

// One shared 1-second ticker, corrected by the offset to the server clock.
// Display only: the server decides whether a bid is on time.

let offsetMs = 0;
let now = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;

function tick() {
  now = Date.now() + offsetMs;
  listeners.forEach((listener) => listener());
}

export function setServerOffset(offset: number) {
  offsetMs = offset;
  tick();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    tick();
    timer = setInterval(tick, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** Server-corrected epoch milliseconds; 0 during server render. */
export function useServerNow(): number {
  return useSyncExternalStore(subscribe, () => now, () => 0);
}
