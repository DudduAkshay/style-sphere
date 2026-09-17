import { Paperclip, Phone, Send, Sparkles, Video } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { AI_FASHION_ASSISTANT_ID, BOOKING_STATUS_LABELS } from '../../constants'
import { canStartCall, callPath } from '../../lib/calls'
import { BookingService } from '../../services/bookingService'
import { ChatService } from '../../services/chatService'
import { FashionAssistantService } from '../../services/fashionAssistantService'
import { useBookingStore } from '../../stores/bookingStore'
import type { Booking, ChatMessage, Role } from '../../types'

function formatElapsed(total: number) {
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

export function ChatThread({
  booking,
  selfId,
  role,
  peerName,
  peerAvatar,
  peerOnline,
}: {
  booking: Booking
  selfId: string
  role: Role
  peerName: string
  peerAvatar: string
  peerOnline?: boolean
}) {
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  const liveBooking = BookingService.getById(booking.id) ?? booking
  const [messages, setMessages] = useState<ChatMessage[]>(() => ChatService.list(booking.id))
  const [text, setText] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | undefined>()
  const [demoMode, setDemoMode] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const endRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const live = canStartCall(liveBooking)
  const dashboard = role === 'DESIGNER' ? '/designer' : '/home'

  useEffect(() => {
    return ChatService.subscribe(booking.id, setMessages)
  }, [booking.id])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  useEffect(() => {
    if (role === 'DESIGNER' && liveBooking.status === 'CONFIRMED') {
      void BookingService.start(liveBooking.id)
    }
  }, [role, liveBooking.id, liveBooking.status])

  useEffect(() => {
    const startIso = liveBooking.consultationStartedAt
    if (!startIso && liveBooking.status !== 'IN_PROGRESS') {
      setElapsed(0)
      return
    }
    const start = new Date(startIso ?? Date.now()).getTime()
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [liveBooking.consultationStartedAt, liveBooking.status])

  async function send(fromAI = false) {
    if (!text.trim() && !attachmentName) return
    const body = text.trim() || `Shared ${attachmentName}`
    await ChatService.send({
      bookingId: booking.id,
      senderId: selfId,
      text: body,
      attachmentName,
      fromAI,
    })
    setText('')
    setAttachmentName(undefined)
    if (role === 'CUSTOMER' && demoMode) {
      void ChatService.sendAssistantReply(booking.id, body)
    }
  }

  async function demoReply() {
    const prompt = text.trim() || 'custom outfit idea'
    await ChatService.send({
      bookingId: booking.id,
      senderId: selfId,
      text: FashionAssistantService.demoDesignerLine(prompt),
      fromAI: true,
    })
    setText('')
  }

  async function endConsultation() {
    await BookingService.complete(liveBooking.id)
    navigate(role === 'DESIGNER' ? '/designer' : `/bookings/${liveBooking.id}`)
  }

  return (
    <div className="flex min-h-[70dvh] flex-col">
      <header className="flex items-center gap-3 border-b border-line pb-3">
        <Avatar src={peerAvatar} alt={peerName} size={44} online={peerOnline} />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{peerName}</p>
          <p className="text-xs text-muted">
            {liveBooking.status === 'IN_PROGRESS' ? `Consultation · ${formatElapsed(elapsed)}` : peerOnline ? 'Online' : 'Offline'}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {live && liveBooking.type === 'VOICE' ? (
            <button
              type="button"
              aria-label={role === 'DESIGNER' ? 'Start voice call' : 'Voice call'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lavender-soft text-lavender"
              onClick={() => navigate(callPath(role, 'VOICE', booking.id))}
            >
              <Phone size={16} />
            </button>
          ) : null}
          {live && liveBooking.type === 'VIDEO' ? (
            <button
              type="button"
              aria-label={role === 'DESIGNER' ? 'Start video call' : 'Video call'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lavender-soft text-lavender"
              onClick={() => navigate(callPath(role, 'VIDEO', booking.id))}
            >
              <Video size={16} />
            </button>
          ) : null}
          <Badge>{BOOKING_STATUS_LABELS[liveBooking.status]}</Badge>
        </div>
      </header>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => navigate(dashboard)}>
          Back to dashboard
        </Button>
        {role === 'DESIGNER' && liveBooking.status !== 'COMPLETED' && liveBooking.status !== 'CANCELLED' ? (
          <Button variant="soft" onClick={() => void endConsultation()}>
            End consultation
          </Button>
        ) : null}
        <label className="ml-auto inline-flex items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={demoMode} onChange={(event) => setDemoMode(event.target.checked)} />
          Demo Mode
        </label>
      </div>

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
        {messages.map((message) => {
          const mine = message.senderId === selfId
          const assistant = Boolean(message.fromAI) || message.senderId === AI_FASHION_ASSISTANT_ID
          return (
            <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-[1.15rem] px-3.5 py-2.5 text-sm leading-relaxed ${mine ? 'bg-lavender text-white' : 'border border-line bg-cream text-ink'}`}
              >
                {assistant ? (
                  <p className={`mb-1 text-[10px] font-semibold tracking-wide uppercase ${mine ? 'text-white/80' : 'text-lavender'}`}>
                    AI Fashion Assistant
                  </p>
                ) : null}
                <p>{message.text}</p>
                {message.attachmentName ? (
                  <p className={`mt-1 text-xs ${mine ? 'text-white/80' : 'text-muted'}`}>
                    Attachment: {message.attachmentName}
                  </p>
                ) : null}
                <p className={`mt-1 text-[10px] ${mine ? 'text-white/70' : 'text-muted'}`}>
                  {new Date(message.createdAt).toLocaleTimeString('en-IN', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>

      <form
        className="sticky bottom-0 mt-4 flex items-end gap-2 bg-ivory pt-2 safe-bottom"
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        <input
          ref={fileRef}
          type="file"
          className="sr-only"
          onChange={(event) => setAttachmentName(event.target.files?.[0]?.name)}
        />
        <button
          type="button"
          aria-label="Attach file"
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-muted"
          onClick={() => fileRef.current?.click()}
        >
          <Paperclip size={18} />
        </button>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a message"
          aria-label="Message"
          className="min-h-12 flex-1 rounded-2xl border border-line bg-cream px-4 text-sm"
        />
        <button
          type="submit"
          aria-label="Send"
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender text-white"
        >
          <Send size={18} />
        </button>
      </form>
      {role === 'DESIGNER' && demoMode ? (
        <Button className="mt-2" variant="soft" fullWidth onClick={() => void demoReply()}>
          <Sparkles size={14} /> Reply with AI Fashion Assistant
        </Button>
      ) : null}
      {attachmentName ? <p className="mt-2 text-xs text-muted">Ready to send: {attachmentName}</p> : null}
      <p className="mt-2 text-[11px] text-muted">
        Local demo chat. AI replies are predefined for the hackathon and are not a live designer.
      </p>
    </div>
  )
}
