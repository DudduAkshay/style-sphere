import { Navigate, useParams } from 'react-router-dom'
import { SessionBillingBar } from '../../components/calls/SessionBillingBar'
import { ChatThread } from '../../components/chat/ChatThread'
import { PageHeader } from '../../components/ui/PageHeader'
import { BookingService } from '../../services/bookingService'
import { DesignerService } from '../../services/designerService'
import { useAuthStore } from '../../stores/authStore'
import { useBookingStore } from '../../stores/bookingStore'
import { useSessionStore } from '../../stores/sessionStore'

export function DesignerChatPage() {
  const { bookingId = '' } = useParams()
  const user = useAuthStore((state) => state.user)
  useBookingStore((state) => state.bookings)
  const sessions = useSessionStore((state) => state.sessions)
  const booking = BookingService.getById(bookingId)
  const designer = booking ? DesignerService.getById(booking.designerId) : undefined
  const session = booking ? sessions[booking.id] : undefined
  const locked = Boolean(
    booking?.status === 'PENDING' || (session && session.endsAt <= Date.now()),
  )

  if (!user) return <Navigate to="/login" replace />
  if (!booking || !designer) return <p>Conversation not found.</p>

  return (
    <div>
      <PageHeader title="Chat" backTo="/designer/messages" />
      <SessionBillingBar
        booking={booking}
        designer={designer}
        customerId={booking.customerId}
        canPay={false}
      />
      <ChatThread
        booking={booking}
        selfId={user.id}
        peerName={booking.customerName ?? 'Client'}
        peerAvatar={booking.customerAvatarUrl ?? '/images/customers/aisha.svg'}
        peerOnline
        sessionLocked={locked}
      />
    </div>
  )
}
