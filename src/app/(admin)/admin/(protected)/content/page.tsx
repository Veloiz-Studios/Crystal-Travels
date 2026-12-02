import { requireAdminPageSession } from '@/lib/auth/session';
import { getAdminCmsOverview } from '@/modules/cms/admin-service';
import { CmsManager } from '@/components/admin/CmsManager';

export default async function AdminContentPage() {
  await requireAdminPageSession(['OWNER', 'ADMIN']);
  const data = await getAdminCmsOverview();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Website Content (CMS)</h1>
        <p className="text-sm text-slate-600">
          Manage published services, destinations, tour packages, gallery photos, and genuine
          testimonials.
        </p>
      </div>

      <CmsManager data={data} />
    </div>
  );
}
