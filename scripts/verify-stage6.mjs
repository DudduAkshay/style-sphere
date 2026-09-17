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
const voiceId = '67347d3c-2c6a-41a0-8664-367876f786ed'
const videoId = '23923ad9-e642-4f4b-9b3f-596e046df1e9'
const fn = `${url}/functions/v1/livekit-token`
const results = []

function pass(name, detail = '') {
  results.push({ name, ok: true, detail })
  console.log('PASS', name, detail)
}
function fail(name, detail = '') {
  results.push({ name, ok: false, detail })
  console.log('FAIL', name, detail)
}

async function login(email) {
  const c = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw error
  return { token: data.session.access_token, userId: data.user.id }
}

async function invoke(token, body) {
  const res = await fetch(fn, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  return { status: res.status, json }
}

function summarizeUrl(u) {
  if (typeof u !== 'string') return { ok: false }
  return {
    ok: /^wss:\/\//i.test(u) && u.includes('livekit.cloud'),
    isWss: /^wss:\/\//i.test(u),
    livekitCloud: u.includes('livekit.cloud'),
  }
}

// unauth
{
  const res = await fetch(fn, {
    method: 'POST',
    headers: { Authorization: 'Bearer invalid', apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId: voiceId, action: 'join', callType: 'VOICE' }),
  })
  res.status === 401 ? pass('unauth_401', `status=${res.status}`) : fail('unauth_401', `status=${res.status}`)
}

const customer = await login('customer.verify.manual@example.com')
const designer = await login('designer.verify.manual@example.com')
const outsider = await login('outsider.stage6@example.com')

// outsider
{
  const r = await invoke(outsider.token, { bookingId: voiceId, action: 'join', callType: 'VOICE' })
  r.status === 403 || r.json.error === 'Not a participant of this booking'
    ? pass('outsider_403', `status=${r.status}`)
    : fail('outsider_403', `status=${r.status} err=${r.json.error}`)
}

// wrong type
{
  const r = await invoke(customer.token, { bookingId: voiceId, action: 'join', callType: 'VIDEO' })
  r.status === 400
    ? pass('voice_booking_rejects_video_type', `status=${r.status}`)
    : fail('voice_booking_rejects_video_type', `status=${r.status}`)
}

// customer voice join
{
  const r = await invoke(customer.token, { bookingId: voiceId, action: 'join', callType: 'VOICE' })
  const u = summarizeUrl(r.json.url)
  const jwt = r.json.token ? JSON.parse(Buffer.from(String(r.json.token).split('.')[1], 'base64url').toString()) : null
  const ok =
    r.status === 200 &&
    u.ok &&
    r.json.roomName === `booking_${voiceId}` &&
    jwt?.sub === customer.userId &&
    jwt?.video?.room === `booking_${voiceId}` &&
    jwt?.video?.canPublish === true &&
    jwt?.video?.canSubscribe === true
  ok
    ? pass('customer_voice_token', `room=${r.json.roomName} status=${r.json.status}`)
    : fail('customer_voice_token', `http=${r.status} room=${r.json.roomName}`)
  const callId = r.json.callId

  const d = await invoke(designer.token, { bookingId: voiceId, action: 'join', callType: 'VOICE', callId })
  d.status === 200 && d.json.roomName === `booking_${voiceId}` && d.json.status === 'ACCEPTED'
    ? pass('designer_voice_accept_join', `status=${d.json.status}`)
    : fail('designer_voice_accept_join', `http=${d.status} status=${d.json.status}`)

  const end = await invoke(customer.token, { bookingId: voiceId, action: 'end', callType: 'VOICE', callId })
  end.status === 200 && end.json.status === 'ENDED'
    ? pass('voice_end', `status=${end.json.status}`)
    : fail('voice_end', `http=${end.status}`)
}

// video lifecycle reject
{
  const start = await invoke(customer.token, { bookingId: videoId, action: 'join', callType: 'VIDEO' })
  const reject = await invoke(designer.token, {
    bookingId: videoId,
    action: 'reject',
    callType: 'VIDEO',
    callId: start.json.callId,
  })
  reject.status === 200 && reject.json.status === 'REJECTED'
    ? pass('video_reject', `status=${reject.json.status}`)
    : fail('video_reject', `http=${reject.status}`)
}

// miss
{
  const start = await invoke(customer.token, { bookingId: voiceId, action: 'join', callType: 'VOICE' })
  const miss = await invoke(designer.token, {
    bookingId: voiceId,
    action: 'miss',
    callType: 'VOICE',
    callId: start.json.callId,
  })
  miss.status === 200 && miss.json.status === 'MISSED'
    ? pass('voice_miss', `status=${miss.json.status}`)
    : fail('voice_miss', `http=${miss.status}`)
}

// video token both sides same room
{
  const c = await invoke(customer.token, { bookingId: videoId, action: 'join', callType: 'VIDEO' })
  const d = await invoke(designer.token, { bookingId: videoId, action: 'join', callType: 'VIDEO' })
  const same =
    c.status === 200 &&
    d.status === 200 &&
    c.json.roomName === d.json.roomName &&
    c.json.roomName === `booking_${videoId}` &&
    summarizeUrl(c.json.url).ok
  same ? pass('video_same_room', c.json.roomName) : fail('video_same_room', `${c.json.roomName}/${d.json.roomName}`)
  await invoke(customer.token, { bookingId: videoId, action: 'end', callType: 'VIDEO', callId: c.json.callId })
}

const failed = results.filter((r) => !r.ok).length
console.log(failed === 0 ? 'ALL_AUTOMATED_CHECKS_PASS' : `FAILED_${failed}`)
process.exit(failed === 0 ? 0 : 1)
