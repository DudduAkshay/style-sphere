import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../ui/Button'
import { DesignerService } from '../../services/designerService'
import { VideoCallService } from '../../services/videoCallService'
import { VoiceCallService } from '../../services/voiceCallService'
import { supabase } from '../../lib/supabaseClient'
import { useAuthStore } from '../../stores/authStore'
import { useCallStore } from '../../stores/callStore'
import { BookingService } from '../../services/bookingService'

/** Listens for RINGING calls assigned to the logged-in designer. */
export function IncomingCallListener() {
  const user = useAuthStore((state) => state.user)
  const incoming = useCallStore((state) => state.incoming)
  const navigate = useNavigate()
  const designer = user?.role === 'DESIGNER' ? DesignerService.getByUserId(user.id) : undefined

  useEffect(() => {
    if (!user || user.role !== 'DESIGNER' || !designer) return

    const channel = supabase
      .channel(`incoming-calls:${designer.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'calls',
          filter: `status=eq.RINGING`,
        },
        async (payload) => {
          const row = payload.new as {
            id: string
            booking_id: string
            call_type: 'VOICE' | 'VIDEO'
            status: string
          }
          const booking = BookingService.getById(row.booking_id)
          if (!booking || booking.designerId !== designer.id) {
            await BookingService.refreshFromSupabase()
            const refreshed = BookingService.getById(row.booking_id)
            if (!refreshed || refreshed.designerId !== designer.id) return
            useCallStore.getState().setIncoming({
              bookingId: refreshed.id,
              callId: row.id,
              callType: row.call_type,
              customerName: refreshed.customerName,
            })
            return
          }
          useCallStore.getState().setIncoming({
            bookingId: booking.id,
            callId: row.id,
            callType: row.call_type,
            customerName: booking.customerName,
          })
        },
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [user, designer?.id])

  useEffect(() => {
    if (!incoming) return
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          if (incoming.callType === 'VIDEO') await VideoCallService.miss(incoming.bookingId)
          else await VoiceCallService.miss(incoming.bookingId)
        } finally {
          useCallStore.getState().setIncoming(null)
        }
      })()
    }, 45000)
    return () => window.clearTimeout(timer)
  }, [incoming?.callId])

  if (!incoming) return null
  const call = incoming

  async function accept() {
    // Clear banner/timer immediately; call page joins LiveKit and accepts RINGING.
    useCallStore.getState().setIncoming(null)
    const path =
      call.callType === 'VIDEO'
        ? `/designer/call/video/${call.bookingId}`
        : `/designer/call/voice/${call.bookingId}`
    navigate(path)
  }

  async function reject() {
    useCallStore.getState().setIncoming(call)
    try {
      if (call.callType === 'VIDEO') await VideoCallService.reject(call.bookingId)
      else await VoiceCallService.reject(call.bookingId)
    } finally {
      useCallStore.getState().setIncoming(null)
    }
  }

  return (
    <div className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 rounded-2xl border border-line bg-cream p-4 shadow-lg md:inset-x-auto md:right-8 md:bottom-8 md:w-96">
      <p className="text-xs tracking-wide text-lavender uppercase">Incoming {call.callType.toLowerCase()} call</p>
      <p className="mt-1 font-semibold">{call.customerName ?? 'Client'}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button onClick={() => void accept()}>Accept</Button>
        <Button variant="danger" onClick={() => void reject()}>
          Decline
        </Button>
      </div>
    </div>
  )
}
