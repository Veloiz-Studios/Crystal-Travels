import type { CSSProperties } from 'react';
import { getPublicEnv } from '@/lib/config/env';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { FloatingQuickActions } from '@/components/layout/FloatingQuickActions';
import { MotionProvider, SmoothPageShell } from '@/components/motion/MotionProvider';

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const env = getPublicEnv();
  const settings = await getPublicSiteSettings();

  const brandVars = {
    '--brand-primary': settings.brandTokens.primaryColor || '#0B1F33',
    '--brand-accent': settings.brandTokens.accentColor || '#C87A19',
    '--brand-accent-text': '#9A5B0F',
    '--brand-surface': '#FAF8F3',
    '--brand-sandstone': '#F2EDE2',
    '--brand-border': '#E5DFD0',
  } as CSSProperties;

  return (
    <MotionProvider>
      <div
        style={brandVars}
        className="flex min-h-screen flex-col overflow-x-clip bg-[#FAF8F3] text-[#111827]"
      >
        <DemoBanner
          appMode={env.NEXT_PUBLIC_APP_MODE}
          isPlaceholder={settings.publicProfile.isPlaceholder}
        />
        <PublicHeader
          businessName={settings.publicProfile.businessName}
          phone={settings.publicProfile.phone}
        />
        <main className="min-w-0 flex-1 overflow-x-clip">
          <SmoothPageShell>{children}</SmoothPageShell>
        </main>
        <PublicFooter profile={settings.publicProfile} />
        <FloatingQuickActions
          whatsapp={settings.publicProfile.whatsapp}
          googleReviewUrl={settings.publicProfile.googleReviewUrl}
        />
      </div>
    </MotionProvider>
  );
}
