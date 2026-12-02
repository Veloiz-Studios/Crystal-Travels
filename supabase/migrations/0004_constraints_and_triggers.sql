-- Phase 2 Migration 0004: State Machine Enforcement & Payment Status Sync Triggers

CREATE OR REPLACE FUNCTION public.enforce_booking_status_transition()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.status = NEW.status THEN
    RETURN NEW;
  END IF;

  IF (
    (OLD.status = 'PENDING'   AND NEW.status IN ('CONTACTED', 'REJECTED', 'CANCELLED')) OR
    (OLD.status = 'CONTACTED' AND NEW.status IN ('CONFIRMED', 'REJECTED', 'CANCELLED')) OR
    (OLD.status = 'CONFIRMED' AND NEW.status IN ('ASSIGNED', 'CANCELLED')) OR
    (OLD.status = 'ASSIGNED'  AND NEW.status IN ('COMPLETED', 'CANCELLED', 'CONFIRMED'))
  ) THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Invalid booking status transition from % to %', OLD.status, NEW.status
    USING ERRCODE = 'check_violation';
END;
$$;

CREATE TRIGGER trg_bookings_enforce_status_transition
  BEFORE UPDATE OF status ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.enforce_booking_status_transition();

-- Sync bookings.payment_status whenever payment_records change
CREATE OR REPLACE FUNCTION public.sync_booking_payment_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking_id uuid;
  v_total_paid integer;
  v_quoted_fare integer;
  v_next_status text;
BEGIN
  v_booking_id := COALESCE(NEW.booking_id, OLD.booking_id);

  SELECT COALESCE(SUM(amount_inr), 0)
    INTO v_total_paid
    FROM public.payment_records
   WHERE booking_id = v_booking_id;

  SELECT quoted_fare_inr
    INTO v_quoted_fare
    FROM public.bookings
   WHERE id = v_booking_id;

  IF v_total_paid <= 0 THEN
    v_next_status := 'UNPAID';
  ELSIF v_quoted_fare IS NOT NULL AND v_quoted_fare > 0 AND v_total_paid >= v_quoted_fare THEN
    v_next_status := 'PAID';
  ELSE
    v_next_status := 'PARTIALLY_PAID';
  END IF;

  UPDATE public.bookings
     SET payment_status = v_next_status
   WHERE id = v_booking_id
     AND payment_status IS DISTINCT FROM v_next_status;

  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_payment_records_sync
  AFTER INSERT OR UPDATE OR DELETE ON public.payment_records
  FOR EACH ROW EXECUTE FUNCTION public.sync_booking_payment_status();
