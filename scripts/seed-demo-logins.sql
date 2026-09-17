-- Ensure demo login users exist, are confirmed, and use password demo1234.
DO $$
DECLARE
  customer_id uuid;
  designer_id uuid;
  designer_row_id uuid;
BEGIN
  -- Confirm every existing user (no Gmail confirmation required).
  UPDATE auth.users
  SET email_confirmed_at = COALESCE(email_confirmed_at, now()),
      updated_at = now()
  WHERE email_confirmed_at IS NULL;

  SELECT id INTO customer_id FROM auth.users WHERE email = 'aisha@stylesphere.app';
  IF customer_id IS NULL THEN
    customer_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      customer_id,
      'authenticated',
      'authenticated',
      'aisha@stylesphere.app',
      crypt('demo1234', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Aisha Rahman"}'::jsonb,
      now(), now(), '', '', '', ''
    );
  ELSE
    UPDATE auth.users
    SET encrypted_password = crypt('demo1234', gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, now()),
        updated_at = now()
    WHERE id = customer_id;
  END IF;

  INSERT INTO public.profiles (id, role, full_name, avatar_url)
  VALUES (customer_id, 'CUSTOMER', 'Aisha Rahman', '/images/customers/aisha.svg')
  ON CONFLICT (id) DO UPDATE
  SET role = 'CUSTOMER',
      full_name = EXCLUDED.full_name,
      avatar_url = COALESCE(public.profiles.avatar_url, EXCLUDED.avatar_url);

  SELECT id INTO designer_id FROM auth.users WHERE email = 'meera.kapoor@stylesphere.app';
  IF designer_id IS NULL THEN
    designer_id := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token,
      email_change_token_new, email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      designer_id,
      'authenticated',
      'authenticated',
      'meera.kapoor@stylesphere.app',
      crypt('demo1234', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Meera Kapoor"}'::jsonb,
      now(), now(), '', '', '', ''
    );
  ELSE
    UPDATE auth.users
    SET encrypted_password = crypt('demo1234', gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, now()),
        updated_at = now()
    WHERE id = designer_id;
  END IF;

  INSERT INTO public.profiles (id, role, full_name, avatar_url)
  VALUES (designer_id, 'DESIGNER', 'Meera Kapoor', '/images/designers/meera.svg')
  ON CONFLICT (id) DO UPDATE
  SET role = 'DESIGNER',
      full_name = EXCLUDED.full_name,
      avatar_url = COALESCE(public.profiles.avatar_url, EXCLUDED.avatar_url);

  SELECT id INTO designer_row_id FROM public.designers WHERE profile_id = designer_id;
  IF designer_row_id IS NULL THEN
    INSERT INTO public.designers (
      profile_id, professional_title, bio, specialties, experience_years,
      languages, location, pricing, online
    ) VALUES (
      designer_id,
      'Bridal & Occasion Stylist',
      'Demo designer account for StyleSphere.',
      ARRAY['Bridal Fashion', 'Personal Styling']::text[],
      8,
      ARRAY['English', 'Hindi']::text[],
      'Mumbai',
      '{"CHAT":299,"VOICE":499,"VIDEO":799}'::jsonb,
      true
    );
  END IF;
END $$;
