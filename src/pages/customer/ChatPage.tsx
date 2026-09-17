import { Navigate, useParams } from 'react-router-dom'
import { SessionBillingBar } from '../../components/calls/SessionBillingBar'
import { ChatThread } from '../../components/chat/ChatThread'
import { PageHeader } from '../../components/ui/PageHeader'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useSessionStore } from '../../stores/sessionStore'

export function ChatPage() {
  const { bookingId = '' } = useParams()
  const user = useAuthStore((state) => state.user)
  useBookingStore((state) => state.bookings)
  const sessions = useSessionStore((state) => state.sessions)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined
  const session = booking ? sessions[booking.id] : undefined
  const awaitingAccept = booking?.status === 'PENDING'
  const locked = Boolean(
    awaitingAccept ||
      (user &&
        booking &&
        user.id === booking.customerId &&
        session &&
        session.endsAt <= Date.now()),
  )

  if (!user) return <Navigate to="/login" replace />
  if (!booking || !designer) return <p className="text-sm text-muted">Conversation not found.</p>

  return (
    <div>
      <PageHeader title="Chat" backTo={`/bookings/${booking.id}`} />
      <SessionBillingBar
        booking={booking}
        designer={designer}
        customerId={booking.customerId}
        canPay={user.id === booking.customerId}
      />
      <ChatThread
        booking={booking}
        selfId={user.id}
        role="CUSTOMER"
        peerName={designer.name}
        peerAvatar={designer.avatarUrl}
        peerOnline={designer.online}
        sessionLocked={locked}
      />
    </div>
  )
}
