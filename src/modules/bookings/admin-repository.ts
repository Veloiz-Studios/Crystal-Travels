import 'server-only';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AppError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import type { BookingStatus } from './state-machine';

export interface AdminBookingListItem {
  id: string;
  reference: string;
  bookedByName: string;
  customerPhone: string;
  tripType: string;
  pickupAddress: string;
  destAddress: string;
  pickupAt: string;
  passengers: number;
  status: BookingStatus;
  classification: string;
  quotedFareInr: number | null;
  paymentStatus: string;
  createdAt: string;
}

export interface AdminBookingListFilters {
  query?: string;
  status?: string;
  tripType?: string;
  fromDate?: string;
  toDate?: string;
  cursorCreatedAt?: string;
  limit?: number;
}

export interface AdminBookingDetail {
  id: string;
  reference: string;
  customerId: string;
  bookedByName: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  tripType: string;
  pickupAddress: string;
  pickupLat: number | null;
  pickupLng: number | null;
  destAddress: string;
  destLat: number | null;
  destLng: number | null;
  pickupAt: string;
  returnAt: string | null;
  passengers: number;
  preferredVehicleCategory: string | null;
  flightNumber: string | null;
  estDistanceM: number | null;
  estDurationS: number | null;
  routePolyline: string | null;
  status: BookingStatus;
  classification: string;
  quotedFareInr: number | null;
  paymentStatus: string;
  customerNotes: string | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  history: Array<{
    id: string;
    oldStatus: string | null;
    newStatus: string;
    changedByName: string | null;
    reason: string | null;
    changedAt: string;
  }>;
  assignments: Array<{
    id: string;
    driverId: string;
    driverName: string;
    vehicleId: string;
    vehicleName: string;
    vehicleRegNo: string | null;
    assignmentWindow: string;
    overrideReason: string | null;
    releasedAt: string | null;
    createdAt: string;
  }>;
  payments: Array<{
    id: string;
    amountInr: number;
    method: string;
    paidOn: string;
    notes: string | null;
    recordedByName: string | null;
    createdAt: string;
  }>;
}

export async function fetchAdminBookings(filters: AdminBookingListFilters): Promise<{
  items: AdminBookingListItem[];
  nextCursor: string | null;
}> {
  const supabase = await createSupabaseServerClient();
  const limit = Math.min(Math.max(filters.limit ?? 20, 1), 50);

  let matchingCustomerIds: string[] | null = null;
  const q = filters.query?.trim();
  if (q) {
    const { data: custMatches } = await supabase
      .from('customers')
      .select('id')
      .or(`full_name.ilike.%${q}%,phone.ilike.%${q}%`)
      .limit(50);
    matchingCustomerIds = (custMatches ?? []).map((c) => String(c.id));
  }

  let builder = supabase
    .from('bookings')
    .select(
      'id, reference, booked_by_name, trip_type, pickup_address, dest_address, pickup_at, passengers, status, classification, quoted_fare_inr, payment_status, created_at, customers(phone)',
    )
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit + 1);

  if (filters.status && filters.status !== 'ALL') {
    builder = builder.eq('status', filters.status);
  }
  if (filters.tripType && filters.tripType !== 'ALL') {
    builder = builder.eq('trip_type', filters.tripType);
  }
  if (filters.fromDate) {
    builder = builder.gte('pickup_at', `${filters.fromDate}T00:00:00+05:30`);
  }
  if (filters.toDate) {
    builder = builder.lte('pickup_at', `${filters.toDate}T23:59:59+05:30`);
  }
  if (filters.cursorCreatedAt) {
    builder = builder.lt('created_at', filters.cursorCreatedAt);
  }
  if (q) {
    if (matchingCustomerIds && matchingCustomerIds.length > 0) {
      builder = builder.or(
        `reference.ilike.%${q}%,booked_by_name.ilike.%${q}%,customer_id.in.(${matchingCustomerIds.join(',')})`,
      );
    } else {
      builder = builder.or(`reference.ilike.%${q}%,booked_by_name.ilike.%${q}%`);
    }
  }

  const { data, error } = await builder;
  if (error) {
    logger.error('admin_bookings.list_failed', { code: error.code, message: error.message });
    throw new AppError({
      code: 'INTERNAL_ERROR',
      statusCode: 500,
      safeMessage: 'Unable to load bookings.',
    });
  }

  const rows = data ?? [];
  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;

  const items: AdminBookingListItem[] = pageRows.map((row) => {
    const cust = row.customers as { phone?: string } | { phone?: string }[] | null;
    const phone = Array.isArray(cust) ? cust[0]?.phone : cust?.phone;
    return {
      id: String(row.id),
      reference: String(row.reference),
      bookedByName: String(row.booked_by_name),
      customerPhone: phone ? String(phone) : '',
      tripType: String(row.trip_type),
      pickupAddress: String(row.pickup_address),
      destAddress: String(row.dest_address),
      pickupAt: String(row.pickup_at),
      passengers: Number(row.passengers),
      status: String(row.status) as BookingStatus,
      classification: String(row.classification),
      quotedFareInr: typeof row.quoted_fare_inr === 'number' ? row.quoted_fare_inr : null,
      paymentStatus: String(row.payment_status),
      createdAt: String(row.created_at),
    };
  });

  const last = items[items.length - 1];
  return {
    items,
    nextCursor: hasMore && last ? last.createdAt : null,
  };
}

export async function fetchAdminBookingDetail(id: string): Promise<AdminBookingDetail | null> {
  const supabase = await createSupabaseServerClient();

  const { data: booking, error } = await supabase
    .from('bookings')
    .select('*, customers(id, full_name, phone, email)')
    .eq('id', id)
    .single();

  if (error || !booking) {
    return null;
  }

  const [{ data: historyRows }, { data: assignmentRows }, { data: paymentRows }] =
    await Promise.all([
      supabase
        .from('booking_status_history')
        .select('id, old_status, new_status, reason, changed_at, admin_profiles(full_name)')
        .eq('booking_id', id)
        .order('changed_at', { ascending: true }),
      supabase
        .from('booking_assignments')
        .select(
          'id, driver_id, vehicle_id, assignment_window, override_reason, released_at, created_at, drivers(full_name), vehicles(name, registration_no)',
        )
        .eq('booking_id', id)
        .order('created_at', { ascending: false }),
      supabase
        .from('payment_records')
        .select('id, amount_inr, method, paid_on, notes, created_at, admin_profiles(full_name)')
        .eq('booking_id', id)
        .order('created_at', { ascending: false }),
    ]);

  const cust = booking.customers as
    | { id?: string; full_name?: string; phone?: string; email?: string | null }
    | null;

  return {
    id: String(booking.id),
    reference: String(booking.reference),
    customerId: String(booking.customer_id),
    bookedByName: String(booking.booked_by_name),
    customerName: cust?.full_name ?? String(booking.booked_by_name),
    customerPhone: cust?.phone ?? '',
    customerEmail: cust?.email ?? null,
    tripType: String(booking.trip_type),
    pickupAddress: String(booking.pickup_address),
    pickupLat: typeof booking.pickup_lat === 'number' ? booking.pickup_lat : null,
    pickupLng: typeof booking.pickup_lng === 'number' ? booking.pickup_lng : null,
    destAddress: String(booking.dest_address),
    destLat: typeof booking.dest_lat === 'number' ? booking.dest_lat : null,
    destLng: typeof booking.dest_lng === 'number' ? booking.dest_lng : null,
    pickupAt: String(booking.pickup_at),
    returnAt: booking.return_at ? String(booking.return_at) : null,
    passengers: Number(booking.passengers),
    preferredVehicleCategory: booking.preferred_vehicle_category
      ? String(booking.preferred_vehicle_category)
      : null,
    flightNumber: booking.flight_number ? String(booking.flight_number) : null,
    estDistanceM: typeof booking.est_distance_m === 'number' ? booking.est_distance_m : null,
    estDurationS: typeof booking.est_duration_s === 'number' ? booking.est_duration_s : null,
    routePolyline: booking.route_polyline ? String(booking.route_polyline) : null,
    status: String(booking.status) as BookingStatus,
    classification: String(booking.classification),
    quotedFareInr: typeof booking.quoted_fare_inr === 'number' ? booking.quoted_fare_inr : null,
    paymentStatus: String(booking.payment_status),
    customerNotes: booking.customer_notes ? String(booking.customer_notes) : null,
    adminNotes: booking.admin_notes ? String(booking.admin_notes) : null,
    createdAt: String(booking.created_at),
    updatedAt: String(booking.updated_at),
    history: (historyRows ?? []).map((h) => {
      const adm = h.admin_profiles as { full_name?: string } | { full_name?: string }[] | null;
      const name = Array.isArray(adm) ? adm[0]?.full_name : adm?.full_name;
      return {
        id: String(h.id),
        oldStatus: h.old_status ? String(h.old_status) : null,
        newStatus: String(h.new_status),
        changedByName: name ? String(name) : null,
        reason: h.reason ? String(h.reason) : null,
        changedAt: String(h.changed_at),
      };
    }),
    assignments: (assignmentRows ?? []).map((a) => {
      const drv = a.drivers as { full_name?: string } | { full_name?: string }[] | null;
      const veh = a.vehicles as
        | { name?: string; registration_no?: string | null }
        | { name?: string; registration_no?: string | null }[]
        | null;
      const drvName = Array.isArray(drv) ? drv[0]?.full_name : drv?.full_name;
      const vehObj = Array.isArray(veh) ? veh[0] : veh;
      return {
        id: String(a.id),
        driverId: String(a.driver_id),
        driverName: drvName ?? 'Unknown Driver',
        vehicleId: String(a.vehicle_id),
        vehicleName: vehObj?.name ?? 'Unknown Vehicle',
        vehicleRegNo: vehObj?.registration_no ?? null,
        assignmentWindow: String(a.assignment_window),
        overrideReason: a.override_reason ? String(a.override_reason) : null,
        releasedAt: a.released_at ? String(a.released_at) : null,
        createdAt: String(a.created_at),
      };
    }),
    payments: (paymentRows ?? []).map((p) => {
      const adm = p.admin_profiles as { full_name?: string } | { full_name?: string }[] | null;
      const name = Array.isArray(adm) ? adm[0]?.full_name : adm?.full_name;
      return {
        id: String(p.id),
        amountInr: Number(p.amount_inr),
        method: String(p.method),
        paidOn: String(p.paid_on),
        notes: p.notes ? String(p.notes) : null,
        recordedByName: name ? String(name) : null,
        createdAt: String(p.created_at),
      };
    }),
  };
}
