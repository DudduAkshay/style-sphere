-- StyleSphere initial schema
-- Idempotent where practical. Does not seed data.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  CREATE TYPE public.user_role AS ENUM ('CUSTOMER', 'DESIGNER');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.consultation_type AS ENUM ('CHAT', 'VOICE', 'VIDEO');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.booking_status AS ENUM (
    'PENDING',
    'CONFIRMED',
    'REJECTED',
    'CANCELLED',
    'IN_PROGRESS',
    'COMPLETED',
    'NO_SHOW'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.call_type AS ENUM ('VOICE', 'VIDEO');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.call_status AS ENUM (
    'RINGING',
    'ACCEPTED',
    'REJECTED',
    'ENDED',
    'MISSED'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Booking immutable core fields
-- Prevents client (or any role) from changing identity/pricing/service fields
-- via a normal UPDATE. Status transitions are intended for controlled backend
-- logic later (service role / restricted RPCs), not broad client UPDATE.
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.prevent_booking_core_field_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF NEW.customer_id IS DISTINCT FROM OLD.customer_id
    OR NEW.designer_id IS DISTINCT FROM OLD.designer_id
    OR NEW.price IS DISTINCT FROM OLD.price
    OR NEW.consultation_type IS DISTINCT FROM OLD.consultation_type
    OR NEW.duration_minutes IS DISTINCT FROM OLD.duration_minutes
  THEN
    RAISE EXCEPTION
      'Cannot change booking customer_id, designer_id, price, consultation_type, or duration_minutes'
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  role public.user_role NOT NULL,
  full_name text NOT NULL,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.designers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE REFERENCES public.profiles (id) ON DELETE CASCADE,
  specialties text[] NOT NULL DEFAULT '{}'::text[],
  bio text,
  experience_years integer NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
  languages text[] NOT NULL DEFAULT '{}'::text[],
  rating numeric(3, 2) NOT NULL DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  consultation_count integer NOT NULL DEFAULT 0 CHECK (consultation_count >= 0),
  is_verified boolean NOT NULL DEFAULT false,
  is_online boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  designer_id uuid NOT NULL REFERENCES public.designers (id) ON DELETE RESTRICT,
  consultation_type public.consultation_type NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  scheduled_at timestamptz,
  status public.booking_status NOT NULL DEFAULT 'PENDING',
  price numeric(12, 2) NOT NULL CHECK (price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings (id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  message text NOT NULL,
  attachment_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings (id) ON DELETE CASCADE,
  call_type public.call_type NOT NULL,
  room_name text NOT NULL,
  status public.call_status NOT NULL DEFAULT 'RINGING',
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ended_at IS NULL OR started_at IS NULL OR ended_at >= started_at)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings (customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_designer_id ON public.bookings (designer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings (status);
CREATE INDEX IF NOT EXISTS idx_bookings_scheduled_at ON public.bookings (scheduled_at);
CREATE INDEX IF NOT EXISTS idx_messages_booking_id ON public.messages (booking_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages (created_at);
CREATE INDEX IF NOT EXISTS idx_calls_booking_id ON public.calls (booking_id);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_designers_updated_at ON public.designers;
CREATE TRIGGER trg_designers_updated_at
  BEFORE UPDATE ON public.designers
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON public.bookings;
CREATE TRIGGER trg_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_bookings_prevent_core_field_changes ON public.bookings;
CREATE TRIGGER trg_bookings_prevent_core_field_changes
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_booking_core_field_changes();

DROP TRIGGER IF EXISTS trg_calls_updated_at ON public.calls;
CREATE TRIGGER trg_calls_updated_at
  BEFORE UPDATE ON public.calls
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Grants (RLS still restricts rows)
-- ---------------------------------------------------------------------------

REVOKE ALL ON TABLE public.profiles FROM anon, authenticated;
REVOKE ALL ON TABLE public.designers FROM anon, authenticated;
REVOKE ALL ON TABLE public.bookings FROM anon, authenticated;
REVOKE ALL ON TABLE public.messages FROM anon, authenticated;
REVOKE ALL ON TABLE public.calls FROM anon, authenticated;

GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.designers TO authenticated;
-- No client UPDATE on bookings: status transitions later via controlled backend.
GRANT SELECT, INSERT ON TABLE public.bookings TO authenticated;
GRANT SELECT, INSERT ON TABLE public.messages TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.calls TO authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.designers FORCE ROW LEVEL SECURITY;
ALTER TABLE public.bookings FORCE ROW LEVEL SECURITY;
ALTER TABLE public.messages FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calls FORCE ROW LEVEL SECURITY;

-- Profiles: authenticated users may read profiles needed by the app.
DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Profiles: users may update only their own row.
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Designers: authenticated users may read designer profiles.
DROP POLICY IF EXISTS "designers_select_authenticated" ON public.designers;
CREATE POLICY "designers_select_authenticated"
  ON public.designers
  FOR SELECT
  TO authenticated
  USING (true);

-- Designers: a designer may update only the row linked to their profile.
DROP POLICY IF EXISTS "designers_update_own" ON public.designers;
CREATE POLICY "designers_update_own"
  ON public.designers
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = profile_id)
  WITH CHECK ((SELECT auth.uid()) = profile_id);

-- Bookings: customer reads own bookings; assigned designer reads theirs.
DROP POLICY IF EXISTS "bookings_select_participants" ON public.bookings;
CREATE POLICY "bookings_select_participants"
  ON public.bookings
  FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = customer_id
    OR designer_id IN (
      SELECT d.id
      FROM public.designers d
      WHERE d.profile_id = (SELECT auth.uid())
    )
  );

-- Bookings: customer creates a booking as themselves.
DROP POLICY IF EXISTS "bookings_insert_own_customer" ON public.bookings;
CREATE POLICY "bookings_insert_own_customer"
  ON public.bookings
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = customer_id);

-- Intentionally no bookings UPDATE policy for authenticated clients.
-- Core fields are also blocked by prevent_booking_core_field_changes().
DROP POLICY IF EXISTS "bookings_update_participants" ON public.bookings;

-- Messages: only booking participants can read (inherits bookings SELECT RLS).
DROP POLICY IF EXISTS "messages_select_participants" ON public.messages;
CREATE POLICY "messages_select_participants"
  ON public.messages
  FOR SELECT
  TO authenticated
  USING (
    booking_id IN (SELECT b.id FROM public.bookings b)
  );

-- Messages: only a participant may send, and only as themselves.
DROP POLICY IF EXISTS "messages_insert_participants" ON public.messages;
CREATE POLICY "messages_insert_participants"
  ON public.messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = sender_id
    AND booking_id IN (SELECT b.id FROM public.bookings b)
  );

-- Calls: only booking participants can read.
DROP POLICY IF EXISTS "calls_select_participants" ON public.calls;
CREATE POLICY "calls_select_participants"
  ON public.calls
  FOR SELECT
  TO authenticated
  USING (
    booking_id IN (SELECT b.id FROM public.bookings b)
  );

-- Calls: only booking participants can create.
DROP POLICY IF EXISTS "calls_insert_participants" ON public.calls;
CREATE POLICY "calls_insert_participants"
  ON public.calls
  FOR INSERT
  TO authenticated
  WITH CHECK (
    booking_id IN (SELECT b.id FROM public.bookings b)
  );

-- Calls: only booking participants can update, and only for a booking they can access.
DROP POLICY IF EXISTS "calls_update_participants" ON public.calls;
CREATE POLICY "calls_update_participants"
  ON public.calls
  FOR UPDATE
  TO authenticated
  USING (
    booking_id IN (SELECT b.id FROM public.bookings b)
  )
  WITH CHECK (
    booking_id IN (SELECT b.id FROM public.bookings b)
  );
