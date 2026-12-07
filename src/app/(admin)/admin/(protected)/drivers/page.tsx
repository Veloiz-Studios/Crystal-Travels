import { requireAdminPageSession } from '@/lib/auth/session';
import { listAdminDrivers } from '@/modules/drivers/admin-service';
import { DriversManager } from '@/components/admin/DriversManager';

export default async function AdminDriversPage() {
  const session = await requireAdminPageSession();
  const drivers = await listAdminDrivers();
  const canEdit = session.role === 'ADMIN' || session.role === 'OWNER';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Drivers</h1>
        <p className="text-sm text-slate-600">
          Internal driver roster and availability (never publicly exposed).
        </p>
      </div>

      <DriversManager drivers={drivers} canEdit={canEdit} />
    </div>
  );
}
