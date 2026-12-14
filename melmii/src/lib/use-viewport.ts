'use client';
import { useSyncExternalStore } from 'react';

interface Viewport {
  width: number;
  height: number;
}

let snapshot: Viewport = { width: 1440, height: 900 };
const SERVER_SNAPSHOT: Viewport = { width: 1440, height: 900 };

function subscribe(listener: () => void) {
  const update = () => {
    snapshot = { width: window.innerWidth, height: window.innerHeight };
    listener();
  };
  update();
  window.addEventListener('resize', update);
  return () => window.removeEventListener('resize', update);
}

export function useViewport(): Viewport {
  return useSyncExternalStore(
    subscribe,
    () => {
      if (snapshot.width !== window.innerWidth || snapshot.height !== window.innerHeight) {
        snapshot = { width: window.innerWidth, height: window.innerHeight };
      }
      return snapshot;
    },
    () => SERVER_SNAPSHOT,
  );
}
