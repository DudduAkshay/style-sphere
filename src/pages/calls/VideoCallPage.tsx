import {
  MessageCircle,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { mockUsers } from '../../data/mock'
import { consultationLabel, formatDate, formatINR, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { CallInviteService } from '../../services/callInviteService'
import { ChatService } from '../../services/chatService'
import { DesignerService } from '../../services/designerService'
import { VideoCallService } from '../../services/videoCallService'
import { useAuthStore } from '../../stores/authStore'
import { useCallInviteStore } from '../../stores/callInviteStore'
import { useCallStore } from '../../stores/callStore'
import { useChatStore } from '../../stores/chatStore'
import type { ChatMessage } from '../../types'

function formatDuration(total: number) {
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

function CallControl({
  label,
  danger,
  active,
  onClick,
  children,
}: {
  label: string
  danger?: boolean
  active?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button type="button" onClick={onClick} className="flex min-w-[3.5rem] flex-col items-center gap-1.5">
      <span
        className={`inline-flex h-12 w-12 items-center justify-center rounded-full md:h-14 md:w-14 ${
          danger ? 'bg-danger text-white' : active ? 'bg-cream text-ink' : 'bg-white/12 text-cream'
        }`}
      >
        {children}
      </span>
      <span className="text-[11px] font-medium text-cream/80">{label}</span>
    </button>
  )
}

export function VideoCallPage({ role }: { role: 'CUSTOMER' | 'DESIGNER' }) {
  const { bookingId = '' } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const video = useCallStore((state) => state.video)
  const invites = useCallInviteStore((state) => state.invites)
  useChatStore((state) => state.messages)
  const localRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [previewReady, setPreviewReady] = useState(false)
  const [joined, setJoined] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [notes, setNotes] = useState('')
  const [chatText, setChatText] = useState('')
  const [ended, setEnded] = useState(false)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined
  const customer = booking ? mockUsers.find((item) => item.id === booking.customerId) : undefined
  const peer = role === 'CUSTOMER' ? designer : customer
  const invite = invites.find((item) => item.bookingId === bookingId)
  const waiting = role === 'CUSTOMER' && !joined && invite?.status !== 'accepted'
  const messages: ChatMessage[] = booking ? ChatService.list(booking.id) : []

  useEffect(() => {
    if (!booking || !user || !designer) return
    if (role === 'CUSTOMER') {
      void CallInviteService.ring({
        bookingId: booking.id,
        type: 'VIDEO',
        fromUserId: user.id,
        toUserId: designer.userId,
      })
    }
  }, [booking?.id, designer?.userId, role, user?.id])

  useEffect(() => {
    if (invite?.status === 'accepted' && role === 'CUSTOMER') setJoined(true)
  }, [invite?.status, role])

  useEffect(() => {
    const current = BookingService.getById(bookingId)
    if (!current) return
    VideoCallService.prepare(current.id)
    setNotes(current.designerNotes ?? '')
    void (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: {
            facingMode: 'user',
            aspectRatio: { ideal: 16 / 9 },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        })
        streamRef.current = stream
        if (localRef.current) {
          localRef.current.srcObject = stream
          await localRef.current.play()
        }
        setPreviewReady(true)
      } catch {
        setPreviewReady(false)
      }
    })()
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      VideoCallService.reset()
    }
  }, [bookingId])

  useEffect(() => {
    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !video.muted
    })
    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = video.cameraOn
    })
    if (localRef.current && streamRef.current) {
      localRef.current.srcObject = streamRef.current
    }
  }, [video.muted, video.cameraOn, joined])

  if (!booking || !peer || !user || !designer || !customer) {
    return <p className="p-6 text-sm">Consultation unavailable.</p>
  }

  const activeBooking = booking
  const home = role === 'DESIGNER' ? '/designer' : `/bookings/${activeBooking.id}`

  async function join() {
    await BookingService.start(activeBooking.id)
    await VideoCallService.join(activeBooking.id)
    setJoined(true)
  }

  async function hangUp() {
    if (invite) await CallInviteService.setStatus(invite.id, 'ended')
    await VideoCallService.leave()
    if (notes.trim()) await BookingService.patch(activeBooking.id, { designerNotes: notes.trim() })
    await BookingService.complete(activeBooking.id)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    setEnded(true)
  }

  const localVideo = (
    <video
      ref={localRef}
      muted
      playsInline
      className={`h-full w-full object-cover object-center -scale-x-100 ${video.cameraOn ? '' : 'invisible'}`}
    />
  )

  if (ended) {
    return (
      <div className="flex min-h-dvh flex-col bg-ivory px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-8 text-ink">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-gold-deep uppercase">Consultation summary</p>
        <h1 className="mt-2 font-display text-3xl">Session complete</h1>
        <p className="mt-2 text-sm text-muted">
          Simulated video consult between {customer.name} and {designer.name}. Duration {formatDuration(video.durationSeconds)}.
        </p>
        <div className="mt-5 rounded-2xl border border-line bg-cream p-4 text-sm">
          <p>
            {consultationLabel(activeBooking.type)} · {formatDate(activeBooking.date)} · {formatTime(activeBooking.startTime)}
          </p>
          <p className="mt-2">{formatINR(activeBooking.total)} billed in demo checkout only.</p>
          {notes ? <p className="mt-3 text-muted">{notes}</p> : null}
        </div>
        <Button className="mt-6" fullWidth onClick={() => navigate(home)}>
          Return to dashboard
        </Button>
      </div>
    )
  }

  if (waiting) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#161218] px-4 pt-[max(1.5rem,env(safe-area-inset-top))] text-cream">
        <p className="text-center text-xs tracking-[0.18em] uppercase text-cream/70">Demo Mode · calling designer</p>
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Avatar src={designer.avatarUrl} alt={designer.name} size={96} />
          <h1 className="mt-4 font-display text-3xl">{designer.name}</h1>
          <p className="mt-2 text-sm text-cream/70">Waiting for accept, or continue in a simulated call.</p>
        </div>
        <div className="space-y-2 pb-8">
          <Button fullWidth onClick={() => void join()}>
            Continue in Demo Mode
          </Button>
          <Button variant="secondary" fullWidth onClick={() => navigate(home)}>
            Cancel
          </Button>
        </div>
      </div>
    )
  }

  if (!joined || video.status === 'waiting') {
    return (
      <div className="flex min-h-dvh flex-col bg-[#161218] px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] text-cream">
        <header className="mx-auto flex w-full max-w-3xl items-center justify-between py-3">
          <button
            type="button"
            aria-label="Close"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10"
            onClick={() => navigate(home)}
          >
            <X size={18} />
          </button>
          <p className="text-xs tracking-[0.18em] uppercase text-cream/70">Join · Demo Mode</p>
          <span className="w-11" />
        </header>
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-5">
          <div className="flex items-center gap-3">
            <Avatar src={peer.avatarUrl} alt={peer.name} size={52} />
            <div>
              <h1 className="font-display text-2xl leading-tight md:text-3xl">{peer.name}</h1>
              <p className="text-sm text-cream/70">
                {customer.name} with {designer.name} · {activeBooking.duration} min
              </p>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[640px] overflow-hidden rounded-[1.35rem] bg-black shadow-2xl">
            <div className="relative aspect-video">
              {localVideo}
              {!video.cameraOn || !previewReady ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#241c28]">
                  <Avatar src={user.avatarUrl} alt={user.name} size={72} />
                  <p className="mt-3 text-sm text-cream/70">
                    {previewReady ? 'Camera is off' : 'Camera preview unavailable'}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <div className="mx-auto mt-6 w-full max-w-md space-y-3">
          <Button fullWidth onClick={() => void join()}>
            {role === 'DESIGNER' ? 'Start Consultation' : 'Join Consultation'}
          </Button>
          <p className="text-center text-xs text-cream/50">
            Simulated video areas. No live WebRTC provider is connected.
          </p>
        </div>
      </div>
    )
  }

  const statusLabel =
    video.status === 'connecting'
      ? 'Connecting…'
      : video.status === 'reconnecting'
        ? 'Reconnecting…'
        : video.status === 'ended'
          ? 'Call ended'
          : 'Connected (simulated)'

  return (
    <div className="flex min-h-dvh flex-col bg-[#161218] text-cream lg:flex-row">
      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="min-w-0">
            <p className="truncate font-display text-xl md:text-2xl">{peer.name}</p>
            <p className="text-xs text-cream/70">
              {statusLabel}
              {video.status === 'connected' ? ` · ${formatDuration(video.durationSeconds)}` : ''}
            </p>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] tracking-wide uppercase">Demo Mode</span>
        </header>

        <div className="grid flex-1 gap-3 px-4 py-2 md:grid-cols-[1.4fr_0.7fr]">
          <div className="relative aspect-video overflow-hidden rounded-[1.35rem] bg-black">
            <img src={designer.avatarUrl} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" />
            <div className="relative flex h-full flex-col items-center justify-center">
              <Avatar src={designer.avatarUrl} alt={designer.name} size={88} />
              <p className="mt-3 font-medium">{designer.name}</p>
              <p className="text-xs text-cream/60">Designer video area · avatar simulation</p>
            </div>
            {video.status !== 'connected' ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 text-sm">{statusLabel}</div>
            ) : null}
          </div>
          <div className="relative min-h-[180px] overflow-hidden rounded-[1.35rem] bg-black">
            {localVideo}
            {!video.cameraOn || !previewReady ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#241c28]">
                <Avatar src={user.avatarUrl} alt={user.name} size={56} />
                <p className="mt-2 text-xs text-cream/70">Your camera</p>
              </div>
            ) : null}
            <p className="absolute bottom-2 left-2 rounded bg-black/55 px-1.5 text-[10px]">{customer.name}</p>
          </div>
        </div>

        <footer className="border-t border-white/10 px-3 py-4 safe-bottom">
          <div className="mx-auto flex max-w-xl items-end justify-center gap-3 sm:gap-5">
            <CallControl label={video.muted ? 'Unmute' : 'Mute'} active={video.muted} onClick={() => VideoCallService.toggleMute()}>
              {video.muted ? <MicOff size={18} /> : <Mic size={18} />}
            </CallControl>
            <CallControl
              label={video.cameraOn ? 'Camera' : 'Cam off'}
              active={!video.cameraOn}
              onClick={() => VideoCallService.toggleCamera()}
            >
              {video.cameraOn ? <Video size={18} /> : <VideoOff size={18} />}
            </CallControl>
            <CallControl
              label={video.speakerOn ? 'Speaker' : 'Earpiece'}
              active={!video.speakerOn}
              onClick={() => VideoCallService.toggleSpeaker()}
            >
              {video.speakerOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </CallControl>
            <CallControl label="Chat" onClick={() => setShowChat((open) => !open)}>
              <MessageCircle size={18} />
            </CallControl>
            <CallControl label="End" danger onClick={() => void hangUp()}>
              <PhoneOff size={18} />
            </CallControl>
          </div>
        </footer>
      </div>

      <aside className={`border-white/10 bg-[#1d1820] p-4 lg:w-80 lg:border-l ${showChat ? 'block' : 'hidden lg:block'}`}>
        <p className="text-xs uppercase tracking-wide text-cream/50">In-call chat</p>
        <div className="mt-3 max-h-40 space-y-2 overflow-y-auto text-sm">
          {messages.slice(-8).map((item) => (
            <p key={item.id} className="rounded-xl bg-white/8 px-3 py-2">
              {item.fromAI ? <span className="mr-1 text-[10px] uppercase text-gold">AI Fashion Assistant</span> : null}
              {item.text}
            </p>
          ))}
        </div>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            if (!chatText.trim()) return
            const prompt = chatText
            void ChatService.send({ bookingId: activeBooking.id, senderId: user.id, text: prompt }).then(() => {
              void ChatService.sendAssistantReply(activeBooking.id, prompt)
            })
            setChatText('')
          }}
        >
          <input
            value={chatText}
            onChange={(event) => setChatText(event.target.value)}
            className="min-h-10 flex-1 rounded-xl bg-white/10 px-3 text-sm"
            placeholder="Ask the AI assistant"
          />
        </form>
        <p className="mt-5 text-xs uppercase tracking-wide text-cream/50">Consultation notes</p>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={5}
          className="mt-2 w-full rounded-xl bg-white/10 p-3 text-sm"
          placeholder="Fit, palette, next steps…"
        />
        <p className="mt-3 text-[11px] text-cream/40">
          Honest demo: video tiles are simulated. A real-time provider can replace this later.
        </p>
      </aside>
    </div>
  )
}
