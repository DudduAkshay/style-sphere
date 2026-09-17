import { Mic, MicOff, PhoneOff, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { mockUsers } from '../../data/mock'
import { BookingService } from '../../services/bookingService'
import { CallInviteService } from '../../services/callInviteService'
import { DesignerService } from '../../services/designerService'
import { FashionAssistantService } from '../../services/fashionAssistantService'
import { VoiceCallService } from '../../services/voiceCallService'
import { useAuthStore } from '../../stores/authStore'
import { useCallInviteStore } from '../../stores/callInviteStore'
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
  const invites = useCallInviteStore((state) => state.invites)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined
  const customer = booking ? mockUsers.find((item) => item.id === booking.customerId) : undefined
  const peer = role === 'CUSTOMER' ? designer : customer
  const [joined, setJoined] = useState(role === 'DESIGNER')
  const [tip, setTip] = useState('')

  const invite = invites.find((item) => item.bookingId === bookingId)
  const waiting = role === 'CUSTOMER' && !joined && invite?.status !== 'accepted'

  useEffect(() => {
    if (!booking || !user || !designer) return
    if (role === 'CUSTOMER') {
      void CallInviteService.ring({
        bookingId: booking.id,
        type: 'VOICE',
        fromUserId: user.id,
        toUserId: designer.userId,
      })
    }
  }, [booking?.id, designer?.userId, role, user?.id])

  useEffect(() => {
    if (invite?.status === 'accepted' && role === 'CUSTOMER') setJoined(true)
    if (invite?.status === 'declined' && role === 'CUSTOMER') {
      navigate(`/bookings/${bookingId}`)
    }
  }, [invite?.status, role, navigate, bookingId])

  useEffect(() => {
    if (!joined || !booking) return
    void BookingService.start(booking.id)
    void VoiceCallService.join(booking.id)
    return () => {
      VoiceCallService.reset()
    }
  }, [joined, booking?.id])

  if (!booking || !peer || !user || !designer || !customer) {
    return <p className="p-6 text-sm">Call unavailable.</p>
  }

  const activeBooking = booking
  const home = role === 'DESIGNER' ? '/designer' : `/bookings/${activeBooking.id}`

  const statusLabel =
    waiting
      ? 'Calling designer…'
      : voice.status === 'connecting'
        ? role === 'DESIGNER'
          ? 'Connecting to client…'
          : 'Connecting to designer…'
        : voice.status === 'reconnecting'
          ? 'Reconnecting…'
          : voice.status === 'ended'
            ? 'Call ended'
            : 'Connected (simulated)'

  async function hangUp() {
    if (invite) await CallInviteService.setStatus(invite.id, 'ended')
    await VoiceCallService.leave()
    await BookingService.complete(activeBooking.id)
    navigate(home)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[linear-gradient(180deg,#d6456a_0%,#2c1a22_100%)] px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-cream">
      <p className="text-center text-xs tracking-[0.2em] uppercase opacity-80">Voice consultation · Demo Mode</p>
      <div className="mt-10 flex flex-1 flex-col items-center justify-center text-center">
        <Avatar src={peer.avatarUrl} alt={peer.name} size={112} />
        <h1 className="mt-5 font-display text-4xl">{peer.name}</h1>
        <p className="mt-1 text-sm opacity-70">
          {customer.name} · {designer.name}
        </p>
        <p className="mt-2 text-sm opacity-80 animate-pulse-soft">{statusLabel}</p>
        {joined && voice.status === 'connected' ? (
          <p className="mt-2 font-medium">{formatDuration(voice.durationSeconds)}</p>
        ) : null}
        {tip ? <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-90">{tip}</p> : null}
      </div>
      {waiting ? (
        <div className="mx-auto w-full max-w-sm space-y-3">
          <Button fullWidth onClick={() => setJoined(true)}>
            Continue in Demo Mode
          </Button>
          <Button variant="secondary" fullWidth onClick={() => navigate(home)}>
            Cancel
          </Button>
        </div>
      ) : (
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
            aria-label="Ask AI Fashion Assistant"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-xs font-semibold"
            onClick={() => setTip(FashionAssistantService.demoDesignerLine('reception outfit colour accessories hair nails'))}
          >
            AI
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
      )}
      <p className="mt-6 text-center text-xs opacity-70">
        Simulated call states. This is not a live phone or WebRTC call.
      </p>
      <Button className="mt-3" variant="secondary" onClick={() => navigate(home)}>
        Back to dashboard
      </Button>
    </div>
  )
}
