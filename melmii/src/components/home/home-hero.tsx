'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useViewport } from '@/lib/use-viewport';
import { useWebGLSupport } from '@/lib/webgl';
import { HomeFallback } from './home-fallback';
import { EndingSoon } from './ending-soon';

const HomeScene = dynamic(() => import('@/components/three/home-scene'), { ssr: false });
const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  transition: { duration: 1.2, delay, ease },
});

export function HomeHero() {
  const reduceMotion = useReducedMotion() ?? false;
  const viewport = useViewport();
  const isPortrait = viewport.width < viewport.height;
  const hasWebGL = useWebGLSupport();

  return (
    <>
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2.4 }}>
        {hasWebGL === false ? <HomeFallback /> : hasWebGL && <HomeScene reduceMotion={reduceMotion} isPortrait={isPortrait} />}
      </motion.div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(13,12,10,0.55)_0%,rgba(13,12,10,0)_26%,rgba(13,12,10,0)_55%,rgba(13,12,10,0.88)_100%)]" />

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-10 px-6 pb-28 md:flex-row md:items-end md:justify-between md:px-12 md:pb-12">
        <div className="max-w-xl">
          <motion.p className="eyebrow mb-4" {...rise(0.6)}>Монголын дүрслэх урлаг</motion.p>
          <motion.h1 className="font-display text-[clamp(3.6rem,10vw,8.5rem)] font-medium leading-[0.9] tracking-[0.06em] text-ivory" {...rise(0.8)}>
            МЭЛМИЙ
          </motion.h1>
          <motion.p className="mt-5 font-display text-2xl italic text-ivory/75" {...rise(1.05)}>Урлагийг мэдэр</motion.p>
          <motion.div className="pointer-events-auto mt-8 flex flex-wrap gap-3" {...rise(1.3)}>
            <Link href="/exhibition" className="group inline-flex items-center gap-3 rounded-full bg-ivory py-3.5 pl-6 pr-5 text-sm font-medium text-charcoal transition hover:bg-white">
              Үзэсгэлэн үзэх
              <ArrowRight size={16} className="transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/auction" className="glass inline-flex items-center rounded-full px-6 py-3.5 text-sm text-ivory">
              Дуудлага худалдаа
            </Link>
          </motion.div>
        </div>
        <motion.div className="pointer-events-auto hidden md:block" {...rise(1.6)}>
          <EndingSoon />
        </motion.div>
      </div>
    </>
  );
}
