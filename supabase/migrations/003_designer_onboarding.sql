-- Designer marketplace fields + secure onboarding RPC.
-- Does not change booking/chat/call tables.

ALTER TABLE public.designers
  ADD COLUMN IF NOT EXISTS professional_title text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS location text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS price_chat numeric(12, 2) NOT NULL DEFAULT 0 CHECK (price_chat >= 0),
  ADD COLUMN IF NOT EXISTS price_voice numeric(12, 2) NOT NULL DEFAULT 0 CHECK (price_voice >= 0),
  ADD COLUMN IF NOT EXISTS price_video numeric(12, 2) NOT NULL DEFAULT 0 CHECK (price_video >= 0),
  ADD COLUMN IF NOT EXISTS price_basis_minutes integer NOT NULL DEFAULT 30 CHECK (price_basis_minutes > 0);

-- Block direct client role escalation on profiles.
CREATE OR REPLACE FUNCTION public.prevent_profile_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  -- Allow only privileged/definer roles (used by register_as_designer).
  IF NEW.role IS DISTINCT FROM OLD.role
    AND current_user NOT IN ('postgres', 'supabase_admin') THEN
    RAISE EXCEPTION 'Profile role cannot be changed directly'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_prevent_role_change ON public.profiles;
CREATE TRIGGER trg_profiles_prevent_role_change
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_role_change();

-- Secure designer registration: creates designers row + sets DESIGNER role.
CREATE OR REPLACE FUNCTION public.register_as_designer(
  p_full_name text,
  p_avatar_url text DEFAULT NULL,
  p_professional_title text DEFAULT '',
  p_bio text DEFAULT NULL,
  p_specialties text[] DEFAULT '{}',
  p_experience_years integer DEFAULT 0,
  p_languages text[] DEFAULT '{}',
  p_location text DEFAULT '',
  p_price_chat numeric DEFAULT 0,
  p_price_voice numeric DEFAULT 0,
  p_price_video numeric DEFAULT 0,
  p_is_online boolean DEFAULT false
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  designer_id uuid;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF EXISTS (SELECT 1 FROM public.designers d WHERE d.profile_id = uid) THEN
    SELECT d.id INTO designer_id FROM public.designers d WHERE d.profile_id = uid;
    RETURN designer_id;
  END IF;

  UPDATE public.profiles
  SET
    role = 'DESIGNER'::public.user_role,
    full_name = COALESCE(NULLIF(TRIM(p_full_name), ''), full_name),
    avatar_url = COALESCE(NULLIF(TRIM(p_avatar_url), ''), avatar_url),
    updated_at = now()
  WHERE id = uid;

  INSERT INTO public.designers (
    profile_id,
    professional_title,
    bio,
    specialties,
    experience_years,
    languages,
    location,
    price_chat,
    price_voice,
    price_video,
    is_online
  )
  VALUES (
    uid,
    COALESCE(p_professional_title, ''),
    p_bio,
    COALESCE(p_specialties, '{}'::text[]),
    GREATEST(COALESCE(p_experience_years, 0), 0),
    COALESCE(p_languages, '{}'::text[]),
    COALESCE(p_location, ''),
    GREATEST(COALESCE(p_price_chat, 0), 0),
    GREATEST(COALESCE(p_price_voice, 0), 0),
    GREATEST(COALESCE(p_price_video, 0), 0),
    COALESCE(p_is_online, false)
  )
  RETURNING id INTO designer_id;

  RETURN designer_id;
END;
$$;

REVOKE ALL ON FUNCTION public.register_as_designer(
  text, text, text, text, text[], integer, text[], text, numeric, numeric, numeric, boolean
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_as_designer(
  text, text, text, text, text[], integer, text[], text, numeric, numeric, numeric, boolean
) TO authenticated;
