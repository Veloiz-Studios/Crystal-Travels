-- Phase 3 Hotfix Migration 0008: Explicit Schema & Table Privileges (enforced by RLS)
-- PostgreSQL evaluates GRANT privileges before RLS policies.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Publicly readable CMS tables (row visibility still restricted by 0007 RLS policies)
GRANT SELECT ON
  public.services,
  public.destinations,
  public.tour_packages,
  public.gallery_items,
  public.testimonials,
  public.business_settings
TO anon, authenticated;

-- Admin CMS mutations (restricted to ADMIN / OWNER via RLS)
GRANT INSERT, UPDATE, DELETE ON
  public.services,
  public.destinations,
  public.tour_packages,
  public.gallery_items,
  public.testimonials,
  public.business_settings
TO authenticated;

-- Operational tables (strictly authenticated active admins via RLS; zero anon grants)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.admin_profiles,
  public.customers,
  public.bookings,
  public.booking_status_history,
  public.drivers,
  public.vehicles,
  public.booking_assignments,
  public.payment_records,
  public.enquiries
TO authenticated;

GRANT SELECT ON public.audit_logs TO authenticated;
