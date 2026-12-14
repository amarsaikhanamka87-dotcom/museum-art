'use client';
import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';
import { useExhibition } from '@/components/gallery/use-exhibition';
import { isMobileWidth } from '@/components/viewer/stage-geometry';
import { useViewport } from '@/lib/use-viewport';
import { useWebGLSupport } from '@/lib/webgl';
import { MobileHall } from './mobile-hall';

const GalleryView = dynamic(() => import('@/components/gallery/gallery-view').then((module) => module.GalleryView), {
  ssr: false,
  loading: () => <HallLoading />,
});

export function HallLoading({ message = 'Үзэсгэлэнг бэлтгэж байна' }: { message?: string }) {
  return (
    <div className="grid h-full place-items-center">
      <p className="eyebrow animate-pulse">{message}</p>
    </div>
  );
}

const noop = () => () => {};

export function ExhibitionClient() {
  const viewport = useViewport();
  const isClient = useSyncExternalStore(noop, () => true, () => false);
  const hasWebGL = useWebGLSupport();
  const exhibition = useExhibition();

  if (exhibition.status === 'error') {
    return (
      <div className="grid h-full place-items-center px-6 text-center">
        <p className="text-ivory/70">{exhibition.message}</p>
      </div>
    );
  }
  if (!isClient || hasWebGL === null || exhibition.status === 'loading') return <HallLoading />;
  // Phones, and devices without WebGL, get the swipeable full-screen hall.
  return isMobileWidth(viewport.width) || !hasWebGL ? <MobileHall layout={exhibition.layout} /> : <GalleryView layout={exhibition.layout} />;
}
