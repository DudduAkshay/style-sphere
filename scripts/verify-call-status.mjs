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

async function session(email) {
  const c = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data, error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data.session.access_token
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

const customer = await session('customer.verify.manual@example.com')
const designer = await session('designer.verify.manual@example.com')

// REJECT flow
{
  const start = await invoke(customer, { bookingId: videoId, action: 'join', callType: 'VIDEO' })
  const reject = await invoke(designer, {
    bookingId: videoId,
    action: 'reject',
    callType: 'VIDEO',
    callId: start.json.callId,
  })
  console.log(
    reject.status === 200 && reject.json.status === 'REJECTED' ? 'PASS REJECT' : 'FAIL REJECT',
    `http=${reject.status} status=${reject.json.status}`,
  )
}

// MISSED flow
{
  const start = await invoke(customer, { bookingId: voiceId, action: 'join', callType: 'VOICE' })
  const miss = await invoke(designer, {
    bookingId: voiceId,
    action: 'miss',
    callType: 'VOICE',
    callId: start.json.callId,
  })
  console.log(
    miss.status === 200 && miss.json.status === 'MISSED' ? 'PASS MISSED' : 'FAIL MISSED',
    `http=${miss.status} status=${miss.json.status}`,
  )
}

// END flow
{
  const start = await invoke(customer, { bookingId: videoId, action: 'join', callType: 'VIDEO' })
  const end = await invoke(customer, {
    bookingId: videoId,
    action: 'end',
    callType: 'VIDEO',
    callId: start.json.callId,
  })
  console.log(
    end.status === 200 && end.json.status === 'ENDED' ? 'PASS END' : 'FAIL END',
    `http=${end.status} status=${end.json.status}`,
  )
}
