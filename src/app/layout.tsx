import type { Metadata } from 'next';
import '@fontsource/dm-serif-display/400.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Crystal Tours & Travels — Pune Cab & Executive Outstation Concierge',
  description:
    '24/7 local, airport transfer, outstation, and corporate cab booking requests from Bhawani Peth, Pune with direct INR fare confirmation.',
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
