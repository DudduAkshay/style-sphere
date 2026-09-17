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

const c = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
})
await c.auth.signInWithPassword({
  email: 'customer.verify.manual@example.com',
  password: 'VerifyTest123!',
})
const s = (await c.auth.getSession()).data.session
const r = await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/livekit-token`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${s.access_token}`,
    apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    bookingId: '67347d3c-2c6a-41a0-8664-367876f786ed',
    action: 'join',
    callType: 'VOICE',
  }),
})
const b = await r.json()
const url = String(b.url || '')

console.log('urlLength', url.length)
console.log('hasWhitespace', /\s/.test(url))
console.log('protocolPrefix', url.slice(0, Math.min(10, url.length)).replace(/[a-z0-9]/gi, 'x'))
console.log('rawPrefixCodes', [...url.slice(0, 8)].map((ch) => ch.charCodeAt(0)).join(','))
console.log('containsWss', url.includes('wss://'))
console.log('containsHttps', url.includes('https://'))
console.log('containsLivekitCloud', url.includes('livekit.cloud'))
console.log('isHostnameOnly', /^[a-z0-9-]+\.livekit\.cloud\/?$/i.test(url))

const parts = String(b.token || '').split('.')
const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
console.log('jwtRoom', payload.video?.room)
console.log('jwtPublish', payload.video?.canPublish)
console.log('jwtSubscribe', payload.video?.canSubscribe)

await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/livekit-token`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${s.access_token}`,
    apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    bookingId: '67347d3c-2c6a-41a0-8664-367876f786ed',
    action: 'end',
    callType: 'VOICE',
    callId: b.callId,
  }),
})
