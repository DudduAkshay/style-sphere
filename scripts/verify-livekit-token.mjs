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

const url = env.VITE_SUPABASE_URL
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY
const password = 'VerifyTest123!'
const videoBookingId = '23923ad9-e642-4f4b-9b3f-596e046df1e9'
const fn = `${url}/functions/v1/livekit-token`

function summary(obj) {
  if (!obj || typeof obj !== 'object') return String(obj)
  return {
    hasToken: Boolean(obj.token),
    hasUrl: Boolean(obj.url),
    roomName: obj.roomName ?? null,
    callId: obj.callId ? 'present' : null,
    status: obj.status ?? null,
    error: obj.error ?? null,
  }
}

async function login(email) {
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await client.auth.signInWithPassword({ email, password })
  if (error) throw error
  return { client, token: data.session.access_token, userId: data.user.id }
}

async function invoke(accessToken, body) {
  const res = await fetch(fn, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      apikey: key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  return { status: res.status, body: summary(json) }
}

const results = []

// 1) unauthenticated
{
  const res = await fetch(fn, {
    method: 'POST',
    headers: { Authorization: 'Bearer invalid', apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId: videoBookingId, action: 'join', callType: 'VIDEO' }),
  })
  results.push({ name: 'unauth_401', ok: res.status === 401, detail: `status=${res.status}` })
}

const customer = await login('customer.verify.manual@example.com')
const designer = await login('designer.verify.manual@example.com')

// 2) create throwaway unrelated user via signup
const outsiderEmail = `outsider.stage6.${Date.now()}@example.com`
const outsiderClient = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
const { data: outsiderData, error: outsiderErr } = await outsiderClient.auth.signUp({
  email: outsiderEmail,
  password,
})
if (outsiderErr || !outsiderData.session) {
  results.push({ name: 'outsider_signup', ok: false, detail: outsiderErr?.message ?? 'no session' })
} else {
  const denied = await invoke(outsiderData.session.access_token, {
    bookingId: videoBookingId,
    action: 'join',
    callType: 'VIDEO',
  })
  results.push({
    name: 'unrelated_403',
    ok: denied.status === 403 || denied.body.error === 'Not a participant of this booking',
    detail: `status=${denied.status} body=${JSON.stringify(denied.body)}`,
  })
}

const customerJoin = await invoke(customer.token, {
  bookingId: videoBookingId,
  action: 'join',
  callType: 'VIDEO',
})
results.push({
  name: 'customer_token',
  ok: customerJoin.status === 200 && customerJoin.body.hasToken && customerJoin.body.hasUrl && customerJoin.body.roomName === `booking_${videoBookingId}`,
  detail: `status=${customerJoin.status} body=${JSON.stringify(customerJoin.body)}`,
})

const designerJoin = await invoke(designer.token, {
  bookingId: videoBookingId,
  action: 'join',
  callType: 'VIDEO',
  callId: undefined,
})
results.push({
  name: 'designer_token',
  ok: designerJoin.status === 200 && designerJoin.body.hasToken && designerJoin.body.roomName === `booking_${videoBookingId}`,
  detail: `status=${designerJoin.status} body=${JSON.stringify(designerJoin.body)}`,
})

const end = await invoke(customer.token, {
  bookingId: videoBookingId,
  action: 'end',
  callType: 'VIDEO',
  callId: undefined,
})
results.push({
  name: 'end_call',
  ok: end.status === 200 && (end.body.status === 'ENDED' || end.body.error == null),
  detail: `status=${end.status} body=${JSON.stringify(end.body)}`,
})

for (const r of results) {
  console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name} :: ${r.detail}`)
}
const failed = results.filter((r) => !r.ok).length
process.exit(failed === 0 ? 0 : 1)
