import { requireAdminPageSession } from '@/lib/auth/session';
import { getPublicSiteSettings } from '@/modules/settings/service';
import { listAdminUsersOwnerOnly } from '@/modules/settings/admin-service';
import { SettingsManager } from '@/components/admin/SettingsManager';

export default async function AdminSettingsPage() {
  await requireAdminPageSession(['OWNER']);
  const [settings, users] = await Promise.all([
    getPublicSiteSettings(),
    listAdminUsersOwnerOnly(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Business Settings &amp; Users</h1>
        <p className="text-sm text-slate-600">
          OWNER-only configuration for business profile, branding tokens, and staff roles.
        </p>
      </div>

      <SettingsManager settings={settings} users={users} />
    </div>
  );
}
