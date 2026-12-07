import 'server-only';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface DashboardAnalytics {
  totalBookings: number;
  eligibleBookings: number;
  byStatus: Record<string, number>;
  byTripType: Record<string, number>;
  availableVehicles: number;
  activeDrivers: number;
  newEnquiries: number;
  confirmationRatePct: number | null;
  cancellationRatePct: number | null;
  avgResponseMinutes: number | null;
  topPickups: Array<{ label: string; count: number }>;
  topDestinations: Array<{ label: string; count: number }>;
}

export async function getAdminAnalytics(days?: number): Promise<DashboardAnalytics> {
  await requireAdminSession();
  const supabase = await createSupabaseServerClient();

  let bookingsQuery = supabase
    .from('bookings')
    .select('id, status, classification, trip_type, pickup_address, dest_address, created_at');

  if (days && days > 0) {
    const since = new Date(Date.now() - days * 86_400_000).toISOString();
    bookingsQuery = bookingsQuery.gte('created_at', since);
  }

  const [{ data: bookings }, { data: vehicles }, { data: drivers }, { data: enquiries }, { data: contactedHistory }] =
    await Promise.all([
      bookingsQuery,
      supabase.from('vehicles').select('id').eq('status', 'AVAILABLE'),
      supabase.from('drivers').select('id').eq('is_active', true),
      supabase.from('enquiries').select('id').eq('status', 'NEW'),
      supabase
        .from('booking_status_history')
        .select('booking_id, changed_at')
        .eq('new_status', 'CONTACTED'),
    ]);

  const rows = bookings ?? [];
  const byStatus: Record<string, number> = {
    PENDING: 0,
    CONTACTED: 0,
    CONFIRMED: 0,
    ASSIGNED: 0,
    COMPLETED: 0,
    REJECTED: 0,
    CANCELLED: 0,
  };
  const byTripType: Record<string, number> = {};
  const pickupCounts = new Map<string, number>();
  const destCounts = new Map<string, number>();
  const createdAtMap = new Map<string, number>();

  let eligibleBookings = 0;
  let everConfirmedCount = 0;
  let cancelledConfirmedCount = 0;

  for (const r of rows) {
    const status = String(r.status);
    byStatus[status] = (byStatus[status] ?? 0) + 1;

    const trip = String(r.trip_type);
    byTripType[trip] = (byTripType[trip] ?? 0) + 1;

    if (r.classification === 'VALID') {
      eligibleBookings += 1;
      if (status === 'CONFIRMED' || status === 'ASSIGNED' || status === 'COMPLETED') {
        everConfirmedCount += 1;
      }
      if (status === 'CANCELLED') {
        cancelledConfirmedCount += 1;
      }
    }

    const p = String(r.pickup_address).trim();
    const d = String(r.dest_address).trim();
    if (p) pickupCounts.set(p, (pickupCounts.get(p) ?? 0) + 1);
    if (d) destCounts.set(d, (destCounts.get(d) ?? 0) + 1);
    createdAtMap.set(String(r.id), Date.parse(String(r.created_at)));
  }

  // Average admin response time (created_at -> first CONTACTED transition)
  const responseDiffsMin: number[] = [];
  for (const h of contactedHistory ?? []) {
    const createdMs = createdAtMap.get(String(h.booking_id));
    if (!createdMs) continue;
    const diffMin = (Date.parse(String(h.changed_at)) - createdMs) / 60_000;
    if (diffMin >= 0) responseDiffsMin.push(diffMin);
  }

  const avgResponseMinutes =
    responseDiffsMin.length > 0
      ? Math.round(responseDiffsMin.reduce((a, b) => a + b, 0) / responseDiffsMin.length)
      : null;

  const confirmationRatePct =
    eligibleBookings > 0 ? Number(((everConfirmedCount / eligibleBookings) * 100).toFixed(1)) : null;

  const confirmedDenominator = everConfirmedCount + cancelledConfirmedCount;
  const cancellationRatePct =
    confirmedDenominator > 0
      ? Number(((cancelledConfirmedCount / confirmedDenominator) * 100).toFixed(1))
      : null;

  const topEntries = (m: Map<string, number>) =>
    Array.from(m.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, count]) => ({ label, count }));

  return {
    totalBookings: rows.length,
    eligibleBookings,
    byStatus,
    byTripType,
    availableVehicles: (vehicles ?? []).length,
    activeDrivers: (drivers ?? []).length,
    newEnquiries: (enquiries ?? []).length,
    confirmationRatePct,
    cancellationRatePct,
    avgResponseMinutes,
    topPickups: topEntries(pickupCounts),
    topDestinations: topEntries(destCounts),
  };
}
