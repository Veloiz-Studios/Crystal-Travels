-- Phase 2 Migration 0007: Public Vehicle View, Auth Helper Functions, and RLS Policies

-- Safe public fleet view (strictly excludes registration_no and internal status)
CREATE OR REPLACE VIEW public.public_vehicles AS
SELECT
  id,
  name,
  category,
  seats,
  luggage_capacity,
  has_ac,
  photo_path,
  description,
  sort_order
FROM public.vehicles
WHERE is_public = true
  AND status = 'AVAILABLE';

GRANT SELECT ON public.public_vehicles TO anon, authenticated;

-- Auth role helper functions (SECURITY DEFINER to avoid recursive RLS lookups)
CREATE OR REPLACE FUNCTION public.current_admin_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
    FROM public.admin_profiles
   WHERE id = auth.uid()
     AND is_active = true
   LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.current_admin_role() IS NOT NULL;
$$;

-- Enable RLS on every table (Default Deny)
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.idempotency_keys ENABLE ROW LEVEL SECURITY;

-- admin_profiles
CREATE POLICY "admin_profiles_select_self_or_owner"
  ON public.admin_profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.current_admin_role() = 'OWNER');

CREATE POLICY "admin_profiles_owner_write"
  ON public.admin_profiles FOR ALL TO authenticated
  USING (public.current_admin_role() = 'OWNER')
  WITH CHECK (public.current_admin_role() = 'OWNER');

-- customers (admin read/write only)
CREATE POLICY "customers_active_admin_all"
  ON public.customers FOR ALL TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- bookings (active admin read/update; public insert via service_role RPC only)
CREATE POLICY "bookings_active_admin_select"
  ON public.bookings FOR SELECT TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "bookings_active_admin_update"
  ON public.bookings FOR UPDATE TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- booking_status_history
CREATE POLICY "status_history_active_admin_select"
  ON public.booking_status_history FOR SELECT TO authenticated
  USING (public.is_active_admin());

-- drivers
CREATE POLICY "drivers_active_admin_select"
  ON public.drivers FOR SELECT TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "drivers_admin_owner_write"
  ON public.drivers FOR ALL TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

-- vehicles (private registration_no visible to active admins only)
CREATE POLICY "vehicles_active_admin_select"
  ON public.vehicles FOR SELECT TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "vehicles_admin_owner_write"
  ON public.vehicles FOR ALL TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

-- booking_assignments
CREATE POLICY "assignments_active_admin_select"
  ON public.booking_assignments FOR SELECT TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "assignments_active_admin_write"
  ON public.booking_assignments FOR INSERT TO authenticated
  WITH CHECK (
    public.is_active_admin() AND
    (override_by IS NULL OR public.current_admin_role() IN ('OWNER', 'ADMIN'))
  );

CREATE POLICY "assignments_active_admin_update"
  ON public.booking_assignments FOR UPDATE TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- payment_records
CREATE POLICY "payments_active_admin_select"
  ON public.payment_records FOR SELECT TO authenticated
  USING (public.is_active_admin());

CREATE POLICY "payments_active_admin_insert"
  ON public.payment_records FOR INSERT TO authenticated
  WITH CHECK (public.is_active_admin());

CREATE POLICY "payments_admin_owner_update_delete"
  ON public.payment_records FOR UPDATE TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

-- CMS tables (anon read published only; active admin read all; ADMIN/OWNER write)
CREATE POLICY "services_public_read"
  ON public.services FOR SELECT TO anon, authenticated
  USING (is_published = true OR public.is_active_admin());

CREATE POLICY "services_admin_write"
  ON public.services FOR ALL TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

CREATE POLICY "destinations_public_read"
  ON public.destinations FOR SELECT TO anon, authenticated
  USING (is_published = true OR public.is_active_admin());

CREATE POLICY "destinations_admin_write"
  ON public.destinations FOR ALL TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

CREATE POLICY "packages_public_read"
  ON public.tour_packages FOR SELECT TO anon, authenticated
  USING (is_published = true OR public.is_active_admin());

CREATE POLICY "packages_admin_write"
  ON public.tour_packages FOR ALL TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

CREATE POLICY "gallery_public_read"
  ON public.gallery_items FOR SELECT TO anon, authenticated
  USING (is_published = true OR public.is_active_admin());

CREATE POLICY "gallery_admin_write"
  ON public.gallery_items FOR ALL TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

CREATE POLICY "testimonials_public_read"
  ON public.testimonials FOR SELECT TO anon, authenticated
  USING (is_published = true OR public.is_active_admin());

CREATE POLICY "testimonials_admin_write"
  ON public.testimonials FOR ALL TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'))
  WITH CHECK (public.current_admin_role() IN ('OWNER', 'ADMIN'));

-- business_settings (public keys readable by anon; full read by admins; write by OWNER only)
CREATE POLICY "business_settings_public_read"
  ON public.business_settings FOR SELECT TO anon, authenticated
  USING (
    key IN ('public_profile', 'brand_tokens', 'trip_types', 'homepage_hero')
    OR public.is_active_admin()
  );

CREATE POLICY "business_settings_owner_write"
  ON public.business_settings FOR ALL TO authenticated
  USING (public.current_admin_role() = 'OWNER')
  WITH CHECK (public.current_admin_role() = 'OWNER');

-- enquiries
CREATE POLICY "enquiries_active_admin_all"
  ON public.enquiries FOR ALL TO authenticated
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

-- audit_logs (read-only for ADMIN/OWNER; writes via service_role/RPC)
CREATE POLICY "audit_logs_admin_owner_select"
  ON public.audit_logs FOR SELECT TO authenticated
  USING (public.current_admin_role() IN ('OWNER', 'ADMIN'));

-- idempotency_keys: strictly no anon/authenticated policies (service_role only)
