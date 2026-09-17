-- Auto-confirm any users still waiting on email verification (dev-friendly login).
UPDATE auth.users
SET
  email_confirmed_at = COALESCE(email_confirmed_at, now()),
  updated_at = now()
WHERE email_confirmed_at IS NULL;
