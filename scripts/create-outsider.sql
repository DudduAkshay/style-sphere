DO $$
DECLARE
  uid uuid := gen_random_uuid();
BEGIN
  INSERT INTO auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at, confirmation_token, recovery_token,
    email_change_token_new, email_change
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    uid,
    'authenticated',
    'authenticated',
    'outsider.stage6@example.com',
    crypt('VerifyTest123!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Outsider"}'::jsonb,
    now(), now(), '', '', '', ''
  );
  INSERT INTO public.profiles (id, role, full_name)
  VALUES (uid, 'CUSTOMER', 'Outsider')
  ON CONFLICT (id) DO NOTHING;
END $$;
