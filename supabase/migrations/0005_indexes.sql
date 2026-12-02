-- Phase 2 Migration 0005: Query-Pattern Indexes

-- Keyset pagination & status filtering on admin bookings list
CREATE INDEX idx_bookings_status_created
  ON public.bookings (status, created_at DESC, id DESC);

CREATE INDEX idx_bookings_created_id
  ON public.bookings (created_at DESC, id DESC);

CREATE INDEX idx_bookings_trip_pickup
  ON public.bookings (trip_type, pickup_at DESC);

CREATE INDEX idx_bookings_customer_created
  ON public.bookings (customer_id, created_at DESC);

-- Fuzzy customer name search
CREATE INDEX idx_customers_full_name_trgm
  ON public.customers USING gin (full_name gin_trgm_ops);

-- Booking status history timeline
CREATE INDEX idx_status_history_booking
  ON public.booking_status_history (booking_id, changed_at ASC);

-- Assignment lookups
CREATE INDEX idx_assignments_booking_active
  ON public.booking_assignments (booking_id)
  WHERE released_at IS NULL;

-- Partial indexes for public CMS lists
CREATE INDEX idx_services_published
  ON public.services (sort_order, created_at)
  WHERE is_published = true;

CREATE INDEX idx_destinations_published
  ON public.destinations (sort_order, created_at)
  WHERE is_published = true;

CREATE INDEX idx_packages_published
  ON public.tour_packages (sort_order, created_at)
  WHERE is_published = true;

CREATE INDEX idx_gallery_published
  ON public.gallery_items (sort_order, created_at)
  WHERE is_published = true;

CREATE INDEX idx_vehicles_public
  ON public.vehicles (sort_order, created_at)
  WHERE is_public = true;

-- Idempotency expiration cleanup
CREATE INDEX idx_idempotency_expires
  ON public.idempotency_keys (expires_at);

-- Audit log chronological lookup
CREATE INDEX idx_audit_logs_created
  ON public.audit_logs (created_at DESC);
