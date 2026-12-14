import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { AuctionProvider } from '@/components/auction/auction-provider';
import { SiteHeader } from '@/components/shell/site-header';
import { Toaster } from '@/components/shell/toaster';
import { ArtworkViewer } from '@/components/viewer/artwork-viewer';
import './globals.css';

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
});

export const metadata: Metadata = {
  title: 'МЭЛМИЙ — Монголын дүрслэх урлаг',
  description: 'Монголын дүрслэх урлагийн үзэсгэлэн, дуудлага худалдаа.',
};

export const viewport: Viewport = {
  themeColor: '#0d0c0a',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="mn" className={`${cormorant.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AuctionProvider>
          <Suspense>
            <SiteHeader />
          </Suspense>
          {children}
          <Suspense>
            <ArtworkViewer />
          </Suspense>
          <Toaster />
        </AuctionProvider>
      </body>
    </html>
  );
}
