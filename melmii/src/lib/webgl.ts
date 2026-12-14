'use client';
import { useSyncExternalStore } from 'react';

let supported: boolean | null = null;

function detect(): boolean {
  if (supported !== null) return supported;
  try {
    const canvas = document.createElement('canvas');
    supported = Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    supported = false;
  }
  return supported;
}

const noop = () => () => {};

/** null during server render, then whether this device can draw the 3D gallery. */
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(noop, detect, () => null);
}
