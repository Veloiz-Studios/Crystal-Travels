import type { CSSProperties } from 'react';
import { getPublicEnv } from '@/lib/config/env';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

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
    <div
      style={brandVars}
      className="flex min-h-screen flex-col bg-[#FAF8F3] text-[#111827]"
    >
      <DemoBanner
        appMode={env.NEXT_PUBLIC_APP_MODE}
        isPlaceholder={settings.publicProfile.isPlaceholder}
      />
      <PublicHeader
        businessName={settings.publicProfile.businessName}
        phone={settings.publicProfile.phone}
      />
      <main className="flex-1">{children}</main>
      <PublicFooter profile={settings.publicProfile} />
    </div>
  );
}
