-- Stage 4: secure booking create / accept / reject / cancel RPCs.
-- Price, customer_id, and status transitions are enforced server-side.

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS note text;

-- Prefer RPC for inserts (no trusted client price).
REVOKE INSERT ON TABLE public.bookings FROM authenticated;

CREATE OR REPLACE FUNCTION public.create_booking(
  p_designer_id uuid,
  p_consultation_type public.consultation_type,
  p_duration_minutes integer,
  p_scheduled_at timestamptz,
  p_note text DEFAULT NULL
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  designer public.designers%ROWTYPE;
  base_price numeric(12, 2);
  computed_price numeric(12, 2);
  created public.bookings%ROWTYPE;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = uid AND p.role = 'CUSTOMER'::public.user_role
  ) THEN
    RAISE EXCEPTION 'Only customers can create bookings';
  END IF;

  IF p_duration_minutes IS NULL OR p_duration_minutes <= 0 THEN
    RAISE EXCEPTION 'Invalid duration';
  END IF;

  SELECT * INTO designer
  FROM public.designers d
  WHERE d.id = p_designer_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Designer not found';
  END IF;

  IF designer.profile_id = uid THEN
    RAISE EXCEPTION 'Cannot book yourself';
  END IF;

  base_price := CASE p_consultation_type
    WHEN 'CHAT' THEN designer.price_chat
    WHEN 'VOICE' THEN designer.price_voice
    WHEN 'VIDEO' THEN designer.price_video
  END;

  computed_price := ROUND(
    (base_price * p_duration_minutes) / NULLIF(designer.price_basis_minutes, 0),
    2
  );

  INSERT INTO public.bookings (
    customer_id,
    designer_id,
    consultation_type,
    duration_minutes,
    scheduled_at,
    status,
    price,
    note
  )
  VALUES (
    uid,
    p_designer_id,
    p_consultation_type,
    p_duration_minutes,
    p_scheduled_at,
    'PENDING'::public.booking_status,
    GREATEST(COALESCE(computed_price, 0), 0),
    NULLIF(TRIM(COALESCE(p_note, '')), '')
  )
  RETURNING * INTO created;

  RETURN created;
END;
$$;

CREATE OR REPLACE FUNCTION public.respond_to_booking(
  p_booking_id uuid,
  p_accept boolean
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  booking public.bookings%ROWTYPE;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT b.* INTO booking
  FROM public.bookings b
  JOIN public.designers d ON d.id = b.designer_id
  WHERE b.id = p_booking_id
    AND d.profile_id = uid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found or not assigned to you';
  END IF;

  IF booking.status IS DISTINCT FROM 'PENDING'::public.booking_status THEN
    RAISE EXCEPTION 'Only pending bookings can be accepted or rejected';
  END IF;

  UPDATE public.bookings
  SET status = CASE
    WHEN p_accept THEN 'CONFIRMED'::public.booking_status
    ELSE 'REJECTED'::public.booking_status
  END
  WHERE id = p_booking_id
  RETURNING * INTO booking;

  RETURN booking;
END;
$$;

CREATE OR REPLACE FUNCTION public.cancel_booking(p_booking_id uuid)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  booking public.bookings%ROWTYPE;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO booking
  FROM public.bookings
  WHERE id = p_booking_id
    AND customer_id = uid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found';
  END IF;

  IF booking.status NOT IN (
    'PENDING'::public.booking_status,
    'CONFIRMED'::public.booking_status
  ) THEN
    RAISE EXCEPTION 'This booking cannot be cancelled';
  END IF;

  UPDATE public.bookings
  SET status = 'CANCELLED'::public.booking_status
  WHERE id = p_booking_id
  RETURNING * INTO booking;

  RETURN booking;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking(uuid, public.consultation_type, integer, timestamptz, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.respond_to_booking(uuid, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.cancel_booking(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.create_booking(uuid, public.consultation_type, integer, timestamptz, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.respond_to_booking(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_booking(uuid) TO authenticated;
