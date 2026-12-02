import 'server-only';
import { requireAdminSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export interface AdminCustomerItem {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  bookingCount: number;
  createdAt: string;
}

export async function listAdminCustomers(query?: string): Promise<AdminCustomerItem[]> {
  await requireAdminSession();
  const supabase = await createSupabaseServerClient();

  let builder = supabase
    .from('customers')
    .select('id, full_name, phone, email, created_at, bookings(id)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (query && query.trim()) {
    const q = query.trim();
    builder = builder.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%`);
  }

  const { data, error } = await builder;
  if (error) return [];

  return (data ?? []).map((row) => ({
    id: String(row.id),
    fullName: String(row.full_name),
    phone: String(row.phone),
    email: row.email ? String(row.email) : null,
    bookingCount: Array.isArray(row.bookings) ? row.bookings.length : 0,
    createdAt: String(row.created_at),
  }));
}

export async function getAdminCustomerDetail(id: string) {
  await requireAdminSession();
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from('customers')
    .select(
      'id, full_name, phone, email, notes, created_at, bookings(id, reference, trip_type, pickup_address, dest_address, pickup_at, status, quoted_fare_inr, payment_status)',
    )
    .eq('id', id)
    .single();

  if (error || !data) return null;
  return data;
}
