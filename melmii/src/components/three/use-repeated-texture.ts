'use client';
import { useEffect, useMemo } from 'react';
import type { Texture } from 'three';

/** A clone of a shared texture with its own repeat, so walls of different lengths keep the pattern to scale. */
export function useRepeatedTexture(getTexture: () => Texture, repeatX: number, repeatY: number): Texture {
  const texture = useMemo(() => {
    const clone = getTexture().clone();
    clone.repeat.set(repeatX, repeatY);
    clone.needsUpdate = true;
    return clone;
  }, [getTexture, repeatX, repeatY]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}
