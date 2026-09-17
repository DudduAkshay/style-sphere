import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { mockUsers } from '../../data/mock'
import { callPath, canStartCall } from '../../lib/calls'
import { consultationLabel } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { ChatService } from '../../services/chatService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useChatStore } from '../../stores/chatStore'

export function MessagesPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  useBookingStore((state) => state.bookings)
  useChatStore((state) => state.messages)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const bookings = designer
    ? BookingService.listForDesigner(designer.id).filter((item) =>
        ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(item.status),
      )
    : []

  return (
    <div>
      <PageHeader title="Messages" />
      {bookings.length === 0 ? (
        <EmptyState title="No conversations" body="Accepted consultations will open a chat here." />
      ) : (
        <div className="space-y-2">
          {bookings.map((booking) => {
            const customer = mockUsers.find((item) => item.id === booking.customerId)
            const last = ChatService.list(booking.id).at(-1)
            const live = canStartCall(booking)
            return (
              <Card key={booking.id} className="p-4">
                <button type="button" className="w-full text-left" onClick={() => navigate(`/designer/messages/${booking.id}`)}>
                  <p className="font-medium">{customer?.name}</p>
                  <p className="text-xs text-muted">{consultationLabel(booking.type)}</p>
                  <p className="mt-1 line-clamp-1 text-sm text-muted">{last?.text ?? 'Start the conversation'}</p>
                </button>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-lavender-soft px-3 text-xs font-semibold text-lavender"
                    onClick={() => navigate(`/designer/messages/${booking.id}`)}
                  >
                    Chat
                  </button>
                  {live && booking.type === 'VOICE' ? (
                    <button
                      type="button"
                      className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-lavender px-3 text-xs font-semibold text-white"
                      onClick={() => navigate(callPath('DESIGNER', 'VOICE', booking.id))}
                    >
                      Start voice
                    </button>
                  ) : null}
                  {live && booking.type === 'VIDEO' ? (
                    <button
                      type="button"
                      className="inline-flex min-h-10 flex-1 items-center justify-center rounded-full bg-lavender px-3 text-xs font-semibold text-white"
                      onClick={() => navigate(callPath('DESIGNER', 'VIDEO', booking.id))}
                    >
                      Start video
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
