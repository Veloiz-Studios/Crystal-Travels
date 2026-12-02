-- Phase 2 Migration 0002: Core Operational Tables

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. Admin Profiles (1:1 with auth.users)
CREATE TABLE public.admin_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  role text NOT NULL CHECK (role IN ('OWNER', 'ADMIN', 'OPERATIONS')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Customers (deduplicated by normalized E.164 phone)
CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  phone text NOT NULL UNIQUE,
  email text NULL,
  notes text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Bookings
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  booked_by_name text NOT NULL CHECK (char_length(trim(booked_by_name)) >= 2),
  trip_type text NOT NULL,
  pickup_address text NOT NULL,
  pickup_lat double precision NULL,
  pickup_lng double precision NULL,
  dest_address text NOT NULL,
  dest_lat double precision NULL,
  dest_lng double precision NULL,
  pickup_at timestamptz NOT NULL,
  return_at timestamptz NULL CHECK (return_at IS NULL OR return_at > pickup_at),
  passengers integer NOT NULL CHECK (passengers > 0 AND passengers <= 50),
  preferred_vehicle_category text NULL,
  flight_number text NULL,
  est_distance_m integer NULL CHECK (est_distance_m IS NULL OR est_distance_m >= 0),
  est_duration_s integer NULL CHECK (est_duration_s IS NULL OR est_duration_s >= 0),
  route_polyline text NULL,
  status text NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'CONTACTED', 'CONFIRMED', 'ASSIGNED', 'COMPLETED', 'REJECTED', 'CANCELLED')),
  classification text NOT NULL DEFAULT 'VALID'
    CHECK (classification IN ('VALID', 'SPAM', 'DUPLICATE', 'TEST')),
  quoted_fare_inr integer NULL CHECK (quoted_fare_inr IS NULL OR quoted_fare_inr >= 0),
  payment_status text NOT NULL DEFAULT 'UNPAID'
    CHECK (payment_status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID')),
  customer_notes text NULL,
  admin_notes text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Booking Status History
CREATE TABLE public.booking_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  old_status text NULL,
  new_status text NOT NULL,
  changed_by uuid NULL REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  reason text NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Drivers (internal only)
CREATE TABLE public.drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  phone text NOT NULL UNIQUE,
  internal_code text NULL UNIQUE,
  licence_info text NULL,
  is_active boolean NOT NULL DEFAULT true,
  is_available boolean NOT NULL DEFAULT true,
  notes text NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_drivers_updated_at
  BEFORE UPDATE ON public.drivers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Vehicles
CREATE TABLE public.vehicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  seats integer NOT NULL CHECK (seats > 0 AND seats <= 60),
  luggage_capacity text NULL,
  has_ac boolean NULL,
  registration_no text NULL UNIQUE,
  photo_path text NULL,
  status text NOT NULL DEFAULT 'AVAILABLE'
    CHECK (status IN ('AVAILABLE', 'MAINTENANCE', 'INACTIVE')),
  is_public boolean NOT NULL DEFAULT false,
  description text NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Booking Assignments (with overlap exclusion constraints)
CREATE TABLE public.booking_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  driver_id uuid NOT NULL REFERENCES public.drivers(id) ON DELETE RESTRICT,
  vehicle_id uuid NOT NULL REFERENCES public.vehicles(id) ON DELETE RESTRICT,
  assignment_window tstzrange NOT NULL CHECK (NOT isempty(assignment_window)),
  override_by uuid NULL REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  override_reason text NULL,
  created_by uuid NOT NULL REFERENCES public.admin_profiles(id) ON DELETE RESTRICT,
  released_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_override_reason CHECK (
    (override_by IS NULL AND override_reason IS NULL) OR
    (override_by IS NOT NULL AND override_reason IS NOT NULL AND char_length(trim(override_reason)) >= 3)
  ),
  CONSTRAINT excl_driver_window EXCLUDE USING gist (
    driver_id WITH =,
    assignment_window WITH &&
  ) WHERE (released_at IS NULL AND override_by IS NULL),
  CONSTRAINT excl_vehicle_window EXCLUDE USING gist (
    vehicle_id WITH =,
    assignment_window WITH &&
  ) WHERE (released_at IS NULL AND override_by IS NULL)
);

-- 8. Payment Records (Manual INR ledger; non-gateway)
CREATE TABLE public.payment_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  amount_inr integer NOT NULL CHECK (amount_inr > 0),
  method text NOT NULL CHECK (method IN ('CASH', 'UPI', 'BANK_TRANSFER', 'OTHER')),
  paid_on date NOT NULL DEFAULT CURRENT_DATE,
  notes text NULL,
  recorded_by uuid NOT NULL REFERENCES public.admin_profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);
