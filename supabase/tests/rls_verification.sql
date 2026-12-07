-- Phase 5 RLS Verification Queries (runnable in psql / Supabase test harness)
-- Confirms default-deny on private tables for anon and proper role enforcement.

-- 1. Confirm RLS is enabled on all 17 application tables
SELECT
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'admin_profiles',
    'customers',
    'bookings',
    'booking_status_history',
    'drivers',
    'vehicles',
    'booking_assignments',
    'payment_records',
    'services',
    'destinations',
    'tour_packages',
    'gallery_items',
    'testimonials',
    'business_settings',
    'enquiries',
    'audit_logs',
    'idempotency_keys'
  )
ORDER BY tablename;

-- 2. Confirm public_vehicles view excludes registration_no
SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'public_vehicles';
