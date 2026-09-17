import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { PageHeader } from '../../components/ui/PageHeader'
import { consultationLabel } from '../../lib/format'
import { BookingService } from '../../services/bookingService'
import { ChatService } from '../../services/chatService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useChatStore } from '../../stores/chatStore'

export function MessagesPage() {
  const user = useAuthStore((state) => state.user)
  useBookingStore((state) => state.bookings)
  useChatStore((state) => state.messages)
  const designer = user ? DesignerService.getByUserId(user.id) : undefined
  const bookings = designer
    ? BookingService.listForDesigner(designer.id).filter((item) =>
        ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'].includes(item.status),
      )
    : []

  useEffect(() => {
    void ChatService.loadForBookings(bookings.map((item) => item.id)).catch(() => undefined)
  }, [bookings.map((item) => item.id).join(',')])

  return (
    <div>
      <PageHeader title="Messages" />
      {bookings.length === 0 ? (
        <EmptyState title="No conversations" body="Accepted consultations will open a chat here." />
      ) : (
        <div className="space-y-2">
          {bookings.map((booking) => {
            const last = ChatService.list(booking.id).at(-1)
            return (
              <Link key={booking.id} to={`/designer/messages/${booking.id}`}>
                <Card className="p-4">
                  <p className="font-medium">{booking.customerName ?? 'Client'}</p>
                  <p className="text-xs text-muted">{consultationLabel(booking.type)}</p>
                  <p className="mt-1 line-clamp-1 text-sm text-muted">
                    {last?.text ?? 'Start the conversation'}
                  </p>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
