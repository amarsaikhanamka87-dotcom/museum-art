'use client';
import { useTexture } from '@react-three/drei';
import { SRGBColorSpace, type Texture } from 'three';

function prepare(texture: Texture | Texture[]) {
  for (const item of Array.isArray(texture) ? texture : [texture]) {
    item.colorSpace = SRGBColorSpace;
    item.anisotropy = 8;
  }
}

/** Loads an artwork texture in sRGB with anisotropic filtering. */
export function useArtTexture(src: string): Texture {
  return useTexture(src, prepare);
}
