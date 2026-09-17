import { Paperclip, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { ChatService, type ChatConnectionStatus } from '../../services/chatService'
import type { Booking, ChatMessage } from '../../types'

function statusLabel(status: ChatConnectionStatus) {
  if (status === 'connecting') return 'Connecting…'
  if (status === 'reconnecting') return 'Reconnecting…'
  if (status === 'error') return 'Connection issue — retrying may help'
  return null
}

export function ChatThread({
  booking,
  selfId,
  peerName,
  peerAvatar,
  peerOnline,
  sessionLocked = false,
}: {
  booking: Booking
  selfId: string
  peerName: string
  peerAvatar: string
  peerOnline?: boolean
  /** When paid time is over, block sending until customer extends */
  sessionLocked?: boolean
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => ChatService.list(booking.id))
  const [text, setText] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | undefined>()
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [connection, setConnection] = useState<ChatConnectionStatus>('connecting')
  const endRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    const unsub = ChatService.subscribe(
      booking.id,
      (next) => {
        setMessages(next)
        setLoading(false)
      },
      (status) => {
        setConnection(status)
        if (status === 'error') setError('Could not stay connected to chat.')
        if (status === 'connected') setError(null)
      },
    )
    return unsub
  }, [booking.id])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  async function send() {
    if (sessionLocked) {
      setError('Paid time is over. Extend 5 / 10 / 15 minutes to keep chatting.')
      return
    }
    if ((!text.trim() && !attachmentName) || sending) return
    setSending(true)
    setError(null)
    try {
      await ChatService.send({
        bookingId: booking.id,
        senderId: selfId,
        text: text.trim() || `Shared ${attachmentName}`,
        attachmentName,
      })
      setText('')
      setAttachmentName(undefined)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message.')
    } finally {
      setSending(false)
    }
  }

  const connectionHint = statusLabel(connection)

  return (
    <div className="flex min-h-[70dvh] flex-col">
      <header className="flex items-center gap-3 border-b border-line pb-3">
        <Avatar src={peerAvatar} alt={peerName} size={44} online={peerOnline} />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{peerName}</p>
          <p className="text-xs text-muted">{peerOnline ? 'Online' : 'Offline'}</p>
        </div>
        <Badge>{BOOKING_STATUS_LABELS[booking.status]}</Badge>
      </header>

      {connectionHint ? <p className="mt-2 text-xs text-muted">{connectionHint}</p> : null}
      {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
        {loading && messages.length === 0 ? (
          <p className="text-sm text-muted">Loading messages…</p>
        ) : null}
        {!loading && messages.length === 0 ? (
          <p className="text-sm text-muted">No messages yet. Say hello.</p>
        ) : null}
        {messages.map((message) => {
          const mine = message.senderId === selfId
          return (
            <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-[1.15rem] px-3.5 py-2.5 text-sm leading-relaxed ${mine ? 'bg-lavender text-white' : 'border border-line bg-cream text-ink'}`}
              >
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
          placeholder={sessionLocked ? 'Extend time to continue…' : 'Write a message'}
          aria-label="Message"
          disabled={sessionLocked}
          className="min-h-12 flex-1 rounded-2xl border border-line bg-cream px-4 text-sm disabled:opacity-60"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={sending || sessionLocked}
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-lavender text-white disabled:opacity-60"
        >
          <Send size={18} />
        </button>
      </form>
      {attachmentName ? <p className="mt-2 text-xs text-muted">Ready to send: {attachmentName}</p> : null}
    </div>
  )
}
