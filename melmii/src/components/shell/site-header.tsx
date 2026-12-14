'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { NAV_ITEMS } from './nav-items';
import { DemoBadge } from './demo-badge';

export function SiteHeader() {
  const pathname = usePathname();
  const isViewerOpen = useSearchParams().has('lot');
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 pt-5 transition-opacity duration-500 before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-28 before:bg-gradient-to-b before:from-ink/90 before:to-transparent md:px-8 md:pt-6 ${isViewerOpen ? 'opacity-0' : ''}`}
        inert={isViewerOpen}
      >
        <Link href="/" className="pointer-events-auto font-display text-[1.35rem] tracking-[0.32em] text-ivory" aria-label="МЭЛМИЙ — нүүр">
          МЭЛМИЙ
        </Link>
        <nav aria-label="Үндсэн цэс" className="glass pointer-events-auto hidden items-center gap-1 rounded-full p-1.5 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`rounded-full px-4 py-2 text-[0.8rem] transition-colors duration-300 ${
                isActive(item.href) ? 'bg-ivory/90 text-charcoal' : 'text-ivory/80 hover:text-ivory'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="pointer-events-auto">
          <DemoBadge />
        </div>
      </header>

      <nav aria-label="Үндсэн цэс" inert={isViewerOpen} className={`glass fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-[1.6rem] px-2 py-2 transition-opacity md:hidden ${isViewerOpen ? 'opacity-0' : ''}`}>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-w-16 flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-[0.65rem] ${active ? 'text-gold' : 'text-ivory/70'}`}
            >
              <Icon size={19} strokeWidth={1.5} aria-hidden />
              {item.shortLabel}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
