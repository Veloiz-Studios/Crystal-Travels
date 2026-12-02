-- Phase 2 Migration 0006: Atomic Multi-Table PostgreSQL RPCs

-- 1. Atomic public booking creation with idempotency (callable ONLY via service_role from Route Handler)
CREATE OR REPLACE FUNCTION public.create_booking_with_idempotency(
  p_idempotency_key text,
  p_request_hash text,
  p_reference text,
  p_full_name text,
  p_phone text,
  p_email text,
  p_trip_type text,
  p_pickup_address text,
  p_pickup_lat double precision,
  p_pickup_lng double precision,
  p_dest_address text,
  p_dest_lat double precision,
  p_dest_lng double precision,
  p_pickup_at timestamptz,
  p_return_at timestamptz,
  p_passengers integer,
  p_preferred_vehicle_category text,
  p_flight_number text,
  p_est_distance_m integer,
  p_est_duration_s integer,
  p_route_polyline text,
  p_customer_notes text
)
RETURNS TABLE (
  booking_id uuid,
  reference text,
  status text,
  created_at timestamptz,
  replayed boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_key record;
  v_existing_booking record;
  v_customer_id uuid;
  v_booking_id uuid;
  v_created_at timestamptz;
BEGIN
  -- Serialize same-key concurrent retries
  PERFORM pg_advisory_xact_lock(hashtext(p_idempotency_key));

  SELECT ik.key, ik.request_hash, ik.booking_id
    INTO v_existing_key
    FROM public.idempotency_keys ik
   WHERE ik.key = p_idempotency_key
     AND ik.expires_at > now();

  IF FOUND THEN
    IF v_existing_key.request_hash <> p_request_hash THEN
      RAISE EXCEPTION 'IDEMPOTENCY_CONFLICT' USING ERRCODE = 'unique_violation';
    END IF;

    SELECT b.id, b.reference, b.status, b.created_at
      INTO v_existing_booking
      FROM public.bookings b
     WHERE b.id = v_existing_key.booking_id;

    RETURN QUERY SELECT
      v_existing_booking.id,
      v_existing_booking.reference,
      v_existing_booking.status,
      v_existing_booking.created_at,
      true;
    RETURN;
  END IF;

  INSERT INTO public.customers (full_name, phone, email)
  VALUES (trim(p_full_name), p_phone, NULLIF(trim(COALESCE(p_email, '')), ''))
  ON CONFLICT (phone) DO UPDATE
    SET email = COALESCE(public.customers.email, EXCLUDED.email)
  RETURNING id INTO v_customer_id;

  INSERT INTO public.bookings (
    reference,
    customer_id,
    booked_by_name,
    trip_type,
    pickup_address,
    pickup_lat,
    pickup_lng,
    dest_address,
    dest_lat,
    dest_lng,
    pickup_at,
    return_at,
    passengers,
    preferred_vehicle_category,
    flight_number,
    est_distance_m,
    est_duration_s,
    route_polyline,
    status,
    customer_notes
  )
  VALUES (
    p_reference,
    v_customer_id,
    trim(p_full_name),
    p_trip_type,
    trim(p_pickup_address),
    p_pickup_lat,
    p_pickup_lng,
    trim(p_dest_address),
    p_dest_lat,
    p_dest_lng,
    p_pickup_at,
    p_return_at,
    p_passengers,
    NULLIF(trim(COALESCE(p_preferred_vehicle_category, '')), ''),
    NULLIF(trim(COALESCE(p_flight_number, '')), ''),
    p_est_distance_m,
    p_est_duration_s,
    p_route_polyline,
    'PENDING',
    NULLIF(trim(COALESCE(p_customer_notes, '')), '')
  )
  RETURNING id, bookings.created_at INTO v_booking_id, v_created_at;

  INSERT INTO public.booking_status_history (booking_id, old_status, new_status, changed_by, reason)
  VALUES (v_booking_id, NULL, 'PENDING', NULL, 'Customer booking request submitted');

  INSERT INTO public.idempotency_keys (key, request_hash, booking_id, expires_at)
  VALUES (p_idempotency_key, p_request_hash, v_booking_id, now() + interval '24 hours');

  RETURN QUERY SELECT v_booking_id, p_reference, 'PENDING'::text, v_created_at, false;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking_with_idempotency FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_booking_with_idempotency TO service_role;

-- 2. Atomic admin status transition + history + audit log
CREATE OR REPLACE FUNCTION public.transition_booking_status(
  p_booking_id uuid,
  p_next_status text,
  p_reason text DEFAULT NULL,
  p_quoted_fare_inr integer DEFAULT NULL,
  p_admin_notes text DEFAULT NULL
)
RETURNS TABLE (
  booking_id uuid,
  old_status text,
  new_status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_old_status text;
BEGIN
  IF v_actor IS NULL OR NOT public.is_active_admin() THEN
    RAISE EXCEPTION 'FORBIDDEN' USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT b.status INTO v_old_status
    FROM public.bookings b
   WHERE b.id = p_booking_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND' USING ERRCODE = 'no_data_found';
  END IF;

  IF (
    p_next_status IN ('REJECTED', 'CANCELLED') OR
    (v_old_status = 'ASSIGNED' AND p_next_status = 'CONFIRMED')
  ) AND char_length(trim(COALESCE(p_reason, ''))) < 3 THEN
    RAISE EXCEPTION 'REASON_REQUIRED' USING ERRCODE = 'check_violation';
  END IF;

  UPDATE public.bookings
     SET status = p_next_status,
         quoted_fare_inr = COALESCE(p_quoted_fare_inr, quoted_fare_inr),
         admin_notes = COALESCE(p_admin_notes, admin_notes)
   WHERE id = p_booking_id;

  INSERT INTO public.booking_status_history (booking_id, old_status, new_status, changed_by, reason)
  VALUES (p_booking_id, v_old_status, p_next_status, v_actor, NULLIF(trim(COALESCE(p_reason, '')), ''));

  INSERT INTO public.audit_logs (actor_id, action, entity, entity_id, metadata)
  VALUES (
    v_actor,
    'BOOKING_STATUS_TRANSITION',
    'bookings',
    p_booking_id::text,
    jsonb_build_object('old_status', v_old_status, 'new_status', p_next_status)
  );

  RETURN QUERY SELECT p_booking_id, v_old_status, p_next_status;
END;
$$;

REVOKE ALL ON FUNCTION public.transition_booking_status FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.transition_booking_status TO authenticated;

-- 3. Atomic driver & vehicle assignment + status update + audit log
CREATE OR REPLACE FUNCTION public.assign_booking_resources(
  p_booking_id uuid,
  p_driver_id uuid,
  p_vehicle_id uuid,
  p_window_start timestamptz,
  p_window_end timestamptz,
  p_override_reason text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor uuid := auth.uid();
  v_role text := public.current_admin_role();
  v_booking_status text;
  v_assignment_id uuid;
  v_override_by uuid := NULL;
  v_clean_reason text := NULLIF(trim(COALESCE(p_override_reason, '')), '');
BEGIN
  IF v_actor IS NULL OR v_role IS NULL THEN
    RAISE EXCEPTION 'FORBIDDEN' USING ERRCODE = 'insufficient_privilege';
  END IF;

  IF v_clean_reason IS NOT NULL THEN
    IF v_role NOT IN ('OWNER', 'ADMIN') THEN
      RAISE EXCEPTION 'OVERRIDE_FORBIDDEN' USING ERRCODE = 'insufficient_privilege';
    END IF;
    v_override_by := v_actor;
  END IF;

  SELECT status INTO v_booking_status
    FROM public.bookings
   WHERE id = p_booking_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND' USING ERRCODE = 'no_data_found';
  END IF;

  IF v_booking_status NOT IN ('CONFIRMED', 'ASSIGNED') THEN
    RAISE EXCEPTION 'INVALID_BOOKING_STATE_FOR_ASSIGNMENT' USING ERRCODE = 'check_violation';
  END IF;

  -- Release any previous active assignment for this booking
  UPDATE public.booking_assignments
     SET released_at = now()
   WHERE booking_id = p_booking_id
     AND released_at IS NULL;

  INSERT INTO public.booking_assignments (
    booking_id,
    driver_id,
    vehicle_id,
    assignment_window,
    override_by,
    override_reason,
    created_by
  )
  VALUES (
    p_booking_id,
    p_driver_id,
    p_vehicle_id,
    tstzrange(p_window_start, p_window_end, '[)'),
    v_override_by,
    v_clean_reason,
    v_actor
  )
  RETURNING id INTO v_assignment_id;

  IF v_booking_status = 'CONFIRMED' THEN
    UPDATE public.bookings
       SET status = 'ASSIGNED'
     WHERE id = p_booking_id;

    INSERT INTO public.booking_status_history (booking_id, old_status, new_status, changed_by, reason)
    VALUES (p_booking_id, 'CONFIRMED', 'ASSIGNED', v_actor, 'Driver and vehicle assigned');
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, entity, entity_id, metadata)
  VALUES (
    v_actor,
    CASE WHEN v_override_by IS NOT NULL THEN 'ASSIGNMENT_OVERRIDE' ELSE 'ASSIGNMENT_CREATED' END,
    'booking_assignments',
    v_assignment_id::text,
    jsonb_build_object(
      'booking_id', p_booking_id,
      'driver_id', p_driver_id,
      'vehicle_id', p_vehicle_id,
      'overridden', (v_override_by IS NOT NULL)
    )
  );

  RETURN v_assignment_id;
END;
$$;

REVOKE ALL ON FUNCTION public.assign_booking_resources FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.assign_booking_resources TO authenticated;
