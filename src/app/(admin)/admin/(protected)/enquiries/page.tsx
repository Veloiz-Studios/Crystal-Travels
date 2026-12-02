import { requireAdminPageSession } from '@/lib/auth/session';
import { listAdminEnquiries } from '@/modules/enquiries/admin-service';
import { EnquiriesManager } from '@/components/admin/EnquiriesManager';

export default async function AdminEnquiriesPage() {
  await requireAdminPageSession();
  const enquiries = await listAdminEnquiries();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Contact Enquiries</h1>
        <p className="text-sm text-slate-600">
          Review general enquiries submitted from the public Contact page.
        </p>
      </div>

      <EnquiriesManager enquiries={enquiries} />
    </div>
  );
}
