import { MessageCircle, Phone, Video } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { canOpenChat, canStartCall, callPath, chatPath } from '../../lib/calls'
import { consultationLabel } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { ChatService } from '../../services/chatService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useChatStore } from '../../stores/chatStore'

export function CustomerMessagesPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  useChatStore((state) => state.messages)
  const bookings = user
    ? BookingService.listForCustomer(user.id).filter((item) => canOpenChat(item.status))
    : []

  return (
    <div>
      <PageHeader title="Messages" showMenu />
      <p className="mb-4 text-sm text-muted">Chat with your stylists. Join a scheduled voice or video call when it is time.</p>
      {bookings.length === 0 ? (
        <EmptyState
          title="No conversations yet"
          body="Schedule a chat, voice, or video consultation to message a designer."
          action={
            <Link
              to="/explore"
              className="inline-flex min-h-11 items-center rounded-full bg-lavender px-5 text-sm font-semibold text-white"
            >
              Find a designer
            </Link>
          }
        />
      ) : (
        <div className="space-y-2">
          {bookings.map((booking) => {
            const designer = DesignerService.getById(booking.designerId)
            const last = ChatService.list(booking.id).at(-1)
            const live = canStartCall(booking)
            return (
              <Card key={booking.id} className="p-4">
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => navigate(chatPath('CUSTOMER', booking.id))}
                >
                  <p className="font-medium">{designer?.name}</p>
                  <p className="text-xs text-muted">{consultationLabel(booking.type)}</p>
                  <p className="mt-1 line-clamp-1 text-sm text-muted">
                    {last?.text ?? 'Start the conversation'}
                  </p>
                </button>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-lavender-soft text-xs font-semibold text-lavender"
                    onClick={() => navigate(chatPath('CUSTOMER', booking.id))}
                  >
                    <MessageCircle size={14} /> Chat
                  </button>
                  {live && booking.type === 'VOICE' ? (
                    <button
                      type="button"
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-lavender text-xs font-semibold text-white"
                      onClick={() => navigate(callPath('CUSTOMER', 'VOICE', booking.id))}
                    >
                      <Phone size={14} /> Join voice
                    </button>
                  ) : null}
                  {live && booking.type === 'VIDEO' ? (
                    <button
                      type="button"
                      className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-lavender text-xs font-semibold text-white"
                      onClick={() => navigate(callPath('CUSTOMER', 'VIDEO', booking.id))}
                    >
                      <Video size={14} /> Join video
                    </button>
                  ) : null}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
