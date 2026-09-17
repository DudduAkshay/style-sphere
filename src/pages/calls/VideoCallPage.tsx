import {
  MessageCircle,
  Mic,
  MicOff,
  MoreHorizontal,
  PhoneOff,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SessionBillingBar } from '../../components/calls/SessionBillingBar'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { consultationLabel, formatDate, formatTime } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { VideoCallService } from '../../services/videoCallService'
import { useAuthStore } from '../../stores/authStore'
import { useCallStore } from '../../stores/callStore'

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
          danger
            ? 'bg-danger text-white'
            : active
              ? 'bg-cream text-ink'
              : 'bg-white/12 text-cream'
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
  const localRef = useRef<HTMLVideoElement>(null)
  const remoteRef = useRef<HTMLVideoElement>(null)
  const [previewReady, setPreviewReady] = useState(false)
  const [joined, setJoined] = useState(false)
  const [joining, setJoining] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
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
    VideoCallService.prepare(current.id)
    VideoCallService.bindElements(localRef.current, remoteRef.current)
    void navigator.mediaDevices
      .getUserMedia({ audio: true, video: { facingMode: 'user' } })
      .then(async (stream) => {
        if (localRef.current) {
          localRef.current.srcObject = stream
          await localRef.current.play()
        }
        setPreviewReady(true)
        stream.getTracks().forEach((track) => track.stop())
      })
      .catch(() => setPreviewReady(false))
  }, [bookingId])

  useEffect(() => {
    VideoCallService.bindElements(localRef.current, remoteRef.current)
  }, [joined, video.cameraOn])

  // Designer accept path: auto-join so both sides land in the same LiveKit room quickly.
  useEffect(() => {
    if (role !== 'DESIGNER' || !bookingId) return
    const current = BookingService.getById(bookingId)
    if (!current) return
    let cancelled = false
    setJoining(true)
    VideoCallService.bindElements(localRef.current, remoteRef.current)
    void VideoCallService.join(current.id)
      .then(() => {
        if (cancelled) return
        setJoined(true)
        useCallStore.getState().setIncoming(null)
      })
      .catch((error) => {
        if (cancelled) return
        useCallStore.getState().patchVideo({
          error: error instanceof Error ? error.message : 'Could not join video call',
        })
      })
      .finally(() => {
        if (!cancelled) setJoining(false)
      })
    return () => {
      cancelled = true
      void VideoCallService.softDisconnect()
    }
  }, [role, bookingId])

  // Customer leaves page: drop media without ending call on StrictMode; hangUp persists ENDED.
  useEffect(() => {
    if (role !== 'CUSTOMER') return
    return () => {
      void VideoCallService.softDisconnect()
    }
  }, [role, bookingId])

  if (!booking || !peer || !user || !designer) {
    return <p className="p-6 text-sm">Consultation unavailable.</p>
  }

  const activeBooking = booking

  async function join() {
    setJoining(true)
    try {
      VideoCallService.bindElements(localRef.current, remoteRef.current)
      await VideoCallService.join(activeBooking.id)
      setJoined(true)
      useCallStore.getState().setIncoming(null)
    } catch (error) {
      useCallStore.getState().patchVideo({
        error: error instanceof Error ? error.message : 'Could not join video call',
      })
    } finally {
      setJoining(false)
    }
  }

  async function hangUp() {
    await VideoCallService.leave()
    navigate(role === 'DESIGNER' ? '/designer/bookings' : `/bookings/${activeBooking.id}`)
  }

  const localVideo = (
    <video
      ref={localRef}
      muted
      playsInline
      className={`h-full w-full object-cover object-center -scale-x-100 ${video.cameraOn ? '' : 'invisible'}`}
    />
  )

  if (!joined || video.status === 'waiting') {
    return (
      <div className="flex min-h-dvh flex-col bg-[#161218] px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] text-cream">
        <header className="mx-auto flex w-full max-w-3xl items-center justify-between py-3">
          <button
            type="button"
            aria-label="Close"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10"
            onClick={() => navigate(-1)}
          >
            <X size={18} />
          </button>
          <p className="text-xs tracking-[0.18em] uppercase text-cream/70">Join consultation</p>
          <span className="w-11" />
        </header>

        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-5">
          <div className="flex items-center gap-3">
            <Avatar src={designer.avatarUrl} alt={designer.name} size={52} />
            <div>
              <h1 className="font-display text-2xl leading-tight md:text-3xl">{designer.name}</h1>
              <p className="text-sm text-cream/70">
                {consultationLabel(activeBooking.type)} · {formatTime(activeBooking.startTime)} ·{' '}
                {activeBooking.duration} min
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

          <div className="flex justify-center gap-8">
            <CallControl
              label={video.muted ? 'Unmute' : 'Mute'}
              active={video.muted}
              onClick={() => VideoCallService.toggleMute()}
            >
              {video.muted ? <MicOff size={18} /> : <Mic size={18} />}
            </CallControl>
            <CallControl
              label={video.cameraOn ? 'Camera off' : 'Camera on'}
              active={!video.cameraOn}
              onClick={() => VideoCallService.toggleCamera()}
            >
              {video.cameraOn ? <Video size={18} /> : <VideoOff size={18} />}
            </CallControl>
          </div>
        </div>

        <div className="mx-auto mt-6 w-full max-w-md space-y-3">
          {video.error ? <p className="text-center text-xs text-danger">{video.error}</p> : null}
          <Button fullWidth loading={joining} onClick={() => void join()}>
            Join Consultation
          </Button>
          <p className="text-center text-xs text-cream/50">
            LiveKit video consultation. Both sides join the same room for this booking.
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
          : 'Connected'

  return (
    <div className="flex min-h-dvh flex-col bg-[#161218] text-cream">
      <header className="flex items-center justify-between gap-3 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="min-w-0">
          <p className="truncate font-display text-xl md:text-2xl">{peer.name}</p>
          <p className="text-xs text-cream/70">
            {statusLabel}
            {video.status === 'connected' ? ` · ${formatDuration(video.durationSeconds)}` : ''}
          </p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] tracking-wide uppercase">
          {consultationLabel(activeBooking.type)}
        </span>
      </header>

      <div className="px-4 text-ink">
        <SessionBillingBar
          booking={activeBooking}
          designer={designer}
          customerId={activeBooking.customerId}
          canPay={role === 'CUSTOMER'}
        />
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-2">
        <div className="relative w-full max-w-4xl">
          <div className="relative aspect-video overflow-hidden rounded-[1.35rem] bg-black shadow-2xl">
            <div className="absolute inset-0 flex items-center justify-center bg-[#241c28]">
              <Avatar src={peer.avatarUrl} alt={peer.name} size={72} />
            </div>
            <video
              ref={remoteRef}
              playsInline
              autoPlay
              className="relative z-10 h-full w-full object-cover"
            />
            {video.status !== 'connected' ? (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/35 text-sm">
                {statusLabel}
              </div>
            ) : null}

            <div className="absolute right-3 bottom-3 w-[28%] max-w-[200px] min-w-[112px] overflow-hidden rounded-xl border border-white/25 bg-black shadow-lg sm:right-4 sm:bottom-4">
              <div className="relative aspect-video">
                {localVideo}
                {!video.cameraOn ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#241c28]">
                    <Avatar src={user.avatarUrl} alt={user.name} size={36} />
                  </div>
                ) : null}
                <p className="absolute bottom-1 left-1 rounded bg-black/55 px-1.5 text-[10px]">You</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="border-t border-white/10 bg-[#161218]/95 px-3 py-4 backdrop-blur safe-bottom">
        <div className="mx-auto flex max-w-xl items-end justify-center gap-3 sm:gap-5">
          <CallControl
            label={video.muted ? 'Unmute' : 'Mute'}
            active={video.muted}
            onClick={() => VideoCallService.toggleMute()}
          >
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
          <CallControl
            label="Chat"
            onClick={() =>
              navigate(role === 'DESIGNER' ? `/designer/messages/${activeBooking.id}` : `/chat/${activeBooking.id}`)
            }
          >
            <MessageCircle size={18} />
          </CallControl>
          <CallControl label="More" onClick={() => setMoreOpen((open) => !open)}>
            <MoreHorizontal size={18} />
          </CallControl>
          <CallControl label="End" danger onClick={() => void hangUp()}>
            <PhoneOff size={18} />
          </CallControl>
        </div>
        {moreOpen ? (
          <div className="mx-auto mt-4 max-w-md rounded-2xl bg-white/10 p-4 text-sm">
            <p className="font-medium">{peer.name}</p>
            <p className="mt-1 text-cream/70">
              {formatDate(activeBooking.date)} · {formatTime(activeBooking.startTime)} · {activeBooking.duration} min
            </p>
            <p className="mt-2 text-xs text-cream/50">LiveKit room: booking_{activeBooking.id}</p>
          </div>
        ) : null}
      </footer>
    </div>
  )
}
