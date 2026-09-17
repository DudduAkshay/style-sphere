-- Force demo designer role + designer row (RLS-safe via linked DB role).
DO $$
DECLARE
  designer_uid uuid;
BEGIN
  SELECT id INTO designer_uid FROM auth.users WHERE email = 'meera.kapoor@stylesphere.app';
  IF designer_uid IS NULL THEN
    RAISE EXCEPTION 'Demo designer auth user missing';
  END IF;

  UPDATE public.profiles
  SET role = 'DESIGNER',
      full_name = COALESCE(NULLIF(full_name, ''), 'Meera Kapoor'),
      avatar_url = COALESCE(avatar_url, '/images/designers/meera.svg')
  WHERE id = designer_uid;

  IF NOT EXISTS (SELECT 1 FROM public.designers WHERE profile_id = designer_uid) THEN
    INSERT INTO public.designers (
      profile_id, professional_title, bio, specialties, experience_years,
      languages, location, price_chat, price_voice, price_video, is_online
    ) VALUES (
      designer_uid,
      'Bridal & Occasion Stylist',
      'Demo designer account for StyleSphere.',
      ARRAY['Bridal Fashion', 'Personal Styling']::text[],
      8,
      ARRAY['English', 'Hindi']::text[],
      'Mumbai',
      299, 499, 799,
      true
    );
  END IF;
END $$;
