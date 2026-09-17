import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'

const env = Object.fromEntries(
  readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((l) => !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=')
      return [l.slice(0, i), l.slice(i + 1)]
    }),
)

const client = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const { data, error } = await client.auth.signInWithPassword({
  email: 'designer.verify.manual@example.com',
  password: 'VerifyTest123!',
})
if (error) throw error

const res = await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/livekit-token`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${data.session.access_token}`,
    apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    bookingId: '23923ad9-e642-4f4b-9b3f-596e046df1e9',
    action: 'join',
    callType: 'VIDEO',
  }),
})
const j = await res.json()
const payload = JSON.parse(Buffer.from(String(j.token || '').split('.')[1], 'base64url').toString())
const host = String(j.url || '')
  .replace(/^wss:\/\//, '')
  .replace(/^https:\/\//, '')
  .split('/')[0]

console.log(
  JSON.stringify(
    {
      status: res.status,
      urlHost: host,
      issPrefix: String(payload.iss || '').slice(0, 6),
      issLooksLikeApiKey: /^API/.test(String(payload.iss || '')),
      issLength: String(payload.iss || '').length,
      hasVideoGrant: Boolean(payload.video),
      error: j.error ?? null,
    },
    null,
    2,
  ),
)
