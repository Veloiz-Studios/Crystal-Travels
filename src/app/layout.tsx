import type { Metadata, Viewport } from 'next';
import '@fontsource/dm-serif-display/400.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import { getPublicEnv } from '@/lib/config/env';
import './globals.css';

const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B1F33',
};

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Crystal Tours & Travels — Pune Cab & Executive Outstation Concierge',
    template: '%s | Crystal Tours & Travels',
  },
  description:
    '24/7 local, Pune Airport (PNQ) transfer, Mumbai & outstation cab booking from Bhawani Peth, Pune with direct INR fare confirmation.',
  keywords: [
    'Crystal Tours and Travels Pune',
    'Pune cab booking',
    'Bhawani Peth car rental',
    'Pune to Mumbai cab',
    'Pune Airport transfer PNQ',
    'outstation taxi Pune',
    'Innova Crysta rental Pune',
    'Force Traveller hire Pune',
  ],
  authors: [{ name: 'Crystal Tours & Travels' }],
  creator: 'Crystal Tours & Travels',
  publisher: 'Crystal Tours & Travels',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'Crystal Tours & Travels',
    title: 'Crystal Tours & Travels — Pune Cab & Executive Outstation Concierge',
    description:
      '24/7 car rental, Pune Airport transfers, outstation travel, and corporate cabs from Bhawani Peth, Pune with direct INR confirmation.',
    images: [
      {
        url: '/images/og-crystal-tours.jpg',
        width: 1200,
        height: 630,
        alt: 'Crystal Tours & Travels executive sedan along the Sahyadri highway near Pune',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Crystal Tours & Travels — Pune Cab & Executive Outstation Concierge',
    description:
      '24/7 local rides, airport transfers, and outstation cab concierge from Bhawani Peth, Pune.',
    images: ['/images/og-crystal-tours.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased selection:bg-[#C87A19]/20 selection:text-[#0B1F33]">
        {children}
      </body>
    </html>
  );
}
