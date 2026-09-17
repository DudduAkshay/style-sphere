import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SessionBillingBar } from '../../components/calls/SessionBillingBar'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { VoiceCallService } from '../../services/voiceCallService'
import { useAuthStore } from '../../stores/authStore'
import { useCallStore } from '../../stores/callStore'

function formatDuration(total: number) {
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

export function VoiceCallPage({ role }: { role: 'CUSTOMER' | 'DESIGNER' }) {
  const { bookingId = '' } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const voice = useCallStore((state) => state.voice)
  const [joining, setJoining] = useState(true)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined
  const peer =
    role === 'CUSTOMER'
      ? designer
      : booking
        ? {
            name: booking.customerName ?? 'Client',
            avatarUrl: booking.customerAvatarUrl ?? '/images/customers/aisha.svg',
          }
        : undefined

  useEffect(() => {
    const current = BookingService.getById(bookingId)
    if (!current) return
    let cancelled = false
    setJoining(true)
    void VoiceCallService.join(current.id)
      .then(() => {
        if (!cancelled) useCallStore.getState().setIncoming(null)
      })
      .catch((error) => {
        if (cancelled) return
        useCallStore.getState().patchVoice({
          error: error instanceof Error ? error.message : 'Could not join voice call',
          status: 'ended',
        })
      })
      .finally(() => {
        if (!cancelled) setJoining(false)
      })

    return () => {
      cancelled = true
      // Soft disconnect only — hangUp() persists ENDED. Avoid wiping store on StrictMode remount.
      void VoiceCallService.softDisconnect()
    }
  }, [bookingId])

  if (!booking || !peer || !user) {
    return <p className="p-6 text-sm">Call unavailable.</p>
  }

  const activeBooking = booking

  const statusLabel =
    joining || voice.status === 'connecting'
      ? 'Connecting…'
      : voice.status === 'reconnecting'
        ? 'Reconnecting…'
        : voice.status === 'ended'
          ? 'Call ended'
          : 'Connected'

  async function hangUp() {
    await VoiceCallService.leave()
    navigate(role === 'DESIGNER' ? '/designer/bookings' : `/bookings/${activeBooking.id}`)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[linear-gradient(180deg,#d6456a_0%,#2c1a22_100%)] px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-cream">
      <p className="text-center text-xs tracking-[0.2em] uppercase opacity-80">Voice consultation</p>
      {designer ? (
        <div className="mx-auto mt-4 w-full max-w-md text-ink">
          <SessionBillingBar
            booking={activeBooking}
            designer={designer}
            customerId={activeBooking.customerId}
            canPay={role === 'CUSTOMER'}
          />
        </div>
      ) : null}
      <div className="mt-6 flex flex-1 flex-col items-center justify-center text-center">
        <Avatar src={peer.avatarUrl} alt={peer.name} size={112} />
        <h1 className="mt-5 font-display text-4xl">{peer.name}</h1>
        <p className="mt-2 text-sm opacity-80 animate-pulse-soft">{statusLabel}</p>
        {voice.status === 'connected' ? (
          <p className="mt-2 font-medium">{formatDuration(voice.durationSeconds)}</p>
        ) : null}
        {voice.error ? <p className="mt-3 text-sm text-cream/90">{voice.error}</p> : null}
      </div>
      <div className="mx-auto flex w-full max-w-sm items-center justify-center gap-4">
        <button
          type="button"
          aria-label={voice.muted ? 'Unmute' : 'Mute'}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10"
          onClick={() => VoiceCallService.toggleMute()}
        >
          {voice.muted ? <MicOff /> : <Mic />}
        </button>
        <button
          type="button"
          aria-label={voice.speakerOn ? 'Speaker off' : 'Speaker on'}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10"
          onClick={() => VoiceCallService.toggleSpeaker()}
        >
          {voice.speakerOn ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          type="button"
          aria-label="End call"
          className="flex h-16 w-16 items-center justify-center rounded-full bg-danger text-white"
          onClick={() => void hangUp()}
        >
          <PhoneOff />
        </button>
      </div>
      <p className="mt-6 text-center text-xs opacity-70">LiveKit voice room for this booking.</p>
      {voice.status === 'ended' ? (
        <Button className="mt-4" variant="secondary" onClick={() => navigate(-1)}>
          Close
        </Button>
      ) : null}
    </div>
  )
}
