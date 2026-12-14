'use client';
import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import { isMobileWidth } from '@/components/viewer/stage-geometry';
import { useViewport } from '@/lib/use-viewport';
import { useWebGLSupport } from '@/lib/webgl';
import { MobileHall } from './mobile-hall';

const DesktopHall = dynamic(() => import('./desktop-hall').then((module) => module.DesktopHall), {
  ssr: false,
  loading: () => <HallLoading />,
});

export function HallLoading() {
  return (
    <div className="grid h-full place-items-center">
      <p className="eyebrow animate-pulse">Үзэсгэлэнг бэлтгэж байна</p>
    </div>
  );
}

const noop = () => () => {};

export function ExhibitionClient() {
  const viewport = useViewport();
  const isClient = useSyncExternalStore(noop, () => true, () => false);
  const hasWebGL = useWebGLSupport();
  if (!isClient || hasWebGL === null) return <HallLoading />;
  // Phones, and devices without WebGL, get the swipeable full-screen hall.
  return isMobileWidth(viewport.width) || !hasWebGL ? <MobileHall /> : <DesktopHall />;
}
