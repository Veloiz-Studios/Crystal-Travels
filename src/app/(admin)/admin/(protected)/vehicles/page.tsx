import { requireAdminPageSession } from '@/lib/auth/session';
import { listAdminVehicles } from '@/modules/vehicles/admin-service';
import { VehiclesManager } from '@/components/admin/VehiclesManager';

export default async function AdminVehiclesPage() {
  const session = await requireAdminPageSession();
  const vehicles = await listAdminVehicles();
  const canEdit = session.role === 'ADMIN' || session.role === 'OWNER';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Fleet Management</h1>
        <p className="text-sm text-slate-600">
          Manage vehicles, availability, photos, and private registration numbers.
        </p>
      </div>

      <VehiclesManager vehicles={vehicles} canEdit={canEdit} />
    </div>
  );
}
