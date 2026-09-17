import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'
import { AccessToken } from 'npm:livekit-server-sdk@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

type CallType = 'VOICE' | 'VIDEO'
type Action = 'join' | 'accept' | 'reject' | 'end' | 'miss'

type Body = {
  bookingId?: string
  action?: Action
  callType?: CallType
  callId?: string
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    const livekitUrl = Deno.env.get('LIVEKIT_URL')
    const livekitApiKey = Deno.env.get('LIVEKIT_API_KEY')?.trim()
    const livekitApiSecret = Deno.env.get('LIVEKIT_API_SECRET')?.trim()

    if (!supabaseUrl || !serviceRoleKey) {
      return json({ error: 'Supabase env not configured' }, 500)
    }
    if (!livekitUrl || !livekitApiKey || !livekitApiSecret) {
      return json(
        {
          error:
            'LiveKit secrets not configured. Set LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET.',
        },
        503,
      )
    }

    if (isPlaceholderLivekitCredential(livekitApiKey, 'key')) {
      return json(
        {
          error:
            'LiveKit API key is still a placeholder. Set the real API Key from cloud.livekit.io (Settings → Keys) for this project.',
        },
        503,
      )
    }
    if (isPlaceholderLivekitCredential(livekitApiSecret, 'secret')) {
      return json(
        {
          error:
            'LiveKit API secret is still a placeholder. Set the real API Secret from cloud.livekit.io for the same project as LIVEKIT_URL.',
        },
        503,
      )
    }

    const normalizedLivekitUrl = normalizeLivekitUrl(livekitUrl)
    if (!normalizedLivekitUrl) {
      return json(
        {
          error:
            'LIVEKIT_URL is invalid. Set it to your LiveKit WebSocket URL, e.g. wss://<project>.livekit.cloud',
        },
        503,
      )
    }

    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return json({ error: 'Missing authorization' }, 401)
    }

    const jwt = authHeader.replace('Bearer ', '')
    const admin = createClient(supabaseUrl, serviceRoleKey)
    const {
      data: { user },
      error: userError,
    } = await admin.auth.getUser(jwt)
    if (userError || !user) {
      return json({ error: 'Invalid session' }, 401)
    }

    const body = (await req.json()) as Body
    const action = body.action ?? 'join'
    if (!body.bookingId) {
      return json({ error: 'bookingId is required' }, 400)
    }

    const { data: booking, error: bookingError } = await admin
      .from('bookings')
      .select('id, customer_id, designer_id, consultation_type, status')
      .eq('id', body.bookingId)
      .single()

    if (bookingError || !booking) {
      return json({ error: 'Booking not found' }, 404)
    }

    const { data: designer } = await admin
      .from('designers')
      .select('id, profile_id')
      .eq('id', booking.designer_id)
      .single()

    const isCustomer = booking.customer_id === user.id
    const isDesigner = designer?.profile_id === user.id
    if (!isCustomer && !isDesigner) {
      return json({ error: 'Not a participant of this booking' }, 403)
    }

    if (booking.consultation_type !== 'VOICE' && booking.consultation_type !== 'VIDEO') {
      return json({ error: 'Booking is not a voice or video consultation' }, 400)
    }

    const callType = (body.callType ?? booking.consultation_type) as CallType
    if (callType !== booking.consultation_type) {
      return json({ error: 'Call type does not match booking consultation type' }, 400)
    }

    // Join/accept only for active consultations; reject/miss/end allowed on any participant booking.
    if (action === 'join' || action === 'accept') {
      if (booking.status !== 'CONFIRMED' && booking.status !== 'IN_PROGRESS') {
        return json(
          { error: 'Booking must be CONFIRMED or IN_PROGRESS to start a call' },
          400,
        )
      }
    }

    const roomName = `booking_${booking.id}`

    if (action === 'reject' || action === 'miss' || action === 'end') {
      const nextStatus = action === 'reject' ? 'REJECTED' : action === 'miss' ? 'MISSED' : 'ENDED'
      let query = admin.from('calls').update({
        status: nextStatus,
        ended_at: new Date().toISOString(),
      })
      if (body.callId) query = query.eq('id', body.callId)
      else query = query.eq('booking_id', booking.id).eq('call_type', callType).in('status', ['RINGING', 'ACCEPTED'])

      const { data: updated, error: updateError } = await query.select('*').maybeSingle()
      if (updateError) return json({ error: updateError.message }, 400)
      return json({ callId: updated?.id ?? body.callId ?? null, status: nextStatus, roomName })
    }

    let callId = body.callId ?? null
    let callStatus: string = 'RINGING'

    if (action === 'accept') {
      const { data: existing } = await admin
        .from('calls')
        .select('*')
        .eq('booking_id', booking.id)
        .eq('call_type', callType)
        .eq('status', 'RINGING')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (!existing) {
        return json({ error: 'No ringing call to accept' }, 404)
      }

      const { data: accepted, error: acceptError } = await admin
        .from('calls')
        .update({
          status: 'ACCEPTED',
          started_at: existing.started_at ?? new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select('*')
        .single()

      if (acceptError || !accepted) {
        return json({ error: acceptError?.message ?? 'Could not accept call' }, 400)
      }
      callId = accepted.id
      callStatus = 'ACCEPTED'
    } else {
      // join / start outgoing
      const { data: openCall } = await admin
        .from('calls')
        .select('*')
        .eq('booking_id', booking.id)
        .eq('call_type', callType)
        .in('status', ['RINGING', 'ACCEPTED'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (openCall) {
        callId = openCall.id
        callStatus = openCall.status
        if (openCall.status === 'RINGING' && isDesigner) {
          // Designer joining a ringing call = accept
          const { data: accepted } = await admin
            .from('calls')
            .update({
              status: 'ACCEPTED',
              started_at: openCall.started_at ?? new Date().toISOString(),
            })
            .eq('id', openCall.id)
            .select('*')
            .single()
          if (accepted) {
            callId = accepted.id
            callStatus = 'ACCEPTED'
          }
        }
      } else {
        const { data: created, error: createError } = await admin
          .from('calls')
          .insert({
            booking_id: booking.id,
            call_type: callType,
            room_name: roomName,
            status: 'RINGING',
          })
          .select('*')
          .single()

        if (createError || !created) {
          return json({ error: createError?.message ?? 'Could not create call' }, 400)
        }
        callId = created.id
        callStatus = 'RINGING'
      }
    }

    await admin
      .from('bookings')
      .update({ status: 'IN_PROGRESS' })
      .eq('id', booking.id)
      .in('status', ['CONFIRMED', 'PENDING', 'IN_PROGRESS'])

    const at = new AccessToken(livekitApiKey, livekitApiSecret, {
      identity: user.id,
      name: user.user_metadata?.full_name ?? user.email ?? user.id,
      ttl: '2h',
    })
    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
    })
    const token = await at.toJwt()

    return json({
      token,
      url: normalizedLivekitUrl,
      roomName,
      callId,
      status: callStatus,
      callType,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error'
    return json({ error: message }, 500)
  }
})

/** Accept wss://… or bare <project>.livekit.cloud; reject placeholders. */
function normalizeLivekitUrl(raw: string): string | null {
  const value = raw.trim().replace(/^['"]|['"]$/g, '')
  if (!value) return null
  if (/^your[_-]/i.test(value) || value.includes('...') || value.includes('<') || value.includes('YOUR_')) {
    return null
  }
  if (/^wss?:\/\//i.test(value)) return value.replace(/\/$/, '')
  if (/^https?:\/\//i.test(value)) {
    return value.replace(/^http/i, 'ws').replace(/\/$/, '')
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(value)) {
    return `wss://${value}`
  }
  return null
}

function isPlaceholderLivekitCredential(value: string, kind: 'key' | 'secret'): boolean {
  const v = value.trim()
  if (!v) return true
  if (/your[_-]?real|your[_-]?api|placeholder|changeme|replace|example|xxx+/i.test(v)) return true
  if (v.includes('<') || v.includes('...') || v.includes('YOUR_')) return true
  if (kind === 'key') {
    // LiveKit Cloud API keys look like APIxxxxxxxxxxxx
    if (!/^API[A-Za-z0-9]+$/.test(v)) return true
  }
  if (kind === 'secret') {
    // Secrets are long random strings; placeholders are short / labeled
    if (v.length < 20) return true
  }
  return false
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
