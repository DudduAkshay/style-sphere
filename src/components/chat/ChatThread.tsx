import { Paperclip, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { BOOKING_STATUS_LABELS } from '../../constants'
import { ChatService } from '../../services/chatService'
import type { Booking, ChatMessage } from '../../types'

export function ChatThread({
  booking,
  selfId,
  peerName,
  peerAvatar,
  peerOnline,
}: {
  booking: Booking
  selfId: string
  peerName: string
  peerAvatar: string
  peerOnline?: boolean
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => ChatService.list(booking.id))
  const [text, setText] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | undefined>()
  const endRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return ChatService.subscribe(booking.id, setMessages)
  }, [booking.id])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  async function send() {
    if (!text.trim() && !attachmentName) return
    await ChatService.send({
      bookingId: booking.id,
      senderId: selfId,
      text: text.trim() || `Shared ${attachmentName}`,
      attachmentName,
    })
    setText('')
    setAttachmentName(undefined)
  }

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

      <div className="mt-4 flex-1 space-y-3 overflow-y-auto">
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
      {attachmentName ? <p className="mt-2 text-xs text-muted">Ready to send: {attachmentName}</p> : null}
    </div>
  )
}
